"use client";
import { useEffect, useState } from "react";
import { fileBlobUrl, openFile } from "@/services/files";

export default function VehiclePhoto({ id, label }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    let live = true, made = "";
    fileBlobUrl(id).then((u) => { made = u; if (live) setUrl(u); else URL.revokeObjectURL(u); }).catch(() => {});
    return () => { live = false; if (made) URL.revokeObjectURL(made); };
  }, [id]);
  return (
    <button type="button" onClick={() => openFile(id)} className="overflow-hidden rounded-xl border border-slate-200 text-left">
      {url ? <img src={url} alt={label} className="h-40 w-full object-cover" /> : <div className="h-40 animate-pulse bg-slate-100" />}
      <span className="block px-3 py-2 text-[13px] font-medium text-slate-600">{label}</span>
    </button>
  );
}
