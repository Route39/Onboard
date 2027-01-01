// Reports sent from this phone. Kept only on the phone, because drivers have no login
const KEY = "sent-reports";
export function sentReports() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
}
export function rememberReport(r) {
  const item = { id: r.audit_id, type: r.audit_type, vehicle: r.vehicle_no, km: r.kilometer, at: r.created_at };
  try { localStorage.setItem(KEY, JSON.stringify([item, ...sentReports()].slice(0, 60))); } catch { /* phone storage is off */ }
}
