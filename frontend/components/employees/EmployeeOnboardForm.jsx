"use client";
import { useState } from "react";
import { Check, CheckCircle2, UserPlus, Users } from "lucide-react";
import { createEmployee } from "@/services/employees";
import { validateEmployee } from "@/lib/employeeValidators";
import { CITY, CITY_OPTIONS } from "@/constants/cities";
import { cn } from "@/lib/utils";
import Button from "@/components/ui/Button";
import Input, { Label } from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import FieldError from "@/components/ui/FieldError";
import PageHeader from "@/components/ui/PageHeader";
import FormSection from "@/components/onboard/FormSection";
import FileUpload from "@/components/onboard/FileUpload";

const opts = (a) => a.map((x) => ({ value: x, label: x }));
const RELATIONS = opts(["Father", "Mother", "Spouse", "Sibling", "Friend", "Other"]);
const DEPARTMENTS = opts(["Operations", "Tech", "HR", "Finance", "Sales", "Marketing", "Admin", "Other"]);
const EMPTY = {
  name: "", phone: "", city: "", designation: "", department: "", joining_date: "",
  pan: "", aadhaar: "", emergency_name: "", emergency_phone: "", emergency_relation: "",
  bank_account: "", ifsc: "", photo: null, aadhaar_doc: null, pan_doc: null,
};

const sectionDone = (f) => ({
  personal: f.name.trim().length > 1 && f.phone.length === 10 && !!f.city,
  job: f.designation.trim().length > 1 && !!f.department,
  kyc: f.pan.length === 10 && f.aadhaar.length === 12 && !!f.pan_doc && !!f.aadhaar_doc,
  emergency: !!(f.emergency_name && f.emergency_phone.length === 10),
  photo: !!f.photo,
});
const REQUIRED = ["name", "phone", "city", "designation", "department", "pan", "aadhaar", "pan_doc", "aadhaar_doc", "emergency_name", "emergency_phone", "photo"];
const STEPS = [
  { key: "personal", label: "Personal" }, { key: "job", label: "Job" }, { key: "kyc", label: "KYC" },
  { key: "emergency", label: "Emergency" }, { key: "photo", label: "Photo" },
];

function Progress({ form }) {
  const filled = REQUIRED.filter((k) => (typeof form[k] === "string" ? form[k].trim() : form[k])).length;
  const pct = Math.round((filled / REQUIRED.length) * 100);
  const done = sectionDone(form);
  return (
    <div className="sticky top-[72px] md:top-4 z-20 rounded-2xl border border-slate-100 bg-white/85 p-3.5 sm:p-5 shadow-sm backdrop-blur-xl">
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 flex-1 gap-2 overflow-x-auto sm:flex-wrap">
          {STEPS.map((s, i) => (
            <span key={s.key} className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-semibold ring-1 ring-inset transition",
              done[s.key] ? "bg-emerald-50 text-emerald-700 ring-emerald-100" : "bg-slate-50 text-slate-500 ring-slate-100")}>
              {done[s.key] ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : <span className="text-[11px]">{i + 1}</span>}
              {s.label}
            </span>
          ))}
        </div>
        <div className="font-display text-[22px] font-bold tracking-tight text-slate-900">{pct}<span className="text-[14px] text-slate-400">%</span></div>
      </div>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
        <div className={cn("h-full rounded-full transition-all duration-500", pct === 100 ? "bg-emerald-500" : "bg-gradient-to-r from-primary to-[#E53935]")} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function Success({ employee, onReset }) {
  return (
    <div className="fade-up mx-auto max-w-2xl py-6">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500 shadow-lg shadow-emerald-500/30">
        <CheckCircle2 className="h-7 w-7 text-white" />
      </span>
      <h1 className="mt-6 font-display text-[28px] sm:text-[36px] font-bold leading-tight tracking-[-0.03em] text-slate-900">Employee onboarded</h1>
      <p className="mt-2 max-w-md text-[16px] text-slate-500">
        {employee.name} ({employee.designation}, {employee.department}) is now registered in {CITY[employee.city]}.
      </p>
      <div className="mt-8 inline-flex flex-col rounded-2xl border border-red-100 bg-gradient-to-br from-red-50 to-white px-6 py-4">
        <span className="text-[11px] font-bold uppercase tracking-widest text-primary/70">Employee ID</span>
        <span className="mt-1 font-mono text-[30px] font-bold tracking-wider text-primary">{employee.employee_id}</span>
      </div>
      <div className="mt-8 flex flex-wrap gap-2">
        <Button onClick={onReset}><UserPlus className="h-4 w-4" />Onboard another</Button>
        <Button variant="secondary" href="/employees"><Users className="h-4 w-4" />View all employees</Button>
      </div>
    </div>
  );
}

