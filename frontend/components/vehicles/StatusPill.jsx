import { cn } from "@/lib/utils";

const TONES = {
  expired: "bg-red-50 text-red-700 ring-red-100",
  missing: "bg-red-50 text-red-700 ring-red-100",
  expiring: "bg-amber-50 text-amber-700 ring-amber-100",
  valid: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  none: "bg-slate-50 text-slate-500 ring-slate-200",
};

export default function StatusPill({ status }) {
  return <span className={cn("inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-[12px] font-semibold ring-1 ring-inset", TONES[status.key])}>{status.label}</span>;
}
