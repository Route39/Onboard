export const DETAILS = [
  { key: "model", label: "Model", placeholder: "Vehicle model" },
  { key: "vin", label: "Chassis number (VIN)", placeholder: "17 characters", max: 17, code: true },
  { key: "motor_no", label: "Motor number", placeholder: "As printed on the motor", max: 40, code: true },
  { key: "battery_no", label: "Battery number", placeholder: "As printed on the battery", max: 40, code: true },
  { key: "owner_name", label: "Fleet owner", placeholder: "Full name", max: 80 },
];
export const DOCS = [
  { key: "rc", label: "RC", field: "rc_doc", file: "rc_file_id", expiry: "rc_expiry", required: true },
  { key: "insurance", label: "Insurance", field: "insurance_doc", file: "insurance_file_id", expiry: "insurance_expiry", required: true, needsExpiry: true },
  { key: "permit", label: "Permit", field: "permit_doc", file: "permit_file_id", expiry: "permit_expiry", needsExpiry: true },
  { key: "fitness", label: "Fitness certificate", field: "fitness_doc", file: "fitness_file_id", expiry: "fitness_expiry", needsExpiry: true },
];
export const PHOTOS = [
  { key: "front", label: "Front photo", field: "photo_front", file: "photo_front_file_id", required: true },
  { key: "back", label: "Back photo", field: "photo_back", file: "photo_back_file_id" },
  { key: "side", label: "Side photo", field: "photo_side", file: "photo_side_file_id" },
];
