"use client";
import { FileText, Eye, Loader2 } from "lucide-react";
import { useFilePreview } from "@/hooks/useFilePreview";
import { cn } from "@/lib/utils";

export default function DocumentTile({ label, sublabel, fileId, onOpen, compact }) {
  const { url, type, loading } = useFilePreview(fileId);
  const isImage = type.startsWith("image/");
  return (
    <button onClick={onOpen} className="group w-full overflow-hidden rounded-2xl border border-slate-100 bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className={cn("relative flex items-center justify-center overflow-hidden bg-slate-50", compact ? "h-28" : "h-40")}>
        {loading && <Loader2 className="h-6 w-6 animate-spin text-slate-300" />}
        {!loading && url && isImage && <img src={url} alt={label} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />}
        {!loading && url && !isImage && (
          <div className="flex flex-col items-center gap-2 text-slate-400"><FileText className={compact ? "h-8 w-8" : "h-10 w-10"} /><span className="text-[11px] font-bold tracking-widest">PDF</span></div>
        )}
        <div className="absolute inset-0 flex items-center justify-center bg-slate-900/0 opacity-0 transition group-hover:bg-slate-900/40 group-hover:opacity-100">
          <span className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[12px] font-semibold text-slate-900"><Eye className="h-3.5 w-3.5" />View</span>
        </div>
      </div>
      <div className={compact ? "px-3 py-2" : "px-4 py-3"}>
        <div className={cn("truncate font-semibold text-slate-900", compact ? "text-[12px]" : "text-[14px]")}>{label}</div>
        {sublabel && <div className="truncate font-mono text-[11px] text-slate-400">{sublabel}</div>}
      </div>
    </button>
  );
}
