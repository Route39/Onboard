import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export default function FormSection({ step, title, subtitle, done, children }) {
  return (
    <div className={cn("relative rounded-2xl border bg-white p-5 sm:p-6 shadow-sm transition hover:shadow-md lg:p-8",
      done ? "border-emerald-100" : "border-slate-100")}>
      <span className={cn("absolute inset-y-6 left-0 w-1 rounded-r-full", done ? "bg-emerald-500" : "bg-gradient-to-b from-primary to-[#E53935]")} />
      <div className="flex items-start gap-4">
        <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-display text-[15px] font-bold text-white shadow-lg transition",
          done ? "bg-emerald-500 shadow-emerald-500/30" : "bg-gradient-to-br from-primary to-[#9F1D1A] shadow-primary/30")}>
          {done ? <Check className="h-5 w-5" strokeWidth={3} /> : step}
        </span>
        <div className="min-w-0">
          <h2 className="font-display text-[19px] font-bold tracking-[-0.02em] text-slate-900">{title}</h2>
          {subtitle && <p className="mt-0.5 text-[14px] text-slate-500">{subtitle}</p>}
        </div>
      </div>
      <div className="mt-7">{children}</div>
    </div>
  );
}
