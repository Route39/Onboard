"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Camera } from "lucide-react";
import { api } from "@/lib/api";
import { myAudits } from "@/services/audits";
import { AUDIT_PHOTOS } from "@/constants/audit";
import AuditRow from "./AuditRow";
import AutoScene from "./AutoScene";

const day = (d) => new Date(d).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
const hasMissing = (a) => AUDIT_PHOTOS.some((f) => (a.photos[f.key] || []).length === 0);

function greeting() {
  const hour = new Date().getHours();
  return hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
}

function Count({ value, label, warn }) {
  return (
    <div className="min-w-0 rounded-2xl bg-white p-2.5 min-[23.4rem]:p-3">
      <p className={`font-display text-[24px] min-[23.4rem]:text-[28px] font-bold leading-tight ${warn ? "text-amber-700" : "text-slate-900"}`}>{value}</p>
      <p className="text-[13px] text-slate-600">{label}</p>
    </div>
  );
}

export default function AppHomeView() {
  const [name, setName] = useState("");
  const [state, setState] = useState({ items: [], total: 0, loading: true, error: "" });
  useEffect(() => {
    api("/api/me").then((me) => setName(me.name)).catch(() => {});
    myAudits()
      .then((r) => setState({ ...r, loading: false, error: "" }))
      .catch((e) => setState({ items: [], total: 0, loading: false, error: e.message }));
  }, []);

  const { items, total, loading, error } = state;
  const today = items.filter((a) => day(a.created_at) === day(Date.now())).length;
  const missing = items.filter(hasMissing).length;
  const more = total > items.length; // only the latest 50 are loaded, so older ones are not counted
  const show = (n) => (loading || error ? "–" : n);

  return (
    <div className="-mx-5 -mb-32 -mt-5 flex min-h-dvh flex-col bg-slate-100 pb-[calc(92px+env(safe-area-inset-bottom))]">
      <AutoScene small className="pt-20">
        <h1 className="mb-3 break-words px-5 font-display text-[32px] font-bold leading-[1.12] text-slate-900">{greeting()}{name && <>,<br />{name}</>}</h1>
      </AutoScene>

      <div className="flex flex-1 flex-col gap-3.5 px-5 pt-[18px]">
        <Link href="/app/onboard" className="flex min-h-[60px] items-center justify-center gap-2.5 rounded-2xl bg-primary font-display text-[19px] font-semibold text-white">
          <Camera className="h-6 w-6" />Start vehicle audit
        </Link>

        <div className="grid grid-cols-3 gap-2.5">
          <Count value={show(more && today === items.length ? `${today}+` : today)} label="Today" />
          <Count value={show(total)} label="Total" />
          <Count value={show(more ? `${missing}+` : missing)} label="Photos missing" warn={missing > 0} />
        </div>

        <section className="flex-1 rounded-2xl bg-white px-4 pb-2 pt-2">
          <div className="flex min-h-11 items-center justify-between">
            <h2 className="font-display text-[20px] font-bold text-slate-900">Recent</h2>
            {total > 5 && <Link href="/app/audits" className="py-2 text-[14px] font-bold text-primary">See all</Link>}
          </div>
          {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-[14px] text-primary">{error}</p>}
          {loading && <div className="h-16 animate-pulse rounded-xl bg-slate-100" />}
          {loading === false && error === "" && items.length === 0 && <p className="border-t border-slate-200 py-4 text-[15px] text-slate-600">Your audits will show here after you submit the first one.</p>}
          <ul>{items.slice(0, 5).map((a) => <AuditRow key={a.audit_id} audit={a} />)}</ul>
        </section>
      </div>
    </div>
  );
}
