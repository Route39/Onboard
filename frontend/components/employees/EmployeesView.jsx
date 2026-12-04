"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, UserPlus, Briefcase, UserCheck, Landmark } from "lucide-react";
import StatCard from "@/components/common/StatCard";
import { useEmployees } from "@/hooks/useEmployees";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Skeleton from "@/components/ui/Skeleton";
import PageHeader from "@/components/ui/PageHeader";
import EmptyState from "@/components/ui/EmptyState";
import CityTabs from "@/components/common/CityTabs";
import EmployeeTable from "./EmployeeTable";

export default function EmployeesView() {
  const router = useRouter();
  const params = useSearchParams();
  const { employees, loading, error } = useEmployees();
  const active = employees.filter((e) => (e.status || "active") === "active").length;
  const bankPending = employees.filter((e) => !e.bank_account || !e.ifsc).length;
  const pct = (n) => (employees.length ? Math.round((n / employees.length) * 100) : 0);
  const [city, setCity] = useState("ALL");
  const [q, setQ] = useState(params.get("q") || "");

  useEffect(() => { setQ(params.get("q") || ""); }, [params]);

  const counts = useMemo(() => {
    const c = { ALL: employees.length };
    employees.forEach((e) => { c[e.city] = (c[e.city] || 0) + 1; });
    return c;
  }, [employees]);

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return employees.filter((e) =>
      (city === "ALL" || e.city === city) &&
      (!s || [e.name, e.employee_id, e.phone, e.department, e.designation].some((v) => v?.toLowerCase().includes(s))));
  }, [employees, city, q]);

  const onSearch = (v) => { setQ(v); router.replace(v ? `/employees?q=${encodeURIComponent(v)}` : "/employees"); };

  return (
    <div>
      <PageHeader title="Employees" subtitle="All onboarded employees across Tirupur, Coimbatore, Chennai and Bangalore."
        actions={<Button href="/employees/onboard"><UserPlus className="h-4 w-4" />Onboard employee</Button>} />

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Total employees" value={loading ? "-" : employees.length} icon={Briefcase} tone="slate" hint="Across all 4 cities" />
        <StatCard label="Active" value={loading ? "-" : active} icon={UserCheck} tone="emerald" hint="Currently working" progress={pct(active)} />
        <StatCard label="Bank details pending" value={loading ? "-" : bankPending} icon={Landmark} tone="brand" hint="Need account / IFSC" progress={pct(bankPending)} />
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <CityTabs value={city} onChange={setCity} counts={counts} />
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => onSearch(e.target.value)} placeholder="Filter by name, ID, phone, department"
            className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-[13px] text-slate-900 outline-none placeholder:text-slate-400 focus:border-slate-300 focus:ring-4 focus:ring-primary/10" />
        </div>
      </div>

      <Card className="mt-4 overflow-hidden">
        {loading ? (
          <div className="space-y-3 p-6">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12" />)}</div>
        ) : error ? (
          <p className="p-10 text-center text-sm text-primary">{error}</p>
        ) : rows.length === 0 ? (
          <EmptyState icon={UserPlus}
            title={employees.length ? "No matching employees" : "No employees yet"}
            text={employees.length ? "Try another city or search term." : "Onboard your first employee to see them here."}
            action={!employees.length && <Button href="/employees/onboard">Onboard employee</Button>} />
        ) : (
          <EmployeeTable rows={rows} onSelect={(e) => router.push(`/employees/${e.employee_id}`)} />
        )}
      </Card>
    </div>
  );
}
