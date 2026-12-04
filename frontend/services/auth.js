import { api } from "@/lib/api";
import { setToken, clearToken } from "@/lib/auth";
export async function login(email, password) {
  const { access_token } = await api("/api/auth/login", { method: "POST", json: { email: email.trim(), password } });
  setToken(access_token);
}
export const logout = () => clearToken();
