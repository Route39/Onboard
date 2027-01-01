"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Car, X } from "lucide-react";
import { useDriver } from "@/hooks/useDriver";
import { updateDriver } from "@/services/drivers";
import { validateDriver } from "@/lib/validators";
import { CITY_OPTIONS } from "@/constants/cities";
import Button from "@/components/ui/Button";
import Input, { Label } from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import FieldError from "@/components/ui/FieldError";
import PageHeader from "@/components/ui/PageHeader";
import Skeleton from "@/components/ui/Skeleton";
import FormSection from "@/components/onboard/FormSection";
import FileUpload from "@/components/onboard/FileUpload";
import VehicleSelect from "@/components/onboard/VehicleSelect";
import DocumentTile from "./DocumentTile";

const RELATIONS = ["Father", "Mother", "Spouse", "Sibling", "Friend", "Other"].map((r) => ({ value: r, label: r }));
const FIELDS = ["name", "phone", "city", "pan", "aadhaar", "license_no", "emergency_name", "emergency_phone", "emergency_relation"];
const DOCS = [
  { key: "photo", fileKey: "photo_file_id", label: "Driver photo" },
  { key: "aadhaar_doc", fileKey: "aadhaar_file_id", label: "Aadhaar card" },
  { key: "pan_doc", fileKey: "pan_file_id", label: "PAN card" },
  { key: "license_doc", fileKey: "license_file_id", label: "Licence card" },
];

