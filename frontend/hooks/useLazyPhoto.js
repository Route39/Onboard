import { useEffect, useRef, useState } from "react";
import { fileBlobUrl } from "@/services/files";

// Loads a photo only when its box is about to come into view
export function useLazyPhoto(id) {
  const box = useRef(null);
  const [state, setState] = useState({ url: "", failed: false });
  useEffect(() => {
    let live = true, made = "";
    const seen = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting === false) return;
      seen.disconnect();
      fileBlobUrl(id)
        .then((url) => { made = url; if (live) setState({ url, failed: false }); else URL.revokeObjectURL(url); })
        .catch(() => { if (live) setState({ url: "", failed: true }); });
    }, { rootMargin: "200px" });
    seen.observe(box.current);
    return () => { live = false; seen.disconnect(); if (made) URL.revokeObjectURL(made); };
  }, [id]);
  return { box, ...state };
}
