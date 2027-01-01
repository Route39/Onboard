"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Phone, MapPin, Briefcase, Building2, CalendarDays, CalendarCheck, CreditCard, Fingerprint, Eye, EyeOff, Landmark, PhoneCall, Download, Printer } from "lucide-react";
import { useEmployee } from "@/hooks/useEmployee";
import { CITY, CITY_COLORS } from "@/constants/cities";
import { fmtDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import Skeleton from "@/components/ui/Skeleton";
import FilePreviewModal from "@/components/ui/FilePreviewModal";
import DriverAvatar from "@/components/drivers/DriverAvatar";
import DocumentTile from "@/components/drivers/DocumentTile";
import Button from "@/components/ui/Button";
import { downloadIdCard, printIdCard } from "@/lib/idcard";
import EmployeeIdCard, { EmployeeIdCardBack } from "./EmployeeIdCard";

const DOCS = [
  { key: "aadhaar_file_id", label: "Aadhaar card" },
  { key: "pan_file_id", label: "PAN card" },
  { key: "photo_file_id", label: "Employee photo" },
];
const fmtAadhaar = (a) => (a || "").replace(/(\d{4})(?=\d)/g, "$1 ");
const maskAcc = (a) => (a ? "•••• " + a.slice(-4) : "");

function Info({ icon: Icon, label, children }) {
  return (
    <div className="flex items-start gap-3.5 rounded-xl p-3 transition hover:bg-slate-50">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-primary"><Icon className="h-[18px] w-[18px]" /></span>
      <div className="min-w-0 flex-1">
        <div className="text-[11px] font-bold uppercase tracking-widest text-slate-400">{label}</div>
        <div className="mt-0.5 text-[15px] font-semibold text-slate-900">{children}</div>
      </div>
    </div>
  );
}

function Toggle({ shown, onClick }) {
  return (
    <button onClick={onClick} title={shown ? "Hide" : "Show"} className="rounded-lg p-1 text-slate-400 transition hover:bg-red-50 hover:text-primary">
      {shown ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
    </button>
  );
}

export default function EmployeeDetailView() {
  const { employeeId } = useParams();
  const { employee: e, loading, error } = useEmployee(employeeId);
  const [showAadhaar, setShowAadhaar] = useState(false);
  const [showAcc, setShowAcc] = useState(false);
  const [preview, setPreview] = useState(null);
  const cardRef = useRef(null);
  const backRef = useRef(null);
  const [busy, setBusy] = useState("");

  if (loading) return <div className="space-y-4"><Skeleton className="h-28" /><Skeleton className="h-96" /></div>;
  if (error || !e) return (
    <div className="py-20 text-center">
      <p className="text-primary">{error || "Employee not found"}</p>
      <Link href="/employees" className="mt-4 inline-block text-sm font-semibold text-slate-600 hover:text-primary">← Back to employees</Link>
    </div>
  );

  const docs = DOCS.map((d) => ({ label: d.label, id: e[d.key] }));
  const pending = <span className="text-amber-600">Pending</span>;
  const run = (kind, fn) => async () => {
    setBusy(kind);
    try { await fn([cardRef.current, backRef.current], e.employee_id); }
    catch (err) { console.error("ID card error:", err); alert("Could not generate the ID card: " + (err?.message || "unknown error")); }
    finally { setBusy(""); }
  };

  return (
    <div>
      <Link href="/employees" className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-500 transition hover:text-primary">
        <ArrowLeft className="h-4 w-4" />All employees
      </Link>

      <div className="mt-4 flex flex-wrap items-center gap-5">
        <span className={cn("shrink-0 rounded-[22px] p-1 ring-2", CITY_COLORS[e.city])}><DriverAvatar driver={e} size={76} /></span>
        <div className="min-w-0 grow basis-40">
          <h1 className="break-words font-display text-[24px] sm:text-[32px] font-bold leading-tight tracking-[-0.03em] text-slate-900">{e.name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-red-50 px-3 py-1 font-mono text-[13px] font-bold tracking-wider text-primary ring-1 ring-red-100">{e.employee_id}</span>
            <span className={cn("rounded-full px-3 py-1 text-[12px] font-semibold ring-1 ring-inset", CITY_COLORS[e.city])}>{CITY[e.city]}</span>
            <span className="rounded-full bg-slate-50 px-3 py-1 text-[12px] font-semibold text-slate-600 ring-1 ring-inset ring-slate-100">{e.designation} · {e.department}</span>
            <span className="text-[13px] text-slate-400">Onboarded {fmtDate(e.created_at)}</span>
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 xl:grid-cols-[1fr_380px]">
        <div className="space-y-6">
        <section className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
          <h2 className="px-3 pt-2 font-display text-[12px] font-bold uppercase tracking-widest text-slate-400">Details</h2>
          <div className="mt-2 grid grid-cols-1 gap-1 sm:grid-cols-2">
            <Info icon={Phone} label="Phone"><span className="font-mono">{e.phone}</span></Info>
            <Info icon={MapPin} label="City">{CITY[e.city]}</Info>
            <Info icon={Briefcase} label="Designation">{e.designation}</Info>
            <Info icon={Building2} label="Department">{e.department}</Info>
            <Info icon={CalendarCheck} label="Date of joining">{e.joining_date ? fmtDate(e.joining_date) : pending}</Info>
            <Info icon={CalendarDays} label="Onboarded">{fmtDate(e.created_at)}</Info>
            <Info icon={CreditCard} label="PAN"><span className="font-mono tracking-wide">{e.pan}</span></Info>
            <Info icon={Fingerprint} label="Aadhaar">
              <span className="flex items-center gap-2">
                <span className="font-mono tracking-wide">{showAadhaar ? fmtAadhaar(e.aadhaar) : e.aadhaar_masked}</span>
                <Toggle shown={showAadhaar} onClick={() => setShowAadhaar((s) => !s)} />
              </span>
            </Info>
            <Info icon={PhoneCall} label="Emergency contact">
              {e.emergency_name ? <span>{e.emergency_name}{e.emergency_relation ? ` (${e.emergency_relation})` : ""} · <span className="font-mono">{e.emergency_phone}</span></span> : pending}
            </Info>
            <Info icon={Landmark} label="Bank account">
              {e.bank_account ? (
                <span className="flex items-center gap-2">
                  <span className="font-mono tracking-wide">{showAcc ? e.bank_account : maskAcc(e.bank_account)}</span>
                  <Toggle shown={showAcc} onClick={() => setShowAcc((s) => !s)} />
                </span>
              ) : pending}
            </Info>
            <Info icon={Landmark} label="IFSC">{e.ifsc ? <span className="font-mono tracking-wide">{e.ifsc}</span> : pending}</Info>
          </div>
        </section>

        <section>
          <h2 className="mb-3 font-display text-[12px] font-bold uppercase tracking-widest text-slate-400">Documents</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {docs.map((d, i) => <DocumentTile key={d.id} label={d.label} fileId={d.id} onOpen={() => setPreview(i)} />)}
          </div>
        </section>
        </div>

        <aside className="xl:self-start">
          <h2 className="mb-3 font-display text-[12px] font-bold uppercase tracking-widest text-slate-400">ID card</h2>
          <div className="flex overflow-x-auto max-[23.4rem]:justify-center rounded-3xl border border-slate-100 bg-gradient-to-br from-slate-50 to-white py-5 min-[26.5rem]:px-5 xl:px-4">
            <div className="mx-auto max-[23.4rem]:-mx-[27.2px] max-[23.4rem]:origin-top max-[23.4rem]:scale-[.84] max-[23.4rem]:-mb-[176px] flex flex-col items-center gap-5">
              <EmployeeIdCard ref={cardRef} employee={e} />
              <EmployeeIdCardBack ref={backRef} employee={e} />
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Button size="lg" onClick={run("download", downloadIdCard)} disabled={!!busy}>
              <Download className="h-4 w-4" />{busy === "download" ? "Preparing..." : "Download"}
            </Button>
            <Button size="lg" variant="secondary" onClick={run("print", printIdCard)} disabled={!!busy}>
              <Printer className="h-4 w-4" />{busy === "print" ? "Preparing..." : "Print"}
            </Button>
          </div>
        </aside>
      </div>

      <FilePreviewModal docs={docs} index={preview} onChange={setPreview} onClose={() => setPreview(null)} filePrefix={e.employee_id} />
    </div>
  );
}
