"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { login } from "@/services/auth";
import { getToken } from "@/lib/auth";
import Button from "@/components/ui/Button";
import Input, { Label } from "@/components/ui/Input";

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => { if (getToken()) router.replace("/dashboard"); }, [router]);

  async function submit(e) {
    e.preventDefault(); setError(""); setLoading(true);
    try { await login(email, password); router.push("/dashboard"); }
    catch (err) { setError(err.message); setLoading(false); }
  }

  return (
    <form onSubmit={submit} className="fade-up">
      <h1 className="font-display text-[32px] font-bold tracking-[-0.03em] text-slate-900">Welcome back</h1>
      <p className="mt-1.5 text-[15px] text-slate-500">Sign in to continue to Driver Onboarding.</p>
      <div className="mt-8 space-y-5">
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" autoComplete="email" autoFocus required value={email}
            onChange={(e) => setEmail(e.target.value)} placeholder="you@route39.in" />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Input id="password" type={show ? "text" : "password"} autoComplete="current-password" required value={password}
              onChange={(e) => setPassword(e.target.value)} className="pr-12" />
            <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-slate-400 hover:text-slate-900">
              {show ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
            </button>
          </div>
        </div>
        {error && <p className="text-[14px] text-primary">{error}</p>}
        <Button type="submit" size="lg" disabled={loading} className="w-full">{loading ? "Signing in..." : "Sign in"}</Button>
      </div>
      <p className="mt-8 text-center text-[13px] text-slate-400">Accounts are created by a Route39 admin.</p>
    </form>
  );
}
