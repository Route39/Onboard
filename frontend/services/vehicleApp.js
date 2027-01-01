import { api } from "@/lib/api";
export const myVehicles = () => api("/api/vehicle-app/vehicles");
export const onboardVehicle = (formData) => api("/api/vehicle-app/vehicles", { method: "POST", body: formData });
