"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { login } from "@/services/auth";
import Input, { Label } from "@/components/ui/Input";
import AutoScene from "./AutoScene";

export default function AppLogin() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      await login(data.get("email"), data.get("password"));
      router.replace("/app");
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto min-h-dvh max-w-md bg-white sm:shadow-xl">
      <AutoScene className="pt-6">
        <img src="/route39-logo.png" alt="Route39" className="mb-6 ml-5 h-8 w-auto object-contain mix-blend-multiply" />
      </AutoScene>
      <form onSubmit={submit} className="space-y-5 px-5 pb-10 pt-7">
        <div>
          <h1 className="font-display text-[32px] font-bold leading-tight text-slate-900">Audit</h1>
          <p className="mt-1 text-[15px] text-slate-600">Only staff added by your admin can sign in.</p>
        </div>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="username" required />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" autoComplete="current-password" required />
        </div>
        {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-[14px] text-primary">{error}</p>}
        <button type="submit" disabled={busy} className="min-h-14 w-full rounded-2xl bg-primary font-display text-[18px] font-semibold text-white disabled:opacity-60">{busy ? "Signing in..." : "Sign in"}</button>
      </form>
    </main>
  );
}
