import { CITY, CITY_COLORS } from "@/constants/cities";
import Card from "@/components/ui/Card";
import { cn } from "@/lib/utils";

export default function CityBreakdown({ cities }) {
  return (
    <Card className="p-5 sm:p-6">
      <h2 className="font-display text-[17px] font-bold text-slate-900">Cities</h2>
      <p className="text-[13px] text-slate-500">Drivers and vehicle usage by city</p>
      <div className="mt-5 space-y-5">
        {cities.map((c) => {
          const used = c.vehicles ? Math.round(((c.vehicles - c.free) / c.vehicles) * 100) : 0;
          return (
            <div key={c.code}>
              <div className="flex items-center justify-between gap-3">
                <span className={cn("rounded-full px-2.5 py-1 text-[12px] font-semibold ring-1 ring-inset", CITY_COLORS[c.code])}>{CITY[c.code]}</span>
                <span className="text-right text-[13px] text-slate-500">
                  <b className="text-slate-900">{c.drivers}</b> drivers · <b className="text-slate-900">{c.vehicles}</b> vehicles
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-primary transition-all duration-700" style={{ width: `${used}%` }} />
              </div>
              <div className="mt-1 flex justify-between text-[11px] text-slate-400">
                <span>{used}% vehicles in use</span><span className="font-semibold text-emerald-600">{c.free} free</span>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
