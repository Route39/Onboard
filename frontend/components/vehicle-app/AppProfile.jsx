"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BriefcaseBusiness, LogOut, Mail, MapPin, Phone } from "lucide-react";
import { api } from "@/lib/api";
import { logout } from "@/services/auth";
import { CITY } from "@/constants/cities";

const initials = (name) => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

export default function AppProfile() {
  const router = useRouter();
  const [state, setState] = useState({ me: null, error: "" });
  useEffect(() => {
    api("/api/me").then((me) => setState({ me, error: "" })).catch((e) => setState({ me: null, error: e.message }));
  }, []);

  const { me, error } = state;
  const rows = me ? [
    { icon: Phone, label: "Number", value: me.phone },
    { icon: BriefcaseBusiness, label: "Designation", value: me.designation },
    { icon: Mail, label: "Email", value: me.email },
    { icon: MapPin, label: "City", value: CITY[me.city] },
  ] : [];

  return (
    <div>
      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-[14px] text-primary">{error}</p>}
      {me === null && error === "" && <div className="h-64 animate-pulse rounded-2xl bg-slate-100" />}
      {me && (
        <>
          <div className="-mx-5 -mt-5 bg-gradient-to-b from-sky-100 to-green-50 px-5 pb-8 pt-9 text-center">
            <span className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-primary font-display text-[36px] font-bold text-white ring-4 ring-white">{initials(me.name)}</span>
            <h1 className="mt-4 break-words font-display text-[28px] font-bold leading-tight text-slate-900">{me.name}</h1>
            <p className="mt-1 text-[16px] text-slate-700">{me.designation || "Route39 staff"}</p>
          </div>
          <dl className="mt-3">
            {rows.map((r) => (
              <div key={r.label} className="flex items-center gap-4 border-b border-slate-200 py-4">
                <r.icon className="h-6 w-6 shrink-0 text-slate-500" />
                <div className="min-w-0">
                  <dt className="text-[13px] text-slate-600">{r.label}</dt>
                  <dd className="mt-0.5 break-words text-[17px] font-bold text-slate-900">{r.value || "Not added"}</dd>
                </div>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-[14px] text-slate-600">To change these details, ask your admin.</p>
        </>
      )}
      <button type="button" onClick={() => { logout(); router.replace("/app/login"); }} className="mt-6 flex min-h-14 w-full items-center justify-center gap-2.5 rounded-2xl border border-slate-300 bg-white font-display text-[17px] font-semibold text-slate-900">
        <LogOut className="h-5 w-5" />Log out
      </button>
    </div>
  );
}
