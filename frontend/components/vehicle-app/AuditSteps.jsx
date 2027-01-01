"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, Clock, Moon, Sunrise, Sunset } from "lucide-react";
import { createAudit, uploadAuditPhoto } from "@/services/audits";
import { AUDIT_PHOTOS, SHIFTS } from "@/constants/audit";
import { cn } from "@/lib/utils";
import Button from "@/components/ui/Button";
import Input, { Label } from "@/components/ui/Input";
import FieldError from "@/components/ui/FieldError";
import AuditPhotos from "./AuditPhotos";
import AutoMap from "./AutoMap";
import AutoScene from "./AutoScene";

const STEPS = [["Details", "Which auto is this?"], ["Photos", "Walk around the auto"], ["Submit", "Check and submit"]];
const SHIFT_ICON = { Morning: Sunrise, Evening: Sunset, Night: Moon };
const EMPTY = { step: 0, captain_no: "", vehicle_no: "", shift: "", remarks: "", photos: {} };
const code = (v) => v.toUpperCase().replace(/\s/g, "");
const star = <span className="text-primary"> *</span>;

// Kept outside the component so photos are not lost when switching tabs in the app
let draft = EMPTY;

export default function AuditSteps() {
  const [form, setForm] = useState(draft);
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(null);
  const [done, setDone] = useState(null);
  const uploaded = useRef(new Map());
  useEffect(() => { draft = form; }, [form]);
  // Leaving this tab clears the success message, so coming back starts a new audit
  useEffect(() => () => setDone(null), []);

  const { step, photos } = form;
  const all = Object.entries(photos).flatMap(([key, list]) => list.map((p) => ({ key, ...p })));
  const views = AUDIT_PHOTOS.filter((f) => photos[f.key]?.length > 0).length;
  const left = AUDIT_PHOTOS.filter((f) => (photos[f.key]?.length > 0) === false).map((f) => f.label);
  const saving = sent !== null;
  const set = (key, value) => { setForm((f) => ({ ...f, [key]: value })); setErrors((e) => ({ ...e, [key]: undefined, submit: undefined })); };
  const go = (n) => { set("step", n); window.scrollTo(0, 0); };

  function check() {
    const e = {};
    if (step === 0) {
      if (/^[A-Z0-9-]{3,20}$/.test(form.captain_no) === false) e.captain_no = "Enter the captain's mobile number or driver ID";
      if (/^[A-Z0-9]{4,15}$/.test(form.vehicle_no) === false) e.vehicle_no = "Enter a valid vehicle number, like TN39AB1234";
      if (form.shift === "") e.shift = "Select a shift";
    }
    if (step === 1 && all.length === 0) e.submit = "Add at least one photo.";
    return e;
  }

  async function next(ev) {
    ev.preventDefault();
    const errs = check();
    setErrors(errs);
    if (Object.keys(errs).length) return;
    if (step < 2) return go(step + 1);

    try {
      const ids = {};
      for (const [i, p] of all.entries()) {
        setSent(i);
        // Photos that already went through are not sent again on a retry
        if (uploaded.current.has(p.file) === false) uploaded.current.set(p.file, (await uploadAuditPhoto(p.file)).id);
        ids[p.key] = [...(ids[p.key] || []), uploaded.current.get(p.file)];
      }
      setSent(all.length);
      const { captain_no, vehicle_no, shift, remarks } = form;
      const saved = await createAudit({ captain_no, vehicle_no, shift, remarks, photos: ids });
      all.forEach((p) => URL.revokeObjectURL(p.url));
      setForm(EMPTY);
      setDone(saved);
      window.scrollTo(0, 0);
    } catch (err) {
      setErrors({ submit: `${err.message}. Your photos are still here. Check the network and submit again.` });
    } finally {
      setSent(null);
    }
  }

  if (done) {
    return (
      <div className="text-center">
        <AutoScene className="-mx-5 -mt-5 pt-8" />
        <span className="relative mx-auto -mt-8 flex h-16 w-16 items-center justify-center rounded-full bg-green-700 text-white ring-4 ring-white"><Check className="h-8 w-8" strokeWidth={3} /></span>
        <h1 className="mt-4 font-display text-[28px] font-bold text-slate-900">Audit submitted</h1>
        <p className="mt-2 font-display text-[20px] font-semibold text-slate-900">{done.vehicle_no}</p>
        <p className="mt-1 text-[15px] text-slate-600">{done.audit_id} · {done.shift}</p>
        <button type="button" onClick={() => setDone(null)} className="mt-7 min-h-14 w-full rounded-2xl bg-primary font-display text-[18px] font-semibold text-white">Start another audit</button>
        <Link href="/app/audits" className="mt-2 block py-3 text-[15px] font-semibold text-primary">See my audits</Link>
      </div>
    );
  }

  return (
    <form onSubmit={next} noValidate>
      <ol className="flex items-center gap-1 min-[23.4rem]:gap-2">
        {STEPS.map(([name], i) => (
          <li key={name} aria-current={i === step ? "step" : undefined} className={cn("flex items-center gap-1 min-[23.4rem]:gap-2", i > 0 && "flex-1")}>
            {i > 0 && <span className={cn("h-0.5 flex-1", i <= step ? "bg-primary" : "bg-slate-300")} />}
            <span className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[13px] font-bold", i <= step ? "bg-primary text-white" : "bg-slate-300 text-slate-700")}>
              {i < step ? <Check className="h-4 w-4" strokeWidth={3} /> : i + 1}
            </span>
            <span className={cn("text-[13px] font-semibold", i === step ? "text-slate-900" : "text-slate-600")}>{name}</span>
          </li>
        ))}
      </ol>
      <h1 className="mt-6 font-display text-[28px] font-bold leading-tight text-slate-900">{STEPS[step][1]}</h1>

      <div className="mt-5 space-y-5">
        {step === 0 && (
          <>
            <div>
              <Label htmlFor="vehicle_no">Vehicle Number{star}</Label>
              <input id="vehicle_no" value={form.vehicle_no} maxLength={15} placeholder="TN39AB1234" autoCapitalize="characters" autoComplete="off" onChange={(e) => set("vehicle_no", code(e.target.value))}
                className="h-16 w-full rounded-2xl border border-slate-300 bg-white px-4 font-display text-[24px] font-semibold tracking-wide text-slate-900 outline-none placeholder:text-slate-400 focus:border-primary focus:ring-4 focus:ring-primary/10" />
              <FieldError>{errors.vehicle_no}</FieldError>
            </div>
            <div>
              <Label htmlFor="captain_no">Captain Number{star}</Label>
              <Input id="captain_no" value={form.captain_no} maxLength={20} placeholder="Mobile number or driver ID" autoComplete="off" onChange={(e) => set("captain_no", code(e.target.value))} />
              <FieldError>{errors.captain_no}</FieldError>
            </div>
            <fieldset>
              <legend className="mb-2 text-[14px] font-medium text-slate-700">Shift{star}</legend>
              <div className="grid grid-cols-3 gap-3">
                {SHIFTS.map((s) => {
                  const Icon = SHIFT_ICON[s] || Clock;
                  return (
                    <label key={s} className={cn("flex min-h-20 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl px-2 text-center text-[14px] font-semibold ring-1 focus-within:ring-4 focus-within:ring-primary/40",
                      form.shift === s ? "bg-red-50 text-primary ring-2 ring-primary" : "bg-white text-slate-800 ring-slate-300")}>
                      <input type="radio" name="shift" value={s} checked={form.shift === s} onChange={() => set("shift", s)} className="sr-only" />
                      <Icon className="h-6 w-6" />{s}
                    </label>
                  );
                })}
              </div>
              <FieldError>{errors.shift}</FieldError>
            </fieldset>
          </>
        )}

        {step === 1 && (
          <>
            <div className="rounded-3xl bg-gradient-to-b from-sky-100 to-green-50 px-3 pb-4 pt-4 text-slate-900">
              <div className="mb-3 flex items-baseline justify-between px-2">
                <p className="text-[14px] text-slate-700">Tap a number to go to it</p>
                <p className="font-display text-[17px] font-bold">{views} of {AUDIT_PHOTOS.length}</p>
              </div>
              <AutoMap photos={photos} onPick={(key) => document.getElementById(`photo-${key}`).scrollIntoView({ behavior: "smooth" })} />
            </div>
            {AUDIT_PHOTOS.map((f, i) => (
              <AuditPhotos key={f.key} number={i + 1} field={f} photos={photos[f.key] || []} onChange={(list) => set("photos", { ...photos, [f.key]: list })} />
            ))}
          </>
        )}

        {step === 2 && (
          <>
            <div className="rounded-3xl bg-gradient-to-b from-sky-100 to-green-50 p-5 text-slate-900">
              <p className="font-display text-[24px] font-bold">{form.vehicle_no}</p>
              <dl className="mt-4 grid grid-cols-2 gap-4">
                {[["Captain", form.captain_no], ["Shift", form.shift]].map(([k, v]) => (
                  <div key={k} className="min-w-0"><dt className="text-[13px] text-slate-700">{k}</dt><dd className="break-words text-[16px] font-bold">{v}</dd></div>
                ))}
              </dl>
              <p className="mt-4 text-[13px] text-slate-700">{all.length} {all.length === 1 ? "photo" : "photos"}</p>
              <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
                {all.map((p) => <img key={p.url} src={p.url} alt="" className="h-16 w-16 shrink-0 rounded-lg object-cover" />)}
              </div>
            </div>
            {left.length > 0 && <p className="rounded-2xl bg-amber-100 px-4 py-3 text-[14px] text-amber-900"><b>No photo yet:</b> {left.join(", ")}</p>}
            <div>
              <Label htmlFor="remarks">Additional Remarks</Label>
              <textarea id="remarks" rows={4} maxLength={1000} value={form.remarks} onChange={(e) => set("remarks", e.target.value)}
                className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-[16px] text-slate-900 outline-none focus:border-slate-500 focus:ring-4 focus:ring-primary/10" />
            </div>
          </>
        )}
      </div>

      {errors.submit && <p role="alert" className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-[14px] text-primary">{errors.submit}</p>}
      {saving && (
        <div className="mt-5">
          <p role="status" className="text-[14px] font-semibold text-slate-800">{sent < all.length ? `Uploading photo ${sent + 1} of ${all.length}` : "Saving..."}</p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-300"><div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${(sent / all.length) * 100}%` }} /></div>
        </div>
      )}
      <div className="mt-6 flex gap-3">
        {step > 0 && <Button type="button" variant="secondary" disabled={saving} onClick={() => go(step - 1)} className="flex-1 justify-center">Back</Button>}
        <Button type="submit" disabled={saving} className="flex-1 justify-center">{saving ? "Please wait" : step < 2 ? "Next" : "Submit audit"}</Button>
      </div>
    </form>
  );
}
