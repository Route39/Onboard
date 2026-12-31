"use client";
import { useEffect, useState } from "react";
import { myVehicles } from "@/services/vehicleApp";
import { CITY } from "@/constants/cities";

const when = (d) => new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

export default function MyVehicles() {
  const [state, setState] = useState({ list: null, error: "" });
  useEffect(() => {
    myVehicles().then((list) => setState({ list, error: "" })).catch((e) => setState({ list: [], error: e.message }));
  }, []);
  const { list, error } = state;

  return (
    <div>
      <h1 className="font-display text-[24px] font-bold text-slate-900">My vehicles</h1>
      <p className="mt-1 text-[14px] text-slate-600">Vehicles you onboarded, newest first.</p>
      {list === null && <p className="mt-8 text-[14px] text-slate-600">Loading...</p>}
      {error && <p role="alert" className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-[14px] text-primary">{error}</p>}
      {list?.length === 0 && error === "" && <p className="mt-8 text-[15px] text-slate-600">None yet. Tap Onboard to add your first vehicle.</p>}
      <ul className="mt-5 space-y-3">
        {(list || []).map((v) => (
          <li key={v.reg_no} className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-[16px] font-bold text-slate-900">{v.reg_no}</span>
              <span className="font-mono text-[13px] text-slate-600">{v.vehicle_code}</span>
            </div>
            <p className="mt-1 text-[14px] text-slate-600">{v.model} · {CITY[v.city]} · {when(v.onboarded_at)}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
