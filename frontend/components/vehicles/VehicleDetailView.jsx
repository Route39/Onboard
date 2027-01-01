"use client";
import { useParams } from "next/navigation";
import { useVehicle } from "@/hooks/useVehicle";
import { openFile } from "@/services/files";
import { docStatus, formatDate, missingItems } from "@/lib/vehicle";
import { CITY } from "@/constants/cities";
import { DETAILS, DOCS, PHOTOS } from "@/constants/vehicle";
import Card from "@/components/ui/Card";
import Skeleton from "@/components/ui/Skeleton";
import PageHeader from "@/components/ui/PageHeader";
import StatusPill from "./StatusPill";
import VehiclePhoto from "./VehiclePhoto";

export default function VehicleDetailView() {
  const { vehicle: v, error } = useVehicle(decodeURIComponent(useParams().regNo));
  if (error) return <p className="p-10 text-center text-sm text-primary">{error}</p>;
  if (v === null) return <Skeleton className="h-96" />;

  const missing = missingItems(v);
  const photos = PHOTOS.filter((p) => v[p.file]);
  const rows = [["Vehicle ID", v.vehicle_code], ["City", CITY[v.city]], ...DETAILS.map((d) => [d.label, v[d.key]]), ["Assigned driver", v.assigned_driver || "Not assigned"], ["Onboarded by", v.onboarded_by]];
  return (
    <div className="space-y-6">
      <PageHeader title={v.reg_no} subtitle={[v.model, CITY[v.city]].filter(Boolean).join(" · ")} />
      {missing.length > 0 && <p className="rounded-xl bg-amber-50 px-4 py-3 text-[14px] text-amber-800">Still needed: {missing.join(", ")}</p>}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-5 sm:p-6">
          <h2 className="font-display text-[17px] font-bold text-slate-900">Vehicle details</h2>
          <dl className="mt-4 divide-y divide-slate-100">
            {rows.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 py-3 text-[14px]">
                <dt className="text-slate-500">{label}</dt>
                <dd className="break-all text-right font-semibold text-slate-900">{value || "-"}</dd>
              </div>
            ))}
          </dl>
        </Card>
        <Card className="p-5 sm:p-6">
          <h2 className="font-display text-[17px] font-bold text-slate-900">Documents</h2>
          <ul className="mt-4 divide-y divide-slate-100">
            {DOCS.map((d) => (
              <li key={d.key} className="flex flex-wrap items-center gap-3 py-3.5">
                <div className="min-w-0 flex-1">
                  <div className="text-[14px] font-semibold text-slate-900">{d.label}</div>
                  <div className="text-[12px] text-slate-500">Expires: {formatDate(v[d.expiry])}</div>
                </div>
                <StatusPill status={docStatus(v, d)} />
                {v[d.file] && <button type="button" onClick={() => openFile(v[d.file])} className="text-[13px] font-semibold text-primary hover:underline">View</button>}
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {photos.length > 0 && (
        <Card className="p-5 sm:p-6">
          <h2 className="font-display text-[17px] font-bold text-slate-900">Photos</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">{photos.map((p) => <VehiclePhoto key={p.key} id={v[p.file]} label={p.label} />)}</div>
        </Card>
      )}
    </div>
  );
}
