// Remembers which Home button opened the audit form
let wanted = "";
export const startAudit = (type) => { wanted = type; };
export const takeStart = () => { const type = wanted; wanted = ""; return type; };
