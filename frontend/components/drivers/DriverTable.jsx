import { Car, ChevronRight } from "lucide-react";
import { CITY, CITY_COLORS } from "@/constants/cities";
import { fmtDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import Badge from "@/components/ui/Badge";
import DriverAvatar from "./DriverAvatar";

export default function DriverTable({ rows, onSelect }) {
  return (
    <div className="overflow-x-auto"><table className="w-full text-left">
      <thead>
        <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-widest text-slate-400">
          <th className="px-3 lg:px-4 xl:px-6 py-3.5">Driver</th>
          <th className="hidden px-3 lg:px-4 xl:px-6 py-3.5 md:table-cell">Phone</th>
          <th className="px-3 lg:px-4 xl:px-6 py-3.5">City</th>
          <th className="hidden px-3 lg:px-4 xl:px-6 py-3.5 sm:table-cell">Vehicle</th>
          <th className="hidden px-3 lg:px-4 xl:px-6 py-3.5 lg:table-cell">Onboarded</th>
          <th className="w-10 px-4 py-3.5" />
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100">
        {rows.map((d) => (
          <tr key={d.driver_id} onClick={() => onSelect(d)} className="group cursor-pointer transition hover:bg-red-50/30">
            <td className="px-3 lg:px-4 xl:px-6 py-4">
              <div className="flex items-center gap-3.5">
                <span className={cn("shrink-0 rounded-full p-0.5 ring-2 transition group-hover:scale-105", CITY_COLORS[d.city])}>
                  <DriverAvatar driver={d} size={40} />
                </span>
                <div className="min-w-0">
                  <div className="truncate text-[15px] font-semibold text-slate-900">{d.name}</div>
                  <div className="mt-0.5 font-mono text-[12px] font-semibold text-primary/80">{d.driver_id}</div>
                </div>
              </div>
            </td>
            <td className="hidden px-3 lg:px-4 xl:px-6 py-4 font-mono text-[13px] text-slate-600 md:table-cell">{d.phone}</td>
            <td className="px-3 lg:px-4 xl:px-6 py-4"><span className={cn("rounded-full px-2.5 py-1 text-[12px] font-semibold ring-1 ring-inset", CITY_COLORS[d.city])}>{CITY[d.city]}</span></td>
            <td className="hidden px-3 lg:px-4 xl:px-6 py-4 sm:table-cell">
              {d.vehicle_id
                ? <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 px-2 py-1 font-mono text-[12px] font-semibold text-slate-700 ring-1 ring-inset ring-slate-100"><Car className="h-3.5 w-3.5 text-slate-400" />{d.vehicle_id}</span>
                : <Badge tone="warning" dot>Awaiting vehicle</Badge>}
            </td>
            <td className="hidden px-3 lg:px-4 xl:px-6 py-4 text-[13px] text-slate-500 lg:table-cell">{fmtDate(d.created_at)}</td>
            <td className="px-4 py-4"><ChevronRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-primary" /></td>
          </tr>
        ))}
      </tbody>
    </table></div>
  );
}
