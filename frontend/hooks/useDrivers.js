"use client";
import { useCallback, useEffect, useState } from "react";
import { listDrivers } from "@/services/drivers";
export function useDrivers() {
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const reload = useCallback(() => {
    setLoading(true);
    listDrivers().then(setDrivers).catch((e) => setError(e.message)).finally(() => setLoading(false));
  }, []);
  useEffect(reload, [reload]);
  return { drivers, loading, error, reload };
}
