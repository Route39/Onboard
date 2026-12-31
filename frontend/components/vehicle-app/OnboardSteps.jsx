"use client";
import { useState } from "react";
import Link from "next/link";
import { CircleCheck } from "lucide-react";
import { onboardVehicle } from "@/services/vehicleApp";
import { validateVehicleForm } from "@/lib/vehicle";
import { CITY_OPTIONS } from "@/constants/cities";
import { DETAILS, DOCS, PHOTOS } from "@/constants/vehicle";
import { cn } from "@/lib/utils";
import Button from "@/components/ui/Button";
import Input, { Label } from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import FieldError from "@/components/ui/FieldError";
import PhotoPicker from "./PhotoPicker";

const TEXT = ["reg_no", "city", ...DETAILS.map((d) => d.key), ...DOCS.map((d) => d.expiry)];
const EMPTY = Object.fromEntries(TEXT.map((k) => [k, ""]));
const STEPS = [
  { title: "Vehicle details", keys: ["reg_no", "city", ...DETAILS.map((d) => d.key)] },
  { title: "Documents", keys: DOCS.flatMap((d) => [d.field, d.expiry]) },
  { title: "Photos", keys: PHOTOS.map((p) => p.field) },
];
const code = (v) => v.toUpperCase().replace(/\s/g, "");
const star = <span className="text-primary"> *</span>;

export default function OnboardSteps() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(EMPTY);
  const [files, setFiles] = useState({});
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(null);

  const clear = (key) => setErrors((e) => ({ ...e, [key]: undefined, submit: undefined }));
  const set = (key, value) => { setForm((f) => ({ ...f, [key]: value })); clear(key); };
  const pick = (key, file) => { setFiles((f) => ({ ...f, [key]: file })); clear(key); };
  const go = (n) => { setStep(n); window.scrollTo(0, 0); };

  async function next(e) {
    e.preventDefault();
    const all = validateVehicleForm(form, files);
    const here = Object.fromEntries(Object.entries(all).filter(([k]) => STEPS[step].keys.includes(k)));
    setErrors(here);
    if (Object.keys(here).length) return;
    if (step < STEPS.length - 1) return go(step + 1);

    const body = new FormData();
    TEXT.forEach((k) => { if (form[k].trim()) body.append(k, form[k].trim()); });
    Object.entries(files).forEach(([k, f]) => body.append(k, f));
    setSaving(true);
    try {
      setDone(await onboardVehicle(body));
      setForm(EMPTY);
      setFiles({});
      go(0);
    } catch (err) {
      setErrors({ submit: err.message });
    } finally {
      setSaving(false);
    }
  }

  if (done) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center">
        <CircleCheck className="mx-auto h-12 w-12 text-emerald-600" />
        <h1 className="mt-4 font-display text-[22px] font-bold text-slate-900">Vehicle onboarded</h1>
        <p className="mt-2 font-mono text-[18px] font-bold text-slate-900">{done.reg_no}</p>
        <p className="mt-1 text-[14px] text-slate-600">Vehicle ID: {done.vehicle_code}</p>
        <div className="mt-6 space-y-4">
          <Button type="button" onClick={() => setDone(null)} className="w-full justify-center">Onboard another vehicle</Button>
          <Link href="/app/mine" className="block py-2 text-[15px] font-semibold text-primary">See my vehicles</Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={next} noValidate>
      <p className="text-[13px] font-semibold text-slate-600">Step {step + 1} of {STEPS.length}</p>
      <h1 className="mt-1 font-display text-[24px] font-bold text-slate-900">{STEPS[step].title}</h1>
      <div className="mt-3 flex gap-2" aria-hidden="true">
        {STEPS.map((s, i) => <span key={s.title} className={cn("h-1.5 flex-1 rounded-full", i <= step ? "bg-primary" : "bg-slate-200")} />)}
      </div>

      <div className="mt-6 space-y-5">
        {step === 0 && (
          <>
            <div>
              <Label htmlFor="reg_no">Vehicle number{star}</Label>
              <Input id="reg_no" value={form.reg_no} maxLength={15} placeholder="TN39AB1234" autoCapitalize="characters" autoComplete="off"
                onChange={(e) => set("reg_no", code(e.target.value))} className="font-mono uppercase" />
              <FieldError>{errors.reg_no}</FieldError>
            </div>
            <div>
              <Label htmlFor="city">City{star}</Label>
              <Select id="city" value={form.city} onChange={(v) => set("city", v)} options={CITY_OPTIONS} placeholder="Select city" />
              <FieldError>{errors.city}</FieldError>
            </div>
            {DETAILS.map((d) => (
              <div key={d.key}>
                <Label htmlFor={d.key}>{d.label}{star}</Label>
                <Input id={d.key} value={form[d.key]} maxLength={d.max || 60} placeholder={d.placeholder} autoComplete="off"
                  onChange={(e) => set(d.key, d.code ? code(e.target.value) : e.target.value)} className={d.code ? "font-mono uppercase" : ""} />
                <FieldError>{errors[d.key]}</FieldError>
              </div>
            ))}
          </>
        )}

        {step === 1 && DOCS.map((d) => (
          <div key={d.key} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
            <PhotoPicker id={d.field} label={d.label} required={d.required} pdf file={files[d.field]} error={errors[d.field]} onPick={(f) => pick(d.field, f)} />
            <div>
              <Label htmlFor={d.expiry}>{d.label} expiry date{d.required && d.needsExpiry ? star : null}</Label>
              <Input id={d.expiry} type="date" value={form[d.expiry]} onChange={(e) => set(d.expiry, e.target.value)} />
              <FieldError>{errors[d.expiry]}</FieldError>
            </div>
          </div>
        ))}

        {step === 2 && PHOTOS.map((p) => (
          <PhotoPicker key={p.key} id={p.field} label={p.label} required={p.required} file={files[p.field]} error={errors[p.field]} onPick={(f) => pick(p.field, f)} />
        ))}
      </div>

      {errors.submit && <p role="alert" className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-[14px] text-primary">{errors.submit}</p>}
      <div className="mt-6 flex gap-3">
        {step > 0 && <Button type="button" variant="secondary" disabled={saving} onClick={() => go(step - 1)} className="flex-1 justify-center">Back</Button>}
        <Button type="submit" disabled={saving} className="flex-1 justify-center">{saving ? "Uploading..." : step < 2 ? "Next" : "Submit vehicle"}</Button>
      </div>
    </form>
  );
}
