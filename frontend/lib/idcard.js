import { toPng } from "html-to-image";

// No cacheBust: it appends "?t=..." to URLs, which breaks blob: photo URLs.
const OPTS = { pixelRatio: 3 };

async function render(node) {
  try {
    return await toPng(node, OPTS);
  } catch (e) {
    console.warn("ID card export failed, retrying without web fonts:", e);
    return await toPng(node, { ...OPTS, skipFonts: true });
  }
}

async function renderAll(nodes) {
  const out = [];
  for (const n of [].concat(nodes).filter(Boolean)) out.push(await render(n));
  return out;
}

function loadImg(src) {
  return new Promise((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = () => rej(new Error("Image load failed"));
    i.src = src;
  });
}

// Front + back side by side in one PNG
async function stitch(urls) {
  if (urls.length === 1) return urls[0];
  const imgs = await Promise.all(urls.map(loadImg));
  const gap = 48;
  const w = imgs.reduce((s, i) => s + i.naturalWidth, 0) + gap * (imgs.length - 1);
  const h = Math.max(...imgs.map((i) => i.naturalHeight));
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const ctx = c.getContext("2d");
  let x = 0;
  imgs.forEach((i) => { ctx.drawImage(i, x, 0); x += i.naturalWidth + gap; });
  return c.toDataURL("image/png");
}

export async function downloadIdCard(nodes, driverId) {
  const url = await stitch(await renderAll(nodes));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${driverId}-id-card.png`;
  a.click();
}

export async function printIdCard(nodes, driverId) {
  const w = window.open("", "_blank");
  try {
    const urls = await renderAll(nodes);
    const imgs = urls.map((u) => `<img src="${u}">`).join("");
    w.document.write(`<!doctype html><html><head><title>${driverId} ID card</title>
      <style>@page{size:auto;margin:12mm}body{margin:0;display:flex;gap:6mm;justify-content:center;align-items:flex-start}
      img{width:54mm;height:auto}</style></head>
      <body>${imgs}<script>window.onload=function(){setTimeout(function(){window.print();},300)}</script></body></html>`);
    w.document.close();
  } catch (e) {
    w?.close();
    throw e;
  }
}
