import { cn } from "@/lib/utils";

export default function StatusChips({ options, value, onChange }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((o) => (
        <button key={o.key} onClick={() => onChange(o.key)}
          className={cn("rounded-full border px-3 py-1 text-[12px] font-medium transition",
            value === o.key ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 bg-white text-slate-500 hover:text-slate-900")}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
