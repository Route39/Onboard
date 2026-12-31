"use client";
import { useState } from "react";
import { Camera, CircleCheck } from "lucide-react";
import { shrinkImage } from "@/lib/shrinkImage";
import { cn } from "@/lib/utils";
import FieldError from "@/components/ui/FieldError";

const IMAGES = ["image/jpeg", "image/png"];

export default function PhotoPicker({ id, label, required, pdf, file, error, onPick }) {
  const [problem, setProblem] = useState("");
  const types = pdf ? [...IMAGES, "application/pdf"] : IMAGES;

  async function pick(e) {
    const raw = e.target.files[0];
    e.target.value = "";
    if (raw === undefined) return;
    if (types.includes(raw.type) === false) return setProblem(pdf ? "Only JPG, PNG or PDF" : "Only JPG or PNG");
    const small = await shrinkImage(raw);
    if (small.size > 5 * 1024 * 1024) return setProblem("Maximum size is 5 MB");
    setProblem("");
    onPick(small);
  }

  return (
    <div>
      <label htmlFor={id} className={cn("flex min-h-16 cursor-pointer items-center gap-3 rounded-xl border border-dashed px-4 py-3 focus-within:ring-4 focus-within:ring-primary/10",
        file ? "border-emerald-400 bg-emerald-50" : "border-slate-300 bg-white")}>
        {file ? <CircleCheck className="h-6 w-6 shrink-0 text-emerald-600" /> : <Camera className="h-6 w-6 shrink-0 text-slate-500" />}
        <span className="min-w-0">
          <span className="block text-[15px] font-semibold text-slate-900">{label}{required ? <span className="text-primary"> *</span> : null}</span>
          <span className="block truncate text-[13px] text-slate-600">{file ? file.name : pdf ? "Take a photo or choose a PDF" : "Take or choose a photo"}</span>
        </span>
        <input id={id} type="file" accept={types.join(",")} onChange={pick} className="sr-only" />
      </label>
      <FieldError>{problem || error}</FieldError>
    </div>
  );
}
