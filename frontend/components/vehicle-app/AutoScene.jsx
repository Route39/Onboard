import { cn } from "@/lib/utils";

// The auto on a road under a light sky. Text goes in children, above the auto.
export default function AutoScene({ className, small, children }) {
  return (
    <div className={cn("bg-gradient-to-b from-sky-100 to-green-50", className)}>
      {children}
      <div className="relative">
        <div className="absolute inset-x-0 bottom-0 h-8 bg-slate-300" />
        <div className="absolute inset-x-0 bottom-3.5 border-t-[3px] border-dashed border-white" />
        <img src="/ev-auto.png" alt="" width="810" height="521" className={cn("relative mx-auto h-auto pb-5", small ? "w-[58%]" : "w-[80%]")} />
      </div>
    </div>
  );
}
