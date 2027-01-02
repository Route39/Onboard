"use client";
import { LogOut } from "lucide-react";
import { NAV_GROUPS, NAV_BOTTOM } from "@/constants/nav";
import { cn } from "@/lib/utils";
import Logo from "./Logo";
import NavItem from "./NavItem";

export default function Sidebar({ collapsed, onNavigate, onLogout }) {
  return (
    <div className="flex h-full flex-col overflow-y-auto overflow-x-hidden px-3 pb-3 pt-6">
      <div className="px-2"><Logo compact={collapsed} subtitle="DRIVER ONBOARDING" /></div>

      <nav className={cn("mt-7", collapsed ? "space-y-3" : "space-y-6")}>
        {NAV_GROUPS.map((g, n) => (
          <div key={g.title} role="group" aria-label={g.title} className={cn("space-y-1", collapsed && n > 0 && "border-t border-slate-200 pt-3")}>
            {collapsed ? null : <div className="mb-2 px-3 font-display text-[11.5px] font-bold uppercase tracking-widest text-slate-500">{g.title}</div>}
            {g.items.map((i) => <NavItem key={i.to} item={i} collapsed={collapsed} onClick={onNavigate} />)}
          </div>
        ))}
      </nav>

      <div className="mt-auto space-y-3 pt-6">
        {!collapsed && (
          <div className="relative overflow-hidden rounded-2xl bg-ink p-4 text-white">
            <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-primary/30 blur-2xl" />
            <div className="relative flex items-center gap-2">
              <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" /></span>
              <span className="text-[11px] font-semibold uppercase tracking-widest text-white/60">Live</span>
            </div>
            <div className="relative mt-2 font-display text-[15px] font-bold">Route39 Fleet</div>
            <div className="relative text-[12px] text-white/55">Tirupur · Coimbatore · Chennai · Bangalore</div>
          </div>
        )}

        <div className="space-y-1">{NAV_BOTTOM.map((i) => <NavItem key={i.to} item={i} collapsed={collapsed} onClick={onNavigate} />)}</div>

        <div className={cn("flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-2.5", collapsed && "flex-col border-0 bg-transparent p-0")}>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#C62828] to-[#9F1D1A] text-[11px] font-bold text-white shadow-md shadow-primary/30">AD</span>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <div className="truncate text-[13px] font-semibold text-slate-900">Admin</div>
              <div className="text-[11px] text-slate-400">Route39 HQ</div>
            </div>
          )}
          <button onClick={onLogout} title="Log out" className="rounded-lg p-2 text-slate-400 transition hover:bg-red-500 hover:text-white">
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
