"use client";
import { useEffect, useState } from "react";
import { UploadCloud, FileText, X } from "lucide-react";
import { validateFile } from "@/lib/validators";
import { cn } from "@/lib/utils";
import FieldError from "@/components/ui/FieldError";

export default function FileUpload({ id, label, file, onChange, error }) {
  const [preview, setPreview] = useState(null);
  const [localError, setLocalError] = useState("");

  useEffect(() => {
    if (!file || !file.type.startsWith("image/")) { setPreview(null); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const pick = (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    const err = validateFile(f);
    setLocalError(err);
    if (!err) onChange(f);
  };

  return (
    <div>
      <div className="mb-2 text-[14px] font-medium text-slate-600">{label}</div>
      {file ? (
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
          {preview
            ? <img src={preview} alt={label} className="h-14 w-14 rounded-lg object-cover ring-1 ring-slate-200" />
            : <span className="flex h-14 w-14 items-center justify-center rounded-lg bg-slate-100"><FileText className="h-6 w-6 text-slate-400" /></span>}
          <div className="min-w-0 flex-1">
            <div className="truncate text-[14px] font-medium text-slate-900">{file.name}</div>
            <div className="text-[12px] text-slate-400">{(file.size / 1024).toFixed(0)} KB</div>
          </div>
          <button type="button" onClick={() => onChange(null)} className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-500"><X className="h-4 w-4" /></button>
        </div>
      ) : (
        <label htmlFor={id}
          className={cn("flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed bg-slate-50/60 px-4 py-6 text-center transition hover:border-primary/40 hover:bg-red-50/30",
            error || localError ? "border-primary/50" : "border-slate-200")}>
          <UploadCloud className="h-6 w-6 text-slate-400" />
          <span className="mt-2 text-[13px] font-medium text-slate-700">Click to upload</span>
          <span className="text-[12px] text-slate-400">JPG, PNG or PDF · max 5 MB</span>
        </label>
      )}
      <input id={id} type="file" accept="image/jpeg,image/png,application/pdf" className="hidden" onChange={pick} />
      <FieldError>{localError || error}</FieldError>
    </div>
  );
}
