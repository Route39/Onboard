"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CirclePlus, ClipboardList, Home, UserRound } from "lucide-react";
import { getToken } from "@/lib/auth";
import { cn } from "@/lib/utils";

const TABS = [
  { to: "/app", label: "Home", icon: Home },
  { to: "/app/onboard", label: "Onboard", icon: CirclePlus },
  { to: "/app/audits", label: "My audits", icon: ClipboardList },
  { to: "/app/profile", label: "Profile", icon: UserRound },
];

export default function AppShell({ children }) {
  const router = useRouter();
  const path = usePathname();
  const active = (to) => path === to || (to !== "/app" && path.startsWith(`${to}/`));
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (getToken()) setReady(true);
    else router.replace("/app/login");
  }, [router]);
  if (ready === false) return <div className="min-h-dvh bg-white" />;

  return (
    <div className="relative mx-auto min-h-dvh max-w-md bg-white sm:shadow-xl">
      <header className={cn("inset-x-0 top-0 z-20 flex items-center justify-between px-5 py-3", path === "/app" ? "absolute mix-blend-multiply" : "sticky border-b border-slate-200 bg-white")}>
        <img src="/route39-logo.png" alt="Route39" className="h-8 w-auto object-contain mix-blend-multiply" />
        <Link href="/app/profile" aria-label="Open my profile" className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-slate-700"><UserRound className="h-6 w-6" /></Link>
      </header>
      <main className="px-5 pb-32 pt-5">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 z-20 mx-auto grid max-w-md grid-cols-4 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)]">
        {TABS.map((t) => (
          <Link key={t.to} href={t.to} aria-current={active(t.to) ? "page" : undefined}
            className={cn("flex flex-col items-center gap-1.5 py-3 text-[12px] font-bold", active(t.to) ? "text-primary" : "text-slate-600")}>
            <t.icon className="h-6 w-6" />{t.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
