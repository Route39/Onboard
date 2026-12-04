"use client";
import { forwardRef } from "react";
import { useFileUrl } from "@/hooks/useFileUrl";
import { CITY } from "@/constants/cities";
import { fmtDate, initials } from "@/lib/format";

function Row({ label, value, mono, accent }) {
  return (
    <div className="flex items-baseline py-[5px] text-[12px]">
      <span className="w-[78px] shrink-0 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">{label}</span>
      <span className="w-3 shrink-0 text-slate-400">:</span>
      <span className={"truncate font-semibold " + (accent ? "text-[#C62828] " : "text-slate-900 ") + (mono ? "font-mono tracking-wide" : "")}>{value}</span>
    </div>
  );
}

function Shell({ innerRef, children }) {
  return (
    <div ref={innerRef} className="flex h-[540px] w-[340px] flex-col overflow-hidden rounded-2xl bg-white shadow-xl shadow-slate-900/15 ring-1 ring-black/10">
      <div className="flex justify-center px-6 pb-4 pt-6">
        <img src="/route39-logo.png" alt="Route39" className="h-[38px] w-auto object-contain mix-blend-multiply" />
      </div>
      <div className="h-[3px] bg-[#C62828]" />
      <div className="h-px bg-slate-900/80" style={{ marginTop: 2 }} />
      {children}
      <div className="flex h-8 items-center justify-center bg-[#C62828]">
        <span className="text-[10px] font-semibold tracking-[0.2em] text-white">WWW.THEROUTE39.COM</span>
      </div>
    </div>
  );
}

const EmployeeIdCard = forwardRef(function EmployeeIdCard({ employee: e }, ref) {
  const photo = useFileUrl(e.photo_file_id);
  const validTill = new Date(e.created_at);
  validTill.setFullYear(validTill.getFullYear() + 1);
  return (
    <Shell innerRef={ref}>
      <div className="flex flex-1 flex-col items-center px-7 pt-5">
        <div className="rounded-md bg-white p-[3px] ring-1 ring-slate-300">
          {photo
            ? <img src={photo} alt={e.name} className="h-[118px] w-[96px] rounded-[4px] object-cover" />
            : <div className="flex h-[118px] w-[96px] items-center justify-center rounded-[4px] bg-slate-100 font-display text-3xl font-bold text-slate-500">{initials(e.name)}</div>}
        </div>
        <div className="mt-3 text-center font-display text-[18px] font-bold uppercase leading-tight tracking-[0.04em] text-slate-900">{e.name}</div>
        <div className="mt-1 text-center text-[10px] font-bold uppercase tracking-[0.3em] text-[#C62828]">{e.designation}</div>
        <div className="mt-4 w-full border-t border-slate-200 pt-2">
          <Row label="ID No." value={e.employee_id} mono accent />
          <Row label="Phone" value={e.phone} mono />
          <Row label="Department" value={e.department} />
          <Row label="City" value={CITY[e.city]} />
          <Row label="Valid Till" value={fmtDate(validTill)} />
        </div>
        <div className="mt-auto flex w-full items-end justify-end pb-4">
          <div className="text-center">
            <div className="h-8 w-[120px] border-b border-slate-400" />
            <div className="mt-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-slate-500">Authorised Signatory</div>
          </div>
        </div>
      </div>
    </Shell>
  );
});
export default EmployeeIdCard;

function BackRow({ label, value }) {
  return (
    <div className="flex items-end py-[7px] text-[12px]">
      <span className="w-[100px] shrink-0 pb-[2px] text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">{label}</span>
      <span className="w-3 shrink-0 pb-[2px] text-slate-400">:</span>
      <span className="min-h-[22px] flex-1 truncate border-b border-slate-300 pb-[2px] font-semibold text-slate-900">{value || ""}</span>
    </div>
  );
}

export const EmployeeIdCardBack = forwardRef(function EmployeeIdCardBack({ employee: e }, ref) {
  return (
    <Shell innerRef={ref}>
      <div className="flex flex-1 flex-col px-7 pt-7">
        <div className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#C62828]">Emergency Contact</div>
        <BackRow label="Name" value={e.emergency_name} />
        <BackRow label="Relation" value={e.emergency_relation} />
        <BackRow label="Phone" value={e.emergency_phone} />
        <div className="mt-6 border-t border-slate-200 pt-4 text-[10px] font-bold uppercase tracking-[0.3em] text-[#C62828]">Employee</div>
        <BackRow label="Blood Group" />
        <BackRow label="Joined" value={e.joining_date ? fmtDate(e.joining_date) : ""} />
        <p className="mt-auto pb-5 text-center text-[10px] leading-relaxed text-slate-500">
          This card is the property of Route39.<br />If found, please return to the nearest Route39 office.
        </p>
      </div>
    </Shell>
  );
});