export default function DriverEditForm() {
  const { driverId } = useParams();
  const router = useRouter();
  const { driver, loading, error } = useDriver(driverId);
  const [form, setForm] = useState(null);
  const [vehicle, setVehicle] = useState("");
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!driver) return;
    const f = {};
    FIELDS.forEach((k) => { f[k] = driver[k] || ""; });
    DOCS.forEach((d) => { f[d.key] = null; });
    setForm(f);
    setVehicle(driver.vehicle_id || "");
  }, [driver]);

  if (error) return (
    <div className="py-20 text-center">
      <p className="text-primary">{error}</p>
      <Link href="/drivers" className="mt-4 inline-block text-sm font-semibold text-slate-600 hover:text-primary">← Back to drivers</Link>
    </div>
  );
  if (loading || !form) return <div className="mx-auto max-w-3xl space-y-4"><Skeleton className="h-28" /><Skeleton className="h-96" /></div>;

  const back = `/drivers/${driver.driver_id}`;
  const set = (key) => (value) => { setForm((f) => ({ ...f, [key]: value })); setErrors((e) => ({ ...e, [key]: undefined })); };
  const onInput = (key, t = (v) => v) => (e) => set(key)(t(e.target.value));
  const digits = (v) => v.replace(/\D/g, "");

  async function submit(e) {
    e.preventDefault();
    setSubmitError("");
    const errs = validateDriver({ ...form, photo: 1, aadhaar_doc: 1, pan_doc: 1 });
    if (!form.license_no && !driver.license_no) delete errs.license_no;
    if (!form.emergency_name && !form.emergency_phone && !driver.emergency_name) { delete errs.emergency_name; delete errs.emergency_phone; }
    setErrors(errs);
    if (Object.keys(errs).length) return;

    const fd = new FormData();
    let changes = 0;
    FIELDS.forEach((k) => { const v = (form[k] || "").trim(); if (v && v !== (driver[k] || "")) { fd.append(k, v); changes++; } });
    DOCS.forEach((d) => { if (form[d.key]) { fd.append(d.key, form[d.key]); changes++; } });
    if (vehicle !== (driver.vehicle_id || "")) { fd.append("vehicle_id", vehicle || "NONE"); changes++; }
    if (!changes) { router.push(back); return; }

    setSaving(true);
    try { await updateDriver(driver.driver_id, fd); router.push(back); }
    catch (err) { setSubmitError(err.message); }
    finally { setSaving(false); }
  }

  return (
    <form onSubmit={submit} noValidate className="mx-auto max-w-3xl space-y-5">
      <Link href={back} className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-500 transition hover:text-primary">
        <ArrowLeft className="h-4 w-4" />Back to {driver.name}
      </Link>
      <PageHeader title={`Edit driver · ${driver.driver_id}`} subtitle="Change any detail. Only the fields you change are saved." />

      <FormSection step="1" title="Personal details" subtitle="Basic information about the driver.">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label htmlFor="name">Full name</Label>
            <Input id="name" value={form.name} onChange={onInput("name")} />
            <FieldError>{errors.name}</FieldError>
          </div>
          <div>
            <Label htmlFor="phone">Mobile number</Label>
            <Input id="phone" type="tel" inputMode="numeric" maxLength={10} value={form.phone} onChange={onInput("phone", digits)} />
            <FieldError>{errors.phone}</FieldError>
          </div>
          <div>
            <Label htmlFor="city">City</Label>
            <Select id="city" value={form.city} onChange={set("city")} options={CITY_OPTIONS} placeholder="Select city" />
            <FieldError>{errors.city}</FieldError>
          </div>
        </div>
      </FormSection>

      <FormSection step="2" title="KYC details" subtitle="PAN, Aadhaar and driving licence.">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <Label htmlFor="pan">PAN number</Label>
            <Input id="pan" maxLength={10} value={form.pan} onChange={onInput("pan", (v) => v.toUpperCase())} className="font-mono uppercase tracking-wide" />
            <FieldError>{errors.pan}</FieldError>
          </div>
          <div>
            <Label htmlFor="aadhaar">Aadhaar number</Label>
            <Input id="aadhaar" inputMode="numeric" maxLength={12} value={form.aadhaar} onChange={onInput("aadhaar", digits)} className="font-mono tracking-wide" />
            <FieldError>{errors.aadhaar}</FieldError>
          </div>
          <div>
            <Label htmlFor="license_no">Driving licence number</Label>
            <Input id="license_no" maxLength={16} value={form.license_no} onChange={onInput("license_no", (v) => v.toUpperCase())}
              placeholder="TN39 20190012345" className="font-mono uppercase tracking-wide" />
            <FieldError>{errors.license_no}</FieldError>
          </div>
        </div>
      </FormSection>

      <FormSection step="3" title="Emergency contact" subtitle="Someone we can reach if the driver is unavailable.">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <Label htmlFor="emergency_name">Contact name</Label>
            <Input id="emergency_name" value={form.emergency_name} onChange={onInput("emergency_name")} />
            <FieldError>{errors.emergency_name}</FieldError>
          </div>
          <div>
            <Label htmlFor="emergency_phone">Contact number</Label>
            <Input id="emergency_phone" type="tel" inputMode="numeric" maxLength={10} value={form.emergency_phone} onChange={onInput("emergency_phone", digits)} />
            <FieldError>{errors.emergency_phone}</FieldError>
          </div>
          <div>
            <Label htmlFor="emergency_relation">Relationship</Label>
            <Select id="emergency_relation" value={form.emergency_relation} onChange={set("emergency_relation")} options={RELATIONS} placeholder="Select relationship" />
          </div>
        </div>
      </FormSection>

      <FormSection step="4" title="Vehicle" subtitle="Change or remove the assigned vehicle.">
        {vehicle ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3">
            <span className="inline-flex items-center gap-2 font-mono text-[14px] font-semibold text-slate-800"><Car className="h-4 w-4 text-slate-400" />{vehicle}</span>
            <button type="button" onClick={() => setVehicle("")}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[13px] font-semibold text-slate-500 hover:bg-red-50 hover:text-primary">
              <X className="h-4 w-4" />Remove / change
            </button>
          </div>
        ) : (
          <div className="sm:w-1/2">
            <VehicleSelect city={form.city} value="" onChange={setVehicle} />
            <p className="mt-1.5 text-[12px] text-slate-400">Leave empty to keep the driver without a vehicle.</p>
          </div>
        )}
      </FormSection>

      <FormSection step="5" title="Documents" subtitle="Upload a new file only if you want to replace the current one.">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {DOCS.map((d) => (
            <div key={d.key} className="space-y-2">
              {driver[d.fileKey] && <DocumentTile compact label={`Current ${d.label.toLowerCase()}`} fileId={driver[d.fileKey]} onOpen={() => {}} />}
              <FileUpload id={d.key} label={driver[d.fileKey] ? `Replace ${d.label.toLowerCase()}` : d.label} file={form[d.key]} onChange={set(d.key)} />
            </div>
          ))}
        </div>
      </FormSection>

      {submitError && <p className="rounded-xl bg-red-50 px-4 py-3 text-[14px] text-primary">{submitError}</p>}
      <div className="flex justify-end gap-3 pb-4">
        <Button type="button" variant="secondary" href={back} disabled={saving}>Cancel</Button>
        <Button type="submit" size="lg" disabled={saving}>{saving ? "Saving..." : "Save changes"}</Button>
      </div>
    </form>
  );
}
