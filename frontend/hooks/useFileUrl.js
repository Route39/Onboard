"use client";
import { useEffect, useState } from "react";
import { fileBlobUrl } from "@/services/files";
export function useFileUrl(id) {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    if (!id) return;
    let alive = true, u;
    fileBlobUrl(id).then((x) => { u = x; alive ? setUrl(x) : URL.revokeObjectURL(x); }).catch(() => {});
    return () => { alive = false; if (u) URL.revokeObjectURL(u); };
  }, [id]);
  return url;
}
