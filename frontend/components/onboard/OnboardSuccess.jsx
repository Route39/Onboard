"use client";
import { useRef, useState } from "react";
import { CheckCircle2, Download, Printer, UserPlus, Users } from "lucide-react";
import Button from "@/components/ui/Button";
import DriverIdCard from "@/components/drivers/DriverIdCard";
import { downloadIdCard, printIdCard } from "@/lib/idcard";
import { CITY } from "@/constants/cities";

export default function OnboardSuccess({ driver, onReset }) {
  const cardRef = useRef(null);
  const [busy, setBusy] = useState("");

  const run = (kind, fn) => async () => {
    setBusy(kind);
    try { await fn(cardRef.current, driver.driver_id); }
    catch (e) { console.error("ID card error:", e); alert("Could not generate the ID card: " + (e?.message || e?.type || "unknown error")); }
    finally { setBusy(""); }
  };

  return (
    <div className="fade-up mx-auto grid grid-cols-1 max-w-5xl items-center gap-10 py-6 lg:grid-cols-[1fr_auto]">
      <div>
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500 shadow-lg shadow-emerald-500/30">
          <CheckCircle2 className="h-7 w-7 text-white" />
        </span>
        <h1 className="mt-6 font-display text-[28px] sm:text-[36px] font-bold leading-tight tracking-[-0.03em] text-slate-900">Driver onboarded</h1>
        <p className="mt-2 max-w-md text-[16px] text-slate-500">
          {driver.name} is now registered in {CITY[driver.city]}. Their ID card is ready to download or print.
        </p>

        <div className="mt-8 inline-flex flex-col rounded-2xl border border-red-100 bg-gradient-to-br from-red-50 to-white px-6 py-4">
          <span className="text-[11px] font-bold uppercase tracking-widest text-primary/70">Driver ID</span>
          <span className="mt-1 font-mono text-[30px] font-bold tracking-wider text-primary">{driver.driver_id}</span>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Button size="lg" onClick={run("download", downloadIdCard)} disabled={!!busy}>
            <Download className="h-4 w-4" />{busy === "download" ? "Preparing..." : "Download ID card"}
          </Button>
          <Button size="lg" variant="secondary" onClick={run("print", printIdCard)} disabled={!!busy}>
            <Printer className="h-4 w-4" />{busy === "print" ? "Preparing..." : "Print"}
          </Button>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <Button variant="ghost" onClick={onReset}><UserPlus className="h-4 w-4" />Onboard another</Button>
          <Button variant="ghost" href="/drivers"><Users className="h-4 w-4" />View all drivers</Button>
        </div>
      </div>

      <div className="flex max-sm:overflow-x-auto max-[23.4rem]:justify-center">
        <div className="mx-auto max-[23.4rem]:-mx-[27.2px] max-[23.4rem]:origin-top max-[23.4rem]:scale-[.84] max-[23.4rem]:-mb-[86px] sm:rotate-[-2deg] transition hover:rotate-0">
          <DriverIdCard ref={cardRef} driver={driver} />
        </div>
      </div>
    </div>
  );
}
