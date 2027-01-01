"use client";
import { useMemo, useState } from "react";
import { Users, Car, Clock, CircleCheck, UserPlus, Plus } from "lucide-react";
import { useDrivers } from "@/hooks/useDrivers";
import { useVehicles } from "@/hooks/useVehicles";
import { DEFAULT_FILTER, dashboardStats, greeting } from "@/lib/stats";
import Button from "@/components/ui/Button";
import Skeleton from "@/components/ui/Skeleton";
import StatCard from "@/components/common/StatCard";
import DashboardFilters from "./DashboardFilters";
import CityBreakdown from "./CityBreakdown";
import DriverList from "./DriverList";

export default function DashboardView() {
  const { drivers, loading: dl, error: de } = useDrivers();
  const { vehicles, loading: vl, error: ve } = useVehicles();
  const [filter, setFilter] = useState(DEFAULT_FILTER);
  const loading = dl || vl;
  const s = useMemo(() => dashboardStats(drivers, vehicles, filter), [drivers, vehicles, filter]);
  const today = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const pct = (n, total) => (total ? Math.round((n / total) * 100) : 0);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0 grow basis-60">
          <p className="text-[13px] font-semibold uppercase tracking-widest text-slate-400">{today}</p>
          <h1 className="mt-1 font-display text-[26px] sm:text-[30px] font-bold tracking-[-0.03em] text-slate-900">{greeting()} 👋</h1>
          <p className="mt-1 text-[15px] text-slate-500">Here&apos;s how driver onboarding is going across Route39.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" href="/vehicles"><Plus className="h-4 w-4" />Add vehicle</Button>
          <Button href="/onboard"><UserPlus className="h-4 w-4" />Onboard driver</Button>
        </div>
      </div>

      <div className="relative z-20 mt-6">
        <DashboardFilters filter={filter} onChange={setFilter} count={s.drivers.length} />
      </div>

      {(de || ve) && <p className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-primary">{de || ve}</p>}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Drivers onboarded" value={loading ? "-" : s.drivers.length} icon={Users} tone="slate" hint="In selected filters" />
        <StatCard label="With vehicle" value={loading ? "-" : s.withVehicle} icon={Car} tone="emerald" hint="Ready to drive" progress={pct(s.withVehicle, s.drivers.length)} />
        <StatCard label="Awaiting vehicle" value={loading ? "-" : s.awaiting.length} icon={Clock} tone="brand" hint="Need a vehicle assigned" progress={pct(s.awaiting.length, s.drivers.length)} />
        <StatCard label="Free vehicles" value={loading ? "-" : s.freeVehicles} icon={CircleCheck} tone="emerald" hint={`of ${s.vehicles} vehicles`} progress={pct(s.freeVehicles, s.vehicles)} />
      </div>

      {loading ? (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2"><Skeleton className="h-72" /><Skeleton className="h-72" /></div>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <CityBreakdown cities={s.cities} />
            <DriverList title="Needs attention" subtitle={`${s.awaiting.length} driver${s.awaiting.length === 1 ? "" : "s"} awaiting a vehicle`}
              drivers={s.awaiting.slice(0, 6)} empty="🎉 Every driver here has a vehicle" />
          </div>
          <div className="mt-6">
            <DriverList title="Onboarded drivers" subtitle="Matching the selected filters" drivers={s.drivers.slice(0, 10)}
              empty="No drivers onboarded for these filters"
              right={<Button variant="ghost" size="sm" href="/drivers">View all</Button>} />
          </div>
        </>
      )}
    </div>
  );
}
