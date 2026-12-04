import { api } from "@/lib/api";
export async function fileBlobUrl(id) {
  const res = await api(`/api/files/${id}`);
  return URL.createObjectURL(await res.blob());
}
export async function openFile(id) {
  const w = window.open("", "_blank");
  try { w.location.href = await fileBlobUrl(id); } catch { w?.close(); alert("Could not open file"); }
}
