"use client";
import { forwardRef } from "react";
import { useFileUrl } from "@/hooks/useFileUrl";
import { CITY } from "@/constants/cities";
import { fmtDate, initials } from "@/lib/format";

function Row({ label, value, mono, accent }) {
  return (
    <div className="flex items-baseline py-[5px] text-[12px]">
      <span className="w-[78px] shrink-0 font-semibold uppercase tracking-[0.08em] text-black text-[10px]">{label}</span>
      <span className="w-3 shrink-0 text-black">:</span>
      <span className={"truncate font-semibold " + (accent ? "text-[#C62828] " : "text-black ") + (mono ? "font-mono tracking-wide" : "")}>{value}</span>
    </div>
  );
}

const DriverIdCard = forwardRef(function DriverIdCard({ driver }, ref) {
  const photo = useFileUrl(driver.photo_file_id);
  const validTill = new Date(driver.created_at);
  validTill.setFullYear(validTill.getFullYear() + 1);

  return (
    <div ref={ref} className="font-mono flex h-[540px] w-[340px] flex-col overflow-hidden rounded-2xl bg-white shadow-xl shadow-slate-900/15 ring-1 ring-black/10">
      <div className="flex justify-center px-6 pb-4 pt-6">
        <img src="/route39-logo.png" alt="Route39" className="h-[38px] w-auto object-contain mix-blend-multiply" />
      </div>
      <div className="h-[3px] bg-[#C62828]" />
      <div className="h-px bg-slate-900/80" style={{ marginTop: 2 }} />

      <div className="flex flex-1 flex-col items-center px-7 pt-5">
        <div className="rounded-md bg-white p-[3px] ring-1 ring-black">
          {photo
            ? <img src={photo} alt={driver.name} className="h-[118px] w-[96px] rounded-[4px] object-cover" />
            : <div className="flex h-[118px] w-[96px] items-center justify-center rounded-[4px] bg-slate-100 font-display text-3xl font-bold text-black">{initials(driver.name)}</div>}
        </div>

        <div className="mt-3 text-center font-display text-[18px] font-bold uppercase leading-tight tracking-[0.04em] text-black">{driver.name}</div>
        <div className="mt-1 text-[10px] font-bold uppercase tracking-[0.3em] text-[#C62828]">Driver Partner</div>

        <div className="mt-4 w-full border-t border-black pt-2">
          <Row label="ID No." value={driver.driver_id} mono accent />
          <Row label="Phone" value={driver.phone} mono />
          <Row label="Vehicle No." value={driver.vehicle_id || "Not assigned"} mono />
          <Row label="City" value={CITY[driver.city]} mono />
          <Row label="Valid Till" value={fmtDate(validTill)} mono />
        </div>

        <div className="mt-auto flex w-full items-end justify-end pb-4">
          <div className="text-center">
            <div className="h-8 w-[120px] border-b border-black" />
            <div className="mt-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-black">Authorised Signatory</div>
          </div>
        </div>
      </div>

      <div className="flex h-8 items-center justify-center bg-[#C62828]">
        <span className="text-[10px] font-semibold tracking-[0.2em] text-white">WWW.THEROUTE39.COM</span>
      </div>
    </div>
  );
});

export default DriverIdCard;

function BackRow({ label }) {
  return (
    <div className="flex items-end py-[9px] text-[12px]">
      <span className="w-[132px] shrink-0 pb-[2px] text-[10px] font-semibold uppercase tracking-[0.08em] text-black">{label}</span>
      <span className="w-3 shrink-0 pb-[2px] text-black">:</span>
      <span className="h-7 flex-1 border-b border-black" />
    </div>
  );
}

export const DriverIdCardBack = forwardRef(function DriverIdCardBack(_props, ref) {
  return (
    <div ref={ref} className="font-mono flex h-[540px] w-[340px] flex-col overflow-hidden rounded-2xl bg-white shadow-xl shadow-slate-900/15 ring-1 ring-black/10">
      <div className="flex justify-center px-6 pb-4 pt-6">
        <img src="/route39-logo.png" alt="Route39" className="h-[38px] w-auto object-contain mix-blend-multiply" />
      </div>
      <div className="h-[3px] bg-[#C62828]" />
      <div className="h-px bg-slate-900/80" style={{ marginTop: 2 }} />

      <div className="flex flex-1 flex-col px-7 pt-8">
        <BackRow label="Supervisor Name" />
        <BackRow label="Supervisor Number" />
        <div className="mt-6 border-t border-black pt-4 text-[10px] font-bold uppercase tracking-[0.3em] text-[#C62828]">Emergency Contact</div>
        <BackRow label="DRM" />
      </div>

      <div className="flex h-8 items-center justify-center bg-[#C62828]">
        <span className="text-[10px] font-semibold tracking-[0.2em] text-white">WWW.THEROUTE39.COM</span>
      </div>
    </div>
  );
});
