export const initials = (n) => (n || "").split(" ").filter(Boolean).slice(0, 2).map((s) => s[0]).join("").toUpperCase();
export const fmtDate = (d) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "-");
