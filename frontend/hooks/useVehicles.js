"use client";
import { useCallback, useEffect, useState } from "react";
import { listVehicles } from "@/services/vehicles";

/**
 * useVehicles()                                  -> all vehicles
 * useVehicles({ city, available, requireCity })  -> filtered; with requireCity, returns [] until a city is picked
 */
export function useVehicles({ city, available = false, requireCity = false } = {}) {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [tick, setTick] = useState(0);
  const reload = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    if (requireCity && !city) { setVehicles([]); return; }
    let alive = true;
    setLoading(true); setError("");
    listVehicles({ city, available })
      .then((v) => alive && setVehicles(v))
      .catch((e) => alive && setError(e.message))
      .finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, [city, available, requireCity, tick]);

  return { vehicles, loading, error, reload };
}
