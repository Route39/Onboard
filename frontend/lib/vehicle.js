import { DETAILS, DOCS, PHOTOS } from "@/constants/vehicle";

export const EXPIRY_WARNING_DAYS = 30;

export const formatDate = (d) =>
  d ? new Date(`${d}T00:00:00`).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "-";

export function daysLeft(d) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((new Date(`${d}T00:00:00`) - today) / 86400000);
}

// One status per document: missing, expired, expiring, valid or none (optional, not uploaded)
export function docStatus(vehicle, doc) {
  const date = vehicle[doc.expiry];
  if (date) {
    const left = daysLeft(date);
    if (left < 0) return { key: "expired", label: "Expired" };
    if (left <= EXPIRY_WARNING_DAYS) return { key: "expiring", label: left === 0 ? "Expires today" : `${left} days left` };
  }
  if (vehicle[doc.file] === null) return doc.required ? { key: "missing", label: "Missing" } : { key: "none", label: "Not uploaded" };
  if (doc.needsExpiry && date === null) return { key: "missing", label: "No expiry date" };
  return { key: "valid", label: "Valid" };
}

export const missingItems = (v) => [
  ...DETAILS.filter((d) => v[d.key] === null).map((d) => d.label),
  ...DOCS.filter((d) => docStatus(v, d).key === "missing").map((d) => d.label),
  ...PHOTOS.filter((p) => p.required && v[p.file] === null).map((p) => p.label),
];

export const allDocs = (vehicles) => vehicles.flatMap((v) => DOCS.map((doc) => ({ vehicle: v, doc, status: docStatus(v, doc) })));

const RULES = {
  reg_no: [/^[A-Z0-9]{4,15}$/, "Enter a valid vehicle number, like TN39AB1234"],
  model: [/^.{2,60}$/, "Enter the model"],
  vin: [/^[A-HJ-NPR-Z0-9]{17}$/, "Chassis number must be 17 characters, without I, O or Q"],
  motor_no: [/^[A-Z0-9/-]{4,40}$/, "Enter a valid motor number"],
  battery_no: [/^[A-Z0-9/-]{4,40}$/, "Enter a valid battery number"],
  owner_name: [/^.{2,80}$/, "Enter the fleet owner name"],
};

// On edit, blank fields are allowed so old vehicles can be completed bit by bit.
export function validateVehicleForm(form, files, existing) {
  const e = {};
  for (const [key, [re, msg]] of Object.entries(RULES)) {
    const value = (form[key] || "").trim();
    if (value ? re.test(value) === false : existing === undefined) e[key] = msg;
  }
  if (form.city === "") e.city = "Select a city";
  for (const d of [...DOCS, ...PHOTOS]) {
    if (existing === undefined && d.required && files[d.field] === undefined) e[d.field] = `${d.label} is required`;
    if (d.needsExpiry && form[d.expiry] === "" && (files[d.field] || (existing === undefined && d.required))) e[d.expiry] = "Expiry date is required";
  }
  return e;
}
