"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, ClipboardList, LogIn, LogOut } from "lucide-react";
import { sendAudit, sendPhoto, startReport } from "@/services/driverAudits";
import { AUDIT_PHOTOS, AUDIT_TYPES } from "@/constants/audit";
import { formatKm } from "@/lib/audit";
import { rememberReport } from "@/lib/sentReports";
import { takeStart } from "@/lib/startAudit";
import { cn } from "@/lib/utils";
import Button from "@/components/ui/Button";
import Input, { Label } from "@/components/ui/Input";
import FieldError from "@/components/ui/FieldError";
import AuditPhotos from "./AuditPhotos";
import AutoScene from "./AutoScene";

const STEPS = [["Details", "Which auto is this?"], ["Photos", "Take the photos"], ["Submit", "Check and submit"]];
const TYPE_ICON = { "Check-in Audit": LogIn, "Check-out Audit": LogOut, Other: ClipboardList };
const EMPTY = { step: 0, captain_no: "", vehicle_no: "", audit_type: "", other: "", kilometer: "", photos: {} };
const code = (v) => v.toUpperCase().replace(/\s/g, "");
const star = <span className="text-primary"> *</span>;

// Kept outside the component so photos are not lost when switching tabs in the app
let draft = EMPTY;

export default function AuditSteps() {
  const [form, setForm] = useState(draft);
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(null);
  const [checking, setChecking] = useState(false);
  const [done, setDone] = useState(null);
  const uploaded = useRef(new Map());
  useEffect(() => { draft = form; }, [form]);
  // Opened from a Home button: use that audit type. A half-filled audit of the other type is cleared.
  useEffect(() => {
    const type = takeStart();
    if (type) setForm((f) => (f.audit_type === type ? f : { ...(f.audit_type === "" ? f : EMPTY), audit_type: type }));
  }, []);
  // Leaving this tab clears the success message, so coming back starts a new audit
  useEffect(() => () => setDone(null), []);

  const { step, photos } = form;
  const all = Object.entries(photos).flatMap(([key, list]) => list.map((p) => ({ key, ...p })));
  const empty = AUDIT_PHOTOS.filter((f) => (photos[f.key]?.length > 0) === false);
  const needed = empty.filter((f) => f.optional === undefined).map((f) => f.label);
  const typeName = form.audit_type === "Other" ? form.other.trim() : form.audit_type;
  const saving = sent !== null;
  const set = (key, value) => { setForm((f) => ({ ...f, [key]: value })); setErrors((e) => ({ ...e, [key]: undefined, submit: undefined })); };
  const go = (n) => { set("step", n); window.scrollTo(0, 0); };

  function check() {
    const e = {};
    if (step === 0) {
      if (/^[0-9]{10}$/.test(form.captain_no) === false) e.captain_no = "Enter a 10-digit mobile number";
      if (/^[A-Z0-9]{4,15}$/.test(form.vehicle_no) === false) e.vehicle_no = "Enter a valid vehicle number, like TN39AB1234";
      if (form.audit_type === "") e.audit_type = "Select the audit type";
      else if (typeName === "") e.audit_type = "Type the audit type";
      if (form.kilometer === "") e.kilometer = "Enter the kilometer reading";
    }
    if (step > 0 && needed.length > 0) e.submit = `Photo needed: ${needed.join(", ")}`;
    return e;
  }

  async function next(ev) {
    ev.preventDefault();
    const errs = check();
    setErrors(errs);
    if (Object.keys(errs).length) return;
    if (step === 0) {
      setChecking(true);
      try {
        await startReport(form.captain_no);
        uploaded.current = new Map();
        go(1);
      } catch (err) {
        setErrors({ captain_no: err.message });
      } finally {
        setChecking(false);
      }
      return;
    }
    if (step === 1) return go(2);

    try {
      const token = await startReport(form.captain_no);
      const ids = {};
      for (const [i, p] of all.entries()) {
        setSent(i);
        // Photos that already went through are not sent again on a retry
        if (uploaded.current.has(p.file) === false) uploaded.current.set(p.file, (await sendPhoto(p.file, token)).id);
        ids[p.key] = [...(ids[p.key] || []), uploaded.current.get(p.file)];
      }
      setSent(all.length);
      const { captain_no, vehicle_no, kilometer } = form;
      const saved = await sendAudit({ captain_no, vehicle_no, audit_type: typeName, kilometer: Number(kilometer), photos: ids }, token);
      all.forEach((p) => URL.revokeObjectURL(p.url));
      setForm(EMPTY);
      setDone(saved);
      rememberReport(saved);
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
        <p className="mt-1 text-[15px] text-slate-600">{done.audit_id} · {done.audit_type}</p>
        <button type="button" onClick={() => setDone(null)} className="mt-7 min-h-14 w-full rounded-2xl bg-primary font-display text-[18px] font-semibold text-white">Start another audit</button>
        <Link href="/app" className="mt-2 block py-3 text-[15px] font-semibold text-primary">Back to Home</Link>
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
          <div className="grid gap-5 md:grid-cols-2 md:gap-x-8 md:gap-y-7">
            <div>
              <Label htmlFor="vehicle_no">Vehicle Number{star}</Label>
              <input id="vehicle_no" value={form.vehicle_no} maxLength={15} placeholder="TN39AB1234" autoCapitalize="characters" autoComplete="off" onChange={(e) => set("vehicle_no", code(e.target.value))}
                className="h-16 w-full rounded-2xl border border-slate-300 bg-white px-4 font-display text-[24px] font-semibold tracking-wide text-slate-900 outline-none placeholder:text-slate-400 focus:border-primary focus:ring-4 focus:ring-primary/10" />
              <FieldError>{errors.vehicle_no}</FieldError>
            </div>
            <div>
              <Label htmlFor="captain_no">Captain Mobile Number{star}</Label>
              <Input id="captain_no" value={form.captain_no} inputMode="tel" placeholder="10-digit mobile number" autoComplete="tel-national" onChange={(e) => set("captain_no", e.target.value.replace(/[^0-9]/g, "").replace(/^91(?=[0-9]{10}$)/, "").slice(0, 10))} />
              <FieldError>{errors.captain_no}</FieldError>
            </div>
            <fieldset>
              <legend className="mb-2 text-[14px] font-medium text-slate-700">Audit Type{star}</legend>
              <div className="grid grid-cols-3 gap-3">
                {AUDIT_TYPES.map((s) => {
                  const Icon = TYPE_ICON[s];
                  return (
                    <label key={s} className={cn("flex min-h-20 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl px-2 text-center text-[14px] font-semibold ring-1 focus-within:ring-4 focus-within:ring-primary/40",
                      form.audit_type === s ? "bg-red-50 text-primary ring-2 ring-primary" : "bg-white text-slate-800 ring-slate-300")}>
                      <input type="radio" name="audit_type" value={s} checked={form.audit_type === s} onChange={() => set("audit_type", s)} className="sr-only" />
                      <Icon className="h-6 w-6" />{s}
                    </label>
                  );
                })}
              </div>
              {form.audit_type === "Other" && <div className="mt-3"><Input id="other" value={form.other} maxLength={40} placeholder="Type the audit type" aria-label="Other audit type" autoComplete="off" onChange={(e) => { set("other", e.target.value); set("audit_type", "Other"); }} /></div>}
              <FieldError>{errors.audit_type}</FieldError>
            </fieldset>
            <div>
              <Label htmlFor="kilometer">Kilometer{star}</Label>
              <Input id="kilometer" value={form.kilometer} inputMode="numeric" maxLength={7} placeholder="Odometer reading, like 12450" autoComplete="off" onChange={(e) => set("kilometer", e.target.value.replace(/[^0-9]/g, ""))} />
              <FieldError>{errors.kilometer}</FieldError>
            </div>
          </div>
        )}

        {step === 1 && (
          <>
            <p className="text-[14px] text-slate-700">{AUDIT_PHOTOS.length - empty.length} of {AUDIT_PHOTOS.length} photos added</p>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {AUDIT_PHOTOS.map((f, i) => (
                <AuditPhotos key={f.key} number={i + 1} field={f} photos={photos[f.key] || []} onChange={(list) => set("photos", { ...photos, [f.key]: list })} />
              ))}
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div className="rounded-3xl bg-gradient-to-b from-sky-100 to-green-50 p-5 text-slate-900">
              <p className="font-display text-[24px] font-bold">{form.vehicle_no}</p>
              <dl className="mt-4 grid grid-cols-2 gap-4">
                {[["Captain", form.captain_no], ["Audit type", typeName], ["Kilometer", formatKm(Number(form.kilometer))]].map(([k, v]) => (
                  <div key={k} className="min-w-0"><dt className="text-[13px] text-slate-700">{k}</dt><dd className="break-words text-[16px] font-bold">{v}</dd></div>
                ))}
              </dl>
              <p className="mt-4 text-[13px] text-slate-700">{all.length} {all.length === 1 ? "photo" : "photos"}</p>
              <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
                {all.map((p) => <img key={p.url} src={p.url} alt="" className="h-16 w-16 shrink-0 rounded-lg object-cover" />)}
              </div>
            </div>
            {empty.length > 0 && <p className="rounded-2xl bg-amber-100 px-4 py-3 text-[14px] text-amber-900"><b>No photo yet:</b> {empty.map((f) => f.label).join(", ")}</p>}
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
      <div className="mt-6 flex gap-3 md:ml-auto md:mt-8 md:max-w-md">
        {step > 0 && <Button type="button" variant="secondary" disabled={saving} onClick={() => go(step - 1)} className="flex-1 justify-center">Back</Button>}
        <Button type="submit" disabled={saving || checking} className="flex-1 justify-center">{saving || checking ? "Please wait" : step < 2 ? "Next" : "Submit audit"}</Button>
      </div>
    </form>
  );
}
