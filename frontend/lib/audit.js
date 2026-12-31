export const formatWhen = (d) =>
  new Date(d).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "2-digit", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
export const photoCount = (audit) => Object.values(audit.photos).reduce((n, ids) => n + ids.length, 0);
