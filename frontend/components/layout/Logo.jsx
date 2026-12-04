import { cn } from "@/lib/utils";

export default function Logo({ dark, compact, subtitle = "DRIVER ONBOARDING" }) {
  if (compact) {
    return (
      <div className="flex justify-center">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary shadow-lg shadow-primary/30">
          <svg viewBox="0 0 24 24" className="h-5 w-5"><path d="M12 2C7.6 2 4 5.5 4 9.9c0 5.6 8 12.1 8 12.1s8-6.5 8-12.1C20 5.5 16.4 2 12 2z" fill="#fff" /><circle cx="12" cy="10" r="3.2" fill="#C62828" /></svg>
        </span>
      </div>
    );
  }
  if (dark) {
    return (
      <div className="inline-block rounded-2xl bg-white px-7 py-5 shadow-xl shadow-black/25">
        <img src="/route39-logo.png" alt="Route39" className="mx-auto h-11 w-auto object-contain mix-blend-multiply" />
        <div className="mt-3 text-center text-[10px] font-semibold leading-none tracking-[0.24em] text-slate-400">{subtitle}</div>
      </div>
    );
  }
  return (
    <div className="leading-none">
      <div className={cn("inline-flex", dark && "rounded-xl bg-white px-3.5 py-2.5 shadow-lg shadow-black/20")}>
        <img src="/route39-logo.png" alt="Route39" className="h-8 w-auto object-contain mix-blend-multiply" />
      </div>
      <div className={cn("mt-2 pl-0.5 text-[10px] font-semibold tracking-[0.24em]", dark ? "text-white/50" : "text-slate-400")}>{subtitle}</div>
    </div>
  );
}
