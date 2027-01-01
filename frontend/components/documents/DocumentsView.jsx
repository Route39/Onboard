"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { FolderOpen, Users, CalendarClock, Search, FileText, Loader2 } from "lucide-react";
import { useDrivers } from "@/hooks/useDrivers";
import { useFilePreview } from "@/hooks/useFilePreview";
import { CITY, CITY_COLORS } from "@/constants/cities";
import { DOC_TYPES, DOC_FILTERS, driverDocs } from "@/constants/documents";
import { fmtDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import Card from "@/components/ui/Card";
import Skeleton from "@/components/ui/Skeleton";
import PageHeader from "@/components/ui/PageHeader";
import EmptyState from "@/components/ui/EmptyState";
import FilePreviewModal from "@/components/ui/FilePreviewModal";
import StatCard from "@/components/common/StatCard";
import CityTabs from "@/components/common/CityTabs";
import StatusChips from "@/components/common/StatusChips";
import DriverAvatar from "@/components/drivers/DriverAvatar";

function DocCell({ fileId, label, onOpen }) {
  const { url, type, loading } = useFilePreview(fileId);
  const isImage = type.startsWith("image/");
  return (
    <button onClick={onOpen} title={`View ${label}`}
      className="group flex h-11 w-16 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50 transition hover:border-primary hover:shadow-md">
      {loading && <Loader2 className="h-4 w-4 animate-spin text-slate-300" />}
      {!loading && url && isImage && <img src={url} alt={label} className="h-full w-full object-cover transition group-hover:scale-110" />}
      {!loading && url && !isImage && <FileText className="h-5 w-5 text-slate-400" />}
      {!loading && !url && <span className="text-[11px] text-slate-300">-</span>}
    </button>
  );
}

export default function DocumentsView() {
  const { drivers, loading, error } = useDrivers();
  const [city, setCity] = useState("ALL");
  const [type, setType] = useState("ALL");
  const [q, setQ] = useState("");
  const [preview, setPreview] = useState(null); // { driver, index }

  const counts = useMemo(() => {
    const c = { ALL: drivers.length };
    drivers.forEach((d) => { c[d.city] = (c[d.city] || 0) + 1; });
    return c;
  }, [drivers]);

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return drivers.filter((d) => (city === "ALL" || d.city === city) &&
      (!s || [d.name, d.driver_id, d.phone].some((v) => v?.toLowerCase().includes(s))));
  }, [drivers, city, q]);

  const cols = DOC_TYPES.map((t, i) => ({ ...t, index: i })).filter((t) => type === "ALL" || t.key === type);
  const th = "px-4 py-3 text-left text-[11px] font-bold uppercase tracking-widest text-slate-400";

  return (
    <div>
      <PageHeader title="Documents" subtitle="KYC documents of every onboarded driver, in one place." />

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Total documents" value={loading ? "-" : drivers.length * DOC_TYPES.length} icon={FolderOpen} tone="brand" hint="Aadhaar, PAN and photo" />
        <StatCard label="Drivers" value={loading ? "-" : drivers.length} icon={Users} tone="slate" hint="With complete KYC" />
        <StatCard label="Last uploaded" value={loading ? "-" : drivers[0] ? fmtDate(drivers[0].created_at) : "—"} icon={CalendarClock} tone="emerald" hint={drivers[0] ? `${drivers[0].name} · ${drivers[0].driver_id}` : ""} />
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 max-w-full flex-wrap items-center gap-3">
          <CityTabs value={city} onChange={setCity} counts={counts} />
          <StatusChips options={DOC_FILTERS} value={type} onChange={setType} />
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, ID, phone"
            className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-[13px] text-slate-900 outline-none placeholder:text-slate-400 focus:border-slate-300 focus:ring-4 focus:ring-primary/10" />
        </div>
      </div>

      <div className="mt-5">
        {loading ? (
          <Skeleton className="h-64" />
        ) : error ? (
          <p className="rounded-xl bg-red-50 p-6 text-center text-sm text-primary">{error}</p>
        ) : rows.length === 0 ? (
          <Card><EmptyState icon={FolderOpen} title="No documents found" text="Try another city or search term." /></Card>
        ) : (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-[14px]">
                <thead className="border-b border-slate-100 bg-slate-50/60">
                  <tr>
                    <th className={th}>Driver</th>
                    <th className={th}>City</th>
                    <th className={th}>Phone</th>
                    {cols.map((c) => <th key={c.key} className={th}>{c.short}</th>)}
                    <th className={th}>Onboarded</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((d) => (
                    <tr key={d.driver_id} className="transition hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <Link href={`/drivers/${d.driver_id}`} className="group flex items-center gap-3">
                          <DriverAvatar driver={d} size={36} />
                          <div className="min-w-0">
                            <div className="truncate font-semibold capitalize text-slate-900 group-hover:text-primary">{d.name}</div>
                            <div className="font-mono text-[12px] font-semibold text-primary/80">{d.driver_id}</div>
                          </div>
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        <span className={cn("rounded-full px-2.5 py-1 text-[12px] font-semibold ring-1 ring-inset", CITY_COLORS[d.city])}>{CITY[d.city]}</span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{d.phone || "—"}</td>
                      {cols.map((c) => (
                        <td key={c.key} className="px-4 py-3">
                          <DocCell fileId={d[c.key]} label={c.label} onOpen={() => setPreview({ driver: d, index: c.index })} />
                        </td>
                      ))}
                      <td className="px-4 py-3 text-[13px] text-slate-500">{fmtDate(d.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>

      <FilePreviewModal docs={preview ? driverDocs(preview.driver) : []} index={preview?.index ?? null}
        onChange={(i) => setPreview((p) => ({ ...p, index: i }))} onClose={() => setPreview(null)} filePrefix={preview?.driver.driver_id} />
    </div>
  );
}
