"use client";
import { useFileUrl } from "@/hooks/useFileUrl";
import { initials } from "@/lib/format";

export default function DriverAvatar({ driver, size = 36 }) {
  const url = useFileUrl(driver.photo_file_id);
  const style = { width: size, height: size };
  if (url) return <img src={url} alt={driver.name} style={style} className="shrink-0 rounded-full object-cover ring-1 ring-slate-200" />;
  return (
    <span style={style} className="flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#C62828] to-[#9F1D1A] text-[11px] font-semibold text-white">
      {initials(driver.name)}
    </span>
  );
}
