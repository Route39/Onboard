"use client";
import { useMemo, useState } from "react";
import { Car, Plus, Search, CircleCheck, UserCheck } from "lucide-react";
import { useVehicles } from "@/hooks/useVehicles";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Skeleton from "@/components/ui/Skeleton";
import PageHeader from "@/components/ui/PageHeader";
import EmptyState from "@/components/ui/EmptyState";
import CityTabs from "@/components/common/CityTabs";
import StatusChips from "@/components/common/StatusChips";
import StatCard from "@/components/common/StatCard";
import VehicleTable from "./VehicleTable";
import AddVehicleModal from "./AddVehicleModal";

const STATUS = [{ key: "ALL", label: "All" }, { key: "FREE", label: "Free" }, { key: "ASSIGNED", label: "Assigned" }];

export default function VehiclesView() {
  const { vehicles, loading, error, reload } = useVehicles();
  const [city, setCity] = useState("ALL");
  const [status, setStatus] = useState("ALL");
  const [q, setQ] = useState("");
  const [adding, setAdding] = useState(false);

  const counts = useMemo(() => {
    const c = { ALL: vehicles.length };
    vehicles.forEach((v) => { c[v.city] = (c[v.city] || 0) + 1; });
    return c;
  }, [vehicles]);

  const free = vehicles.filter((v) => !v.assigned_driver).length;
  const pct = (n) => (vehicles.length ? Math.round((n / vehicles.length) * 100) : 0);

  const rows = useMemo(() => {
    const s = q.trim().toUpperCase().replace(/\s/g, "");
    return vehicles.filter((v) =>
      (city === "ALL" || v.city === city) &&
      (status === "ALL" || (status === "FREE" ? !v.assigned_driver : !!v.assigned_driver)) &&
      (!s || [v.reg_no, v.vehicle_code, v.vin, v.assigned_driver].some((x) => x?.includes(s))));
  }, [vehicles, city, status, q]);

  return (
    <div>
      <PageHeader title="Vehicles" subtitle="EV autos across all cities and their driver assignments."
        actions={<Button onClick={() => setAdding(true)}><Plus className="h-3.5 w-3.5" strokeWidth={2.4} />Add vehicle</Button>} />

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Total vehicles" value={loading ? "-" : vehicles.length} icon={Car} tone="slate" hint="Across all 4 cities" />
        <StatCard label="Free" value={loading ? "-" : free} icon={CircleCheck} tone="emerald" hint="Ready to assign" progress={pct(free)} />
        <StatCard label="Assigned" value={loading ? "-" : vehicles.length - free} icon={UserCheck} tone="brand" hint="On the road with a driver" progress={pct(vehicles.length - free)} />
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 max-w-full flex-wrap items-center gap-3">
          <CityTabs value={city} onChange={setCity} counts={counts} />
          <StatusChips options={STATUS} value={status} onChange={setStatus} />
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search reg no, vehicle ID, VIN, driver"
            className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-[13px] text-slate-900 outline-none placeholder:text-slate-400 focus:border-slate-300 focus:ring-4 focus:ring-primary/10" />
        </div>
      </div>

      <Card className="mt-4 overflow-hidden">
        {loading ? (
          <div className="space-y-3 p-6">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-12" />)}</div>
        ) : error ? (
          <p className="p-10 text-center text-sm text-primary">{error}</p>
        ) : rows.length === 0 ? (
          <EmptyState icon={Car}
            title={vehicles.length ? "No matching vehicles" : "No vehicles yet"}
            text={vehicles.length ? "Try another city, status or search." : "Add your first EV auto to start assigning drivers."}
            action={!vehicles.length && <Button onClick={() => setAdding(true)}>Add vehicle</Button>} />
        ) : (
          <VehicleTable rows={rows} />
        )}
      </Card>

      <AddVehicleModal open={adding} onClose={() => setAdding(false)} onCreated={reload} />
    </div>
  );
}
