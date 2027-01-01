"use client";
import { Fragment, useEffect, useRef, useState } from "react";
import { Camera, Search, SlidersHorizontal, X } from "lucide-react";
import { useLazyPhoto } from "@/hooks/useLazyPhoto";
import { myAudits } from "@/services/audits";
import { AUDIT_TYPES } from "@/constants/audit";
import { photosFor } from "@/lib/audit";
import AuditRow from "./AuditRow";

const dayName = (d) => new Date(d).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", weekday: "long", day: "numeric", month: "long" });

const NONE = { q: "", date_from: "", date_to: "", audit_type: "" };
const field = "h-full w-full min-w-0 bg-transparent text-[16px] text-slate-900 outline-none";

const RANGES = [["Any time", null, null], ["Today", 0, 0], ["Yesterday", 1, 1], ["Last 7 days", 6, 0]];
const day = (ago) => new Date(Date.now() - ago * 86400000).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

function Choice({ on, onClick, children }) {
  return <button type="button" aria-pressed={on} onClick={onClick} className={`h-11 min-w-0 rounded-xl border text-[13px] min-[23.4rem]:text-[14px] font-bold ${on ? "border-primary bg-red-50 text-primary" : "border-slate-200 bg-white text-slate-700"}`}>{children}</button>;
}

function Photo({ id, label, onOpen }) {
  const { box, url, failed } = useLazyPhoto(id);
  return (
    <button ref={box} type="button" disabled={url === ""} onClick={() => onOpen({ url, label })} className="min-w-0 text-left">
      <span className="flex aspect-square items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-100 text-slate-500">
        {url ? <img src={url} alt="" className="h-full w-full object-cover" /> : failed ? <span className="px-2 text-[12px]">Could not load</span> : <Camera className="h-6 w-6 animate-pulse" />}
      </span>
      <span className="mt-1.5 block text-[13px] leading-tight text-slate-700">{label}</span>
    </button>
  );
}

