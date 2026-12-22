// Prototype: four chests as small solids. view: "front" (A) | "corner" (B).
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const css = (c) => "#" + c.map((n) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, "0")).join("");
const mix = (a, b, t) => a.map((n, i) => n + (b[i] - n) * t);
const M = {
  wood: ["#5f3820", "#a86d3c", "#d79f63"],
  oak: ["#3f1f18", "#76402b", "#a5623d"],
  iron: ["#434b57", "#7e8a98", "#c3ccd6"],
  brass: ["#85571c", "#d19a3c", "#f8d98a"],
  gold: ["#b67a24", "#ffc940", "#fff1b8"],
};
const mat = Object.fromEntries(Object.entries(M).map(([k, v]) => [k, v.map(hex)]));
const toneOf = (m, t) => css(t < 0.5 ? mix(mat[m][0], mat[m][1], t * 2) : mix(mat[m][1], mat[m][2], (t - 0.5) * 2));
const INK = "#0d0d0f";
const n1 = (n) => +n.toFixed(1);
const arc = (D, L, n = 12, e = 1) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = (i / n) * Math.PI;
    return [D / 2 - (Math.cos(a) * D) / 2, L * Math.sin(a) ** e];
  });

export const TIERS = {
  6: { W: 27, H: 11, D: 13, body: "wood", band: "iron", lid: (D) => arc(D, 5.6, 10, 0.8), taper: 1 },
  12: { W: 29, H: 12.5, D: 15, body: "oak", band: "brass", lid: (D) => [[0, 0], [0, 2], ...arc(D, 8.6, 12, 0.85).slice(1, -1).map(([d, v]) => [d, v + 2]), [D, 2], [D, 0]], taper: 0.97 },
  18: { W: 31, H: 12, D: 15, body: "gold", band: "gold", lid: (D) => [[0, 0], [0, 3], [3.4, 9.4], [D - 3.4, 9.4], [D, 3], [D, 0]], taper: 0.88, feet: true },
  24: { W: 34, H: 13, D: 16, body: "el", band: "gold", lid: (D) => [[0, 0], [0, 2.6], ...arc(D, 8, 12, 0.7).slice(1, -1).map(([d, v]) => [d, v + 2.6]), [D, 2.6], [D, 0]], taper: 0.92, feet: true, crest: true },
};
const VIEWS = {
  front: { phi: 0, tilt: 0.44, levels: 3 },
  corner: { phi: 0.52, tilt: 0.42, levels: 7 },
};
export const BOX = { w: 44, h: 40, ground: 36.5 };

