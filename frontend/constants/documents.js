export const DOC_TYPES = [
  { key: "aadhaar_file_id", label: "Aadhaar card", short: "Aadhaar" },
  { key: "pan_file_id", label: "PAN card", short: "PAN" },
  { key: "photo_file_id", label: "Driver photo", short: "Photo" },
];
export const DOC_FILTERS = [{ key: "ALL", label: "All" }, ...DOC_TYPES.map((d) => ({ key: d.key, label: d.short }))];
export const driverDocs = (driver) => DOC_TYPES.map((d) => ({ label: d.label, id: driver[d.key] }));
