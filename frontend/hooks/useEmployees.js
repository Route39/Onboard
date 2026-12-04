"use client";
import { useCallback, useEffect, useState } from "react";
import { listEmployees } from "@/services/employees";
export function useEmployees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const reload = useCallback(() => {
    setLoading(true);
    listEmployees().then(setEmployees).catch((e) => setError(e.message)).finally(() => setLoading(false));
  }, []);
  useEffect(reload, [reload]);
  return { employees, loading, error, reload };
}
