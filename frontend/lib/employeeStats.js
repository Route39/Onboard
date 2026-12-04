import { CITY } from "@/constants/cities";
import { filterRange } from "@/lib/stats";

export function employeeStats(employees, f) {
  const range = filterRange(f);
  const inCity = (x) => f.city === "ALL" || x.city === f.city;
  const inRange = (e) => !range || (new Date(e.created_at) >= range.from && new Date(e.created_at) < range.to);

  const fe = employees.filter((e) => inCity(e) && inRange(e));
  const active = fe.filter((e) => (e.status || "active") === "active");
  const bankPending = fe.filter((e) => !e.bank_account || !e.ifsc);
  const cityCodes = f.city === "ALL" ? Object.keys(CITY) : [f.city];

  const deptMap = {};
  fe.forEach((e) => { const d = e.department || "Other"; deptMap[d] = (deptMap[d] || 0) + 1; });
  const departments = Object.entries(deptMap).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);

  return {
    employees: fe,
    active: active.length,
    bankPending,
    departments,
    cities: cityCodes.map((code) => {
      const ce = fe.filter((e) => e.city === code);
      return { code, count: ce.length, depts: new Set(ce.map((e) => e.department)).size,
               pending: ce.filter((e) => !e.bank_account || !e.ifsc).length };
    }),
  };
}
