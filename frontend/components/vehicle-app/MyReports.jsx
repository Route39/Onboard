"use client";
import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { formatKm, formatWhen } from "@/lib/audit";
import { sentReports } from "@/lib/sentReports";

export default function MyReports() {
  const [list, setList] = useState([]);
  useEffect(() => setList(sentReports()), []);
  return (
    <div>
      <h1 className="font-display text-[28px] font-bold text-slate-900">My reports</h1>
      <p className="mt-1 text-[15px] text-slate-600">{list.length ? "Sent from this phone" : "Reports you send from this phone will show here."}</p>
      <ul className="mt-4 divide-y divide-slate-200">
        {list.map((r) => (
          <li key={r.id} className="flex items-center gap-3 py-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-800"><Check className="h-5 w-5" strokeWidth={3} /></span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[17px] font-bold text-slate-900">{r.type}</span>
              <span className="mt-0.5 block text-[14px] text-slate-600">{r.vehicle} · {formatKm(r.km)}</span>
              <span className="block text-[14px] text-slate-600">{formatWhen(r.at)}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
