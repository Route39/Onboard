import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export const sectionDone = (f) => ({
  personal: f.name.trim().length > 1 && f.phone.length === 10 && !!f.city,
  kyc: f.pan.length === 10 && f.aadhaar.length === 12 && !!f.pan_doc && !!f.aadhaar_doc,
  photo: !!f.photo,
});

const REQUIRED = ["name", "phone", "city", "pan", "aadhaar", "pan_doc", "aadhaar_doc", "photo"];
const STEPS = [{ key: "personal", label: "Personal" }, { key: "kyc", label: "KYC" }, { key: "photo", label: "Photo" }];

export default function OnboardProgress({ form }) {
  const filled = REQUIRED.filter((k) => (typeof form[k] === "string" ? form[k].trim() : form[k])).length;
  const pct = Math.round((filled / REQUIRED.length) * 100);
  const done = sectionDone(form);

  return (
    <div className="sticky top-[72px] md:top-4 z-20 rounded-2xl border border-slate-100 bg-white/85 p-3.5 sm:p-5 shadow-sm backdrop-blur-xl">
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 flex-1 gap-2 overflow-x-auto sm:flex-wrap">
          {STEPS.map((s, i) => (
            <span key={s.key} className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-semibold ring-1 ring-inset transition",
              done[s.key] ? "bg-emerald-50 text-emerald-700 ring-emerald-100" : "bg-slate-50 text-slate-500 ring-slate-100")}>
              {done[s.key] ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : <span className="text-[11px]">{i + 1}</span>}
              {s.label}
            </span>
          ))}
        </div>
        <div className="font-display text-[22px] font-bold tracking-tight text-slate-900">{pct}<span className="text-[14px] text-slate-400">%</span></div>
      </div>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
        <div className={cn("h-full rounded-full transition-all duration-500", pct === 100 ? "bg-emerald-500" : "bg-gradient-to-r from-primary to-[#E53935]")} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
