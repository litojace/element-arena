// Direction A: face on, the lid arched across its width.
import { BOX, rays } from "./art.mjs";
const INK = "#0d0d0f";
const n1 = (n) => +n.toFixed(1);
const pts = (a) => "M" + a.map((p) => p.map(n1).join(" ")).join("L") + "Z";
const P = {
  wood: { lo: "#6b4024", mid: "#a86d3c", hi: "#cf965a" }, oak: { lo: "#4a251c", mid: "#7d452e", hi: "#a5623d" },
  iron: { lo: "#5a6370", mid: "#8a96a4", hi: "#c3ccd6" }, brass: { lo: "#9a6722", mid: "#d8a244", hi: "#f8d98a" },
  gold: { lo: "#cc8e2c", mid: "#ffc940", hi: "#fff1b8" },
  el: { lo: "color-mix(in srgb, var(--k) 52%, #15101f)", mid: "color-mix(in srgb, var(--k) 82%, #15101f)", hi: "color-mix(in srgb, var(--k) 72%, #fff)" },
};
// w: half width; h: body; t: half width at the foot; rise: the lid's arch
const T = {
  6: { w: 14.5, h: 10.5, t: 14.5, body: "wood", trim: "iron", lid: (w) => `M${-w} 0V-3Q${-w} -8.4 ${-w + 6} -8.8Q0 -10 ${w - 6} -8.8Q${w} -8.4 ${w} -3V0Z`, top: 9.4 },
  12: { w: 15, h: 12.5, t: 14.2, body: "oak", trim: "brass", lid: (w) => `M${-w} 0V-3.4Q${-w} -14 0 -14Q${w} -14 ${w} -3.4V0Z`, top: 14 },
  18: { w: 16, h: 12, t: 13.4, body: "gold", trim: "gold", lid: (w) => `M${-w} 0V-3.6L${-w + 5.6} -12H${w - 5.6}L${w} -3.6V0Z`, top: 12, feet: 1 },
  24: { w: 17.5, h: 12.8, t: 15, body: "el", trim: "gold", lid: (w) => `M${-w} 0V-3Q${-w + 0.6} -7.6 ${-w + 5} -8Q-7 -8.6 -5.4 -12.4Q0 -15 5.4 -12.4Q7 -8.6 ${w - 5} -8Q${w - 0.6} -7.6 ${w} -3V0Z`, top: 13.6, feet: 1, crest: 1 },
};
let uid = 0;
export function frontChest(stars, state) {
  const t = T[stars], o = [], id = `fx${uid++}`;
  const cx = BOX.w / 2, lift = t.feet ? 1.8 : 0, foot = BOX.ground - lift, sill = foot - t.h;
  const body = pts([[cx - t.t, foot], [cx + t.t, foot], [cx + t.w - 0.6, sill], [cx - t.w + 0.6, sill]]);
  const feet = t.feet ? [-1, 1].map((k) => `M${n1(cx + k * (t.t - 1) - 3)} ${n1(foot - 1)}h6l-1 ${lift + 1}h-4Z`).join("") : "";
  const b = P[t.body], m = P[t.trim];
  const add = (x) => o.push(x);
  const ink = (d, w = 0.9, a = 0.7) => add(`<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-opacity="${a}" stroke-linecap="round"/>`);
  const gap = state === "ready" ? 4.2 : 0;
  // the lid's own space: its sill at 0; open, it stands behind the mouth
  const lidY = sill - gap, lid = t.lid(t.w);
  const at = (inner, extra = "") => `<g transform="translate(${cx} ${n1(lidY)})${extra}">${inner}</g>`;
  add(`<defs><clipPath id="${id}"><path d="${lid}"/></clipPath><clipPath id="${id}b"><path d="${body}"/></clipPath></defs>`);
  add(`<ellipse cx="${cx + 1.5}" cy="${BOX.ground - 0.4}" rx="${t.w + 4}" ry="2.6" fill="${INK}" fill-opacity=".38"/>`);
  if (state === "ready") {
    add(`<g class="wt-chest-glow"><ellipse cx="${cx}" cy="${n1(sill - 3)}" rx="25" ry="19" fill="url(#cg)"/>${rays(cx, sill, t.w + 5.4, sill - lidY + t.top + (t.crest ? 1 : 5.4), t.crest ? [-66, -44, 44, 66] : [-66, -42, -20, 0, 20, 42, 66])}</g>`);
  }
  // the back lip seen over the top: the lid's depth
  const crestD = "M0 -21.4L2 -18.2Q5.4 -19 7.4 -17Q5.8 -15 5.4 -12.8Q4.6 -8.8 0 -6.9Q-4.6 -8.8 -5.4 -12.8Q-5.8 -15 -7.4 -17Q-5.4 -19 -2 -18.2Z";
  const hull = `<path d="${lid}" transform="translate(0 -1.8)"/><path d="${lid}"/>${t.crest && state !== "open" ? `<path d="${crestD}"/>` : ""}`;
  const openT = state === "open" ? " translate(0 -4.6)" : "";
  add(`<g fill="${INK}" stroke="${INK}" stroke-width="4" stroke-linejoin="round">${at(hull, openT)}<path d="${body}${feet}"/>${state !== "closed" ? `<path d="M${cx - t.w + 0.6} ${n1(sill)}h${2 * t.w - 1.2}V${n1(lidY - 1)}h-${2 * t.w - 1.2}Z"/>` : ""}</g>`);
  if (state === "open") {
    const lining = t.feet ? "color-mix(in srgb, var(--k) 46%, #1a1024)" : b.lo;
    add(at(`<path d="${lid}" transform="translate(0 -1.8)" fill="${m.lo}"/><path d="${lid}" fill="${m.mid}"/><g clip-path="url(#${id})"><path d="${lid}" fill="${m.hi}" transform="translate(0 1.4) scale(.94 .94)"/><path d="${lid}" fill="${lining}" stroke="${INK}" stroke-width="1" transform="translate(0 1.4) scale(.83 .82)"/><path d="M${-t.w * 0.78} -${t.top * 0.32}h${t.w * 1.56}v${t.top}h-${t.w * 1.56}Z" fill="#fff" fill-opacity=".12"/></g>`, openT));
    add(`<path d="${pts([[cx - t.w + 0.6, sill], [cx + t.w - 0.6, sill], [cx + t.w - 2, sill - 5], [cx - t.w + 2, sill - 5]])}" fill="#150e14" stroke="${INK}" stroke-width="1"/><path d="${pts([[cx - t.w + 3, sill - 2.2], [cx + t.w - 3, sill - 2.2], [cx + t.w - 3.4, sill - 4.6], [cx - t.w + 3.4, sill - 4.6]])}" fill="${lining}"/>`);
  }
  if (state === "ready") add(`<path d="M${n1(cx - t.w + 1)} ${n1(sill)}h${2 * t.w - 2}v-${gap}h-${2 * t.w - 2}Z" fill="#fff6cf"/><path d="M${n1(cx - t.w + 1)} ${n1(sill)}h${2 * t.w - 2}v-1.6h-${2 * t.w - 2}Z" fill="#ffc940"/>`);
  // ── body, lit from above ──
  const Y = (k) => foot - t.h * k; // 0 foot … 1 sill
  if (feet) add(`<path d="${feet}" fill="${P.gold.lo}"/>`);
  add(`<path d="${body}" fill="${b.mid}"/><g clip-path="url(#${id}b)">`);
  add(`<path d="M0 ${n1(Y(0.32))}H44V40H0Z" fill="${b.lo}"/>`);
  add(`<path d="M${cx + t.w * 0.72} 0H44V40H${cx + t.w * 0.64}Z" fill="${INK}" fill-opacity=".22"/>`); // the side away
  const strap = (x, w) => { add(`<path d="M${n1(cx + x - w)} 0h${2 * w}v44h-${2 * w}Z" fill="${m.mid}"/><path d="M${n1(cx + x - w)} 0h${n1(w * 0.8)}v44h-${n1(w * 0.8)}Z" fill="${m.hi}"/>`); ink(`M${n1(cx + x - w)} 0V44M${n1(cx + x + w)} 0V44`, 0.9, 0.75); };
  if (stars == 6) { ink(`M0 ${n1(Y(0.52))}H44`, 0.9, 0.65); ink(`M18 ${n1(Y(0.76))}h4M24.5 ${n1(Y(0.24))}h5M9 ${n1(Y(0.28))}h2`, 0.7, 0.4); strap(-8.6, 1.9); strap(8.6, 1.9); }
  if (stars == 12) { ink(`M${cx - 6} 0V44M${cx + 6} 0V44`, 0.8, 0.55); strap(-12.6, 2.1); strap(12.6, 2.1); add(`<path d="M0 ${n1(Y(0.2))}H44V44H0Z" fill="${m.mid}"/>`); ink(`M0 ${n1(Y(0.2))}H44`, 0.9, 0.75); }
  if (stars == 18) for (const k of [-1, 1]) { const p = pts([[cx + k * 5.4, Y(0.72)], [cx + k * 13, Y(0.72)], [cx + k * 11.8, Y(0.2)], [cx + k * 5.4, Y(0.2)]]); add(`<path d="${p}" fill="${P.gold.lo}"/><path d="${p}" transform="translate(.8 1.2)" fill="${P.gold.mid}"/>`); ink(p, 0.9, 0.75); }
  if (stars == 24) { strap(-15.6, 2.2); strap(15.6, 2.2); add(`<path d="M0 ${n1(Y(0.18))}H44V44H0Z" fill="${m.mid}"/>`); ink(`M0 ${n1(Y(0.18))}H44`, 0.9, 0.75); for (const k of [-8.8, 8.8]) add(`<path d="M${cx + k} ${n1(Y(0.76))}l2.3 2.7-2.3 2.7-2.3-2.7Z" fill="${m.hi}" stroke="${INK}" stroke-width=".8"/>`); }
  add(`<path d="M0 ${n1(sill)}H44v1.9H0Z" fill="${INK}" fill-opacity=".34"/></g>`); // the lid's shade
  const rivet = (x, y) => add(`<circle cx="${n1(x)}" cy="${n1(y)}" r=".95" fill="${m.hi}" stroke="${INK}" stroke-width=".6"/>`);
  if (stars == 6) for (const k of [-8.6, 8.6]) { rivet(cx + k, Y(0.7)); rivet(cx + k, Y(0.2)); }
  if (stars == 12) for (const k of [-12.4, 12.4]) { rivet(cx + k, Y(0.72)); rivet(cx + k, Y(0.42)); }
  // ── lid ──
  if (state !== "open") {
    const L = [];
    const l = (x) => L.push(x), li = (d, w = 0.9, a = 0.7) => l(`<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-opacity="${a}"/>`);
    l(`<path d="${lid}" transform="translate(0 -1.8)" fill="${b.hi}"/><path d="${lid}" transform="translate(0 -1.8)" fill="none" stroke="${INK}" stroke-width=".9" stroke-opacity=".5"/><g clip-path="url(#${id})"><path d="${lid}" fill="${b.mid}"/><path d="${lid}" fill="${b.hi}" transform="translate(0 -${t.top * 0.62})"/>`);
    l(`<path d="M${t.w * 0.7} -30H30V4H${t.w * 0.7}Z" fill="${INK}" fill-opacity=".2"/>`);
    const st = (x, w) => { l(`<path d="M${x - w} -30h${2 * w}V4h-${2 * w}Z" fill="${m.mid}"/><path d="M${x - w} -30h${n1(w * 0.8)}V4h-${n1(w * 0.8)}Z" fill="${m.hi}"/>`); li(`M${x - w} -30V4M${x + w} -30V4`, 0.9, 0.75); };
    if (stars == 6) { li("M-20 -5.2H20", 0.9, 0.6); st(-8.6, 1.9); st(8.6, 1.9); }
    if (stars == 12) { li("M-6 -30V0M6 -30V0", 0.8, 0.5); st(-9.4, 1.9); st(9.4, 1.9); l(`<path d="M-20 -3.4H20V1H-20Z" fill="${m.mid}"/><path d="M-20 -3.4H20v1.3H-20Z" fill="${m.hi}"/>`); li("M-20 -3.4H20"); }
    if (stars == 18) { l(`<path d="M-20 -3.6H20V1H-20Z" fill="${m.mid}"/><path d="M-20 -3.6H20v1.4H-20Z" fill="${m.hi}"/>`); li("M-20 -3.6H20M-6 -12L-7.6 -3.6M6 -12L7.6 -3.6"); }
    if (stars == 24) { st(-12.6, 1.7); st(12.6, 1.7); l(`<path d="M-20 -3H20V1H-20Z" fill="${m.mid}"/><path d="M-20 -3H20v1.2H-20Z" fill="${m.hi}"/>`); li("M-20 -3H20"); }
    l(`</g>`);
    li(`M${-t.w} 0H${t.w}`, 1.1, 0.95);
    if (t.crest) {
      l(`<path d="${crestD}" fill="${m.mid}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/><path d="M0 -17.6Q3.6 -17.4 3.6 -13.8Q3 -10.4 0 -8.8Q-3 -10.4 -3.6 -13.8Q-3.6 -17.4 0 -17.6Z" fill="var(--k)" stroke="${INK}" stroke-width=".9"/>`);
      const s = Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 1.2 : 2.7; return [Math.cos(a) * r, -13.6 + Math.sin(a) * r]; });
      l(`<path d="${pts(s)}" fill="#fff8e6" stroke="${INK}" stroke-width=".5"/>`);
    }
    add(at(L.join("")));
    if (stars == 6) for (const k of [-8.6, 8.6]) rivet(cx + k, lidY - 2.4);
    if (stars == 12) for (const k of [-9.4, 9.4]) rivet(cx + k, lidY - 6.4);
  }
  // ── lock ──
  if (stars == 18) {
    const gy = sill + 2.8, r = 3.7;
    add(`<path d="${pts([[cx, gy - 6], [cx + 5.4, gy - 2], [cx + 4.4, gy + 4.6], [cx, gy + 6.4], [cx - 4.4, gy + 4.6], [cx - 5.4, gy - 2]])}" fill="${m.hi}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>`);
    const p = (i, k = 1) => { const a = (i / 6) * Math.PI * 2 - Math.PI / 2; return [cx + Math.cos(a) * r * k, gy + Math.sin(a) * r * 1.1 * k]; };
    add(`<path d="${pts([0, 1, 2, 3, 4, 5].map((i) => p(i)))}" fill="var(--k)" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/><path d="${pts([p(0), p(1), p(1, 0.45), p(0, 0.45), p(5, 0.45), p(5)])}" fill="#fff" fill-opacity=".55"/><path d="${pts([p(2), p(3), p(4), p(4, 0.45), p(3, 0.45), p(2, 0.45)])}" fill="${INK}" fill-opacity=".34"/>`);
  } else {
    const w = stars == 6 ? 2.7 : 3.3, y = sill - (state === "ready" ? -0.8 : 1.6), h = stars == 6 ? 5.2 : 6.6;
    add(stars == 6 ? `<rect x="${cx - w}" y="${n1(y)}" width="${2 * w}" height="${h}" rx=".8" fill="${m.hi}" stroke="${INK}" stroke-width="1.1"/>` : `<path d="M${cx - w} ${n1(y)}h${2 * w}v3.4q0 2.6-${w} 3.8q-${w}-1.2-${w}-3.8Z" fill="${m.hi}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>`);
    if (state !== "ready") add(`<path d="M${cx} ${n1(y + 1.4)}a1.1 1.1 0 0 1 .55 2l.35 1.5h-1.8l.35-1.5a1.1 1.1 0 0 1 .55-2Z" fill="${INK}"/>`);
    else { ink(`M${cx - 1} ${n1(y + 2.4)}h2`, 1.2, 1); add(`<path d="M${cx - w + 0.5} ${n1(lidY - 1.6)}h${2 * w - 1}v2.6q-${w - 0.5} 1.8-${2 * w - 1} 0Z" fill="${m.hi}" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/>`); }
  }
  if (state === "open") add(`<circle cx="37.4" cy="32.6" r="5.2" fill="var(--paper,#f6ead7)" stroke="${INK}" stroke-width="1.8"/><path d="M34.9 32.8l1.8 1.9 3.2-3.8" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`);
  return `<svg class="cx cx-${state}" viewBox="0 0 ${BOX.w} ${BOX.h}" aria-hidden="true" focusable="false">${state === "ready" ? `<defs><radialGradient id="cg"><stop offset="0" stop-color="#ffe9a0" stop-opacity=".95"/><stop offset=".55" stop-color="#ffd24d" stop-opacity=".5"/><stop offset="1" stop-color="#ffd24d" stop-opacity="0"/></radialGradient></defs>` : ""}${o.join("")}</svg>`;
}
