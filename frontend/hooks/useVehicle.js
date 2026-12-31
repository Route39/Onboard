"use client";
import { useEffect, useState } from "react";
import { getVehicle } from "@/services/vehicles";

export function useVehicle(regNo) {
  const [state, setState] = useState({ vehicle: null, error: "" });
  useEffect(() => {
    let live = true;
    getVehicle(regNo)
      .then((vehicle) => live && setState({ vehicle, error: "" }))
      .catch((e) => live && setState({ vehicle: null, error: e.message }));
    return () => { live = false; };
  }, [regNo]);
  return state;
}
