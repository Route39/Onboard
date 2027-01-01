import { CITY_TABS } from "@/constants/cities";
import { cn } from "@/lib/utils";

export default function CityTabs({ value, onChange, counts }) {
  return (
    <div className="flex max-w-full gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1">
      {CITY_TABS.map((t) => {
        const active = value === t.key;
        return (
          <button key={t.key} onClick={() => onChange(t.key)}
            className={cn("flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-[13px] font-medium transition",
              active ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-900")}>
            {t.label}
            <span className={cn("rounded-md px-1.5 text-[11px]", active ? "bg-red-50 text-primary" : "bg-slate-200/70 text-slate-500")}>{counts[t.key] || 0}</span>
          </button>
        );
      })}
    </div>
  );
}
