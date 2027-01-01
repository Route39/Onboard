"use client";
import { useState } from "react";
import { createDriver } from "@/services/drivers";
import { validateDriver } from "@/lib/validators";
import { CITY_OPTIONS } from "@/constants/cities";
import Button from "@/components/ui/Button";
import Input, { Label } from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import FieldError from "@/components/ui/FieldError";
import PageHeader from "@/components/ui/PageHeader";
import FormSection from "./FormSection";
import FileUpload from "./FileUpload";
import VehicleSelect from "./VehicleSelect";
import OnboardSuccess from "./OnboardSuccess";
import OnboardProgress, { sectionDone } from "./OnboardProgress";

const RELATIONS = ["Father", "Mother", "Spouse", "Sibling", "Friend", "Other"].map((r) => ({ value: r, label: r }));
const EMPTY = {
  name: "", phone: "", city: "", vehicle_id: "", pan: "", aadhaar: "",
  license_no: "", emergency_name: "", emergency_phone: "", emergency_relation: "",
  photo: null, aadhaar_doc: null, pan_doc: null, license_doc: null,
};

export default function OnboardForm() {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);
  const [created, setCreated] = useState(null);

  const set = (key) => (value) => {
    setForm((f) => ({ ...f, [key]: value, ...(key === "city" ? { vehicle_id: "" } : {}) }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };
  const onInput = (key, transform = (v) => v) => (e) => set(key)(transform(e.target.value));

  async function submit(e) {
    e.preventDefault();
    setSubmitError("");
    const errs = validateDriver(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;

    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => { if (v) fd.append(k, typeof v === "string" ? v.trim() : v); });
    setSaving(true);
    try { setCreated(await createDriver(fd)); }
    catch (err) { setSubmitError(err.message); }
    finally { setSaving(false); }
  }

  const reset = () => { setForm(EMPTY); setErrors({}); setCreated(null); };
  if (created) return <OnboardSuccess driver={created} onReset={reset} />;
  const done = sectionDone(form);

  return (
    <form onSubmit={submit} noValidate className="mx-auto max-w-3xl space-y-5">
      <PageHeader title="Onboard driver" subtitle="Add a new driver with KYC documents. A city-coded driver ID is generated automatically." />
      <OnboardProgress form={form} />

      <FormSection step="1" done={done.personal} title="Personal details" subtitle="Basic information about the driver.">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label htmlFor="name">Full name</Label>
            <Input id="name" value={form.name} onChange={onInput("name")} placeholder="As per Aadhaar" />
            <FieldError>{errors.name}</FieldError>
          </div>
          <div>
            <Label htmlFor="phone">Mobile number</Label>
            <Input id="phone" type="tel" inputMode="numeric" maxLength={10} value={form.phone}
              onChange={onInput("phone", (v) => v.replace(/\D/g, ""))} placeholder="10-digit number" />
            <FieldError>{errors.phone}</FieldError>
          </div>
          <div>
            <Label htmlFor="city">City</Label>
            <Select id="city" value={form.city} onChange={set("city")} options={CITY_OPTIONS} placeholder="Select city" />
            <FieldError>{errors.city}</FieldError>
          </div>
        </div>
      </FormSection>

      <FormSection step="2" done={done.kyc} title="KYC details" subtitle="PAN, Aadhaar and driving licence with document copies.">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <Label htmlFor="pan">PAN number</Label>
            <Input id="pan" maxLength={10} value={form.pan} onChange={onInput("pan", (v) => v.toUpperCase())}
              placeholder="ABCDE1234F" className="font-mono uppercase tracking-wide" />
            <FieldError>{errors.pan}</FieldError>
          </div>
          <div>
            <Label htmlFor="aadhaar">Aadhaar number</Label>
            <Input id="aadhaar" inputMode="numeric" maxLength={12} value={form.aadhaar}
              onChange={onInput("aadhaar", (v) => v.replace(/\D/g, ""))} placeholder="12-digit number" className="font-mono tracking-wide" />
            <FieldError>{errors.aadhaar}</FieldError>
          </div>
          <FileUpload id="pan_doc" label="PAN card" file={form.pan_doc} onChange={set("pan_doc")} error={errors.pan_doc} />
          <FileUpload id="aadhaar_doc" label="Aadhaar card" file={form.aadhaar_doc} onChange={set("aadhaar_doc")} error={errors.aadhaar_doc} />
          <div>
            <Label htmlFor="license_no">Driving licence number</Label>
            <Input id="license_no" maxLength={16} value={form.license_no} onChange={onInput("license_no", (v) => v.toUpperCase())}
              placeholder="TN39 20190012345" className="font-mono uppercase tracking-wide" />
            <FieldError>{errors.license_no}</FieldError>
          </div>
          <FileUpload id="license_doc" label="Licence card (optional)" file={form.license_doc} onChange={set("license_doc")} error={errors.license_doc} />
        </div>
      </FormSection>

      <FormSection step="3" done={!!(form.emergency_name && form.emergency_phone)} title="Emergency contact" subtitle="Someone we can reach if the driver is unavailable.">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <Label htmlFor="emergency_name">Contact name</Label>
            <Input id="emergency_name" value={form.emergency_name} onChange={onInput("emergency_name")} placeholder="Full name" />
            <FieldError>{errors.emergency_name}</FieldError>
          </div>
          <div>
            <Label htmlFor="emergency_phone">Contact number</Label>
            <Input id="emergency_phone" type="tel" inputMode="numeric" maxLength={10} value={form.emergency_phone}
              onChange={onInput("emergency_phone", (v) => v.replace(/\D/g, ""))} placeholder="10-digit number" />
            <FieldError>{errors.emergency_phone}</FieldError>
          </div>
          <div>
            <Label htmlFor="emergency_relation">Relationship (optional)</Label>
            <Select id="emergency_relation" value={form.emergency_relation} onChange={set("emergency_relation")} options={RELATIONS} placeholder="Select relationship" />
          </div>
        </div>
      </FormSection>

      <FormSection step="4" done={done.photo} title="Photo & vehicle" subtitle="Driver photo and an optional vehicle assignment.">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <FileUpload id="photo" label="Driver photo" file={form.photo} onChange={set("photo")} error={errors.photo} />
          <div>
            <Label htmlFor="vehicle">Assign vehicle</Label>
            <VehicleSelect city={form.city} value={form.vehicle_id} onChange={set("vehicle_id")} />
            <p className="mt-1.5 text-[12px] text-slate-400">Only unassigned vehicles in the selected city are shown.</p>
          </div>
        </div>
      </FormSection>

      {submitError && <p className="rounded-xl bg-red-50 px-4 py-3 text-[14px] text-primary">{submitError}</p>}
      <div className="flex justify-end gap-3 pb-4">
        <Button type="button" variant="secondary" onClick={reset} disabled={saving}>Clear</Button>
        <Button type="submit" size="lg" disabled={saving}>{saving ? "Saving..." : "Onboard driver"}</Button>
      </div>
    </form>
  );
}