export function chest(stars, state, view) {
  const T = TIERS[stars], P = VIEWS[view];
  const { W, H, D, taper } = T;
  const cp = Math.cos(P.phi), sp = Math.sin(P.phi), ct = Math.cos(P.tilt), st = Math.sin(P.tilt);
  const lift = T.feet ? 1.6 : 0;
  const low = (W / 2) * sp * st;
  const cx = BOX.w / 2 - (view === "corner" ? 0.4 : 0);
  const g = BOX.ground - low - lift;
  const at = (u, v, d) => [cx + u * cp + (d - D / 2) * sp, g - v * ct - (-u * sp + d * cp) * st];
  const half = (v) => (W / 2) * (taper + (1 - taper) * Math.min(1, v / H));
  const path = (pts) => "M" + pts.map((p) => p.map(n1).join(" ")).join("L") + "Z";
  const line = (pts) => "M" + pts.map((p) => p.map(n1).join(" ")).join("L");
  const theta = state === "closed" ? 0 : state === "ready" ? 0.27 : 1.86;
  const c = Math.cos(theta), s = Math.sin(theta);
  const prof = T.lid(D);
  const over = 0.7; // the lid's lip past the body
  const swing = ([d, v]) => {
    const x = d - D, y = v;
    return [D + x * c + y * s, H + (-x * s + y * c)];
  };
  const lidAt = (u, [d, v]) => { const [dd, vv] = swing([d, v]); return at(u, vv, dd); };
  const LW = W / 2 + over;
  const lvl = (t) => Math.round(t * (P.levels - 1)) / (P.levels - 1);
  const paint = (m, t) => (m === "el" ? null : toneOf(m, t));
  const out = [];
  // element enamel: the token, with shade or light laid over it
  const fill = (d, m, t, extra = "") => {
    if (m !== "el") return out.push(`<path d="${d}" fill="${paint(m, t)}"${extra.replace("SEAM", `stroke="${paint(m, t)}" stroke-width=".5"`)}/>`);
    const el = `color-mix(in srgb, var(--k) ${Math.round(34 + t * 62)}%, ${t > 0.8 ? "#fff" : "#15101f"})`;
    out.push(`<path d="${d}" fill="${el}"${extra.replace("SEAM", `stroke="${el}" stroke-width=".5"`)}/>`);
  };
  const ink = (d, w = 0.9, a = 0.75) => out.push(`<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-opacity="${a}" stroke-linecap="round"/>`);
  const front = (u0, u1, v0, v1) => path([at(u0 * half(v0), v0, 0), at(u1 * half(v0), v0, 0), at(u1 * half(v1), v1, 0), at(u0 * half(v1), v1, 0)]);
  const side = (d0, d1, v0, v1) => path([at(half(v0), v0, d0 * D), at(half(v0), v0, d1 * D), at(half(v1), v1, d1 * D), at(half(v1), v1, d0 * D)]);
  // the lid's strips the eye sees, with their light
  const strips = [];
  for (let i = 0; i < prof.length - 1; i++) {
    const a = swing(prof[i]), b = swing(prof[i + 1]);
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nd = -(b[1] - a[1]) / len, nv = (b[0] - a[0]) / len;
    if (-nd * cp * ct + nv * st <= 0.02) continue;
    strips.push({ i, t: Math.max(0, Math.min(1, 0.36 + 0.62 * (nd * -0.3 + nv * 0.95) - 0.05)) });
  }
  const strip = (i, u0, u1) => path([lidAt(u0, prof[i]), lidAt(u1, prof[i]), lidAt(u1, prof[i + 1]), lidAt(u0, prof[i + 1])]);
  const cap = path(prof.map((p) => lidAt(LW, p)));
  const capL = path(prof.map((p) => lidAt(-LW, p)));
  const rim = (k = 1, a = 0, b = 1) => path([lidAt(-LW * k, [D * a, 0]), lidAt(LW * k, [D * a, 0]), lidAt(LW * k, [D * b, 0]), lidAt(-LW * k, [D * b, 0])]);
  const all = prof.slice(0, -1).map((_, i) => strip(i, -LW, LW)).join("");
  const mouth = path([at(-W / 2, H, 0), at(W / 2, H, 0), at(W / 2, H, D), at(-W / 2, H, D)]);
  const bodyF = front(-1, 1, 0, H), bodyS = view === "corner" ? side(0, 1, 0, H) : "";
  const feet = !T.feet ? "" : [-0.86, 0.86].map((u) => { const [x, y] = at(u * half(0), 0, 0); return `M${n1(x - 2.6)} ${n1(y - 1)}h5.2l-.9 ${n1(lift + 1)}h-3.4Z`; }).join("") + (view === "corner" ? (() => { const [x, y] = at(half(0), 0, D * 0.9); return `M${n1(x - 2)} ${n1(y - 1)}h4l-.7 ${n1(lift + 1)}h-2.6Z`; })() : "");
  // ── ground shade ──
  out.push(`<ellipse class="wt-chest-shade" cx="${n1(cx + 2)}" cy="${n1(BOX.ground - 0.6 - low * 0.4)}" rx="${n1(W / 2 + 3 + sp * 3)}" ry="${n1(2.6 + low * 0.7)}" fill="${INK}" fill-opacity=".38"/>`);
  if (state === "ready") {
    const [gx, gy] = at(0, H + 2, 0);
    out.push(`<g class="wt-chest-glow"><ellipse cx="${n1(gx)}" cy="${n1(gy - 2)}" rx="23" ry="17" fill="url(#cg)"/>${rays(cx + (view === "corner" ? -0.5 : 0), gy + 3, W / 2 + (view === "corner" ? 7.5 : 5.5), gy + 3 - lidAt(-LW, prof[prof.length >> 1])[1] + 4.6, [-66, -42, -21, ...(T.crest ? [] : [2]), 24, 46, 68])}</g>`);
  }
  // ── the ink round it all ──
  const hull = [bodyF, bodyS, all, cap, capL, feet, state === "open" ? rim() : ""].join("");
  out.push(`<path d="${hull}" fill="${INK}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`);
  if (T.crest) crestInk();
  function crestSpot() {
    const top = state === "open" ? [-0.6, 1.5] : [2.2, prof[4][1] + 1.4];
    return lidAt(0, top);
  }
  function crestPath() {
    const [x, y] = crestSpot();
    const q = (dx, dy) => `${n1(x + dx)} ${n1(y + dy)}`;
    return state === "open"
      ? `M${q(-6, 1)}Q${q(-5, -3)} ${q(0, -5)}Q${q(5, -3)} ${q(6, 1)}Z`
      : `M${q(0, -7.6)}L${q(2.1, -4.6)}Q${q(5.4, -5.4)} ${q(7.4, -3.4)}Q${q(5.8, -1.6)} ${q(5.4, 0.6)}Q${q(4.6, 4.8)} ${q(0, 6.6)}Q${q(-4.6, 4.8)} ${q(-5.4, 0.6)}Q${q(-5.8, -1.6)} ${q(-7.4, -3.4)}Q${q(-5.4, -5.4)} ${q(-2.1, -4.6)}Z`;
  }
  function crestInk() { out.push(`<path d="${crestPath()}" fill="${INK}" stroke="${INK}" stroke-width="${state === "open" ? 4 : 3.4}" stroke-linejoin="round"/>`); }
  // ── lid open: seen from inside ──
  const bandU = stars === "24" || stars === 24 ? [-0.62, 0.62] : [-0.58, 0.58];
  if (state === "open") {
    if (T.crest) fill(crestPath(), "gold", 0.45);
    fill(all + cap + capL, T.body === "el" ? "gold" : T.body, 0.12);
    if (view === "corner") fill(cap, T.band, 0.3);
    fill(rim(), T.band, 0.72);
    const inner = path([lidAt(-LW + 2.2, [D * 0.13, 0]), lidAt(LW - 2.2, [D * 0.13, 0]), lidAt(LW - 2.2, [D, 0]), lidAt(-LW + 2.2, [D, 0])]);
    out.push(`<path d="${inner}" fill="${T.feet ? "color-mix(in srgb, var(--k) 46%, #1a1024)" : toneOf(T.body, 0.1)}" stroke="${INK}" stroke-width=".9"/>`);
    // light from above falls on the lining's lower half
    const low2 = path([lidAt(-LW + 3.4, [D * 0.5, 0]), lidAt(LW - 3.4, [D * 0.5, 0]), lidAt(LW - 3, [D * 0.96, 0]), lidAt(-LW + 3, [D * 0.96, 0])]);
    out.push(`<path d="${low2}" fill="#fff" fill-opacity=".13"/>`);
    out.push(`<path d="${mouth}" fill="#120c12" stroke="${INK}" stroke-width="1"/>`);
    // the far inside wall, faintly lit
    out.push(`<path d="${path([at(-W / 2 + 1.5, H, D - 1), at(W / 2 - 1.5, H, D - 1), at(W / 2 - 2, H - 4, D - 1), at(-W / 2 + 2, H - 4, D - 1)])}" fill="${T.feet ? "color-mix(in srgb, var(--k) 38%, #140c1c)" : toneOf(T.body, 0.22)}"/>`);
  }
  // ── body ──
  if (feet) fill(feet, "gold", 0.35);
  if (bodyS) fill(bodyS, T.body, 0.12);
  fill(bodyF, T.body, 0.5);
  fill(front(-1, 1, 0, H * 0.3), T.body, 0.28);
  fill(front(-1, 1, H * 0.8, H), T.body, 0.3); // the lid's shade
  bodyWork();
  if (bodyS) ink(line([at(half(0), 0, 0), at(half(H), H, 0)]), 1.1, 0.9);
  // ── lid closed or ajar ──
  if (state !== "open") {
    if (state === "ready") {
      const gap = path([at(-W / 2, H, 0), at(W / 2, H, 0), ...(view === "corner" ? [at(W / 2, H, D)] : []), lidAt(LW, [0, 0]), lidAt(-LW, [0, 0])]);
      out.push(`<path d="${gap}" fill="#fff6cf" stroke="${INK}" stroke-width=".9"/>`);
      const core = path([at(-W / 2 + 1, H + 0.3, 0), at(W / 2 - 1, H + 0.3, 0), at(W / 2 - 1, H + 1.5, 0), at(-W / 2 + 1, H + 1.5, 0)]);
      out.push(`<path d="${core}" fill="#ffc940"/>`);
    }
    if (view === "corner") fill(cap, T.body, 0.14);
    for (const { i, t } of strips) fill(strip(i, -LW, LW), T.body, lvl(t), " SEAM");
    lidWork();
    if (view === "corner") ink(line(prof.map((p) => lidAt(LW, p))), 1.1, 0.9);
  }
  if (T.crest && state !== "open") crest();
  lock();
  if (state === "open") check();

  function band(u, w, m) {
    fill(front(u - w, u + w, 0, H), m, 0.5);
    fill(front(u - w, u - w * 0.35, 0, H), m, 0.78);
    ink(front(u - w, u + w, 0, H), 0.8, 0.7);
  }
  function lidBand(u, w, m) {
    for (const { i, t } of strips) fill(strip(i, (u - w) * LW, (u + w) * LW), m, Math.min(1, lvl(t) + 0.12), " SEAM");
    const pts = strips.flatMap(({ i }) => [prof[i], prof[i + 1]]);
    for (const k of [u - w, u + w]) ink(line(pts.map((p) => lidAt(k * LW, p))), 0.8, 0.7);
  }
  function rivet(p, m) {
    out.push(`<circle cx="${n1(p[0])}" cy="${n1(p[1])}" r=".95" fill="${toneOf(m, 0.95)}" stroke="${INK}" stroke-width=".55" stroke-opacity=".8"/>`);
  }
  function bodyWork() {
    if (stars == 6) {
      ink(line([at(-half(5), H * 0.5, 0), at(half(5), H * 0.5, 0)]), 0.9, 0.6);
      for (const [a, b, v] of [[-0.3, 0.2, 0.74], [-0.95, -0.76, 0.3], [-0.2, 0.36, 0.24], [0.76, 0.95, 0.72]]) ink(line([at(a * half(0), H * v, 0), at(b * half(0), H * v, 0)]), 0.6, 0.35);
      if (bodyS) ink(line([at(half(5), H * 0.5, 0), at(half(5), H * 0.5, D)]), 0.8, 0.5);
      for (const u of bandU) { band(u, 0.12, "iron"); rivet(at(u * half(0), H * 0.2, 0), "iron"); rivet(at(u * half(0), H * 0.72, 0), "iron"); }
    } else if (stars == 12) {
      for (const u of [-0.33, 0, 0.33]) ink(line([at(u * half(0), 0, 0), at(u * half(H), H, 0)]), 0.7, 0.55);
      if (bodyS) for (const d of [0.36, 0.66]) ink(line([at(half(0), 0, d * D), at(half(H), H, d * D)]), 0.7, 0.45);
      // a brass foot rail and corners
      fill(front(-1, 1, 0, 2.6), "brass", 0.42); ink(front(-1, 1, 0, 2.6), 0.8, 0.7);
      if (bodyS) { fill(side(0, 1, 0, 2.6), "brass", 0.2); ink(side(0, 1, 0, 2.6), 0.8, 0.6); }
      for (const u of [-0.88, 0.88]) { band(u, 0.12, "brass"); rivet(at(u * half(0), H * 0.42, 0), "brass"); rivet(at(u * half(0), H * 0.78, 0), "brass"); }
      if (bodyS) { fill(side(0, 0.2, 0, H), "brass", 0.24); ink(side(0, 0.2, 0, H), 0.7, 0.6); }
    } else if (stars == 18) {
      // two sunk panels
      for (const [a, b] of [[-0.86, -0.3], [0.3, 0.86]]) {
        fill(front(a, b, 2.2, H - 3), "gold", 0.18); fill(front(a + 0.07, b, 2.2, H - 4), "gold", 0.44);
        ink(front(a, b, 2.2, H - 3), 0.8, 0.7);
      }
      if (bodyS) { fill(side(0.18, 0.82, 2.2, H - 3), "gold", 0); ink(side(0.18, 0.82, 2.2, H - 3), 0.7, 0.6); }
      fill(front(-1, 1, H - 2, H), "gold", 0.8); ink(line([at(-half(H - 2), H - 2, 0), at(half(H - 2), H - 2, 0)]), 0.8, 0.7);
    } else {
      // enamel in a gold frame
      fill(front(-1, 1, 0, 2.4), "gold", 0.36); fill(front(-1, 1, H - 2.2, H), "gold", 0.72);
      ink(line([at(-half(2.4), 2.4, 0), at(half(2.4), 2.4, 0)]), 0.8, 0.75); ink(line([at(-half(H), H - 2.2, 0), at(half(H), H - 2.2, 0)]), 0.8, 0.75);
      if (bodyS) { fill(side(0, 1, 0, 2.4), "gold", 0.14); fill(side(0, 1, H - 2.2, H), "gold", 0.3); ink(side(0, 1, 2.4, H - 2.2), 0.7, 0.6); }
      for (const u of [-0.9, 0.9]) band(u, 0.1, "gold");
      for (const u of [-0.5, 0.5]) { const [x, y] = at(u * half(6), H * 0.5, 0); out.push(`<path d="M${n1(x)} ${n1(y - 2.5)}l2.1 2.5-2.1 2.5-2.1-2.5Z" fill="${toneOf("gold", 0.7)}" stroke="${INK}" stroke-width=".7" stroke-opacity=".8"/>`); }
    }
  }
  function lidWork() {
    const shown = strips.map(({ i }) => i);
    const alongLid = (i, a = -1, b = 1, w = 0.8, o = 0.5) => ink(line([lidAt(a * LW, prof[i]), lidAt(b * LW, prof[i])]), w, o);
    if (stars == 6) {
      alongLid(3); alongLid(6, -1, 1, 0.8, 0.45);
      for (const u of bandU) { lidBand(u, 0.12, "iron"); rivet(lidAt(u * LW, [D * 0.12, prof[2][1] * 0.95]), "iron"); }
    } else if (stars == 12) {
      for (const i of [4, 7, 10]) if (shown.includes(i)) alongLid(i, -1, 1, 0.8, 0.5);
      for (const u of [-0.88, 0.88]) lidBand(u, 0.12, "brass");
      lidBand(0, 0.13, "brass");
      fill(strip(0, -LW, LW), "brass", 0.6); fill(path([lidAt(-LW, [0, 1.1]), lidAt(LW, [0, 1.1]), lidAt(LW, [0, 2]), lidAt(-LW, [0, 2])]), "brass", 0.86);
      ink(line([lidAt(-LW, prof[1]), lidAt(LW, prof[1])]), 0.8, 0.7);
      if (view === "corner") ink(path([...prof.map((p) => lidAt(LW, [D / 2 + (p[0] - D / 2) * 0.66, p[1] * 0.66 + 1]))]), 0.7, 0.5);
      for (const u of [-0.88, 0, 0.88]) rivet(lidAt(u * LW, [D * 0.16, prof[4][1] * 0.98]), "brass");
    } else if (stars == 18) {
      fill(path([lidAt(-LW * 0.84, [0.9, 4.4]), lidAt(-LW * 0.3, [0.9, 4.4]), lidAt(-LW * 0.3, [2.8, 8.2]), lidAt(-LW * 0.84, [2.8, 8.2])]), "gold", 0.3);
      fill(path([lidAt(LW * 0.84, [0.9, 4.4]), lidAt(LW * 0.3, [0.9, 4.4]), lidAt(LW * 0.3, [2.8, 8.2]), lidAt(LW * 0.84, [2.8, 8.2])]), "gold", 0.3);
      for (const k of [-1, 1]) ink(path([lidAt(k * LW * 0.84, [0.9, 4.4]), lidAt(k * LW * 0.3, [0.9, 4.4]), lidAt(k * LW * 0.3, [2.8, 8.2]), lidAt(k * LW * 0.84, [2.8, 8.2])]), 0.7, 0.65);
      alongLid(1, -1, 1, 0.9, 0.75); alongLid(2, -1, 1, 0.9, 0.7);
    } else {
      for (const u of [-0.9, 0.9]) lidBand(u, 0.1, "gold");
      for (const u of [-0.45, 0.45]) lidBand(u, 0.05, "gold");
      fill(strip(0, -LW, LW), "gold", 0.62); fill(path([lidAt(-LW, [0, 1.5]), lidAt(LW, [0, 1.5]), lidAt(LW, [0, 2.6]), lidAt(-LW, [0, 2.6])]), "gold", 0.92);
      alongLid(1, -1, 1, 0.9, 0.75);
    }
    ink(line([lidAt(-LW, prof[0]), lidAt(LW, prof[0])]), 1.1, 0.95);
    if (view === "corner") ink(line([lidAt(LW, prof[0]), lidAt(LW, prof[prof.length - 1])]), 1, 0.9);
  }
  function gem(x, y, r) {
    const p = (a, k = 1) => [x + Math.cos(a) * r * k, y + Math.sin(a) * r * 1.12 * k];
    const ring = Array.from({ length: 6 }, (_, i) => p((i / 6) * Math.PI * 2 - Math.PI / 2));
    out.push(`<path d="${path(ring)}" fill="var(--k)" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>`);
    out.push(`<path d="${path([ring[0], ring[1], p(-Math.PI / 6, 0.45), p(-Math.PI / 2, 0.45), p((-5 * Math.PI) / 6, 0.45), ring[5]])}" fill="#fff" fill-opacity=".55"/>`);
    out.push(`<path d="${path([ring[2], ring[3], ring[4], p((5 * Math.PI) / 6, 0.45), p(Math.PI / 2, 0.45), p(Math.PI / 6, 0.45)])}" fill="${INK}" fill-opacity=".34"/>`);
  }
  function crest() {
    fill(crestPath(), "gold", 0.62);
    ink(crestPath(), 1.1, 0.95);
    const [x, y] = crestSpot();
    out.push(`<path d="M${n1(x)} ${n1(y - 3.6)}Q${n1(x + 3.4)} ${n1(y - 3.6)} ${n1(x + 3.4)} ${n1(y)}Q${n1(x + 2.8)} ${n1(y + 3.2)} ${n1(x)} ${n1(y + 4.6)}Q${n1(x - 2.8)} ${n1(y + 3.2)} ${n1(x - 3.4)} ${n1(y)}Q${n1(x - 3.4)} ${n1(y - 3.6)} ${n1(x)} ${n1(y - 3.6)}Z" fill="var(--k)" stroke="${INK}" stroke-width=".9"/>`);
    const star = Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 1.15 : 2.6; return [x + Math.cos(a) * r, y + 0.2 + Math.sin(a) * r]; });
    out.push(`<path d="${path(star)}" fill="#fff8e6" stroke="${INK}" stroke-width=".5"/>`);
  }
  function lock() {
    const [x, y] = at(0, H - 3.2, 0);
    const m = T.band;
    if (stars == 18) {
      const [gx, gy] = at(0, H - 3.4, 0);
      out.push(`<path d="${path([[gx, gy - 5.4], [gx + 4.9, gy - 1.6], [gx + 4, gy + 4.4], [gx, gy + 6], [gx - 4, gy + 4.4], [gx - 4.9, gy - 1.6]])}" fill="${toneOf("gold", 0.62)}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>`);
      return gem(gx, gy + 0.2, 3.3);
    }
    const w = stars == 6 ? 2.6 : 3.2, h = stars == 6 ? 5 : 6.2, y0 = y - 2.4;
    if (state !== "ready") {
      out.push(stars == 6
        ? `<rect x="${n1(x - w)}" y="${n1(y0)}" width="${w * 2}" height="${h}" rx=".8" fill="${toneOf(m, 0.7)}" stroke="${INK}" stroke-width="1"/>`
        : `<path d="M${n1(x - w)} ${n1(y0)}h${w * 2}v${n1(h * 0.5)}q0 ${n1(h * 0.5)}-${w} ${n1(h * 0.62)}q-${w}-${n1(h * 0.12)}-${w}-${n1(h * 0.62)}Z" fill="${toneOf(m, 0.74)}" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/>`);
      out.push(`<path d="M${n1(x)} ${n1(y0 + 1.5)}a1.05 1.05 0 0 1 .55 1.9l.35 1.5h-1.8l.35-1.5a1.05 1.05 0 0 1 .55-1.9Z" fill="${INK}"/>`);
    } else {
      // unlocked: the plate stays on the body, its hasp hangs from the lid
      out.push(`<rect x="${n1(x - w)}" y="${n1(y0 + 1.6)}" width="${w * 2}" height="${n1(h - 1)}" rx=".8" fill="${toneOf(m, 0.7)}" stroke="${INK}" stroke-width="1"/><path d="M${n1(x - 0.9)} ${n1(y0 + 3.4)}h1.8" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/>`);
      const [hx, hy] = lidAt(0, [0, 0.8]);
      out.push(`<path d="M${n1(hx - w + 0.5)} ${n1(hy - 1.4)}h${n1(w * 2 - 1)}v2.4q-${n1(w - 0.5)} 1.8-${n1(w * 2 - 1)} 0Z" fill="${toneOf(m, 0.85)}" stroke="${INK}" stroke-width=".9" stroke-linejoin="round"/>`);
    }
  }
  function check() {
    const x = 37.4, y = 32.6;
    out.push(`<circle cx="${x}" cy="${y}" r="5.2" fill="var(--paper,#f6ead7)" stroke="${INK}" stroke-width="1.8"/><path d="M${n1(x - 2.5)} ${n1(y + 0.2)}l1.8 1.9 3.2-3.8" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`);
  }
  return `<svg class="cx cx-${state}" viewBox="0 0 ${BOX.w} ${BOX.h}" aria-hidden="true" focusable="false">${state === "ready" ? `<defs><radialGradient id="cg"><stop offset="0" stop-color="#ffe9a0" stop-opacity=".95"/><stop offset=".55" stop-color="#ffd24d" stop-opacity=".5"/><stop offset="1" stop-color="#ffd24d" stop-opacity="0"/></radialGradient></defs>` : ""}${out.join("")}</svg>`;
}

/** Short rays round a chest's top, on a squarish ring clear of its ink. */
export function rays(cx, my, rx, ry, angles, ink = "#0d0d0f") {
  const f = (n) => +n.toFixed(1);
  return angles.map((deg) => {
    const a = (deg * Math.PI) / 180, s = Math.sin(a), k = Math.cos(a);
    const R = 1 / ((Math.abs(s) / rx) ** 4 + (Math.abs(k) / ry) ** 4) ** 0.25;
    const q = (r, w) => `${f(cx + s * r + k * w)} ${f(my - k * r + s * w)}`;
    return `<path d="M${q(R, -0.9)}L${q(R + 4.4, -1.5)}L${q(R + 4.4, 1.5)}L${q(R, 0.9)}Z" fill="#fff3c4" stroke="${ink}" stroke-width=".9" stroke-opacity=".7" stroke-linejoin="round"/>`;
  }).join("");
}
