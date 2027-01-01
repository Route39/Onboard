"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Users, UserCheck, UserX, UserPlus, Search, ShieldAlert, Pencil, KeyRound, Power, Copy } from "lucide-react";
import { api } from "@/lib/api";
import { CITY, CITY_COLORS } from "@/constants/cities";
import { fmtDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Skeleton from "@/components/ui/Skeleton";
import PageHeader from "@/components/ui/PageHeader";
import EmptyState from "@/components/ui/EmptyState";
import StatCard from "@/components/common/StatCard";
import StaffForm from "./StaffForm";
import PasswordModal from "./PasswordModal";

const initials = (n) => n.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

export default function StaffView() {
  const [me, setMe] = useState(null);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [form, setForm] = useState(null);   // null | { initial?: staff }
  const [pwFor, setPwFor] = useState(null);
  const [busy, setBusy] = useState("");
  const [shared, setShared] = useState(null); // { email, password } shown once after create / reset

  const load = useCallback(async () => {
    setError("");
    try {
      const m = await api("/api/me");
      setMe(m);
      if (m.role === "admin") setStaff(await api("/api/staff"));
    } catch (e) { setError(e.message || "Could not load staff"); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return staff.filter((x) => !s || [x.name, x.email, x.phone].some((v) => v?.toLowerCase().includes(s)));
  }, [staff, q]);

  const active = staff.filter((s) => s.active).length;

  async function toggle(s) {
    if (s.active && !window.confirm(`Deactivate ${s.name}? They will not be able to log in.`)) return;
    setBusy(s.id); setError("");
    try {
      const u = await api(`/api/staff/${s.id}`, { method: "PATCH", json: { active: !s.active } });
      setStaff((l) => l.map((x) => (x.id === u.id ? u : x)));
    } catch (e) { setError(e.message); }
    finally { setBusy(""); }
  }

  function saved(s, password) {
    setStaff((l) => (l.some((x) => x.id === s.id) ? l.map((x) => (x.id === s.id ? s : x)) : [s, ...l]));
    setForm(null);
    if (password) setShared({ email: s.email, password });
  }

  const th = "px-4 py-3 text-left text-[11px] font-bold uppercase tracking-widest text-slate-400";

  if (loading) return <Skeleton className="h-64" />;

  if (me && me.role !== "admin") {
    return (
      <Card><EmptyState icon={ShieldAlert} title="Admin access required" text="Only admins can manage staff accounts." /></Card>
    );
  }

  return (
    <div>
      <PageHeader
        title="Staff"
        subtitle="Add staff members and manage their logins."
        actions={<Button onClick={() => setForm({})}><UserPlus className="h-4 w-4" />Add staff</Button>}
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Total staff" value={staff.length} icon={Users} tone="slate" hint="All accounts" />
        <StatCard label="Active" value={active} icon={UserCheck} tone="emerald" hint="Can log in" />
        <StatCard label="Deactivated" value={staff.length - active} icon={UserX} tone="brand" hint="Login blocked" />
      </div>

      {error && <p className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-primary">{error}</p>}

      {shared && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[14px] text-emerald-900">
          <span className="min-w-0 break-words">Share these login details now. The password is not shown again. <b>{shared.email}</b> / <span className="font-mono font-bold">{shared.password}</span></span>
          <span className="flex gap-2">
            <button onClick={() => navigator.clipboard?.writeText(`${shared.email} / ${shared.password}`)} className="flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-[12px] font-semibold shadow-sm"><Copy className="h-3.5 w-3.5" />Copy</button>
            <button onClick={() => setShared(null)} className="rounded-lg px-3 py-1.5 text-[12px] font-semibold hover:bg-emerald-100">Dismiss</button>
          </span>
        </div>
      )}

      <div className="mt-6 relative w-full sm:w-72">
        <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email, phone"
          className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-[13px] text-slate-900 outline-none placeholder:text-slate-400 focus:border-slate-300 focus:ring-4 focus:ring-primary/10" />
      </div>

      <div className="mt-5">
        {rows.length === 0 ? (
          <Card><EmptyState icon={Users} title="No staff found" text="Click Add staff to create the first login." /></Card>
        ) : (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-[14px]">
                <thead className="border-b border-slate-100 bg-slate-50/60">
                  <tr>
                    <th className={th}>Name</th><th className={th}>Phone</th><th className={th}>Role</th>
                    <th className={th}>City</th><th className={th}>Status</th><th className={th}>Added</th><th className={cn(th, "text-right")}>Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((s) => (
                    <tr key={s.id} className={cn("transition hover:bg-slate-50/70", !s.active && "opacity-60")}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[12px] font-bold text-primary">{initials(s.name)}</span>
                          <div className="min-w-0">
                            <div className="truncate font-semibold text-slate-900">{s.name}{me?.email === s.email && <span className="ml-2 text-[11px] font-semibold text-slate-400">(you)</span>}</div>
                            <div className="truncate text-[12px] text-slate-400">{s.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{s.phone || "—"}</td>
                      <td className="px-4 py-3">
                        <span className={cn("rounded-full px-2.5 py-1 text-[12px] font-semibold capitalize", s.role === "admin" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700")}>{s.role}</span>
                      </td>
                      <td className="px-4 py-3">
                        {s.city ? <span className={cn("rounded-full px-2.5 py-1 text-[12px] font-semibold ring-1 ring-inset", CITY_COLORS[s.city])}>{CITY[s.city] || s.city}</span> : <span className="text-slate-300">—</span>}
                      </td>
                      <td className="px-4 py-3">
                        <span className={cn("rounded-full px-2.5 py-1 text-[12px] font-semibold", s.active ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-primary")}>{s.active ? "Active" : "Deactivated"}</span>
                      </td>
                      <td className="px-4 py-3 text-[13px] text-slate-500">{s.created_at ? fmtDate(s.created_at) : "—"}</td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <button onClick={() => setForm({ initial: s })} title="Edit" className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-900"><Pencil className="h-4 w-4" /></button>
                          <button onClick={() => setPwFor(s)} title="Reset password" className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-900"><KeyRound className="h-4 w-4" /></button>
                          {me?.email !== s.email && (
                            <button onClick={() => toggle(s)} disabled={busy === s.id} title={s.active ? "Deactivate" : "Activate"}
                              className={cn("rounded-lg p-2 transition hover:bg-slate-100", s.active ? "text-slate-400 hover:text-primary" : "text-emerald-600")}><Power className="h-4 w-4" /></button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>

      {form && <StaffForm initial={form.initial} onClose={() => setForm(null)} onSaved={saved} />}
      {pwFor && <PasswordModal staff={pwFor} onClose={() => setPwFor(null)} onDone={(pw) => { setShared({ email: pwFor.email, password: pw }); setPwFor(null); }} />}
    </div>
  );
}
