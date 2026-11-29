// Frame studio engine.
// Everything the studio makes is "baked" into a normal frame: a PNG with see-through photo
// windows + a list of window rectangles — exactly what frameMappings entries look like —
// so saving, GIFs, the develop effect and postcards all work with custom frames unchanged.

const FONTS = {
  script: "'Pacifico', cursive",
  type: "'Special Elite', 'Courier New', monospace",
  hand: "'Homemade Apple', 'Brush Script MT', cursive",
  bold: "'Poppins', Arial, sans-serif",
};
export const TEXT_FONTS = [
  { id: "script", label: "Aa", css: FONTS.script },
  { id: "type", label: "Aa", css: FONTS.type },
  { id: "hand", label: "Aa", css: FONTS.hand },
  { id: "bold", label: "Aa", css: FONTS.bold, weight: 700 },
];
export const fontCss = (id) => (TEXT_FONTS.find((f) => f.id === id) || TEXT_FONTS[0]).css;

export const PALETTES = {
  blush:  { name: "blush",  paper: "#fde4ee", ink: "#7a2149", accent: "#f06ba0", accent2: "#ffffff" },
  cherry: { name: "cherry", paper: "#b3163f", ink: "#fff0f3", accent: "#ff8fb0", accent2: "#5e0a22" },
  sky:    { name: "sky",    paper: "#dcecfa", ink: "#22406b", accent: "#6fa6e0", accent2: "#ffffff" },
  mint:   { name: "mint",   paper: "#dff5ea", ink: "#1f5a43", accent: "#6fcfa4", accent2: "#ffffff" },
  butter: { name: "butter", paper: "#fff3c9", ink: "#6b4b12", accent: "#f2bf3a", accent2: "#ffffff" },
  noir:   { name: "noir",   paper: "#1b1719", ink: "#f8eef2", accent: "#f06ba0", accent2: "#3a3236" },
  lavender: { name: "lavender", paper: "#ece4fb", ink: "#4a2f7a", accent: "#a98be6", accent2: "#ffffff" },
  peach:  { name: "peach",  paper: "#ffe6d6", ink: "#7a3b1f", accent: "#ff9b73", accent2: "#ffffff" },
  mocha:  { name: "mocha",  paper: "#efe2d3", ink: "#4e3426", accent: "#b48463", accent2: "#ffffff" },
  ocean:  { name: "ocean",  paper: "#1f3a63", ink: "#eef5ff", accent: "#7cc0ff", accent2: "#12284a" },
  berry:  { name: "berry",  paper: "#5a1a4a", ink: "#ffeef8", accent: "#ff8ccf", accent2: "#3a0e30" },
};

export const STYLES = [
  { id: "classic", name: "classic" },
  { id: "gingham", name: "gingham" },
  { id: "cloud", name: "cloud" },
  { id: "hearts", name: "hearts" },
  { id: "dots", name: "polka" },
  { id: "scallop", name: "lace" },
  { id: "starry", name: "starry" },
  { id: "stripes", name: "candy" },
  { id: "checker", name: "checker" },
  { id: "polaroid", name: "polaroid" },
  { id: "film", name: "film" },
];
const WINDOW_RADIUS = { film: 4, hearts: 26, gingham: 20, dots: 22, stripes: 16, checker: 10, scallop: 16, starry: 20, polaroid: 2, classic: 14 };

/* ── layout of the photo windows for each shot count (frame units) ─── */
export function templateLayout(shots) {
  const m = 34, gap = 20, caption = 150;
  if (shots === 6) {
    const W = 520, w = (W - m * 2 - gap) / 2, h = 250;
    const windows = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) windows.push({ x: m + c * (w + gap), y: m + r * (h + gap), w, h });
    return { W, H: m + 3 * h + 2 * gap + caption, windows, caption: { y: m + 3 * h + 2 * gap, h: caption } };
  }
  if (shots === 1) {
    const W = 500, w = W - m * 2, h = 400;
    return { W, H: m + h + caption + 10, windows: [{ x: m, y: m, w, h }], caption: { y: m + h, h: caption + 10 } };
  }
  const W = 450, w = W - m * 2, h = Math.round(w * 0.75);
  const windows = Array.from({ length: shots }, (_, i) => ({ x: m, y: m + i * (h + gap), w, h }));
  const top = m + shots * h + (shots - 1) * gap;
  return { W, H: top + caption, windows, caption: { y: top, h: caption } };
}

/* ── small drawing helpers ─────────────────────────────────────────── */
function roundRect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function cloudPath(ctx, x, y, w, h) {
  // a rounded rectangle with scalloped (cloud) edges
  const r = 16;
  ctx.beginPath();
  roundRect(ctx, x + r * 0.6, y + r * 0.6, w - r * 1.2, h - r * 1.2, 20);
  const nx = Math.max(3, Math.round(w / (r * 1.9))), ny = Math.max(3, Math.round(h / (r * 1.9)));
  for (let i = 0; i <= nx; i++) {
    const cx = x + r + ((w - 2 * r) * i) / nx;
    ctx.moveTo(cx + r, y + r); ctx.arc(cx, y + r, r, 0, Math.PI * 2);
    ctx.moveTo(cx + r, y + h - r); ctx.arc(cx, y + h - r, r, 0, Math.PI * 2);
  }
  for (let i = 0; i <= ny; i++) {
    const cy = y + r + ((h - 2 * r) * i) / ny;
    ctx.moveTo(x + r + r, cy); ctx.arc(x + r, cy, r, 0, Math.PI * 2);
    ctx.moveTo(x + w - r + r, cy); ctx.arc(x + w - r, cy, r, 0, Math.PI * 2);
  }
}

