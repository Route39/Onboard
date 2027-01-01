"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Camera, X } from "lucide-react";
import { useLazyPhoto } from "@/hooks/useLazyPhoto";
import { getAudit } from "@/services/audits";
import { CITY } from "@/constants/cities";
import { formatKm, formatWhen, missingPhotos, photoCount, photosFor } from "@/lib/audit";

function Photo({ id, label, onOpen }) {
  const { box, url, failed } = useLazyPhoto(id);
  return (
    <button ref={box} type="button" disabled={url === ""} onClick={() => onOpen({ url, label })} aria-label={`Open ${label}`}
      className="flex aspect-square items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-100 text-slate-500">
      {url ? <img src={url} alt="" className="h-full w-full object-cover" /> : failed ? <span className="px-2 text-[12px]">Could not load</span> : <Camera className="h-6 w-6 animate-pulse" />}
    </button>
  );
}

export default function AuditDetail() {
  const { auditId } = useParams();
  const dialog = useRef(null);
  const [state, setState] = useState({ audit: null, error: "" });
  const [open, setOpen] = useState(null);

  useEffect(() => {
    let live = true;
    getAudit(auditId)
      .then((audit) => live && setState({ audit, error: "" }))
      .catch((e) => live && setState({ audit: null, error: e.message }));
    return () => { live = false; };
  }, [auditId]);

  function show(photo) {
    setOpen(photo);
    dialog.current.showModal();
  }

  const { audit: a, error } = state;
  const taken = a ? photosFor(a).filter((f) => a.photos[f.key]) : [];
  const missing = a ? missingPhotos(a) : [];
  const rows = a ? [
    ["Captain number", a.captain_no], ["Captain name", a.captain_name || "Not in Drivers list"],
    ...(a.audit_type ? [["Audit type", a.audit_type], ["Kilometer", formatKm(a.kilometer)]] : [["Shift", a.shift]]), ["City", CITY[a.city] || "-"],
    ["Date", formatWhen(a.created_at)], ["Audit ID", a.audit_id],
  ] : [];

  return (
    <div>
      <Link href="/app/audits" className="-ml-1 inline-flex min-h-11 items-center gap-1.5 text-[15px] font-bold text-primary"><ArrowLeft className="h-5 w-5" />My audits</Link>
      {error && <p role="alert" className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-[14px] text-primary">{error}</p>}
      {a === null && error === "" && <div className="mt-3 h-64 animate-pulse rounded-2xl bg-slate-100" />}
      {a && (
        <>
          <h1 className="mt-1 break-words font-display text-[30px] font-bold text-slate-900">{a.vehicle_no}</h1>
          <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-4 rounded-2xl bg-gradient-to-b from-sky-100 to-green-50 p-5">
            {rows.map(([k, v]) => (
              <div key={k} className="min-w-0">
                <dt className="text-[13px] text-slate-700">{k}</dt>
                <dd className="mt-0.5 break-words text-[15px] font-bold text-slate-900">{v}</dd>
              </div>
            ))}
            {a.remarks && <div className="col-span-2">
              <dt className="text-[13px] text-slate-700">Additional remarks</dt>
              <dd className="mt-0.5 whitespace-pre-wrap break-words text-[15px] font-bold text-slate-900">{a.remarks}</dd>
            </div>}
          </dl>
          {missing.length > 0 && <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-[14px] text-amber-900"><b>No photo:</b> {missing.map((f) => f.label).join(", ")}</p>}

          <div className="mt-6 flex items-baseline justify-between">
            <h2 className="font-display text-[20px] font-bold text-slate-900">Photos</h2>
            <span className="text-[14px] text-slate-600">{photoCount(a)}</span>
          </div>
          <div className="grid grid-cols-2 gap-x-4">
          {taken.map((f) => (
            <section key={f.key} className="mt-3 min-w-0 border-t border-slate-200 pt-3">
              <h3 className="text-[15px] font-bold text-slate-900">{f.label}</h3>
              <div className={`mt-2 grid gap-2 ${a.photos[f.key].length > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
                {a.photos[f.key].map((id, i) => <Photo key={id} id={id} label={a.photos[f.key].length > 1 ? `${f.label} ${i + 1}` : f.label} onOpen={show} />)}
              </div>
            </section>
          ))}
          </div>
        </>
      )}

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
