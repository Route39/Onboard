"use client";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ChevronsLeft, ChevronsRight, X } from "lucide-react";
import { getToken } from "@/lib/auth";
import { logout } from "@/services/auth";
import { cn } from "@/lib/utils";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";

export default function Shell({ children }) {
  const router = useRouter();
  const path = usePathname();
  const [ready, setReady] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [tablet, setTablet] = useState(false);
  const compact = collapsed || tablet;

  useEffect(() => {
    if (!getToken()) { router.replace("/login"); return; }
    setCollapsed(localStorage.getItem("onboard.sidebar") === "1");
    setReady(true);
  }, [router]);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px) and (max-width: 1199.98px)");
    const update = () => setTablet(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  useEffect(() => { if (ready) localStorage.setItem("onboard.sidebar", collapsed ? "1" : "0"); }, [collapsed, ready]);

  const handleLogout = () => { logout(); router.replace("/login"); };
  if (!ready) return <div className="min-h-screen bg-slate-50" />;

  return (
    <div className="min-h-screen">
      <aside className={cn("fixed inset-y-0 left-0 z-40 hidden border-r border-slate-200/70 bg-white transition-[width] duration-200 md:block", compact ? "w-[68px]" : "w-64")}>
        <Sidebar collapsed={compact} onLogout={handleLogout} />
        <button onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-[30px] hidden min-[1200px]:flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm hover:text-slate-900">
          {collapsed ? <ChevronsRight className="h-3 w-3" /> : <ChevronsLeft className="h-3 w-3" />}
        </button>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/30" onClick={() => setMobileOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-[264px] bg-white shadow-xl">
            <button onClick={() => setMobileOpen(false)} className="absolute right-3 top-7 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"><X className="h-4 w-4" /></button>
            <Sidebar collapsed={false} onNavigate={() => setMobileOpen(false)} onLogout={handleLogout} />
          </div>
        </div>
      )}

      <div className={cn("transition-[padding] duration-200", compact ? "md:pl-[68px]" : "md:pl-64")}>
        <TopBar onMenu={() => setMobileOpen(true)} />
        <main className="px-4 pb-10 pt-4 md:px-6 md:pt-6 lg:px-8 lg:pt-8"><div key={path} className="page-in">{children}</div></main>
      </div>
    </div>
  );
}
