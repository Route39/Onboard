"use client";
import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { api } from "@/lib/api";
import { genPassword } from "@/lib/password";
import { CITY_OPTIONS } from "@/constants/cities";
import Button from "@/components/ui/Button";
import Select from "@/components/ui/Select";
import Input, { Label } from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";

const ROLES = [
  { value: "staff", label: "Staff" },
  { value: "admin", label: "Admin" },
];
const CITIES = [{ value: "", label: "No city" }, ...CITY_OPTIONS];

export default function StaffForm({ initial, onClose, onSaved }) {
  const edit = !!initial;
  const [f, setF] = useState({
    name: initial?.name || "", email: initial?.email || "", phone: initial?.phone || "",
    role: initial?.role || "staff", city: initial?.city || "", password: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (patch) => setF((p) => ({ ...p, ...patch }));

  async function submit(e) {
    e.preventDefault(); setError(""); setBusy(true);
    try {
      const body = { name: f.name.trim(), phone: f.phone.trim() || null, role: f.role, city: f.city || null };
      const saved = edit
        ? await api(`/api/staff/${initial.id}`, { method: "PATCH", json: body })
        : await api("/api/staff", { method: "POST", json: { ...body, email: f.email.trim(), password: f.password } });
      onSaved(saved, edit ? null : f.password);
    } catch (err) { setError(err.message || "Something went wrong"); setBusy(false); }
  }

  return (
    <Modal open onClose={onClose} title={edit ? "Edit staff" : "Add staff"} subtitle={edit ? "Update this team member's details." : "Create a login for a team member."}>
      <form onSubmit={submit} className="space-y-5">
        <div><Label htmlFor="s-name">Name</Label><Input id="s-name" required minLength={2} value={f.name} onChange={(e) => set({ name: e.target.value })} /></div>
        <div><Label htmlFor="s-email">Email (login)</Label><Input id="s-email" type="email" required disabled={edit} value={f.email} onChange={(e) => set({ email: e.target.value })} placeholder="name@route39.in" /></div>
        <div><Label htmlFor="s-phone">Phone (optional)</Label><Input id="s-phone" value={f.phone} onChange={(e) => set({ phone: e.target.value })} placeholder="10-digit mobile number" /></div>
        <div className="grid grid-cols-1 gap-5 min-[26.5rem]:grid-cols-2 min-[26.5rem]:gap-3">
          <div><Label>Role</Label><Select value={f.role} onChange={(v) => set({ role: v })} options={ROLES} placeholder="Role" /></div>
          <div><Label>City (optional)</Label><Select value={f.city} onChange={(v) => set({ city: v })} options={CITIES} placeholder="No city" /></div>
        </div>
        {!edit && (
          <div>
            <Label htmlFor="s-pw">Temporary password</Label>
            <div className="flex gap-2">
              <Input id="s-pw" required minLength={8} value={f.password} onChange={(e) => set({ password: e.target.value })} placeholder="Min 8 characters" />
              <button type="button" onClick={() => set({ password: genPassword() })} title="Generate"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:border-primary hover:text-primary"><RefreshCw className="h-4 w-4" /></button>
            </div>
          </div>
        )}
        {error && <p className="text-[14px] text-primary">{error}</p>}
        <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={busy}>{busy ? "Saving..." : edit ? "Save changes" : "Add staff"}</Button>
        </div>
      </form>
    </Modal>
  );
}
