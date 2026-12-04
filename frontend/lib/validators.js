// Mirrors backend/app/models/common.py
export const PHONE_RE = /^[6-9]\d{9}$/;
export const PAN_RE = /^[A-Za-z]{5}[0-9]{4}[A-Za-z]$/;
export const AADHAAR_RE = /^\d{12}$/;
export const LICENSE_RE = /^[A-Za-z]{2}\d{2}[ -]?\d{11}$/;

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
export const ALLOWED_UPLOAD_TYPES = ["image/jpeg", "image/png", "application/pdf"];

export function validateDriver(f) {
  const e = {};
  if (!f.name || f.name.trim().length < 2) e.name = "Enter the driver's full name";
  if (!PHONE_RE.test(f.phone)) e.phone = "Enter a valid 10-digit mobile number";
  if (!f.city) e.city = "Select a city";
  if (!PAN_RE.test(f.pan)) e.pan = "PAN format: ABCDE1234F";
  if (!AADHAAR_RE.test(f.aadhaar)) e.aadhaar = "Aadhaar must be 12 digits";
  if (!f.photo) e.photo = "Upload driver photo";
  if (!f.aadhaar_doc) e.aadhaar_doc = "Upload Aadhaar card";
  if (!f.pan_doc) e.pan_doc = "Upload PAN card";
  if (!LICENSE_RE.test(f.license_no || "")) e.license_no = "Format: TN39 20190012345";
  if (!f.emergency_name || f.emergency_name.trim().length < 2) e.emergency_name = "Enter the emergency contact's name";
  if (!PHONE_RE.test(f.emergency_phone || "")) e.emergency_phone = "Enter a valid 10-digit mobile number";
  else if (f.emergency_phone === f.phone) e.emergency_phone = "Must be different from the driver's number";
  return e;
}

export function validateFile(file) {
  if (!ALLOWED_UPLOAD_TYPES.includes(file.type)) return "Only JPG, PNG or PDF allowed";
  if (file.size > MAX_UPLOAD_BYTES) return "Max file size is 5 MB";
  return "";
}

export const VEHICLE_CODE_RE = /^[A-Z0-9-]{2,20}$/;
export const REG_NO_RE = /^[A-Z]{2}\d{1,2}[A-Z]{0,3}\d{1,4}$/;
export const VIN_RE = /^[A-HJ-NPR-Z0-9]{17}$/;

export function validateVehicle(v) {
  const e = {};
  if (!VEHICLE_CODE_RE.test(v.vehicle_code)) e.vehicle_code = "2-20 letters, numbers or dashes, e.g. R39-TUP-001";
  if (!REG_NO_RE.test(v.reg_no)) e.reg_no = "Enter a valid registration number, e.g. TN39AB1234";
  if (!VIN_RE.test(v.vin)) e.vin = "VIN must be exactly 17 characters (no I, O or Q)";
  if (!v.city) e.city = "Select a city";
  return e;
}
