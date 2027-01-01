"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export default function NavItem({ item, collapsed = false, onClick }) {
  const path = usePathname();
  const inChild = item.child ? path.startsWith(item.child) : false;
  const active = inChild === false && (path === item.to || path.startsWith(item.to + "/"));
  return (
    <Link href={item.to} onClick={onClick} title={collapsed ? item.label : undefined}
      className={cn("group relative flex items-center rounded-xl font-medium transition-all",
        "gap-3 px-3 py-2.5 text-[14px]",
        active ? "bg-gradient-to-r from-red-50 to-red-50/30 font-semibold text-primary" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900",
        collapsed && "justify-center px-0")}>
      {active && <span className={cn("absolute top-1.5 bottom-1.5 rounded-r-full bg-primary", "-left-3 w-1 shadow-[0_0_12px_rgba(198,40,40,0.6)]")} />}
      <span className={cn("flex shrink-0 items-center justify-center rounded-lg transition", "h-8 w-8",
        active ? "bg-white text-primary shadow-sm ring-1 ring-red-100" : "text-slate-400 group-hover:translate-x-0.5 group-hover:text-slate-900")}>
        <item.icon className="h-[17px] w-[17px]" strokeWidth={2.2} />
      </span>
      {!collapsed && <span>{item.label}</span>}
    </Link>
  );
}
