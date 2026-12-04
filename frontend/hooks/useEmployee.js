"use client";
import { useEffect, useState } from "react";
import { getEmployee } from "@/services/employees";

export function useEmployee(id) {
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!id) return;
    let alive = true;
    setLoading(true); setError("");
    getEmployee(id).then((d) => alive && setEmployee(d)).catch((e) => alive && setError(e.message)).finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, [id]);
  return { employee, loading, error };
}
