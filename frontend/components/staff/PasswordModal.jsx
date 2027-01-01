"use client";
import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { api } from "@/lib/api";
import { genPassword } from "@/lib/password";
import Button from "@/components/ui/Button";
import Input, { Label } from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";

export default function PasswordModal({ staff, onClose, onDone }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault(); setError(""); setBusy(true);
    try {
      await api(`/api/staff/${staff.id}/reset-password`, { method: "POST", json: { password } });
      onDone(password);
    } catch (err) { setError(err.message || "Something went wrong"); setBusy(false); }
  }

  return (
    <Modal open onClose={onClose} title="Reset password" subtitle="Set a new login password.">
      <form onSubmit={submit} className="space-y-5">
        <p className="break-words text-[14px] text-slate-500">Set a new password for <b className="text-slate-900">{staff.name}</b> ({staff.email}).</p>
        <div>
          <Label htmlFor="r-pw">New password</Label>
          <div className="flex gap-2">
            <Input id="r-pw" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min 8 characters" />
            <button type="button" onClick={() => setPassword(genPassword())} title="Generate"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:border-primary hover:text-primary"><RefreshCw className="h-4 w-4" /></button>
          </div>
        </div>
        {error && <p className="text-[14px] text-primary">{error}</p>}
        <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={busy}>{busy ? "Saving..." : "Reset password"}</Button>
        </div>
      </form>
    </Modal>
  );
}
