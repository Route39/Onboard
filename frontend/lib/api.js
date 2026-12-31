import { getToken, clearToken } from "@/lib/auth";

const API = process.env.NEXT_PUBLIC_API_URL;

export async function api(path, { json, headers = {}, ...opts } = {}) {
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (json) { headers["Content-Type"] = "application/json"; opts.body = JSON.stringify(json); }
  const res = await fetch(API + path, { ...opts, headers });
  if (res.status === 401 && !path.startsWith("/api/auth")) {
    clearToken();
    window.location.href = window.location.pathname.startsWith("/app") ? "/app/login" : "/login";
    throw new Error("Session expired");
  }
  const isJson = res.headers.get("content-type")?.includes("json");
  const data = isJson ? await res.json() : res;
  if (!res.ok) throw new Error(typeof data.detail === "string" ? data.detail : "Request failed");
  return data;
}
