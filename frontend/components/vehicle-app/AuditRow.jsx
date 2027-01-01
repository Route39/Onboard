"use client";
import Link from "next/link";
import { Camera } from "lucide-react";
import { useLazyPhoto } from "@/hooks/useLazyPhoto";
import { missingPhotos, photosFor, typeOf } from "@/lib/audit";
import { cn } from "@/lib/utils";

const time = (d) => new Date(d).toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit" });
const date = (d) => new Date(d).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short" });

function Thumb({ id }) {
  const { box, url } = useLazyPhoto(id);
  return (
    <span ref={box} className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-100 text-slate-500">
      {url ? <img src={url} alt="" className="h-full w-full object-cover" /> : <Camera className="h-5 w-5" />}
    </span>
  );
}

export default function AuditRow({ audit, photo }) {
  const taken = photosFor(audit).filter((f) => audit.photos[f.key]);
  const full = missingPhotos(audit).length === 0;
  return (
    <li className="border-t border-slate-200">
      <Link href={`/app/audits/${audit.audit_id}`} className="flex items-center gap-3 py-3.5">
        {photo && <Thumb id={(audit.photos.front || audit.photos[taken[0].key])[0]} />}
        <span className="min-w-0 flex-1">
          <span className="block truncate font-display text-[18px] font-semibold text-slate-900">{audit.vehicle_no}</span>
          <span className="mt-0.5 block text-[13px] text-slate-600">{typeOf(audit)} · {photo ? "" : `${date(audit.created_at)}, `}{time(audit.created_at)}</span>
        </span>
        <span className={cn("shrink-0 rounded-full px-3 py-1.5 text-[13px] font-bold", full ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-900")}>
          {taken.length} of {photosFor(audit).length}
        </span>
      </Link>
    </li>
  );
}
