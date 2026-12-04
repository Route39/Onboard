"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export function useFilePreview(id) {
  const [state, setState] = useState({ url: null, type: "", loading: false, error: "" });
  useEffect(() => {
    if (!id) return;
    let alive = true, u;
    setState({ url: null, type: "", loading: true, error: "" });
    api(`/api/files/${id}`)
      .then((res) => res.blob())
      .then((b) => { u = URL.createObjectURL(b); alive ? setState({ url: u, type: b.type, loading: false, error: "" }) : URL.revokeObjectURL(u); })
      .catch((e) => alive && setState({ url: null, type: "", loading: false, error: e.message }));
    return () => { alive = false; if (u) URL.revokeObjectURL(u); };
  }, [id]);
  return state;
}
