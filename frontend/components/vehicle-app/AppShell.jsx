"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CirclePlus, ClipboardList, Home } from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [["/app", "Home", Home], ["/app/onboard", "New report", CirclePlus], ["/app/audits", "My reports", ClipboardList]];

export default function AppShell({ children }) {
  const path = usePathname();
  const home = path === "/app";
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  if (ready === false) return <div className="min-h-dvh bg-white" />;

  return (
    <div className="relative min-h-dvh bg-white">
      <header className={cn("inset-x-0 top-0 z-20 flex min-h-[68px] items-center justify-between px-5 py-3 md:px-10", home ? "absolute mix-blend-multiply" : "sticky border-b border-slate-200 bg-white")}>
        <img src="/route39-logo.png" alt="Route39" className="h-8 w-auto object-contain mix-blend-multiply" />
      </header>
      <main className={cn("px-5 pb-32 pt-5", home ? "" : "mx-auto max-w-6xl md:px-10 md:pt-8")}>{children}</main>
      <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-3 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] md:px-[15%]">
        {TABS.map(([to, label, Icon]) => (
          <Link key={to} href={to} aria-current={path === to ? "page" : undefined} className={cn("flex flex-col items-center gap-1.5 py-3 text-[12px] font-bold", path === to ? "text-primary" : "text-slate-600")}>
            <Icon className="h-6 w-6" />{label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
