"use client";
import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { inputClass } from "./Input";

/**
 * Custom dropdown.
 * options: [{ value, label, hint? }]   onChange(value)
 */
export default function Select({ id, value, onChange, options = [], placeholder = "Select", disabled, className }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const ref = useRef(null);
  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  const toggle = () => {
    if (disabled) return;
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen((o) => !o);
  };
  const choose = (o) => { onChange(o.value); setOpen(false); };

  const onKey = (e) => {
    if (disabled) return;
    if (e.key === "Escape") return setOpen(false);
    if (["ArrowDown", "ArrowUp"].includes(e.key)) {
      e.preventDefault();
      if (!open) return toggle();
      setActive((i) => (i + (e.key === "ArrowDown" ? 1 : -1) + options.length) % options.length);
    }
    if (e.key === "Enter" && open && options[active]) { e.preventDefault(); choose(options[active]); }
  };

  return (
    <div ref={ref} className={cn("relative", className)}>
      <button id={id} type="button" onClick={toggle} onKeyDown={onKey} disabled={disabled}
        className={cn(inputClass, "flex items-center justify-between text-left disabled:cursor-not-allowed disabled:bg-slate-50",
          open && "border-primary ring-4 ring-black/5")}>
        <span className={cn("truncate", !selected && "text-slate-400")}>{selected ? selected.label : placeholder}</span>
        <span className="flex items-center gap-2">
          {selected?.hint && <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-500">{selected.hint}</span>}
          <ChevronDown className={cn("h-4 w-4 text-slate-400 transition-transform", open && "rotate-180")} />
        </span>
      </button>

      {open && options.length > 0 && (
        <ul role="listbox" className="fade-up absolute z-30 mt-2 max-h-64 w-full overflow-auto rounded-xl border border-slate-100 bg-white p-1.5 shadow-xl shadow-slate-900/10">
          {options.map((o, i) => {
            const isSel = o.value === value;
            return (
              <li key={o.value || "__empty"} role="option" aria-selected={isSel}
                onMouseEnter={() => setActive(i)} onMouseDown={(e) => { e.preventDefault(); choose(o); }}
                className={cn("flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-[14px] transition",
                  isSel ? "bg-red-50 font-semibold text-primary" : i === active ? "bg-slate-50 text-slate-900" : "text-slate-700")}>
                <span className="truncate">{o.label}</span>
                <span className="flex items-center gap-2">
                  {o.hint && <span className={cn("rounded-md px-1.5 py-0.5 font-mono text-[11px]", isSel ? "bg-white text-primary" : "bg-slate-100 text-slate-500")}>{o.hint}</span>}
                  {isSel ? <Check className="h-4 w-4" strokeWidth={2.5} /> : <span className="w-4" />}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
