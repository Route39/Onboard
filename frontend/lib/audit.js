import { AUDIT_PHOTOS, OLD_AUDIT_PHOTOS } from "@/constants/audit";

// Older audits have a shift and no audit type
export const photosFor = (a) => (a.audit_type ? AUDIT_PHOTOS : OLD_AUDIT_PHOTOS);
export const missingPhotos = (a) => photosFor(a).filter((f) => (f.optional ? false : (a.photos[f.key] || []).length === 0));
export const typeOf = (a) => a.audit_type || `${a.shift} shift`;
export const formatKm = (km) => (km == null ? "-" : `${km.toLocaleString("en-IN")} km`);
export const formatWhen = (d) =>
  new Date(d).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "2-digit", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
export const photoCount = (audit) => Object.values(audit.photos).reduce((n, ids) => n + ids.length, 0);
