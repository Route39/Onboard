"use client";
import { RotateCcw, SlidersHorizontal } from "lucide-react";
import Select from "@/components/ui/Select";
import Input from "@/components/ui/Input";
import { CITY_OPTIONS } from "@/constants/cities";
import { DEFAULT_FILTER, monthOptions, filterLabel } from "@/lib/stats";

const PERIODS = [
  { value: "all", label: "All time" },
  { value: "today", label: "Today" },
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "custom", label: "Custom range" },
];
const CITIES = [{ value: "ALL", label: "All cities" }, ...CITY_OPTIONS];
const MONTHS = [{ value: "", label: "Any month" }, ...monthOptions(12)];

export default function DashboardFilters({ filter, onChange, count, noun = "driver" }) {
  const set = (patch) => onChange({ ...filter, ...patch });
  const isDefault = JSON.stringify(filter) === JSON.stringify(DEFAULT_FILTER);

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex w-full items-center gap-2 pr-2 sm:h-12 sm:w-auto text-[13px] font-bold uppercase tracking-widest text-slate-400">
          <SlidersHorizontal className="h-4 w-4" />Filters
        </div>
        <div className="w-full min-[26.5rem]:w-[calc(50%-6px)] sm:w-44">
          <div className="mb-1.5 text-[11px] font-bold uppercase tracking-widest text-slate-400">Date</div>
          <Select value={filter.month ? "" : filter.period} onChange={(v) => set({ period: v, month: "" })}
            options={PERIODS} placeholder="Month selected" />
        </div>
        {filter.period === "custom" && !filter.month && (
          <>
            <div className="w-full min-[26.5rem]:w-[calc(50%-6px)] sm:w-44">
              <div className="mb-1.5 text-[11px] font-bold uppercase tracking-widest text-slate-400">From</div>
              <Input type="date" value={filter.from} max={filter.to || undefined} onChange={(e) => set({ from: e.target.value })} />
            </div>
            <div className="w-full min-[26.5rem]:w-[calc(50%-6px)] sm:w-44">
              <div className="mb-1.5 text-[11px] font-bold uppercase tracking-widest text-slate-400">To</div>
              <Input type="date" value={filter.to} min={filter.from || undefined} onChange={(e) => set({ to: e.target.value })} />
            </div>
          </>
        )}
        <div className="w-full min-[26.5rem]:w-[calc(50%-6px)] sm:w-48">
          <div className="mb-1.5 text-[11px] font-bold uppercase tracking-widest text-slate-400">Month</div>
          <Select value={filter.month} onChange={(v) => set({ month: v, period: v ? "all" : filter.period })} options={MONTHS} placeholder="Any month" />
        </div>
        <div className="w-full min-[26.5rem]:w-[calc(50%-6px)] sm:w-48">
          <div className="mb-1.5 text-[11px] font-bold uppercase tracking-widest text-slate-400">Location</div>
          <Select value={filter.city} onChange={(v) => set({ city: v })} options={CITIES} placeholder="All cities" />
        </div>
        {!isDefault && (
          <button onClick={() => onChange(DEFAULT_FILTER)}
            className="flex h-12 items-center gap-1.5 rounded-xl px-3 text-[13px] font-semibold text-slate-500 transition hover:bg-red-50 hover:text-primary">
            <RotateCcw className="h-4 w-4" />Reset
          </button>
        )}
      </div>
      <p className="mt-3 border-t border-slate-100 pt-3 text-[13px] text-slate-500">
        Showing <b className="text-slate-900">{count} {noun}{count === 1 ? "" : "s"}</b> · {filterLabel(filter)}
      </p>
    </div>
  );
}