export default function MyAudits() {
  const dialog = useRef(null);
  const [open, setOpen] = useState(null);
  const [filters, setFilters] = useState(NONE);
  const sheet = useRef(null);
  const set = (key) => (e) => setFilters((f) => ({ ...f, [key]: e.target.value }));
  const filtered = Object.values(filters).some(Boolean);
  const filterCount = [filters.date_from || filters.date_to, filters.audit_type].filter(Boolean).length;
  function show(photo) {
    setOpen(photo);
    dialog.current.showModal();
  }
  const [state, setState] = useState({ list: null, total: 0, error: "" });
  useEffect(() => {
    let live = true;
    const t = setTimeout(() => {
      myAudits(filters)
        .then((r) => live && setState({ list: r.items, total: r.total, error: "" }))
        .catch((e) => live && setState({ list: [], total: 0, error: e.message }));
    }, 250);
    return () => { live = false; clearTimeout(t); };
  }, [filters]);
  const { list, total, error } = state;
  const days = [];
  (list || []).forEach((a) => {
    const name = dayName(a.created_at);
    if (days.at(-1)?.name === name) days.at(-1).audits.push(a);
    else days.push({ name, audits: [a] });
  });

  return (
    <div>
      <h1 className="font-display text-[28px] font-bold text-slate-900">My audits</h1>
      <div className="mt-4 flex gap-2">
        <label className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
          <input value={filters.q} onChange={set("q")} maxLength={40} aria-label="Search vehicle number" placeholder="Vehicle number" className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-[16px] text-slate-900 outline-none focus:border-slate-400" />
        </label>
        <button type="button" onClick={() => sheet.current.showModal()} className={`flex h-12 shrink-0 items-center gap-2 rounded-xl border px-4 text-[15px] font-bold ${filterCount > 0 ? "border-primary bg-red-50 text-primary" : "border-slate-200 text-slate-900"}`}>
          <SlidersHorizontal className="h-5 w-5" />Filter{filterCount > 0 && ` (${filterCount})`}
        </button>
      </div>
      <dialog ref={sheet} aria-label="Filter audits" onClick={(e) => e.target === e.currentTarget && sheet.current.close()} className="mx-auto mb-0 mt-auto w-full max-w-lg rounded-t-3xl bg-white p-0 text-slate-900 backdrop:bg-black/50">
        <div className="px-5 pb-6 pt-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-[22px] font-bold">Filter</h2>
            <button type="button" onClick={() => sheet.current.close()} aria-label="Close filter" className="-mr-2 flex h-11 w-11 items-center justify-center rounded-full text-slate-600"><X className="h-6 w-6" /></button>
          </div>
          <h3 className="mt-3 text-[15px] font-bold">Date</h3>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {RANGES.map(([label, from, to]) => {
              const dates = from === null ? { date_from: "", date_to: "" } : { date_from: `${day(from)}T00:00`, date_to: `${day(to)}T23:59` };
              return <Choice key={label} on={filters.date_from === dates.date_from && filters.date_to === dates.date_to} onClick={() => setFilters((f) => ({ ...f, ...dates }))}>{label}</Choice>;
            })}
          </div>
          <div className="mt-3 divide-y divide-slate-200 rounded-xl border border-slate-200">
            <label className="flex h-12 items-center gap-3 px-3 text-[14px] text-slate-600"><span className="w-10 shrink-0">From</span><input type="datetime-local" value={filters.date_from} max={filters.date_to || undefined} onChange={set("date_from")} className={field} /></label>
            <label className="flex h-12 items-center gap-3 px-3 text-[14px] text-slate-600"><span className="w-10 shrink-0">To</span><input type="datetime-local" value={filters.date_to} min={filters.date_from || undefined} onChange={set("date_to")} className={field} /></label>
          </div>
          <h3 className="mt-5 text-[15px] font-bold">Audit type</h3>
          <div className="mt-2 grid grid-cols-4 gap-2">
            {["", ...AUDIT_TYPES].map((v) => <Choice key={v} on={filters.audit_type === v} onClick={() => setFilters((f) => ({ ...f, audit_type: v }))}>{v.replace(" Audit", "") || "All"}</Choice>)}
          </div>
          <div className="mt-6 flex gap-3">
            <button type="button" disabled={filterCount === 0} onClick={() => setFilters((f) => ({ ...NONE, q: f.q }))} className="h-12 rounded-xl px-5 text-[16px] font-bold text-slate-700 disabled:text-slate-400">Clear</button>
            <button type="button" onClick={() => sheet.current.close()} className="h-12 flex-1 rounded-xl bg-primary text-[16px] font-bold text-white">{`Show ${total} ${total === 1 ? "audit" : "audits"}`}</button>
          </div>
        </div>
      </dialog>
      <div className="mt-3 flex min-h-6 items-center justify-between gap-3 text-[14px] text-slate-600">
        <p>{list === null ? "Loading..." : total > list.length ? `Showing latest ${list.length} of ${total}` : `${total} ${total === 1 ? "audit" : "audits"}`}</p>
        {filtered && <button type="button" onClick={() => setFilters(NONE)} className="py-1 font-bold text-primary">Clear</button>}
      </div>
      {list === null && <div className="mt-6 h-[120px] animate-pulse rounded-2xl bg-slate-200" />}
      {error && <p role="alert" className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-[14px] text-primary">{error}</p>}
      {list?.length === 0 && error === "" && <p className="mt-6 text-[15px] text-slate-600">{filtered ? "No matching audits. Try another number or filter." : "None yet. Tap Onboard to start your first one."}</p>}
      {days.map((d) => (
        <section key={d.name} className="mt-6">
          <div className="flex items-baseline justify-between">
            <h2 className="text-[15px] font-bold text-slate-900">{d.name}</h2>
            <span className="text-[13px] text-slate-600">{d.audits.length}</span>
          </div>
          <ul className="mt-2">{d.audits.map((a) => (
            <Fragment key={a.audit_id}>
              <AuditRow audit={a} photo />
              <li className="grid grid-cols-2 gap-x-3 gap-y-4 pb-6 pt-1">
                {photosFor(a).flatMap((f) => (a.photos[f.key] || []).map((id, i, all) => <Photo key={id} id={id} label={all.length > 1 ? `${f.label} ${i + 1}` : f.label} onOpen={show} />))}
              </li>
            </Fragment>
          ))}</ul>
        </section>
      ))}
      <dialog ref={dialog} onClose={() => setOpen(null)} aria-label={open?.label} className="m-0 h-dvh max-h-none w-screen max-w-none bg-black text-white">
        {open && (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between gap-3 px-5 py-3">
              <p className="text-[15px] font-bold">{open.label}</p>
              <button type="button" onClick={() => dialog.current.close()} aria-label="Close photo" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15"><X className="h-6 w-6" /></button>
            </div>
            <img src={open.url} alt={open.label} className="min-h-0 w-full flex-1 object-contain" />
          </div>
        )}
      </dialog>
    </div>
  );
}
