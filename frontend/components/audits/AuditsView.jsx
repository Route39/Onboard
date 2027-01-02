"use client";
import { Fragment, useEffect, useState } from "react";
import Link from "next/link";
import { ClipboardCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { listAudits } from "@/services/audits";
import { openFile } from "@/services/files";
import { useLazyPhoto } from "@/hooks/useLazyPhoto";
import { AUDIT_TYPES } from "@/constants/audit";
import { CITY, CITY_OPTIONS } from "@/constants/cities";
import { formatKm, formatWhen, photoCount, photosFor, typeOf } from "@/lib/audit";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Skeleton from "@/components/ui/Skeleton";
import PageHeader from "@/components/ui/PageHeader";
import EmptyState from "@/components/ui/EmptyState";

const NONE = { date_from: "", date_to: "", audit_type: "", city: "", q: "" };
const field = "h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-[14px] text-slate-900 outline-none focus:border-slate-400 focus:ring-4 focus:ring-primary/10";

function Filter({ label, children }) {
  return <label className="block min-w-0 text-[12px] font-semibold text-slate-600">{label}<span className="mt-1 block font-normal">{children}</span></label>;
}

function Thumb({ id, label }) {
  const { box, url, failed } = useLazyPhoto(id);
  return (
    <button ref={box} type="button" onClick={() => openFile(id)} title={label} className="w-28 overflow-hidden rounded-xl border border-slate-200 bg-white text-left hover:border-slate-400">
      {url ? <img src={url} alt={label} className="h-24 w-full object-cover" /> : <span className={`flex h-24 items-center justify-center bg-slate-100 text-[12px] text-slate-500 ${failed ? "" : "animate-pulse"}`}>{failed ? "Could not load" : ""}</span>}
      <span className="block px-2 py-1.5 text-[12px] leading-tight text-slate-600">{label}</span>
    </button>
  );
}

export default function AuditsView() {
  const router = useRouter();
  const [filters, setFilters] = useState(NONE);
  const [data, setData] = useState({ items: [], total: 0, loading: true, error: "" });
  const [more, setMore] = useState(false);
  const set = (key) => (e) => setFilters((f) => ({ ...f, [key]: e.target.value }));
  const filtered = Object.values(filters).some(Boolean);

  useEffect(() => {
    let live = true;
    const t = setTimeout(() => {
      listAudits(filters)
        .then((r) => live && setData({ ...r, loading: false, error: "" }))
        .catch((e) => live && setData({ items: [], total: 0, loading: false, error: e.message }));
    }, 250);
    return () => { live = false; clearTimeout(t); };
  }, [filters]);

  // Shows new reports without a page refresh: every 15 seconds, and when this tab is opened again
  useEffect(() => {
    let live = true;
    const refresh = () => {
      if (document.visibilityState === "hidden") return;
      listAudits(filters)
        .then((r) => {
          const latest = new Set(r.items.map((a) => a.audit_id));
          if (live) setData((d) => ({ total: r.total, loading: false, error: "", items: [...r.items, ...d.items.filter((a) => latest.has(a.audit_id) === false)] }));
        })
        .catch(() => {});
    };
    const t = setInterval(refresh, 15000);
    document.addEventListener("visibilitychange", refresh);
    return () => { live = false; clearInterval(t); document.removeEventListener("visibilitychange", refresh); };
  }, [filters]);

  async function loadMore() {
    setMore(true);
    try {
      const r = await listAudits({ ...filters, skip: data.items.length });
      setData((d) => ({ ...d, total: r.total, items: [...d.items, ...r.items.filter((a) => d.items.every((b) => b.audit_id !== a.audit_id))] }));
    } catch (e) {
      setData((d) => ({ ...d, error: e.message }));
    } finally {
      setMore(false);
    }
  }

  return (
    <div>
      <PageHeader title="Daily Reports" subtitle="Check-in and check-out reports sent by drivers." />
      <Card className="mt-6 p-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Filter label="From date and time"><input type="datetime-local" value={filters.date_from} max={filters.date_to || undefined} onChange={set("date_from")} className={field} /></Filter>
          <Filter label="To date and time"><input type="datetime-local" value={filters.date_to} min={filters.date_from || undefined} onChange={set("date_to")} className={field} /></Filter>
          <Filter label="Audit type">
            <select value={filters.audit_type} onChange={set("audit_type")} className={field}><option value="">All types</option>{AUDIT_TYPES.map((s) => <option key={s}>{s}</option>)}</select>
          </Filter>
          <Filter label="City">
            <select value={filters.city} onChange={set("city")} className={field}><option value="">All cities</option>{CITY_OPTIONS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}</select>
          </Filter>
          <Filter label="Search"><input value={filters.q} onChange={set("q")} maxLength={40} placeholder="Vehicle, captain or audit ID" className={field} /></Filter>
        </div>
        <div className="mt-4 flex items-center justify-between text-[14px] text-slate-600">
          <span>{data.loading ? "Loading..." : `${data.total} ${data.total === 1 ? "audit" : "audits"}`}</span>
          {filtered && <button type="button" onClick={() => setFilters(NONE)} className="font-semibold text-primary hover:underline">Clear filters</button>}
        </div>
      </Card>

      <Card className="mt-4 overflow-hidden">
        {data.error && <p role="alert" className="p-6 text-[14px] text-primary">{data.error}</p>}
        {data.loading ? <div className="p-6"><Skeleton className="h-40" /></div>
          : data.items.length === 0 ? (data.error ? null : <EmptyState icon={ClipboardCheck} title={filtered ? "No matching audits" : "No audits yet"} text={filtered ? "Try other filters." : "Audits submitted from the app will appear here."} />)
          : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-[14px]">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[12px] font-bold text-slate-600">
                    <th className="px-4 xl:px-6 py-3.5">Vehicle</th><th className="px-4 xl:px-6 py-3.5">Date</th><th className="px-4 xl:px-6 py-3.5">Audit type</th><th className="px-4 xl:px-6 py-3.5">Kilometer</th><th className="px-4 xl:px-6 py-3.5">Captain</th><th className="px-4 xl:px-6 py-3.5">City</th><th className="px-4 xl:px-6 py-3.5">Photos</th><th className="px-4 xl:px-6 py-3.5">Submitted by</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {data.items.map((a) => (
                    <Fragment key={a.audit_id}>
                    <tr onClick={(e) => { if (!e.target.closest("a")) router.push(`/audit/daily-reports/${a.audit_id}`); }} className="cursor-pointer hover:bg-red-50/30">
                      <td className="px-4 xl:px-6 py-4"><Link href={`/audit/daily-reports/${a.audit_id}`} className="font-mono text-[15px] font-bold text-slate-900 hover:text-primary">{a.vehicle_no}</Link><div className="font-mono text-[12px] text-slate-500">{a.audit_id}</div></td>
                      <td className="whitespace-nowrap px-4 xl:px-6 py-4">{formatWhen(a.created_at)}</td>
                      <td className="px-4 xl:px-6 py-4">{typeOf(a)}</td>
                      <td className="whitespace-nowrap px-4 xl:px-6 py-4">{formatKm(a.kilometer)}</td>
                      <td className="px-4 xl:px-6 py-4">{a.captain_name && <div>{a.captain_name}</div>}<div className="font-mono text-[13px]">{a.captain_no}</div></td>
                      <td className="px-4 xl:px-6 py-4">{CITY[a.city] || "-"}</td>
                      <td className="px-4 xl:px-6 py-4">{photoCount(a)}</td>
                      <td className="px-4 xl:px-6 py-4">{a.submitted_by}</td>
                    </tr>
                    <tr>
                      <td colSpan={8} className="px-4 xl:px-6 py-4">
                        <div className="sticky left-4 flex max-w-[calc(100vw-80px)] flex-wrap gap-3 md:max-w-[calc(100vw-165px)] lg:max-w-[calc(100vw-180px)] min-[1200px]:static min-[1200px]:max-w-none">
                          {photosFor(a).flatMap((f) => (a.photos[f.key] || []).map((id, i, all) => <Thumb key={id} id={id} label={all.length > 1 ? `${f.label} ${i + 1}` : f.label} />))}
                        </div>
                      </td>
                    </tr>
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        {data.items.length > 0 && data.items.length < data.total && (
          <div className="flex justify-center border-t border-slate-100 p-4"><Button type="button" variant="secondary" disabled={more} onClick={loadMore}>{more ? "Loading..." : "Load more"}</Button></div>
        )}
      </Card>
    </div>
  );
}
