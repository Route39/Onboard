import { cn } from "@/lib/utils";

export const inputClass = "h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-[15px] text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-4 focus:ring-black/5";

export function Label({ htmlFor, children }) {
  return <label htmlFor={htmlFor} className="mb-2 block text-[14px] font-medium text-slate-600">{children}</label>;
}

export default function Input({ className, ...props }) {
  return <input className={cn(inputClass, className)} {...props} />;
}
