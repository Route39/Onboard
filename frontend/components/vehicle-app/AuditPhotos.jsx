"use client";
import { useState } from "react";
import { Camera, Check, Images, X } from "lucide-react";
import { shrinkImage } from "@/lib/shrinkImage";
import { cn } from "@/lib/utils";
import FieldError from "@/components/ui/FieldError";

// photos: [{ file, url }]
export default function AuditPhotos({ number, field, photos, onChange }) {
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const room = field.max - photos.length;
  const done = photos.length > 0;

  async function add(e) {
    const picked = [...e.target.files];
    e.target.value = "";
    if (picked.length === 0) return;
    setBusy(true);
    const added = [];
    let msg = picked.length > room ? `Only ${field.max} allowed. Extra photos were not added.` : "";
    for (const raw of picked.slice(0, room)) {
      const file = ["image/jpeg", "image/png"].includes(raw.type) ? await shrinkImage(raw) : null;
      if (file === null) msg = "Only JPG or PNG photos";
      else if (file.size > 5 * 1024 * 1024) msg = "Maximum size is 5 MB";
      else added.push({ file, url: URL.createObjectURL(file) });
    }
    setProblem(msg);
    setBusy(false);
    if (added.length) onChange([...photos, ...added]);
  }

  function remove(photo) {
    URL.revokeObjectURL(photo.url);
    setProblem("");
    onChange(photos.filter((p) => p !== photo));
  }

  return (
    <section id={`photo-${field.key}`} className={cn("scroll-mt-20 rounded-2xl bg-white p-4 shadow-sm ring-1", done ? "ring-green-600" : "ring-slate-200")}>
      <div className="flex items-center gap-3">
        <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[13px] font-bold", done ? "bg-green-700 text-white" : "bg-sky-100 text-slate-900")}>
          {done ? <Check className="h-4 w-4" strokeWidth={3} /> : number}
        </span>
        <h2 className="min-w-0 flex-1 text-[15px] font-semibold text-slate-900">{field.label}{field.optional ? <span className="font-normal text-slate-600"> (optional)</span> : <span className="text-primary"> *</span>}</h2>
        <span className="shrink-0 text-[13px] text-slate-600">{photos.length} of {field.max}</span>
      </div>
      <div className={cn("mt-3 grid gap-3", done ? "grid-cols-3" : "grid-cols-1")}>
        {photos.map((p, i) => (
          <div key={p.url} className="relative">
            <img src={p.url} alt={`${field.label} ${i + 1}`} className="h-24 w-full rounded-xl object-cover" />
            <button type="button" onClick={() => remove(p)} aria-label={`Remove ${field.label} ${i + 1}`} className="absolute right-0 top-0 flex h-10 w-10 items-center justify-center">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink text-white"><X className="h-4 w-4" /></span>
            </button>
          </div>
        ))}
        {room > 0 && (
          <div className={cn("grid gap-3", done ? "grid-cols-1" : "grid-cols-2")}>
            {[["Camera", Camera], ["Gallery", Images]].map(([name, Icon]) => (
              <label key={name} className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-slate-100 text-[14px] font-semibold text-slate-800 focus-within:ring-4 focus-within:ring-primary/20 hover:bg-slate-200">
                <Icon className="h-5 w-5" />{busy ? "Adding..." : name}
                <input type="file" accept="image/jpeg,image/png" disabled={busy} onChange={add} aria-label={`${name}: ${field.label}`} className="sr-only"
                  multiple={name === "Gallery" && field.max > 1} capture={name === "Camera" ? (field.key === "selfie" ? "user" : "environment") : undefined} />
              </label>
            ))}
          </div>
        )}
      </div>
      <FieldError>{problem}</FieldError>
    </section>
  );
}