export default function EmployeeOnboardForm() {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);
  const [created, setCreated] = useState(null);

  const set = (key) => (value) => { setForm((f) => ({ ...f, [key]: value })); setErrors((e) => ({ ...e, [key]: undefined })); };
  const onInput = (key, t = (v) => v) => (e) => set(key)(t(e.target.value));
  const digits = (v) => v.replace(/\D/g, "");

  async function submit(e) {
    e.preventDefault();
    setSubmitError("");
    const errs = validateEmployee(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => { if (v) fd.append(k, typeof v === "string" ? v.trim() : v); });
    setSaving(true);
    try { setCreated(await createEmployee(fd)); }
    catch (err) { setSubmitError(err.message); }
    finally { setSaving(false); }
  }

  const reset = () => { setForm(EMPTY); setErrors({}); setCreated(null); };
  if (created) return <Success employee={created} onReset={reset} />;
  const done = sectionDone(form);

  return (
    <form onSubmit={submit} noValidate className="mx-auto max-w-3xl space-y-5">
      <PageHeader title="Onboard employee" subtitle="Add a new employee with KYC documents. An employee ID is generated automatically." />
      <Progress form={form} />

      <FormSection step="1" done={done.personal} title="Personal details" subtitle="Basic information about the employee.">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label htmlFor="name">Full name</Label>
            <Input id="name" value={form.name} onChange={onInput("name")} placeholder="As per Aadhaar" />
            <FieldError>{errors.name}</FieldError>
          </div>
          <div>
            <Label htmlFor="phone">Mobile number</Label>
            <Input id="phone" type="tel" inputMode="numeric" maxLength={10} value={form.phone} onChange={onInput("phone", digits)} placeholder="10-digit number" />
            <FieldError>{errors.phone}</FieldError>
          </div>
          <div>
            <Label htmlFor="city">City</Label>
            <Select id="city" value={form.city} onChange={set("city")} options={CITY_OPTIONS} placeholder="Select city" />
            <FieldError>{errors.city}</FieldError>
          </div>
        </div>
      </FormSection>

      <FormSection step="2" done={done.job} title="Job details" subtitle="Role, department and joining date.">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <Label htmlFor="designation">Designation</Label>
            <Input id="designation" value={form.designation} onChange={onInput("designation")} placeholder="e.g. Fleet Supervisor" />
            <FieldError>{errors.designation}</FieldError>
          </div>
          <div>
            <Label htmlFor="department">Department</Label>
            <Select id="department" value={form.department} onChange={set("department")} options={DEPARTMENTS} placeholder="Select department" />
            <FieldError>{errors.department}</FieldError>
          </div>
          <div>
            <Label htmlFor="joining_date">Date of joining (optional)</Label>
            <Input id="joining_date" type="date" value={form.joining_date} onChange={onInput("joining_date")} />
          </div>
        </div>
      </FormSection>

      <FormSection step="3" done={done.kyc} title="KYC details" subtitle="PAN and Aadhaar with document copies.">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <Label htmlFor="pan">PAN number</Label>
            <Input id="pan" maxLength={10} value={form.pan} onChange={onInput("pan", (v) => v.toUpperCase())} placeholder="ABCDE1234F" className="font-mono uppercase tracking-wide" />
            <FieldError>{errors.pan}</FieldError>
          </div>
          <div>
            <Label htmlFor="aadhaar">Aadhaar number</Label>
            <Input id="aadhaar" inputMode="numeric" maxLength={12} value={form.aadhaar} onChange={onInput("aadhaar", digits)} placeholder="12-digit number" className="font-mono tracking-wide" />
            <FieldError>{errors.aadhaar}</FieldError>
          </div>
          <FileUpload id="pan_doc" label="PAN card" file={form.pan_doc} onChange={set("pan_doc")} error={errors.pan_doc} />
          <FileUpload id="aadhaar_doc" label="Aadhaar card" file={form.aadhaar_doc} onChange={set("aadhaar_doc")} error={errors.aadhaar_doc} />
        </div>
      </FormSection>

      <FormSection step="4" done={done.emergency} title="Emergency contact" subtitle="Someone we can reach if the employee is unavailable.">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <Label htmlFor="emergency_name">Contact name</Label>
            <Input id="emergency_name" value={form.emergency_name} onChange={onInput("emergency_name")} placeholder="Full name" />
            <FieldError>{errors.emergency_name}</FieldError>
          </div>
          <div>
            <Label htmlFor="emergency_phone">Contact number</Label>
            <Input id="emergency_phone" type="tel" inputMode="numeric" maxLength={10} value={form.emergency_phone} onChange={onInput("emergency_phone", digits)} placeholder="10-digit number" />
            <FieldError>{errors.emergency_phone}</FieldError>
          </div>
          <div>
            <Label htmlFor="emergency_relation">Relationship (optional)</Label>
            <Select id="emergency_relation" value={form.emergency_relation} onChange={set("emergency_relation")} options={RELATIONS} placeholder="Select relationship" />
          </div>
        </div>
      </FormSection>

      <FormSection step="5" done={done.photo} title="Photo & bank details" subtitle="Employee photo and salary account (bank details optional now).">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2 sm:w-1/2">
            <FileUpload id="photo" label="Employee photo" file={form.photo} onChange={set("photo")} error={errors.photo} />
          </div>
          <div>
            <Label htmlFor="bank_account">Bank account number (optional)</Label>
            <Input id="bank_account" inputMode="numeric" maxLength={18} value={form.bank_account} onChange={onInput("bank_account", digits)} placeholder="9-18 digits" className="font-mono tracking-wide" />
            <FieldError>{errors.bank_account}</FieldError>
          </div>
          <div>
            <Label htmlFor="ifsc">IFSC code (optional)</Label>
            <Input id="ifsc" maxLength={11} value={form.ifsc} onChange={onInput("ifsc", (v) => v.toUpperCase())} placeholder="SBIN0001234" className="font-mono uppercase tracking-wide" />
            <FieldError>{errors.ifsc}</FieldError>
          </div>
        </div>
      </FormSection>

      {submitError && <p className="rounded-xl bg-red-50 px-4 py-3 text-[14px] text-primary">{submitError}</p>}
      <div className="flex justify-end gap-3 pb-4">
        <Button type="button" variant="secondary" onClick={reset} disabled={saving}>Clear</Button>
        <Button type="submit" size="lg" disabled={saving}>{saving ? "Saving..." : "Onboard employee"}</Button>
      </div>
    </form>
  );
}
