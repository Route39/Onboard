import { PHONE_RE, PAN_RE, AADHAAR_RE } from "@/lib/validators";

export const IFSC_RE = /^[A-Za-z]{4}0[A-Za-z0-9]{6}$/;
export const ACCOUNT_RE = /^\d{9,18}$/;

export function validateEmployee(f) {
  const e = {};
  if (!f.name || f.name.trim().length < 2) e.name = "Enter the employee's full name";
  if (!PHONE_RE.test(f.phone)) e.phone = "Enter a valid 10-digit mobile number";
  if (!f.city) e.city = "Select a city";
  if (!f.designation || f.designation.trim().length < 2) e.designation = "Enter the designation";
  if (!f.department) e.department = "Select a department";
  if (!PAN_RE.test(f.pan)) e.pan = "PAN format: ABCDE1234F";
  if (!AADHAAR_RE.test(f.aadhaar)) e.aadhaar = "Aadhaar must be 12 digits";
  if (!f.photo) e.photo = "Upload employee photo";
  if (!f.aadhaar_doc) e.aadhaar_doc = "Upload Aadhaar card";
  if (!f.pan_doc) e.pan_doc = "Upload PAN card";
  if (!f.emergency_name || f.emergency_name.trim().length < 2) e.emergency_name = "Enter the emergency contact's name";
  if (!PHONE_RE.test(f.emergency_phone || "")) e.emergency_phone = "Enter a valid 10-digit mobile number";
  else if (f.emergency_phone === f.phone) e.emergency_phone = "Must be different from the employee's number";
  if (f.bank_account && !ACCOUNT_RE.test(f.bank_account)) e.bank_account = "Account number must be 9-18 digits";
  if (f.ifsc && !IFSC_RE.test(f.ifsc)) e.ifsc = "IFSC format: SBIN0001234";
  if ((f.bank_account && !f.ifsc) || (!f.bank_account && f.ifsc)) e.ifsc = e.ifsc || "Enter both account number and IFSC";
  return e;
}