function heartPath(ctx, x, y, s) {
  ctx.moveTo(x, y + s * 0.3);
  ctx.bezierCurveTo(x - s * 0.55, y - s * 0.1, x - s * 0.35, y - s * 0.6, x, y - s * 0.25);
  ctx.bezierCurveTo(x + s * 0.35, y - s * 0.6, x + s * 0.55, y - s * 0.1, x, y + s * 0.3);
}

function starPath(ctx, x, y, r, rot = 0) {
  for (let i = 0; i < 10; i++) {
    const a = rot - Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r;
    i ? ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
}
function twinkle(ctx, x, y, r) {
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.closePath();
}
const isDark = (hex) => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 < 110; };

function grain(ctx, W, H, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < (W * H) / 260; i++) {
    ctx.fillStyle = rnd() > 0.5 ? "#000" : "#fff";
    ctx.fillRect(rnd() * W, rnd() * H, 1.4, 1.4);
  }
  ctx.restore();
}

/* ── templates ─────────────────────────────────────────────────────── */
export function generateTemplate({ shots, style, palette }) {
  const p = PALETTES[palette] || PALETTES.blush;
  const { W, H, windows, caption } = templateLayout(shots);
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const ctx = c.getContext("2d");

  // background
  ctx.fillStyle = style === "film" ? (palette === "noir" ? "#141114" : p.accent2 === "#ffffff" ? "#1d181b" : p.accent2) : p.paper;
  ctx.fillRect(0, 0, W, H);
  if (style === "gingham") {
    ctx.save(); ctx.globalAlpha = 0.33; ctx.fillStyle = p.accent;
    for (let x = 0; x < W; x += 36) ctx.fillRect(x, 0, 18, H);
    for (let y = 0; y < H; y += 36) ctx.fillRect(0, y, W, 18);
    ctx.restore();
  } else if (style === "cloud") {
    ctx.fillStyle = p.accent; ctx.globalAlpha = 0.35;
    for (let y = 14, row = 0; y < H; y += 30, row++) for (let x = row % 2 ? 26 : 11; x < W; x += 30) { ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
  } else if (style === "hearts") {
    ctx.fillStyle = p.accent; ctx.globalAlpha = 0.4;
    for (let y = 22, row = 0; y < H; y += 46, row++) for (let x = row % 2 ? 46 : 23; x < W; x += 46) { ctx.beginPath(); heartPath(ctx, x, y, 14); ctx.fill(); }
    ctx.globalAlpha = 1;
  } else if (style === "dots") {
    ctx.fillStyle = p.accent; ctx.globalAlpha = 0.42;
    for (let y = 16, row = 0; y < H; y += 32, row++) for (let x = row % 2 ? 32 : 16; x < W; x += 32) { ctx.beginPath(); ctx.arc(x, y, 6.5, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
  } else if (style === "stripes") {
    ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = p.accent;
    for (let x = -H; x < W + H; x += 44) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 20, 0); ctx.lineTo(x + 20 - H, H); ctx.lineTo(x - H, H); ctx.fill(); }
    ctx.restore();
  } else if (style === "checker") {
    ctx.save(); ctx.globalAlpha = 0.26; ctx.fillStyle = p.accent;
    for (let y = 0, r = 0; y < H; y += 24, r++) for (let x = r % 2 ? 24 : 0; x < W; x += 48) ctx.fillRect(x, y, 24, 24);
    ctx.restore();
  } else if (style === "starry") {
    let s = 11;
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < (W * H) / 2600; i++) {
      const x = rnd() * W, y = rnd() * H, r = 3 + rnd() * 7;
      ctx.globalAlpha = 0.35 + rnd() * 0.45;
      ctx.fillStyle = i % 3 === 0 ? p.ink : p.accent;
      ctx.beginPath(); i % 2 ? starPath(ctx, x, y, r, rnd()) : twinkle(ctx, x, y, r * 1.2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (style === "scallop") {
    ctx.fillStyle = p.accent; ctx.globalAlpha = 0.25;
    for (let y = 18, row = 0; y < H; y += 36, row++) for (let x = row % 2 ? 36 : 18; x < W; x += 36) { ctx.beginPath(); twinkle(ctx, x, y, 5); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  if (style !== "film") grain(ctx, W, H, 0.05);

  const mat = isDark(p.paper) ? p.accent2 === "#ffffff" ? "#2a2a2a" : p.accent2 : "#ffffff";
  // things that sit *under* the windows: lace rings, polaroid mats
  windows.forEach((w) => {
    if (style === "scallop") { ctx.fillStyle = mat; cloudPath(ctx, w.x - 13, w.y - 13, w.w + 26, w.h + 26); ctx.fill(); ctx.fillStyle = p.accent; ctx.globalAlpha = 0.35; for (let x = w.x; x <= w.x + w.w; x += 14) for (const y of [w.y - 6, w.y + w.h + 6]) { ctx.beginPath(); ctx.arc(x, y, 1.8, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
    if (style === "polaroid") {
      ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.18)"; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
      ctx.fillStyle = "#fffdf8"; roundRect(ctx, w.x - 12, w.y - 12, w.w + 24, w.h + 24, 4); ctx.fill(); ctx.restore();
    }
  });

  // punch the photo windows (and film sprockets) out
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  windows.forEach((w) => {
    if (style === "cloud") { cloudPath(ctx, w.x, w.y, w.w, w.h); ctx.fill(); }
    else { roundRect(ctx, w.x, w.y, w.w, w.h, WINDOW_RADIUS[style] ?? 14); ctx.fill(); }
  });
  if (style === "film") {
    for (const sx of [9, W - 21]) for (let y = 16; y < H - 20; y += 34) { roundRect(ctx, sx, y, 12, 18, 3); ctx.fill(); }
  }
  if (style === "scallop") {
    // lacy bitten edge all the way round
    const r = 9;
    for (let x = r; x < W; x += r * 2.4) { ctx.beginPath(); ctx.arc(x, 0, r, 0, 7); ctx.arc(x, H, r, 0, 7); ctx.fill(); }
    for (let y = r; y < H; y += r * 2.4) { ctx.beginPath(); ctx.arc(0, y, r, 0, 7); ctx.arc(W, y, r, 0, 7); ctx.fill(); }
  }
  ctx.restore();

  // window rings
  windows.forEach((w, i) => {
    if (style === "gingham") { ctx.strokeStyle = "#fff"; ctx.lineWidth = 12; roundRect(ctx, w.x, w.y, w.w, w.h, 20); ctx.stroke(); }
    if (style === "hearts") { ctx.strokeStyle = p.accent; ctx.lineWidth = 6; roundRect(ctx, w.x, w.y, w.w, w.h, 26); ctx.stroke(); }
    if (style === "dots") { ctx.strokeStyle = mat; ctx.lineWidth = 8; roundRect(ctx, w.x, w.y, w.w, w.h, 22); ctx.stroke(); ctx.strokeStyle = p.accent; ctx.lineWidth = 2; ctx.setLineDash([2, 7]); ctx.lineCap = "round"; roundRect(ctx, w.x - 9, w.y - 9, w.w + 18, w.h + 18, 28); ctx.stroke(); ctx.setLineDash([]); }
    if (style === "stripes" || style === "checker") { ctx.strokeStyle = mat; ctx.lineWidth = 10; roundRect(ctx, w.x, w.y, w.w, w.h, WINDOW_RADIUS[style]); ctx.stroke(); ctx.strokeStyle = p.accent; ctx.lineWidth = 2.5; roundRect(ctx, w.x - 5, w.y - 5, w.w + 10, w.h + 10, WINDOW_RADIUS[style] + 4); ctx.stroke(); }
    if (style === "starry") { ctx.strokeStyle = p.ink; ctx.globalAlpha = 0.55; ctx.lineWidth = 2; roundRect(ctx, w.x - 6, w.y - 6, w.w + 12, w.h + 12, 24); ctx.stroke(); ctx.globalAlpha = 1; ctx.fillStyle = p.ink; [[w.x - 6, w.y - 6], [w.x + w.w + 6, w.y + w.h + 6]].forEach(([x, y]) => { ctx.beginPath(); twinkle(ctx, x, y, 11); ctx.fill(); }); }
    if (style === "polaroid") {
      // washi tape over a corner, alternating sides
      ctx.save(); ctx.translate(i % 2 ? w.x + w.w - 10 : w.x + 10, w.y - 6); ctx.rotate(i % 2 ? 0.5 : -0.5);
      ctx.globalAlpha = 0.72; ctx.fillStyle = p.accent; ctx.fillRect(-30, -10, 60, 20);
      ctx.globalAlpha = 0.35; ctx.fillStyle = "#fff"; for (let k = -26; k < 30; k += 10) ctx.fillRect(k, -10, 4, 20);
      ctx.restore();
    }
    if (style === "classic") {
      ctx.strokeStyle = p.accent2 === "#ffffff" ? "#fff" : p.accent; ctx.lineWidth = 5; roundRect(ctx, w.x, w.y, w.w, w.h, 14); ctx.stroke();
    }
  });
  if (style === "classic") {
    // one clean border with a soft stitched line inside it
    ctx.strokeStyle = p.accent; ctx.lineWidth = 3; roundRect(ctx, 12, 12, W - 24, H - 24, 16); ctx.stroke();
    ctx.setLineDash([5, 6]); ctx.lineCap = "round"; ctx.globalAlpha = 0.4; ctx.lineWidth = 1.5; roundRect(ctx, 20, 20, W - 40, H - 40, 11); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    if (caption) { ctx.fillStyle = p.accent; ctx.globalAlpha = 0.6; for (let k = -2; k <= 2; k++) { ctx.beginPath(); twinkle(ctx, W / 2 + k * 18, caption.y + caption.h - 26, k ? 3.5 : 6); ctx.fill(); } ctx.globalAlpha = 1; }
  }

  return {
    canvas: c, W, H, caption,
    textColor: style === "film" ? "#f8eef2" : p.ink,
    windows: windows.map((w) => ({ x: w.x, y: w.y, w: w.w, h: w.h })),
  };
}

/* ── uploads: find the see-through holes ───────────────────────────── */
// Flood-fills transparent pixels on a downscaled copy; keeps regions that are big enough and
// don't touch the image edge (so the transparent area *around* a cut-out frame isn't a "hole").
export function detectHoles(img, maxSide = 360) {
  const s = Math.min(1, maxSide / Math.max(img.width, img.height));
  const cw = Math.max(1, Math.round(img.width * s)), ch = Math.max(1, Math.round(img.height * s));
  const c = document.createElement("canvas");
  c.width = cw; c.height = ch;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, cw, ch);
  const a = ctx.getImageData(0, 0, cw, ch).data;
  const seen = new Uint8Array(cw * ch);
  const regions = [];
  const stack = [];
  for (let i = 0; i < cw * ch; i++) {
    if (seen[i] || a[i * 4 + 3] > 40) continue;
    let minX = cw, minY = ch, maxX = 0, maxY = 0, count = 0, edge = false;
    stack.push(i); seen[i] = 1;
    while (stack.length) {
      const j = stack.pop();
      const x = j % cw, y = (j / cw) | 0;
      count++;
      if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
      if (x === 0 || y === 0 || x === cw - 1 || y === ch - 1) edge = true;
      const nb = [j - 1, j + 1, j - cw, j + cw];
      for (let k = 0; k < 4; k++) {
        const n = nb[k];
        if (n < 0 || n >= cw * ch || seen[n]) continue;
        if ((k === 0 && x === 0) || (k === 1 && x === cw - 1)) continue;
        if (a[n * 4 + 3] <= 40) { seen[n] = 1; stack.push(n); }
      }
    }
    if (!edge && count > cw * ch * 0.01) regions.push({ x: minX / s, y: minY / s, w: (maxX - minX + 1) / s, h: (maxY - minY + 1) / s });
  }
  // reading order: rows top→bottom, then left→right within a row
  regions.sort((p, q) => p.y - q.y);
  const rows = [];
  regions.forEach((r) => {
    const row = rows.find((rw) => Math.abs(rw[0].y + rw[0].h / 2 - (r.y + r.h / 2)) < Math.min(rw[0].h, r.h) / 2);
    row ? row.push(r) : rows.push([r]);
  });
  return rows.flatMap((rw) => rw.sort((p, q) => p.x - q.x));
}

// Turn an uploaded image into a frame base: normalised to ~500 units wide.
// If it has no see-through holes, cut them in using the template layout for this shot count.
export function frameFromUpload(img, shots) {
  const targetW = 500;
  const k = targetW / img.width;
  const W = targetW, H = Math.round(img.height * k);
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const ctx = c.getContext("2d");
  ctx.drawImage(img, 0, 0, W, H);

  let windows = detectHoles(img).map((r) => ({ x: r.x * k, y: r.y * k, w: r.w * k, h: r.h * k }));
  let cut = false;
  if (windows.length === 0) {
    // no holes → punch them, scaling the template layout into the image (keeping some border)
    const lay = templateLayout(shots);
    // keep the template's proportions, centred in the image
    const k2 = Math.min(W / lay.W, H / lay.H);
    const ox = (W - lay.W * k2) / 2, oy = (H - lay.H * k2) / 2;
    windows = lay.windows.map((w) => ({ x: ox + w.x * k2, y: oy + w.y * k2, w: w.w * k2, h: w.h * k2 }));
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    windows.forEach((w) => { roundRect(ctx, w.x, w.y, w.w, w.h, 14); ctx.fill(); });
    ctx.restore();
    ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = 6;
    windows.forEach((w) => { roundRect(ctx, w.x, w.y, w.w, w.h, 14); ctx.stroke(); });
    cut = true;
  }
  return { canvas: c, W, H, windows, cut, textColor: "#ffffff" };
}

/* ── charms (sticker-style, drawn as SVG so they look the same everywhere) ── */
const sticker = (inner) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 120 120"><g stroke="#fff" stroke-width="9" stroke-linejoin="round" paint-order="stroke">${inner}</g></svg>`;

export const CHARMS = [
  { id: "heart", name: "heart", svg: sticker(`<path d="M50 88C18 66 6 46 14 28c7-15 27-17 36-2 9-15 29-13 36 2 8 18-4 38-36 60z" fill="#ff5c93"/><path d="M28 30c5-6 12-6 16-2" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>`) },
  { id: "star", name: "star", svg: sticker(`<path d="M50 6l12 28 30 3-23 20 7 30-26-16-26 16 7-30L8 37l30-3z" fill="#ffd43b"/>`) },
  { id: "sparkle", name: "sparkle", svg: sticker(`<path d="M50 4c4 26 10 38 46 46-36 8-42 20-46 46-4-26-10-38-46-46 36-8 42-20 46-46z" fill="#ffb3d1"/>`) },
  { id: "bow", name: "bow", svg: sticker(`<path d="M50 44C36 22 10 18 10 40s26 22 40 10c14 12 40 12 40-10S64 22 50 44z" fill="#ff7aa8"/><path d="M46 52L24 86l10-3 4 9 14-38zM54 52l22 34-10-3-4 9-14-38z" fill="#ff5c93"/><circle cx="50" cy="47" r="9" fill="#e23d78"/>`) },
  { id: "cherry", name: "cherry", svg: sticker(`<path d="M36 64C40 40 52 22 70 10M66 66C64 44 66 26 70 10" stroke="#3f8f4a" stroke-width="5" fill="none"/><path d="M70 10c10-4 22 0 24 10-12 4-20 0-24-10z" fill="#5bbf6a"/><circle cx="32" cy="72" r="18" fill="#e5194b"/><circle cx="68" cy="74" r="18" fill="#e5194b"/><circle cx="26" cy="66" r="5" fill="#fff" opacity=".7"/><circle cx="62" cy="68" r="5" fill="#fff" opacity=".7"/>`) },
  { id: "flower", name: "flower", svg: sticker(`<g fill="#ffffff"><circle cx="50" cy="22" r="18"/><circle cx="77" cy="42" r="18"/><circle cx="67" cy="74" r="18"/><circle cx="33" cy="74" r="18"/><circle cx="23" cy="42" r="18"/></g><circle cx="50" cy="52" r="15" fill="#ffd43b"/>`) },
  { id: "cloud", name: "cloud", svg: sticker(`<path d="M24 78c-14 0-20-18-8-26-2-16 16-26 28-16 6-16 30-16 34 4 16-2 22 20 8 30-2 6-6 8-12 8z" fill="#ffffff"/><circle cx="40" cy="58" r="3" fill="#7a2149"/><circle cx="62" cy="58" r="3" fill="#7a2149"/><path d="M46 66q5 5 10 0" stroke="#7a2149" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="34" cy="65" r="4" fill="#ff9cc0"/><circle cx="68" cy="65" r="4" fill="#ff9cc0"/>`) },
  { id: "moon", name: "moon", svg: sticker(`<path d="M66 8C42 12 26 32 28 56s24 40 48 36C58 84 46 66 48 46S58 14 66 8z" fill="#ffe27a"/><path d="M80 20l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#ffd43b"/>`) },
  { id: "smile", name: "smiley", svg: sticker(`<circle cx="50" cy="50" r="40" fill="#ffd43b"/><circle cx="36" cy="42" r="5" fill="#5b3a00"/><circle cx="64" cy="42" r="5" fill="#5b3a00"/><path d="M32 58q18 20 36 0" stroke="#5b3a00" stroke-width="5" fill="none" stroke-linecap="round"/>`) },
  { id: "lips", name: "kiss", svg: sticker(`<path d="M8 50c10-16 24-24 34-16 4-3 12-3 16 0 10-8 24 0 34 16-12 22-30 30-42 30S20 72 8 50z" fill="#e5194b"/><path d="M14 50q36 10 72 0" stroke="#9c0a2e" stroke-width="3" fill="none"/>`) },
  { id: "butterfly", name: "butterfly", svg: sticker(`<path d="M48 48C38 24 14 14 10 28s8 30 34 26c-22 6-28 24-16 30s18-14 20-30zM52 48c10-24 34-34 38-20s-8 30-34 26c22 6 28 24 16 30s-18-14-20-30z" fill="#b9a2ff"/><rect x="46" y="30" width="8" height="46" rx="4" fill="#4b2f7a"/>`) },
  { id: "music", name: "note", svg: sticker(`<path d="M38 74V24l40-10v48" stroke="#ff5c93" stroke-width="8" fill="none" stroke-linecap="round"/><ellipse cx="28" cy="76" rx="14" ry="11" fill="#ff5c93"/><ellipse cx="68" cy="66" rx="14" ry="11" fill="#ff5c93"/>`) },
  { id: "strawberry", name: "strawberry", svg: sticker(`<path d="M50 92C26 80 12 58 16 40c3-12 18-16 34-10 16-6 31-2 34 10 4 18-10 40-34 52z" fill="#ff3d5f"/><path d="M50 32c-8-10-22-10-26-4 8 0 14 4 18 8-8-2-14 2-16 6 10-2 18-2 24-4 6 2 14 2 24 4-2-4-8-8-16-6 4-4 10-8 18-8-4-6-18-6-26 4z" fill="#3fa35a" stroke="none"/><g fill="#ffe08a" stroke="none"><ellipse cx="34" cy="52" rx="2.4" ry="3.4"/><ellipse cx="50" cy="48" rx="2.4" ry="3.4"/><ellipse cx="66" cy="52" rx="2.4" ry="3.4"/><ellipse cx="42" cy="66" rx="2.4" ry="3.4"/><ellipse cx="58" cy="66" rx="2.4" ry="3.4"/><ellipse cx="50" cy="80" rx="2.4" ry="3.4"/></g>`), for: ["blush", "cherry", "peach"] },
  { id: "bunny", name: "bunny", svg: sticker(`<ellipse cx="34" cy="28" rx="10" ry="24" fill="#fff"/><ellipse cx="66" cy="28" rx="10" ry="24" fill="#fff"/><g stroke="none"><ellipse cx="34" cy="30" rx="4.5" ry="16" fill="#ffb3c9"/><ellipse cx="66" cy="30" rx="4.5" ry="16" fill="#ffb3c9"/></g><ellipse cx="50" cy="64" rx="34" ry="28" fill="#fff"/><g stroke="none"><circle cx="38" cy="62" r="4" fill="#3b2a2f"/><circle cx="62" cy="62" r="4" fill="#3b2a2f"/><path d="M46 70h8l-4 4z" fill="#ff8fb0"/><circle cx="30" cy="72" r="5" fill="#ffc2d6"/><circle cx="70" cy="72" r="5" fill="#ffc2d6"/></g>`), for: ["blush", "sky", "lavender", "mint"] },
  { id: "teddy", name: "teddy", svg: sticker(`<circle cx="24" cy="28" r="14" fill="#b07b52"/><circle cx="76" cy="28" r="14" fill="#b07b52"/><circle cx="50" cy="56" r="36" fill="#b07b52"/><g stroke="none"><circle cx="24" cy="28" r="7" fill="#e3b892"/><circle cx="76" cy="28" r="7" fill="#e3b892"/><ellipse cx="50" cy="68" rx="15" ry="12" fill="#e3b892"/><ellipse cx="50" cy="63" rx="6" ry="4.5" fill="#3b2418"/><circle cx="37" cy="50" r="4" fill="#3b2418"/><circle cx="63" cy="50" r="4" fill="#3b2418"/></g>`), for: ["mocha", "butter", "peach"] },
  { id: "cupcake", name: "cupcake", svg: sticker(`<path d="M24 56h52l-8 34H32z" fill="#7cc0ff"/><path d="M20 58c-6-14 6-24 14-22 0-12 10-20 16-20s16 8 16 20c8-2 20 8 14 22z" fill="#ffb3cf"/><g stroke="none"><circle cx="50" cy="14" r="7" fill="#e5194b"/><path d="M36 64v22M50 64v24M64 64v22" stroke="#5a9bd8" stroke-width="3"/><rect x="34" y="40" width="5" height="2.5" rx="1" fill="#fff" transform="rotate(30 36 41)"/><rect x="56" y="34" width="5" height="2.5" rx="1" fill="#ffd43b" transform="rotate(-20 58 35)"/><rect x="62" y="48" width="5" height="2.5" rx="1" fill="#7cc0ff"/><rect x="44" y="50" width="5" height="2.5" rx="1" fill="#6fcfa4" transform="rotate(60 46 51)"/></g>`), for: ["blush", "sky", "lavender"] },
  { id: "rainbow", name: "rainbow", svg: sticker(`<g fill="none" stroke-linecap="round"><path d="M10 74a40 40 0 0 1 80 0" stroke="#fff" stroke-width="30"/><path d="M14 74a36 36 0 0 1 72 0" stroke="#ff6b8b" stroke-width="8" paint-order="normal"/><path d="M22 74a28 28 0 0 1 56 0" stroke="#ffc94d" stroke-width="8" paint-order="normal"/><path d="M30 74a20 20 0 0 1 40 0" stroke="#7cc0ff" stroke-width="8" paint-order="normal"/></g><circle cx="16" cy="78" r="11" fill="#fff"/><circle cx="84" cy="78" r="11" fill="#fff"/>`), for: ["sky", "butter", "lavender"] },
  { id: "tulip", name: "tulip", svg: sticker(`<path d="M50 54v38" stroke="#3fa35a" stroke-width="5" fill="none"/><path d="M50 84c-14 0-22-10-24-20 10 2 20 8 24 20zM50 80c8-12 18-16 26-16-2 10-12 18-26 16z" fill="#5bbf6a"/><path d="M28 22c6 4 12 8 14 14 2-8 6-14 8-18 2 4 6 10 8 18 2-6 8-10 14-14 2 20-4 36-22 36S26 42 28 22z" fill="#ff7aa8"/>`), for: ["blush", "cherry", "mint", "peach"] },
  { id: "clover", name: "clover", svg: sticker(`<g fill="#4cb56a"><path d="M50 48C34 46 26 30 34 22s16 0 16 10c0-10 8-18 16-10s0 24-16 26z"/><path d="M50 52c-16 2-24 18-16 26s16 0 16-10c0 10 8 18 16 10s0-24-16-26z"/><path d="M48 50c-2-16-18-24-26-16s0 16 10 16c-10 0-18 8-10 16s24 0 26-16z"/><path d="M52 50c2-16 18-24 26-16s0 16-10 16c10 0 18 8 10 16s-24 0-26-16z"/></g><path d="M52 54q8 20 2 36" stroke="#2f8a4a" stroke-width="5" fill="none" stroke-linecap="round"/>`), for: ["mint"] },
  { id: "lemon", name: "lemon", svg: sticker(`<circle cx="50" cy="52" r="38" fill="#ffd43b"/><circle cx="50" cy="52" r="30" fill="#fff6c2" stroke="none"/><g fill="#ffe36b" stroke="none">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="M50 52L${50 + 27 * Math.cos(i * 0.785 + 0.1)} ${52 + 27 * Math.sin(i * 0.785 + 0.1)}A27 27 0 0 1 ${50 + 27 * Math.cos(i * 0.785 + 0.68)} ${52 + 27 * Math.sin(i * 0.785 + 0.68)}z"/>`).join("")}</g>`), for: ["butter", "mint"] },
  { id: "sun", name: "sun", svg: sticker(`<g fill="#ffb02e">${Array.from({ length: 10 }, (_, i) => `<path d="M50 50L${50 + 46 * Math.cos(i * 0.628)} ${50 + 46 * Math.sin(i * 0.628)}L${50 + 30 * Math.cos(i * 0.628 + 0.31)} ${50 + 30 * Math.sin(i * 0.628 + 0.31)}z"/>`).join("")}</g><circle cx="50" cy="50" r="26" fill="#ffd43b"/><g stroke="none" fill="#7a4a00"><circle cx="41" cy="47" r="3"/><circle cx="59" cy="47" r="3"/></g><path d="M42 57q8 7 16 0" stroke="#7a4a00" stroke-width="3" fill="none" stroke-linecap="round"/><g stroke="none" fill="#ff8a65" opacity=".6"><circle cx="35" cy="56" r="4"/><circle cx="65" cy="56" r="4"/></g>`), for: ["butter", "peach", "sky"] },
  { id: "planet", name: "planet", svg: sticker(`<circle cx="50" cy="50" r="26" fill="#a98be6"/><ellipse cx="50" cy="52" rx="46" ry="12" fill="none" stroke="#ffd3ea" stroke-width="7" transform="rotate(-18 50 52)"/><path d="M28 40a26 26 0 0 1 44 0" fill="#a98be6" stroke="none"/><circle cx="42" cy="40" r="5" fill="#c6b2f2" stroke="none"/><path d="M84 14l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#fff6c9"/>`), for: ["noir", "lavender", "ocean", "berry"] },
  { id: "cat", name: "black cat", svg: sticker(`<path d="M20 30l6-24 18 16h12l18-16 6 24c6 8 8 16 8 24 0 22-18 36-38 36S12 76 12 54c0-8 2-16 8-24z" fill="#2b2230"/><g stroke="none"><ellipse cx="36" cy="52" rx="6" ry="7" fill="#ffd43b"/><ellipse cx="64" cy="52" rx="6" ry="7" fill="#ffd43b"/><ellipse cx="36" cy="52" rx="2" ry="5" fill="#2b2230"/><ellipse cx="64" cy="52" rx="2" ry="5" fill="#2b2230"/><path d="M46 64h8l-4 4z" fill="#ff8fb0"/></g><path d="M22 66h14M22 72l14-3M78 66H64M78 72l-14-3" stroke="#d8cbe0" stroke-width="1.6" fill="none"/>`), for: ["noir", "berry", "ocean"] },
  { id: "ladybug", name: "ladybug", svg: sticker(`<circle cx="50" cy="24" r="14" fill="#2b2230"/><circle cx="50" cy="58" r="34" fill="#e5194b"/><path d="M50 26v66" stroke="#2b2230" stroke-width="4"/><g fill="#2b2230" stroke="none"><circle cx="34" cy="46" r="6"/><circle cx="66" cy="46" r="6"/><circle cx="30" cy="66" r="5"/><circle cx="70" cy="66" r="5"/><circle cx="42" cy="82" r="4"/><circle cx="58" cy="82" r="4"/></g><circle cx="38" cy="38" r="4" fill="#fff" opacity=".55" stroke="none"/>`), for: ["cherry", "mint"] },
  { id: "mushroom", name: "mushroom", svg: sticker(`<path d="M38 56h24l4 30c0 4-4 6-16 6s-16-2-16-6z" fill="#fff4e6"/><path d="M8 58C8 30 28 12 50 12s42 18 42 46c-14 4-28 6-42 6S22 62 8 58z" fill="#e5374f"/><g fill="#fff" stroke="none"><circle cx="30" cy="38" r="7"/><circle cx="56" cy="28" r="6"/><circle cx="72" cy="46" r="5"/><circle cx="46" cy="50" r="4"/></g>`), for: ["cherry", "mocha"] },
  { id: "camera", name: "camera", svg: sticker(`<rect x="10" y="30" width="80" height="54" rx="12" fill="#ff8fb0"/><rect x="34" y="20" width="22" height="14" rx="4" fill="#ff8fb0"/><g stroke="none"><rect x="10" y="44" width="80" height="10" fill="#e2668c"/><circle cx="50" cy="58" r="19" fill="#fff"/><circle cx="50" cy="58" r="13" fill="#3b2a3f"/><circle cx="45" cy="53" r="4" fill="#fff" opacity=".75"/><rect x="72" y="36" width="10" height="6" rx="2" fill="#fff6c9"/></g>`), for: ["blush", "noir", "mocha"] },
  { id: "shell", name: "shell", svg: sticker(`<path d="M50 88L18 64C10 44 22 16 50 14s40 30 32 50z" fill="#ffc9b3"/><path d="M50 86L30 22M50 86L42 15M50 86L58 15M50 86L70 22M50 86L80 40M50 86L20 40" stroke="#f29a80" stroke-width="3" fill="none"/><path d="M40 86h20l-4 6h-12z" fill="#f29a80"/>`), for: ["peach", "ocean", "sky"] },
  { id: "pearls", name: "pearls", svg: sticker(`<g fill="#fffaf0">${Array.from({ length: 9 }, (_, i) => { const a = Math.PI * 0.12 + (i / 8) * Math.PI * 0.76; return `<circle cx="${50 + 38 * Math.cos(a)}" cy="${30 + 42 * Math.sin(a)}" r="${i === 4 ? 11 : 8}"/>`; }).join("")}</g><g fill="#fff" stroke="none" opacity=".9">${Array.from({ length: 9 }, (_, i) => { const a = Math.PI * 0.12 + (i / 8) * Math.PI * 0.76; return `<circle cx="${47 + 38 * Math.cos(a)}" cy="${27 + 42 * Math.sin(a)}" r="2.5"/>`; }).join("")}</g>`), for: ["noir", "mocha", "berry", "lavender"] },
  // ocean
  { id: "wave", name: "wave", for: ["ocean", "sky"], svg: sticker(`<path d="M8 70c10-30 30-50 56-48 18 2 28 16 22 28-6 10-20 8-22-2 10 4 14-6 8-10-12-8-34 4-40 34 10-6 20-6 26 0 6-6 18-6 24 0 4-4 10-6 10-6v20H8z" fill="#4fb3ff"/><path d="M44 46c6-10 16-14 24-12" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>`) },
  { id: "fish", name: "fish", for: ["ocean", "sky", "mint"], svg: sticker(`<path d="M14 50c14-22 44-28 62-6l14-14v40L76 56C58 78 28 72 14 50z" fill="#ff9a3c"/><g stroke="none"><path d="M44 30c-4 12-4 28 0 40" stroke="#fff" stroke-width="6" fill="none"/><circle cx="28" cy="46" r="5" fill="#2b2230"/><circle cx="26.5" cy="44.5" r="1.6" fill="#fff"/></g>`) },
  { id: "whale", name: "whale", for: ["ocean", "sky"], svg: sticker(`<path d="M10 56c0-20 18-32 40-32s34 12 38 24c4-10 2-18 2-18s10 10 6 24c-4 10-14 12-18 10-6 14-20 20-34 20C22 84 10 74 10 56z" fill="#6fa6e0"/><g stroke="none"><path d="M16 62c10 10 40 14 62 2-6 12-20 18-32 18-14 0-26-8-30-20z" fill="#dcecfa"/><circle cx="30" cy="50" r="4" fill="#22406b"/><ellipse cx="40" cy="58" rx="5" ry="3" fill="#ff9ab3" opacity=".8"/><path d="M40 20c0-8 4-12 4-12M46 20c2-6 8-8 8-8M34 20c-2-6-8-8-8-8" stroke="#7cc0ff" stroke-width="4" fill="none" stroke-linecap="round"/></g>`) },
  { id: "bubbles", name: "bubbles", for: ["ocean", "sky", "lavender"], svg: sticker(`<circle cx="40" cy="58" r="26" fill="#bfe3ff" fill-opacity=".9"/><circle cx="74" cy="30" r="15" fill="#bfe3ff" fill-opacity=".9"/><circle cx="76" cy="70" r="9" fill="#bfe3ff" fill-opacity=".9"/><g stroke="none" fill="#fff"><path d="M26 50a16 16 0 0 1 12-12" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="68" cy="25" r="3.5"/></g>`) },
];
const OLD_CHARM_TAGS = {
  heart: ["blush", "cherry", "berry"], star: ["butter", "noir", "ocean"], sparkle: ["lavender", "noir", "berry", "ocean"],
  bow: ["blush", "berry", "peach"], cherry: ["cherry"], flower: ["mint", "butter"], cloud: ["sky", "lavender"],
  moon: ["noir", "ocean", "lavender"], butterfly: ["lavender", "sky", "mint"], lips: ["cherry", "berry"], smile: ["butter"], music: ["noir"],
};
CHARMS.forEach((c) => { if (!c.for) c.for = OLD_CHARM_TAGS[c.id] || []; });
// charms that suit a template colour (shown first); everything else is in "all"
export const charmsFor = (palette) => CHARMS.filter((c) => c.for.includes(palette));

// Recolour a charm by shifting its hue. Whites and greys have no hue, so the sticker
// outline and highlights stay white. Cached per charm + hue.
const tintCache = {};
export function tintedCharm(img, kind, hue) {
  if (!img || !hue) return img;
  const key = `${kind}:${hue}`;
  if (tintCache[key]) return tintCache[key];
  const S = 320;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, S, S);
  const data = ctx.getImageData(0, 0, S, S);
  const d = data.data;
  const shift = hue / 360;
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, dd = max - min;
    if (dd < 0.02) continue;
    const s = dd / (1 - Math.abs(2 * l - 1));
    let h = max === r ? ((g - b) / dd) % 6 : max === g ? (b - r) / dd + 2 : (r - g) / dd + 4;
    h = ((h / 6 + shift) % 1 + 1) % 1;
    const q = (1 - Math.abs(2 * l - 1)) * s, x = q * (1 - Math.abs(((h * 6) % 2) - 1)), m = l - q / 2;
    const seg = Math.floor(h * 6);
    const [rr, gg, bb] = [[q, x, 0], [x, q, 0], [0, q, x], [0, x, q], [x, 0, q], [q, 0, x]][seg % 6];
    d[i] = (rr + m) * 255; d[i + 1] = (gg + m) * 255; d[i + 2] = (bb + m) * 255;
  }
  ctx.putImageData(data, 0, 0);
  tintCache[key] = c;
  return c;
}
export const charmUrl = (charm) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(charm.svg)}`;

const charmImgCache = {};
export function loadCharm(id) {
  if (!charmImgCache[id]) {
    const charm = CHARMS.find((c) => c.id === id);
    charmImgCache[id] = new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = charmUrl(charm);
    });
  }
  return charmImgCache[id];
}

/* ── drawing decorations (charms + text) ───────────────────────────── */
export function itemBox(ctx, item) {
  if (item.type === "charm") return { w: item.size, h: item.size };
  ctx.font = `${item.weight || 400} ${item.size}px ${fontCss(item.font)}`;
  return { w: Math.max(20, ctx.measureText(item.text || " ").width), h: item.size * 1.3 };
}

export function drawItems(ctx, items, charmImgs) {
  for (const it of items) {
    ctx.save();
    ctx.translate(it.x, it.y);
    ctx.rotate(((it.rot || 0) * Math.PI) / 180);
    if (it.type === "charm") {
      const img = tintedCharm(charmImgs[it.kind], it.kind, it.hue);
      if (img) {
        ctx.shadowColor = "rgba(0,0,0,0.22)"; ctx.shadowBlur = it.size * 0.08; ctx.shadowOffsetY = it.size * 0.03;
        ctx.drawImage(img, -it.size / 2, -it.size / 2, it.size, it.size);
      }
    } else if (it.text) {
      const f = TEXT_FONTS.find((x) => x.id === it.font);
      ctx.font = `${f?.weight || 400} ${it.size}px ${fontCss(it.font)}`;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      if (it.outline) { ctx.lineJoin = "round"; ctx.lineWidth = it.size * 0.16; ctx.strokeStyle = "#ffffff"; ctx.strokeText(it.text, 0, 0); }
      ctx.fillStyle = it.color;
      ctx.fillText(it.text, 0, 0);
    }
    ctx.restore();
  }
}

export function hitItem(ctx, items, x, y) {
  for (let i = items.length - 1; i >= 0; i--) {
    const it = items[i];
    const { w, h } = itemBox(ctx, it);
    const a = (-(it.rot || 0) * Math.PI) / 180;
    const dx = x - it.x, dy = y - it.y;
    const lx = dx * Math.cos(a) - dy * Math.sin(a), ly = dx * Math.sin(a) + dy * Math.cos(a);
    if (Math.abs(lx) <= w / 2 + 8 && Math.abs(ly) <= h / 2 + 8) return it;
  }
  return null;
}

/* ── bake: base + decorations → a frameMappings-style entry ─────────── */
export function bakeFrame(base, items, charmImgs) {
  const c = document.createElement("canvas");
  c.width = base.W; c.height = base.H;
  const ctx = c.getContext("2d");
  ctx.drawImage(base.canvas, 0, 0);
  drawItems(ctx, items, charmImgs);
  const url = c.toDataURL("image/png");
  return {
    url,
    mapping: {
      frame: url,
      frameWidth: base.W,
      frameHeight: base.H,
      // grow windows a touch so no seam shows between photo and frame edge
      windows: base.windows.map((w) => ({ left: Math.round(w.x - 3), top: Math.round(w.y - 3), width: Math.round(w.w + 6), height: Math.round(w.h + 6), borderRadius: 0 })),
      custom: true,
    },
  };
}

/* ── remember a few custom frames on this device ───────────────────── */
const STORE = "photobooth.customFrames.v1";
export function loadSavedFrames(shots) {
  try { return (JSON.parse(localStorage.getItem(STORE) || "[]") || []).filter((f) => f.shots === shots); }
  catch { return []; }
}
export function saveFrame(entry) {
  try {
    const all = JSON.parse(localStorage.getItem(STORE) || "[]") || [];
    const next = [entry, ...all.filter((f) => f.key !== entry.key)].slice(0, 6);
    localStorage.setItem(STORE, JSON.stringify(next));
  } catch { /* storage full or blocked — the frame still works this session */ }
}
