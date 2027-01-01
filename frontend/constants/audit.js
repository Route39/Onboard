export const AUDIT_TYPES = ["Check-in Audit", "Check-out Audit", "Other"];
export const AUDIT_PHOTOS = [
  { key: "selfie", label: "Captain Selfie", max: 1 },
  { key: "front", label: "Auto Front Photo", max: 1 },
  { key: "left", label: "Auto Left Side Photo", max: 1 },
  { key: "right", label: "Auto Right Side Photo", max: 1 },
  { key: "back", label: "Auto Back Side Photo", max: 1 },
  { key: "dashboard", label: "Front Dashboard Photo (Odometer)", max: 1, optional: true },
];
// Photo list of audits saved before the form changed, only used to show them
export const OLD_AUDIT_PHOTOS = [
  { key: "front", label: "Front Image", max: 5 },
  { key: "back", label: "Back Image", max: 5 },
  { key: "left", label: "Left Image", max: 5 },
  { key: "right", label: "Right Image", max: 5 },
  { key: "right_mirror", label: "Right Mirror Image", max: 1 },
  { key: "left_mirror", label: "Left Mirror Image", max: 1 },
  { key: "front_indicators", label: "Front Left and Right Indicator Image", max: 5 },
  { key: "back_indicators", label: "Back Left and Right Indicator Image", max: 5 },
  { key: "battery", label: "All Battery Image", max: 5 },
  { key: "charging_port", label: "Charging Port Image", max: 1 },
  { key: "previous_dents", label: "Previous Dent Images", max: 5 },
  { key: "tyres", label: "All Tyres Images", max: 5 },
  { key: "stepney", label: "Stepney Images", max: 1 },
];
