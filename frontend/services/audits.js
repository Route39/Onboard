import { api } from "@/lib/api";

export const uploadAuditPhoto = (file) => {
  const body = new FormData();
  body.append("photo", file);
  return api("/api/audits/photos", { method: "POST", body });
};
export const createAudit = (audit) => api("/api/audits", { method: "POST", json: audit });
export const myAudits = (filters = {}) => {
  const p = new URLSearchParams(Object.entries(filters).filter(([, v]) => v));
  return api(`/api/audits/mine${p.size ? `?${p}` : ""}`);
};
export const getAudit = (id) => api(`/api/audits/${encodeURIComponent(id)}`);
export const listAudits = (filters) => {
  const p = new URLSearchParams(Object.entries(filters).filter(([, v]) => v));
  return api(`/api/audits${p.size ? `?${p}` : ""}`);
};
