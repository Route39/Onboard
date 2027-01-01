import { cn } from "@/lib/utils";

const TONES = {
  slate: { tile: "bg-slate-900 text-white", glow: "bg-slate-400/10", bar: "bg-slate-900", text: "text-slate-900" },
  emerald: { tile: "bg-emerald-500 text-white", glow: "bg-emerald-400/15", bar: "bg-emerald-500", text: "text-emerald-600" },
  brand: { tile: "bg-primary text-white", glow: "bg-primary/10", bar: "bg-primary", text: "text-primary" },
};

export default function StatCard({ label, value, icon: Icon, tone = "slate", hint, progress }) {
  const t = TONES[tone];
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 min-[1200px]:p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-200/60">
      <div className={cn("pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full blur-2xl", t.glow)} />
      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[12px] font-bold uppercase tracking-widest text-slate-400">{label}</div>
          <div className={cn("mt-3 font-display text-[30px] min-[1200px]:text-[40px] font-bold leading-none tracking-[-0.04em]", t.text)}>{value}</div>
          {hint && <div className="mt-2 text-[13px] text-slate-500">{hint}</div>}
        </div>
        {Icon && <span className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl shadow-lg shadow-slate-900/10", t.tile)}><Icon className="h-5 w-5" /></span>}
      </div>
      {progress !== undefined && (
        <div className="relative mt-5">
          <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
            <div className={cn("h-full rounded-full transition-all duration-700", t.bar)} style={{ width: `${progress}%` }} />
          </div>
          <div className="mt-1.5 text-right text-[11px] font-semibold text-slate-400">{progress}%</div>
        </div>
      )}
    </div>
  );
}
