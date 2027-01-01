"use client";
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Download, X, Loader2 } from "lucide-react";
import { useFilePreview } from "@/hooks/useFilePreview";
import { cn } from "@/lib/utils";

/** docs: [{ label, id }]   index: active doc   onChange(i)   onClose() */
export default function FilePreviewModal({ docs, index, onChange, onClose, filePrefix = "document" }) {
  const open = index !== null && index !== undefined;
  const doc = open ? docs[index] : null;
  const { url, type, loading, error } = useFilePreview(doc?.id);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") { e.stopImmediatePropagation(); onClose(); }
      if (e.key === "ArrowRight") onChange((index + 1) % docs.length);
      if (e.key === "ArrowLeft") onChange((index - 1 + docs.length) % docs.length);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open, index, docs.length, onChange, onClose]);

  if (!open || typeof document === "undefined") return null;
  const isPdf = type === "application/pdf";
  const ext = isPdf ? "pdf" : type.split("/")[1] || "file";

  return createPortal(
    <div className="fixed inset-0 z-[120] flex flex-col bg-slate-950/90 backdrop-blur-sm drawer-overlay">
      <header className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4">
        <div className="flex min-w-0 gap-1 overflow-x-auto rounded-xl bg-white/10 p-1">
          {docs.map((d, i) => (
            <button key={d.id} onClick={() => onChange(i)}
              className={cn("shrink-0 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-[13px] font-semibold transition", i === index ? "bg-white text-slate-900" : "text-white/70 hover:text-white")}>
              {d.label}
            </button>
          ))}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {url && (
            <a href={url} aria-label="Download" download={`${filePrefix}-${doc.label.toLowerCase().replace(/\s+/g, "-")}.${ext}`}
              className="flex h-10 items-center gap-2 rounded-xl bg-white/10 px-4 text-sm font-semibold text-white transition hover:bg-white/20">
              <Download className="h-4 w-4" /><span className="hidden sm:inline">Download</span>
            </a>
          )}
          <button onClick={onClose} className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-primary"><X className="h-5 w-5" /></button>
        </div>
      </header>

      <div className="flex flex-1 items-center justify-center overflow-hidden px-3 pb-4 sm:px-6 sm:pb-6" onClick={onClose}>
        <div onClick={(e) => e.stopPropagation()} className="modal-panel flex max-h-full w-full max-w-5xl items-center justify-center">
          {loading && <Loader2 className="h-8 w-8 animate-spin text-white/70" />}
          {error && <p className="rounded-xl bg-white/10 px-5 py-3 text-sm text-white">{error}</p>}
          {url && !loading && (isPdf
            ? <iframe src={url} title={doc.label} className="h-[80vh] w-full rounded-2xl bg-white shadow-2xl" />
            : <img src={url} alt={doc.label} className="max-h-[80vh] max-w-full rounded-2xl object-contain shadow-2xl" />)}
        </div>
      </div>
    </div>,
    document.body
  );
}
