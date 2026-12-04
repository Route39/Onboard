import { api } from "@/lib/api";
export const listEmployees = (city) => api(`/api/employees${city ? `?city=${city}` : ""}`);
export const getEmployee = (id) => api(`/api/employees/${id}`);
export const createEmployee = (formData) => api("/api/employees", { method: "POST", body: formData });
