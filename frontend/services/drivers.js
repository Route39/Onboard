import { api } from "@/lib/api";
export const listDrivers = (city) => api(`/api/drivers${city ? `?city=${city}` : ""}`);
export const getDriver = (id) => api(`/api/drivers/${id}`);
export const createDriver = (formData) => api("/api/drivers", { method: "POST", body: formData });
export const updateDriver = (id, formData) => api(`/api/drivers/${id}`, { method: "PATCH", body: formData });
