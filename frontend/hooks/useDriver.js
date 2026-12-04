"use client";
import { useEffect, useState } from "react";
import { getDriver } from "@/services/drivers";

export function useDriver(id) {
  const [driver, setDriver] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!id) return;
    let alive = true;
    setLoading(true); setError("");
    getDriver(id).then((d) => alive && setDriver(d)).catch((e) => alive && setError(e.message)).finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, [id]);
  return { driver, loading, error };
}
