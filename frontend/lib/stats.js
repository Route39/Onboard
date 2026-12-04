import { CITY } from "@/constants/cities";

export const DEFAULT_FILTER = { period: "all", month: "", from: "", to: "", city: "ALL" };

const day = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };

export function monthOptions(count = 12) {
  const now = new Date();
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    return { value, label: d.toLocaleDateString("en-IN", { month: "long", year: "numeric" }) };
  });
}

/** Returns { from, to } (to is exclusive) or null for "all time". */
export function filterRange(f) {
  const today = day(new Date());
  const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);
  if (f.month) {
    const [y, m] = f.month.split("-").map(Number);
    return { from: new Date(y, m - 1, 1), to: new Date(y, m, 1) };
  }
  switch (f.period) {
    case "today": return { from: today, to: tomorrow };
    case "7d": { const from = new Date(today); from.setDate(today.getDate() - 6); return { from, to: tomorrow }; }
    case "30d": { const from = new Date(today); from.setDate(today.getDate() - 29); return { from, to: tomorrow }; }
    case "custom": {
      if (!f.from && !f.to) return null;
      const from = f.from ? day(f.from) : new Date(0);
      const to = f.to ? day(f.to) : tomorrow;
      if (f.to) to.setDate(to.getDate() + 1);
      return { from, to };
    }
    default: return null;
  }
}

export function filterLabel(f) {
  const parts = [];
  if (f.month) parts.push(monthOptions(24).find((m) => m.value === f.month)?.label || f.month);
  else if (f.period === "today") parts.push("Today");
  else if (f.period === "7d") parts.push("Last 7 days");
  else if (f.period === "30d") parts.push("Last 30 days");
  else if (f.period === "custom" && (f.from || f.to)) parts.push(`${f.from || "…"} → ${f.to || "…"}`);
  else parts.push("All time");
  parts.push(f.city === "ALL" ? "All cities" : CITY[f.city]);
  return parts.join(" · ");
}

export function dashboardStats(drivers, vehicles, f) {
  const range = filterRange(f);
  const inCity = (x) => f.city === "ALL" || x.city === f.city;
  const inRange = (d) => !range || (new Date(d.created_at) >= range.from && new Date(d.created_at) < range.to);

  const fd = drivers.filter((d) => inCity(d) && inRange(d));
  const fv = vehicles.filter(inCity);
  const awaiting = fd.filter((d) => !d.vehicle_id);
  const cityCodes = f.city === "ALL" ? Object.keys(CITY) : [f.city];

  const cities = cityCodes.map((code) => {
    const cv = vehicles.filter((v) => v.city === code);
    return { code, drivers: fd.filter((d) => d.city === code).length, vehicles: cv.length, free: cv.filter((v) => !v.assigned_driver).length };
  });

  return {
    drivers: fd,
    withVehicle: fd.length - awaiting.length,
    awaiting,
    vehicles: fv.length,
    freeVehicles: fv.filter((v) => !v.assigned_driver).length,
    cities,
  };
}

export function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}
