"use client";
import { useState } from "react";
import { createVehicle } from "@/services/vehicles";
import { validateVehicle } from "@/lib/validators";
import { CITY_OPTIONS } from "@/constants/cities";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Input, { Label } from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import FieldError from "@/components/ui/FieldError";

const EMPTY = { vehicle_code: "", reg_no: "", vin: "", city: "" };
const clean = (v) => v.toUpperCase().replace(/\s/g, "");

export default function AddVehicleModal({ open, onClose, onCreated }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (key, value) => { setForm((f) => ({ ...f, [key]: value })); setErrors((e) => ({ ...e, [key]: undefined, submit: undefined })); };
  const close = () => { setForm(EMPTY); setErrors({}); onClose(); };

  async function submit(e) {
    e.preventDefault();
    const errs = validateVehicle(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSaving(true);
    try { await createVehicle(form); onCreated(); close(); }
    catch (err) { setErrors({ submit: err.message }); }
    finally { setSaving(false); }
  }

  return (
    <Modal open={open} onClose={close} title="Add vehicle" subtitle="Register a new EV auto to the fleet.">
      <form onSubmit={submit} noValidate className="space-y-5">
        <div>
          <Label htmlFor="vehicle_code">Vehicle ID</Label>
          <Input id="vehicle_code" autoFocus value={form.vehicle_code} onChange={(e) => set("vehicle_code", clean(e.target.value))}
            placeholder="R39-TUP-001" className="font-mono uppercase tracking-wide" />
          <FieldError>{errors.vehicle_code}</FieldError>
        </div>
        <div>
          <Label htmlFor="reg_no">Registration number</Label>
          <Input id="reg_no" value={form.reg_no} onChange={(e) => set("reg_no", clean(e.target.value))}
            placeholder="TN39AB1234" className="font-mono uppercase tracking-wide" />
          <FieldError>{errors.reg_no}</FieldError>
        </div>
        <div>
          <Label htmlFor="vin">VIN number</Label>
          <Input id="vin" maxLength={17} value={form.vin} onChange={(e) => set("vin", clean(e.target.value))}
            placeholder="17-character chassis number" className="font-mono uppercase tracking-wide" />
          <div className="mt-1.5 flex justify-between">
            <FieldError>{errors.vin}</FieldError>
            <span className="ml-auto text-[12px] text-slate-400">{form.vin.length}/17</span>
          </div>
        </div>
        <div>
          <Label htmlFor="city">City</Label>
          <Select id="city" value={form.city} onChange={(v) => set("city", v)} options={CITY_OPTIONS} placeholder="Select city" />
          <FieldError>{errors.city}</FieldError>
        </div>
        {errors.submit && <p className="rounded-xl bg-red-50 px-4 py-3 text-[14px] text-primary">{errors.submit}</p>}
        <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
          <Button type="button" variant="secondary" onClick={close} disabled={saving}>Cancel</Button>
          <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Add vehicle"}</Button>
        </div>
      </form>
    </Modal>
  );
}
