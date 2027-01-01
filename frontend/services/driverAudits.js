// Sends a driver's audit without a login
async function send(path, body, token) {
  const form = body instanceof FormData;
  const headers = form ? {} : { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/driver-audits${path}`, { method: "POST", headers, body: form ? body : JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (res.ok) return data;
  throw new Error(typeof data.detail === "string" ? data.detail : "Request failed");
}

export const startReport = async (phone) => (await send("/start", { phone })).token;
export const sendPhoto = (file, token) => {
  const body = new FormData();
  body.append("photo", file);
  return send("/photos", body, token);
};
export const sendAudit = (audit, token) => send("", audit, token);
