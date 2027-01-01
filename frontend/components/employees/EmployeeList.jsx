import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { CITY } from "@/constants/cities";
import { fmtDate } from "@/lib/format";
import Card from "@/components/ui/Card";
import DriverAvatar from "@/components/drivers/DriverAvatar";

export default function EmployeeList({ title, subtitle, employees, empty, right }) {
  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-[17px] font-bold text-slate-900">{title}</h2>
          <p className="text-[13px] text-slate-500">{subtitle}</p>
        </div>
        {right}
      </div>
      <div className="mt-4 divide-y divide-slate-100">
        {employees.length === 0 && <p className="py-6 text-center text-[13px] text-slate-400">{empty}</p>}
        {employees.map((e) => (
          <Link key={e.employee_id} href={`/employees/${e.employee_id}`} className="group -mx-2 flex items-center gap-3 rounded-xl px-2 py-3 transition hover:bg-slate-50">
            <DriverAvatar driver={e} size={38} />
            <div className="min-w-0 flex-1">
              <div className="truncate text-[14px] font-semibold capitalize text-slate-900">{e.name}</div>
              <div className="text-[12px] text-slate-400"><span className="font-mono font-semibold text-primary/80">{e.employee_id}</span> · {e.designation} · {CITY[e.city]}</div>
            </div>
            <span className="hidden text-[12px] text-slate-400 sm:block">{fmtDate(e.created_at)}</span>
            <ChevronRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-primary" />
          </Link>
        ))}
      </div>
    </Card>
  );
}
