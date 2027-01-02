"use client";
import Link from "next/link";
import { ArrowRight, Moon, Sun } from "lucide-react";
import { startAudit } from "@/lib/startAudit";

function Half({ type, title, when, className, arrow, road, auto = "", children }) {
  return (
    <Link href="/app/onboard" onClick={() => startAudit(type)} className={`relative flex min-h-[230px] flex-1 flex-col overflow-hidden px-6 outline-none md:px-10 active:brightness-95 focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-primary ${className}`}>
      {children}
      <span className="font-display text-[32px] font-bold leading-none md:text-[52px] [@media(max-height:500px)]:text-[30px]">{title}</span>
      <span className="mt-2 text-[16px] md:mt-3 md:text-[22px] [@media(max-height:500px)]:text-[16px]">{when}</span>
      <img src="/ev-auto.png" alt="" className={`absolute bottom-2 right-4 max-h-[56%] w-[56%] object-contain object-right-bottom md:right-10 [@media(max-height:500px)]:w-[40%] ${auto}`} />
      <span className={`absolute inset-x-0 bottom-0 h-4 ${road}`} />
      <span className={`absolute bottom-8 left-6 flex h-14 w-14 items-center justify-center rounded-full md:bottom-10 md:left-10 md:h-20 md:w-20 ${arrow}`}><ArrowRight className="h-7 w-7 md:h-10 md:w-10" /></span>
    </Link>
  );
}

export default function AppHomeView() {
  return (
    <div className="-mx-5 -mb-32 -mt-5 flex min-h-dvh flex-col md:landscape:flex-row bg-[#23264d] pb-[calc(73px+env(safe-area-inset-bottom))]">
      <Half type="Check-in Audit" title="Check-in" when="Before you start work" road="bg-slate-400" arrow="bg-slate-900 text-white"
        className="bg-gradient-to-b from-sky-300 to-sky-100 pt-[84px] text-slate-900 md:pt-[100px] [@media(max-height:500px)]:pt-[72px]">
        <Sun className="absolute right-6 top-5 h-12 w-12 md:right-10 md:top-8 md:h-20 md:w-20 fill-amber-300 text-amber-400" />
      </Half>
      <Half type="Check-out Audit" title="Check-out" when="Before you log out" road="bg-[#23264d]" arrow="bg-white text-slate-900" auto="brightness-[1.35]"
        className="bg-gradient-to-b from-[#141b3c] to-[#3b3a6b] pt-8 text-white md:pt-12 md:landscape:pt-[100px] [@media(max-height:500px)]:md:landscape:pt-[72px]">
        <Moon className="absolute right-7 top-7 h-11 w-11 md:right-10 md:top-10 md:h-16 md:w-16 fill-amber-100 text-amber-100" />
      </Half>
    </div>
  );
}
