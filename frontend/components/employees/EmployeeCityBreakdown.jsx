import { CITY, CITY_COLORS } from "@/constants/cities";
import Card from "@/components/ui/Card";
import { cn } from "@/lib/utils";

export default function EmployeeCityBreakdown({ cities }) {
  return (
    <Card className="p-5 sm:p-6">
      <h2 className="font-display text-[17px] font-bold text-slate-900">Cities</h2>
      <p className="text-[13px] text-slate-500">Employees and bank details by city</p>
      <div className="mt-5 space-y-5">
        {cities.map((c) => {
          const done = c.count ? Math.round(((c.count - c.pending) / c.count) * 100) : 0;
          return (
            <div key={c.code}>
              <div className="flex items-center justify-between gap-3">
                <span className={cn("rounded-full px-2.5 py-1 text-[12px] font-semibold ring-1 ring-inset", CITY_COLORS[c.code])}>{CITY[c.code]}</span>
                <span className="text-right text-[13px] text-slate-500">
                  <b className="text-slate-900">{c.count}</b> employees · <b className="text-slate-900">{c.depts}</b> departments
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-primary transition-all duration-700" style={{ width: `${done}%` }} />
              </div>
              <div className="mt-1 flex justify-between text-[11px] text-slate-400">
                <span>{done}% bank details done</span><span className="font-semibold text-emerald-600">{c.pending} pending</span>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
