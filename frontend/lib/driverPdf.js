import { toPng } from "html-to-image";
import { api } from "@/lib/api";
import { CITY } from "@/constants/cities";
import { fmtDate } from "@/lib/format";

const RED = [198, 40, 40];
const INK = [15, 23, 42];
const GREY = [100, 116, 139];

function loadImg(src) {
  return new Promise((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = () => rej(new Error("Image load failed"));
    i.src = src;
  });
}

// Any image -> white-backed JPEG (also converts webp/png safely for jsPDF)
async function toJpeg(src, maxW = 1000) {
  const img = await loadImg(src);
  const k = Math.min(1, maxW / img.naturalWidth);
  const w = Math.round(img.naturalWidth * k), h = Math.round(img.naturalHeight * k);
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);
  return { data: c.toDataURL("image/jpeg", 0.85), w, h };
}

async function fileImage(id) {
  if (!id) return null;
  try {
    const res = await api(`/api/files/${id}`);
    const b = await res.blob();
    if (!b.type.startsWith("image/")) return { pdf: true };
    const url = URL.createObjectURL(b);
    try { return await toJpeg(url); } finally { URL.revokeObjectURL(url); }
  } catch { return null; }
}

function fit(w, h, bw, bh) {
  const k = Math.min(bw / w, bh / h);
  return { w: w * k, h: h * k };
}

