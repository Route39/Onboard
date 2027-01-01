import { api } from "@/lib/api";

export const listVehicles = ({ city, available } = {}) => {
  const p = new URLSearchParams();
  if (city) p.set("city", city);
  if (available) p.set("available", "true");
  return api(`/api/vehicles${p.size ? `?${p}` : ""}`);
};

export const getVehicle = (regNo) => api(`/api/vehicles/${encodeURIComponent(regNo)}`);

export const createVehicle = (vehicle) => api("/api/vehicles", { method: "POST", json: vehicle });
