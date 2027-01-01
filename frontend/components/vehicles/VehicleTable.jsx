import Link from "next/link";
import { Car, ArrowUpRight } from "lucide-react";
import { CITY, CITY_COLORS } from "@/constants/cities";
import Badge from "@/components/ui/Badge";
import { cn } from "@/lib/utils";

export default function VehicleTable({ rows }) {
  return (
    <div className="overflow-x-auto"><table className="w-full text-left">
      <thead>
        <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-widest text-slate-400">
          <th className="px-3 lg:px-4 xl:px-6 py-3.5">Vehicle</th>
          <th className="hidden px-3 lg:px-4 xl:px-6 py-3.5 md:table-cell">VIN</th>
          <th className="px-3 lg:px-4 xl:px-6 py-3.5">City</th>
          <th className="px-3 lg:px-4 xl:px-6 py-3.5">Status</th>
          <th className="hidden px-3 lg:px-4 xl:px-6 py-3.5 sm:table-cell">Assigned driver</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100">
        {rows.map((v) => (
          <tr key={v.reg_no} className="group transition hover:bg-red-50/30">
            <td className="px-3 lg:px-4 xl:px-6 py-4">
              <div className="flex items-center gap-3.5">
                <span className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset transition group-hover:scale-105", CITY_COLORS[v.city])}>
                  <Car className="h-5 w-5" />
                </span>
                <div>
                  <Link href={`/vehicles/${encodeURIComponent(v.reg_no)}`} className="font-mono text-[15px] font-bold tracking-wide text-slate-900 hover:text-primary">{v.reg_no}</Link>
                  <div className={cn("mt-0.5 font-mono text-[12px]", v.vehicle_code ? "text-slate-500" : "italic text-slate-300")}>{v.vehicle_code || "No vehicle ID"}</div>
                </div>
              </div>
            </td>
            <td className="hidden px-3 lg:px-4 xl:px-6 py-4 md:table-cell">
              {v.vin ? <span className="rounded-lg bg-slate-50 px-2 py-1 font-mono text-[12px] tracking-wider text-slate-600 ring-1 ring-inset ring-slate-100">{v.vin}</span> : <span className="text-slate-300">-</span>}
            </td>
            <td className="px-3 lg:px-4 xl:px-6 py-4"><span className={cn("rounded-full px-2.5 py-1 text-[12px] font-semibold ring-1 ring-inset", CITY_COLORS[v.city])}>{CITY[v.city]}</span></td>
            <td className="px-3 lg:px-4 xl:px-6 py-4">{v.assigned_driver ? <Badge tone="brand" dot>Assigned</Badge> : <Badge tone="success" dot>Free</Badge>}</td>
            <td className="hidden px-3 lg:px-4 xl:px-6 py-4 sm:table-cell">
              {v.assigned_driver
                ? <span className="inline-flex items-center gap-1 font-mono text-[13px] font-semibold text-slate-700">{v.assigned_driver}<ArrowUpRight className="h-3.5 w-3.5 text-slate-300" /></span>
                : <span className="text-[13px] text-slate-300">Not assigned</span>}
            </td>
          </tr>
        ))}
      </tbody>
    </table></div>
  );
}