export async function downloadDriverPdf(cards, driver) {
  const [cardEl, backEl] = Array.isArray(cards) ? cards : [cards, null];
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const M = 15, W = 210;

  const [logo, photo, aadhaarImg, panImg] = await Promise.all([
    toJpeg("/route39-logo.png", 600).catch(() => null),
    fileImage(driver.photo_file_id),
    fileImage(driver.aadhaar_file_id),
    fileImage(driver.pan_file_id),
  ]);
  let cardPng = null;
  if (cardEl) {
    const OPTS = { pixelRatio: 3 };
    try { cardPng = await toPng(cardEl, OPTS); }
    catch (e) {
      console.warn("ID card capture failed, retrying without web fonts:", e);
      try { cardPng = await toPng(cardEl, { ...OPTS, skipFonts: true }); }
      catch (e2) { console.error("ID card capture failed", e2); }
    }
  }

  let backPng = null;
  if (backEl) {
    try { backPng = await toPng(backEl, { pixelRatio: 3 }); }
    catch (e) {
      try { backPng = await toPng(backEl, { pixelRatio: 3, skipFonts: true }); }
      catch (e2) { console.error("ID card back capture failed", e2); }
    }
  }

  const header = (title) => {
    if (logo) { const d = fit(logo.w, logo.h, 40, 12); doc.addImage(logo.data, "JPEG", M, 12, d.w, d.h); }
    doc.setFont("helvetica", "bold").setFontSize(11).setTextColor(...INK);
    doc.text(title, W - M, 16, { align: "right" });
    doc.setFont("helvetica", "normal").setFontSize(8).setTextColor(...GREY);
    doc.text(`Generated ${fmtDate(new Date())}`, W - M, 21, { align: "right" });
    doc.setDrawColor(...RED).setLineWidth(0.8).line(M, 28, W - M, 28);
  };
  const footer = (n, total) => {
    doc.setFont("helvetica", "normal").setFontSize(7.5).setTextColor(...GREY);
    doc.text("Confidential. Contains personal KYC data. Handle with care.", M, 289);
    doc.text(`Page ${n} of ${total}`, W - M, 289, { align: "right" });
  };

  // ---------- Page 1: profile ----------
  header("Driver KYC Profile");

  doc.setFont("helvetica", "bold").setFontSize(22).setTextColor(...INK);
  doc.text(String(driver.name || "").toUpperCase(), M, 45);
  doc.setFont("helvetica", "bold").setFontSize(12).setTextColor(...RED);
  doc.text(driver.driver_id, M, 53);
  doc.setFont("helvetica", "normal").setFontSize(10).setTextColor(...GREY);
  doc.text(`${CITY[driver.city] || driver.city}  |  Onboarded ${fmtDate(driver.created_at)}`, M, 60);

  const px = W - M - 28, py = 34;
  doc.setDrawColor(203, 213, 225).setLineWidth(0.3).rect(px, py, 28, 35);
  if (photo && photo.data) {
    const d = fit(photo.w, photo.h, 27, 34);
    doc.addImage(photo.data, "JPEG", px + (28 - d.w) / 2, py + (35 - d.h) / 2, d.w, d.h);
  }

  let y = 82;
  const section = (title) => {
    doc.setFont("helvetica", "bold").setFontSize(9).setTextColor(...GREY);
    doc.text(title, M, y);
    doc.setDrawColor(226, 232, 240).setLineWidth(0.3).line(M, y + 3, W - M, y + 3);
    y += 11;
  };

  const aadhaar = driver.aadhaar ? String(driver.aadhaar).replace(/(\d{4})(?=\d)/g, "$1 ") : (driver.aadhaar_masked || "-");
  const rows = [
    ["Phone", driver.phone || "-"],
    ["City", CITY[driver.city] || driver.city || "-"],
    ["Vehicle", driver.vehicle_id || "Not assigned"],
    ["Onboarded", fmtDate(driver.created_at)],
    ["PAN", driver.pan || "-"],
    ["Aadhaar", aadhaar],
  ];
  section("DETAILS");
  rows.forEach(([label, value]) => {
    doc.setFont("helvetica", "normal").setFontSize(10).setTextColor(...GREY);
    doc.text(label, M, y);
    doc.setFont("helvetica", "bold").setFontSize(11).setTextColor(...INK);
    doc.text(String(value), M + 55, y);
    doc.setDrawColor(241, 245, 249).setLineWidth(0.2).line(M, y + 3.5, W - M, y + 3.5);
    y += 10;
  });

  // ---------- Documents: one per row ----------
  y += 8;
  section("DOCUMENTS");
  const boxW = W - 2 * M, boxH = 65;
  [["Aadhaar card", aadhaarImg], ["PAN card", panImg], ["Driver photo", photo]].forEach(([label, img]) => {
    if (y + boxH + 14 > 280) { doc.addPage(); header("Driver KYC Profile"); y = 42; }
    doc.setFont("helvetica", "bold").setFontSize(10).setTextColor(...INK);
    doc.text(label, M, y);
    const by = y + 3;
    doc.setDrawColor(203, 213, 225).setLineWidth(0.3).rect(M, by, boxW, boxH);
    if (img && img.data) {
      const d = fit(img.w, img.h, boxW - 4, boxH - 4);
      doc.addImage(img.data, "JPEG", M + (boxW - d.w) / 2, by + (boxH - d.h) / 2, d.w, d.h);
    } else {
      doc.setFont("helvetica", "normal").setFontSize(9).setTextColor(...GREY);
      doc.text(img && img.pdf ? "PDF file (not embedded)" : "Not available", W / 2, by + boxH / 2, { align: "center" });
    }
    y = by + boxH + 11;
  });

  // ---------- Last page: ID card ----------
  doc.addPage();
  header("Driver ID Card");
  if (cardPng) {
    const cw = 82, ch = cw * (540 / 340), gap = 8;
    const x0 = backPng ? (W - (2 * cw + gap)) / 2 : (W - cw) / 2;
    doc.addImage(cardPng, "PNG", x0, 45, cw, ch);
    if (backPng) doc.addImage(backPng, "PNG", x0 + cw + gap, 45, cw, ch);
  } else {
    doc.setFont("helvetica", "normal").setFontSize(10).setTextColor(...GREY);
    doc.text("ID card image could not be generated.", W / 2, 60, { align: "center" });
  }

  const total = doc.getNumberOfPages();
  for (let n = 1; n <= total; n++) { doc.setPage(n); footer(n, total); }

  const safe = String(driver.name || "").trim().replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "");
  doc.save(`${driver.driver_id}${safe ? "-" + safe : ""}.pdf`);
}
