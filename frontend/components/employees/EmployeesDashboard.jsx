"use client";
import { useMemo, useState } from "react";
import { Briefcase, UserCheck, Landmark, Building2, UserPlus } from "lucide-react";
import { useEmployees } from "@/hooks/useEmployees";
import { DEFAULT_FILTER, greeting } from "@/lib/stats";
import { employeeStats } from "@/lib/employeeStats";
import Button from "@/components/ui/Button";
import Skeleton from "@/components/ui/Skeleton";
import StatCard from "@/components/common/StatCard";
import DashboardFilters from "@/components/dashboard/DashboardFilters";
import EmployeeCityBreakdown from "./EmployeeCityBreakdown";
import EmployeeList from "./EmployeeList";

export default function EmployeesDashboard() {
  const { employees, loading, error } = useEmployees();
  const [filter, setFilter] = useState(DEFAULT_FILTER);
  const s = useMemo(() => employeeStats(employees, filter), [employees, filter]);
  const n = s.employees.length;
  const pct = (x) => (n ? Math.round((x / n) * 100) : 0);
  const today = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0 grow basis-60">
          <p className="text-[13px] font-semibold uppercase tracking-widest text-slate-400">{today}</p>
          <h1 className="mt-1 font-display text-[26px] sm:text-[30px] font-bold tracking-[-0.03em] text-slate-900">{greeting()} 👋</h1>
          <p className="mt-1 text-[15px] text-slate-500">Here&apos;s how employee onboarding is going across Route39.</p>
        </div>
        <Button href="/employees/onboard"><UserPlus className="h-4 w-4" />Onboard employee</Button>
      </div>

      <div className="relative z-20 mt-6"><DashboardFilters filter={filter} onChange={setFilter} count={n} noun="employee" /></div>
      {error && <p className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-primary">{error}</p>}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Employees onboarded" value={loading ? "-" : n} icon={Briefcase} tone="slate" hint="In selected filters" />
        <StatCard label="Active" value={loading ? "-" : s.active} icon={UserCheck} tone="emerald" hint="Currently working" progress={pct(s.active)} />
        <StatCard label="Bank details pending" value={loading ? "-" : s.bankPending.length} icon={Landmark} tone="brand" hint="Need account / IFSC" progress={pct(s.bankPending.length)} />
        <StatCard label="Departments" value={loading ? "-" : s.departments.length} icon={Building2} tone="emerald" hint="With employees" />
      </div>

      {loading ? (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2"><Skeleton className="h-72" /><Skeleton className="h-72" /></div>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <EmployeeCityBreakdown cities={s.cities} />
            <EmployeeList title="Needs attention" subtitle={`${s.bankPending.length} employee${s.bankPending.length === 1 ? "" : "s"} missing bank details`}
              employees={s.bankPending.slice(0, 6)} empty="🎉 Every employee has bank details" />
          </div>
          <div className="mt-6">
            <EmployeeList title="Onboarded employees" subtitle="Matching the selected filters" employees={s.employees.slice(0, 10)}
              empty="No employees onboarded for these filters" />
          </div>
        </>
      )}
    </div>
  );
}
