import Link from "next/link";
import { cn } from "@/lib/utils";

const VARIANTS = {
  primary: "bg-primary text-white shadow-lg shadow-primary/25 hover:bg-primary/90",
  secondary: "border border-slate-200 bg-white text-slate-900 hover:bg-slate-50",
  ghost: "text-slate-500 hover:bg-slate-100 hover:text-slate-900",
};
const SIZES = { sm: "h-9 px-3 text-[13px]", md: "h-10 px-3.5 text-sm", lg: "h-12 px-4 text-[15px]" };

export default function Button({ href, variant = "primary", size = "md", className, children, ...props }) {
  const cls = cn("inline-flex whitespace-nowrap items-center justify-center gap-1.5 rounded-xl font-semibold transition active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60",
    VARIANTS[variant], SIZES[size], className);
  return href ? <Link href={href} className={cls} {...props}>{children}</Link> : <button className={cls} {...props}>{children}</button>;
}
