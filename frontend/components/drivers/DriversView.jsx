"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, UserPlus, Users, Car, Clock } from "lucide-react";
import StatCard from "@/components/common/StatCard";
import { useDrivers } from "@/hooks/useDrivers";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Skeleton from "@/components/ui/Skeleton";
import PageHeader from "@/components/ui/PageHeader";
import EmptyState from "@/components/ui/EmptyState";
import CityTabs from "@/components/common/CityTabs";
import DriverTable from "./DriverTable";

export default function DriversView() {
  const router = useRouter();
  const params = useSearchParams();
  const { drivers, loading, error } = useDrivers();
  const withVehicle = drivers.filter((d) => d.vehicle_id).length;
  const pct = (n) => (drivers.length ? Math.round((n / drivers.length) * 100) : 0);
  const [city, setCity] = useState("ALL");
  const [q, setQ] = useState(params.get("q") || "");

  useEffect(() => { setQ(params.get("q") || ""); }, [params]);

  const counts = useMemo(() => {
    const c = { ALL: drivers.length };
    drivers.forEach((d) => { c[d.city] = (c[d.city] || 0) + 1; });
    return c;
  }, [drivers]);

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return drivers.filter((d) =>
      (city === "ALL" || d.city === city) &&
      (!s || [d.name, d.driver_id, d.phone, d.vehicle_id].some((v) => v?.toLowerCase().includes(s))));
  }, [drivers, city, q]);

  const onSearch = (v) => { setQ(v); router.replace(v ? `/drivers?q=${encodeURIComponent(v)}` : "/drivers"); };

  return (
    <div>
      <PageHeader title="Drivers" subtitle="All onboarded drivers across Tirupur, Coimbatore, Chennai and Bangalore."
        actions={<Button href="/onboard"><UserPlus className="h-4 w-4" />Onboard driver</Button>} />

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Total drivers" value={loading ? "-" : drivers.length} icon={Users} tone="slate" hint="Across all 4 cities" />
        <StatCard label="With vehicle" value={loading ? "-" : withVehicle} icon={Car} tone="emerald" hint="Ready to drive" progress={pct(withVehicle)} />
        <StatCard label="Awaiting vehicle" value={loading ? "-" : drivers.length - withVehicle} icon={Clock} tone="brand" hint="Need a vehicle assigned" progress={pct(drivers.length - withVehicle)} />
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <CityTabs value={city} onChange={setCity} counts={counts} />
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => onSearch(e.target.value)} placeholder="Filter by name, ID, phone, vehicle"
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
            title={drivers.length ? "No matching drivers" : "No drivers yet"}
            text={drivers.length ? "Try another city or search term." : "Onboard your first driver to see them here."}
            action={!drivers.length && <Button href="/onboard">Onboard driver</Button>} />
        ) : (
          <DriverTable rows={rows} onSelect={(d) => router.push(`/drivers/${d.driver_id}`)} />
        )}
      </Card>

    </div>
  );
}
