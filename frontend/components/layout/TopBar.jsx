"use client";
import Link from "next/link";
import { Menu, Plus } from "lucide-react";

// Mobile-only bar: desktop pages have their own headers and actions.
export default function TopBar({ onMenu }) {
  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-slate-200/60 bg-white/80 px-4 py-3 backdrop-blur-xl lg:hidden">
      <button className="rounded-lg p-1.5 text-slate-600 hover:bg-black/5" onClick={onMenu} aria-label="Open menu"><Menu className="h-5 w-5" /></button>
      <img src="/route39-logo.png" alt="Route39" className="h-6 w-auto mix-blend-multiply" />
      <Link href="/onboard" aria-label="Onboard driver"
        className="ml-auto flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white shadow-lg shadow-primary/25">
        <Plus className="h-4 w-4" strokeWidth={2.4} />
      </Link>
    </header>
  );
}
