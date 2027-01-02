"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { getAudit } from "@/services/audits";
import { CITY } from "@/constants/cities";
import { formatKm, formatWhen, missingPhotos, photosFor } from "@/lib/audit";
import Card from "@/components/ui/Card";
import Skeleton from "@/components/ui/Skeleton";
import PageHeader from "@/components/ui/PageHeader";
import VehiclePhoto from "@/components/vehicles/VehiclePhoto";

export default function AuditDetailView() {
  const { auditId } = useParams();
  const [state, setState] = useState({ audit: null, error: "" });
  useEffect(() => {
    let live = true;
    getAudit(auditId).then((audit) => live && setState({ audit, error: "" })).catch((e) => live && setState({ audit: null, error: e.message }));
    return () => { live = false; };
  }, [auditId]);

  const { audit: a, error } = state;
  if (error) return <p className="p-10 text-center text-sm text-primary">{error}</p>;
  if (a === null) return <Skeleton className="h-96" />;

  const rows = [["Captain Number", a.captain_no], ["Captain name", a.captain_name || "Not found in Drivers"], ...(a.audit_type ? [["Audit type", a.audit_type], ["Kilometer", formatKm(a.kilometer)]] : [["Shift", a.shift]]), ["City", CITY[a.city] || "-"],
    ["Date", formatWhen(a.created_at)], ["Submitted by", a.submitted_by], ...(a.remarks ? [["Additional Remarks", a.remarks]] : [])];
  const empty = missingPhotos(a).map((f) => f.label);

  return (
    <div className="space-y-6">
      <Link href="/audit/daily-reports" className="text-[14px] font-semibold text-primary hover:underline">Back to Daily Reports</Link>
      <PageHeader title={a.vehicle_no} subtitle={a.audit_id} />
      <Card className="p-5 sm:p-6">
        <dl className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map(([k, v]) => <div key={k}><dt className="text-[13px] text-slate-600">{k}</dt><dd className="mt-1 whitespace-pre-wrap break-words text-[15px] font-semibold text-slate-900">{v}</dd></div>)}
        </dl>
      </Card>
      {empty.length > 0 && <p className="rounded-xl bg-amber-50 px-4 py-3 text-[14px] text-amber-800">No photos added for: {empty.join(", ")}</p>}
      {photosFor(a).filter((f) => a.photos[f.key]).map((f) => (
        <Card key={f.key} className="p-5 sm:p-6">
          <h2 className="font-display text-[17px] font-bold text-slate-900">{f.label}</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {a.photos[f.key].map((id, i) => <VehiclePhoto key={id} id={id} label={`Photo ${i + 1}`} />)}
          </div>
        </Card>
      ))}
    </div>
  );
}
