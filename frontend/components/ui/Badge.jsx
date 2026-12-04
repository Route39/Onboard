import { cn } from "@/lib/utils";

const TONES = {
  neutral: { box: "bg-slate-100 text-slate-600 ring-slate-200/60", dot: "bg-slate-400" },
  brand: { box: "bg-red-50 text-primary ring-red-100", dot: "bg-primary" },
  success: { box: "bg-emerald-50 text-emerald-700 ring-emerald-100", dot: "bg-emerald-500" },
  warning: { box: "bg-amber-50 text-amber-700 ring-amber-100", dot: "bg-amber-500" },
};

export default function Badge({ tone = "neutral", dot, mono, className, children }) {
  const t = TONES[tone];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-semibold ring-1 ring-inset", t.box, mono && "font-mono", className)}>
      {dot && <span className={cn("h-1.5 w-1.5 rounded-full", t.dot)} />}
      {children}
    </span>
  );
}
