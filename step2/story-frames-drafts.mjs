// Draft directions. Every crest is drawn in the ring's own units (portrait r = 50), box = [x, y, w, h].
import { INK, P, arc, arcBlock, bandBase, f, inked, line, pt, svg } from "./kit.mjs";
const at = (x, y, body, more = "") => `<g transform='translate(${f(x)} ${f(y)}) ${more}'>${body}</g>`;
const clip = (id, d, body) => `<clipPath id='${id}'><path d='${d}'/></clipPath><g clip-path='url(#${id})'>${body}</g>`;
/** The ring's lower right is in shade: light comes from above left. */
const shade = (id, k = 0.42) => `<defs><linearGradient id='${id}' x1='.25' y1='0' x2='.7' y2='1'><stop offset='.45' stop-color='#120a2c' stop-opacity='0'/><stop offset='1' stop-color='#120a2c' stop-opacity='${k}'/></linearGradient></defs><circle r='55' fill='none' stroke='url(#${id})' stroke-width='9'/>`;

// ---------- 2A: the tide bell and Tidelotl's gills ----------
const T = { reef: ["#3fa39b", "#5cc2b7", "#348a87"], deep: "#1d5a63", wet: "#c8fff4", sea: "#4fd6c8", foam: "#f2fffb", gill: "#ff7f86", gillDeep: "#c9435f", gillLit: "#ffc4bd", brass: "#e8ac3f", brassDeep: "#94611c", brassLit: "#fff0b8", wood: "#a8744a", woodDeep: "#6b4229", woodLit: "#dcae7c", pearl: "#fff6fb", pearlShade: "#c5b3df" };
function rock(a0, a1, out, fill) {
  const g = 0.7, mid = a0 + (a1 - a0) * 0.45, heart = pt(55, mid + (a1 - a0) * 0.1);
  const p0 = pt(50.9, a0 + g), p1 = pt(50.9, a1 - g), q0 = pt(out - 1.4, a0 + g), q1 = pt(out - 1, a1 - g), top = pt(out, mid);
  return inked(`M${P(p0, q0, top, q1, p1)}Z`, fill) + `<path d='M${P(heart, q1, p1)}Z' fill='${T.deep}' opacity='.5'/><path d='M${P(heart, p1, p0)}Z' fill='${T.deep}' opacity='.28'/>` + line(`M${P(pt(out - 2.2, a0 + g + 1.4))}L${P(pt(out - 1.3, mid))}`, T.wet, 1.2);
}
/** A feathery gill: a curved stalk with barbs on both sides. */
function gill([x0, y0], [cx, cy], [x1, y1], w) {
  const q = (t) => [(1 - t) ** 2 * x0 + 2 * t * (1 - t) * cx + t * t * x1, (1 - t) ** 2 * y0 + 2 * t * (1 - t) * cy + t * t * y1];
  const barbs = [];
  for (let i = 1; i <= 5; i++) {
    const t = 0.28 + i * 0.13, [x, y] = q(t), [u, v] = q(t + 0.05), L = Math.hypot(u - x, v - y), dx = (u - x) / L, dy = (v - y) / L, len = w * (1.12 - i * 0.13);
    for (const s of [-1, 1]) barbs.push(`M${f(x)} ${f(y)}L${f(x + dx * len * 0.75 - s * dy * len)} ${f(y + dy * len * 0.75 + s * dx * len)}`);
  }
  const stalk = `M${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}`, all = barbs.join("");
  return line(all, INK, 4.6) + line(stalk, INK, 6.6) + line(all, T.gillDeep, 2.6) + at(-0.3, -0.5, line(all, T.gill, 1.8)) + line(stalk, T.gillDeep, 4.2) + at(-0.4, -0.6, line(stalk, T.gill, 3)) + at(-0.7, -1.1, line(stalk, T.gillLit, 0.9));
}
function pearlAt(a, r, size) {
  const [x, y] = pt(r, a);
  return `<circle cx='${x}' cy='${y}' r='${size}' fill='${T.pearl}' stroke='${INK}' stroke-width='1.1'/><path d='M${f(x + size * 0.82)} ${f(y - size * 0.26)}A${size * 0.87} ${size * 0.87} 0 0 1 ${f(x - size * 0.63)} ${f(y + size * 0.6)}A${size * 1.2} ${size * 1.2} 0 0 0 ${f(x + size * 0.82)} ${f(y - size * 0.26)}Z' fill='${T.pearlShade}'/><circle cx='${f(x - size * 0.32)}' cy='${f(y - size * 0.36)}' r='${f(size * 0.27)}' fill='#fff'/>`;
}
function tideRing() {
  let b = "";
  for (const s of [-1, 1]) for (const [p, c, q] of [[[48, -8], [58, -8], [63.6, -17]], [[45, -20], [57, -25], [64, -38]], [[37, -34], [47, -42], [53, -58.4]]]) b += gill([s * p[0], p[1]], [s * c[0], c[1]], [s * q[0], q[1]], 5.6);
  b += bandBase(T.deep);
  const cuts = [156, 177, 197, 220, 239, 262, 280, 302, 320, 343, 364, 384];
  for (let i = 0; i < cuts.length - 1; i++) b += rock(cuts[i], cuts[i + 1], 60.2 + (i % 3) * 0.6, T.reef[i % 3]);
  const top = [];
  for (let a = 22; a <= 158; a += 2) top.push(pt(54.6 + 2 * Math.sin(((a - 22) / 136) * Math.PI * 8), a));
  const foot = [];
  for (let a = 156; a >= 24; a -= 3) foot.push(pt(62, a));
  b += inked(`M${P(...top, ...foot)}Z`, T.sea) + `<path d='${arcBlock(24, 96, 59, 61.4)}' fill='#1f8f94' opacity='.8'/>` + line(`M${P(...top)}`, T.foam, 2);
  b += line(arc(104, 128, 59), T.foam, 1.1, "opacity='.8'") + line(arc(56, 68, 58), T.foam, 1, "opacity='.7'");
  b += pearlAt(76, 57, 4.6) + pearlAt(91, 58, 5.6) + pearlAt(105, 57, 4);
  return svg(b);
}
const bell = `<circle cy='11.4' r='2.8' fill='${T.brassDeep}' stroke='${INK}' stroke-width='1.6'/>` + inked("M-2.6 -11.2H2.6C8 -9.6 7.4 -1 9 3.6L12 8.4Q0 12 -12 8.4L-9 3.6C-7.4 -1 -8 -9.6 -2.6 -11.2Z", T.brass, 2) + `<path d='M2.6 -10.2C7.4 -9 6.4 -1 8 4L10.6 7.8Q6.6 9.2 2.4 9.5C4.6 2 4.4 -5 2.6 -10.2Z' fill='${T.brassDeep}' opacity='.6'/>` + line("M-9.2 4.6Q0 7.6 9.2 4.6", T.brassDeep, 1.3) + line("M-4.4 -7.4C-6 -4 -5.6 -0.6 -6.4 2.2", T.brassLit, 2);
function tideCrest() {
  let b = "";
  // Two dock posts on the stones, a driftwood beam, the bell between them.
  for (const s of [-1, 1]) {
    const d = `M${s * 14.6} -76L${s * 19.6} -75.4L${s * 20.6} -50.5L${s * 14.8} -53.5Z`;
    b += inked(d, T.wood, 1.3) + `<path d='M${s > 0 ? 17.6 : -16.8} -72L${s > 0 ? 19 : -15.4} -72L${s > 0 ? 20 : -15.6} -51.6L${s > 0 ? 18 : -17} -52.2Z' fill='${T.woodDeep}' opacity='.65'/>`;
    b += line(`M${s * 15} -58H${s * 20.2}M${s * 15} -55.6H${s * 20.4}`, INK, 2.8) + line(`M${s * 15.2} -58H${s * 20}M${s * 15.2} -55.6H${s * 20.2}`, "#f0dcae", 1.5);
  }
  b += at(0, -62.4, bell, "scale(.86)");
  b += line("M0 -72.6V-74", INK, 4) + `<circle cy='-72.6' r='2' fill='none' stroke='${INK}' stroke-width='3'/><circle cy='-72.6' r='2' fill='none' stroke='${T.brass}' stroke-width='1.4'/>`;
  b += inked("M-25 -77.4Q0 -80 25 -77.4L24 -72.8Q0 -75.4 -24 -72.8Z", T.wood, 1.3) + line("M-22 -76.4Q0 -78.6 20 -76.7", T.woodLit, 1.1) + line("M-21 -73.9Q0 -76 22 -73.9", T.woodDeep, 0.9);
  return b;
}

// ---------- 2B: the tea house's awning, the boat on its roof ----------
const H = { board: ["#7fc9bd", "#8fd6ca", "#74bdb2"], boardDeep: "#3f8a86", cream: "#fff1d6", creamDeep: "#d9bd94", coral: "#f0705c", coralDeep: "#b8433f", hull: "#5b8fc4", hullDeep: "#345e93", hullLit: "#a9d2f2", wood: T.wood, woodDeep: T.woodDeep, woodLit: T.woodLit };
function houseRing() {
  let b = bandBase(H.boardDeep);
  const N = 22, step = 360 / N;
  for (let i = 0; i < N; i++) {
    const a = i * step - 90;
    b += inked(arcBlock(a + 0.3, a + step - 0.3, 50.6, 59.6), H.board[i % 3], 0.8) + line(arc(a + 2.6, a + step - 4, 58), "#d5fff4", 1, "opacity='.8'");
  }
  // The dock it stands on: planks across the foot, two rope-wound piles.
  for (let i = 0; i < 9; i++) {
    const a = 45 + i * 10;
    b += inked(arcBlock(a + 0.4, a + 9.6, 51, 62.4), i % 2 ? "#c99a68" : "#b98858", 1) + line(arc(a + 2, a + 7.6, 60.8), "#f0cd9c", 1.1) + line(`M${P(pt(53, a + 4))}L${P(pt(57.5, a + 4.4))}`, H.woodDeep, 0.8, "opacity='.7'");
  }
  b += shade("h1");
  for (const a of [38, 142]) {
    const [x, y] = pt(58, a);
    b += at(x, y, inked("M-4.4 -9.4Q0 -11.4 4.4 -9.4L4.8 8.6Q0 10.4 -4.8 8.6Z", H.wood, 1.3) + `<path d='M1.4 -8.6L3.8 -8.4L4.2 8L1.6 8.6Z' fill='${H.woodDeep}' opacity='.6'/><ellipse cy='-9.2' rx='4' ry='1.4' fill='${H.woodLit}'/>` + [-2.4, 0, 2.4].map((y) => line(`M-4.4 ${y - 0.5}Q0 ${y + 1} 4.6 ${y - 0.5}`, INK, 3)).join("") + [-2.4, 0, 2.4].map((y) => line(`M-4.2 ${y - 0.5}Q0 ${y + 1} 4.4 ${y - 0.5}`, "#f6e3b4", 1.6)).join(""));
  }
  return svg(b);
}
function houseCrest() {
  let b = "";
  // The boat, keel in two chocks on the roof, an oar across it.
  const hull = "M-23 -79.2C-15 -72.6 -7 -71.4 0 -71.4C7 -71.4 15 -72.6 23 -79.2C22.4 -70.6 18 -64.4 11.6 -63.6Q0 -62.6 -11.6 -63.6C-18 -64.4 -22.4 -70.6 -23 -79.2Z";
  b += inked("M-23 -79.2Q0 -72.4 23 -79.2C15 -72.4 7 -70.6 0 -70.6C-7 -70.6 -15 -72.4 -23 -79.2Z", "#6b4229", 1.4);
  b += inked("M-15 -62L-11.6 -67.4L-8 -61.6ZM15 -62L11.6 -67.4L8 -61.6Z", H.wood, 1.2) + inked(hull, H.hull, 1.5);
  b += clip("bt", hull, `<path d='M-24 -70.4Q0 -65.4 24 -70.4V-60H-24Z' fill='#f7e2bd'/><path d='M-24 -67.2Q0 -62.6 24 -67.2V-60H-24Z' fill='${H.coral}'/><path d='M8 -80H26V-60H4Q12 -68 8 -80Z' fill='#1c1440' opacity='.24'/>`);
  b += line("M-21.6 -76.2C-14 -71 -7 -69.8 0 -69.8C7 -69.8 14 -71 21.6 -76.2", H.hullLit, 1.2) + inked(hull, "none", 1.5);
  b += line("M-13 -75.4L15 -66.6", INK, 3.6) + line("M-13 -75.4L15 -66.6", H.woodLit, 1.8) + inked("M13.4 -69L20 -67.4Q22 -65.4 19.4 -64.4L12.4 -66.2Z", H.woodLit, 1.2);
  // Striped cloth, curved over the frame, scallops hanging at its edge.
  const N = 11, from = -157, step = 134 / N, lip = 49.6, top = 63.4;
  const cloth = (a0, a1) => { const m = (a0 + a1) / 2; const [x0, y0] = pt(top, a0), [x1, y1] = pt(top, a1), [u1, v1] = pt(lip, a1), [u0, v0] = pt(lip, a0), [c0, d0] = pt(lip - 6.4, m); return `M${x0} ${y0}A${top} ${top} 0 0 1 ${x1} ${y1}L${u1} ${v1}Q${c0} ${d0} ${u0} ${v0}Z`; };
  for (let i = 0; i < N; i++) b += `<path d='${cloth(from + i * step, from + (i + 1) * step)}' fill='${INK}' stroke='${INK}' stroke-width='2.8' stroke-linejoin='round'/>`;
  for (let i = 0; i < N; i++) {
    const a = from + i * step, odd = i % 2, d = cloth(a, a + step);
    b += `<path d='${d}' fill='${odd ? H.cream : H.coral}'/>` + clip(`c${i}`, d, `<circle r='50.4' fill='${odd ? H.creamDeep : H.coralDeep}' opacity='.75'/><path d='${arcBlock(a, a + step, 60.2, 64)}' fill='#fff' opacity='${odd ? 0.8 : 0.35}'/><path d='${arcBlock(a + step - 2.2, a + step, 48, 66)}' fill='${H.coralDeep}' opacity='.35'/>`);
  }
  b += line(arc(from, from + 134, 50.4), INK, 1);
  return b;
}

// ---------- 5A: the glass sunburst ----------
const G = { glass: ["#cfeeff", "#a5d8f6", "#e6f7ff", "#8fc7ee"], deep: "#4a86bd", gold: "#ffd65b", goldMid: "#e6a535", goldDeep: "#a86e1c", goldLit: "#fff3b8", pink: "#ff9fc0", lilac: "#c6a5ff", leaf: "#5fae5a" };
function flower(x, y, r, colour, turn = 0) {
  let b = "", c = "";
  for (let i = 0; i < 5; i++) { const [u, v] = pt(r * 0.62, turn + i * 72); b += `<circle cx='${u}' cy='${v}' r='${f(r * 0.5 + 1.1)}' fill='${INK}'/>`; c += `<circle cx='${u}' cy='${v}' r='${f(r * 0.5)}' fill='${colour}'/><circle cx='${f(u * 1.15 - 0.4)}' cy='${f(v * 1.15 - 0.6)}' r='${f(r * 0.2)}' fill='#fff' opacity='.75'/>`; }
  return at(x, y, b + c + `<circle r='${f(r * 0.3)}' fill='${G.gold}' stroke='${INK}' stroke-width='.7'/>`);
}
function sunRing() {
  let b = "";
  // Rays all along the upper half: gold and glass by turns, longest on top.
  const rays = 15;
  for (let i = 0; i < rays; i++) {
    const a = -90 + (i - (rays - 1) / 2) * 11.8, k = Math.cos(((a + 90) * Math.PI) / 180) ** 1.6, long = i % 2 === 0;
    if (Math.abs(a + 90) < 30) continue;
    const tip = (long ? 65.5 : 62.5) + k * (long ? 14 : 8.5), w = long ? 4.8 : 4;
    const l = pt(57, a - w), r = pt(57, a + w), t = pt(tip, a), m = pt(57, a);
    b += inked(`M${P(l, t, r)}Z`, long ? G.gold : G.glass[1], 1.5) + `<path d='M${P(m, pt(tip - 2.4, a), pt(57, a + w * 0.8))}Z' fill='${long ? G.goldDeep : G.deep}' opacity='.55'/>`;
  }
  b += bandBase(G.deep);
  const N = 16, step = 360 / N;
  for (let i = 0; i < N; i++) { const a0 = i * step - 90, a1 = a0 + step, mid = a0 + step * (i % 2 ? 0.36 : 0.64); b += `<path d='${arcBlock(a0, a1, 50.4, 59.6)}' fill='${G.glass[i % 4]}'/><path d='M${P(pt(50.4, a0), pt(59.6, mid), pt(50.4, a1))}Z' fill='${G.deep}' opacity='${i % 2 ? 0.42 : 0.24}'/>` + line(`M${P(pt(58, a0 + 3.4))}L${P(pt(58, mid - 2))}`, "#fff", 1.3); }
  b += shade("s1");
  for (let i = 0; i < N; i++) { const d = `M${P(pt(51, i * step - 90))}L${P(pt(59.4, i * step - 90))}`; b += line(d, INK, 3) + line(d, G.gold, 1.5); }
  b += `<circle r='50.6' fill='none' stroke='${G.gold}' stroke-width='1.5'/><circle r='60' fill='none' stroke='${INK}' stroke-width='3.6'/><circle r='60' fill='none' stroke='${G.goldMid}' stroke-width='2'/>` + line(arc(184, 262, 60.3), G.goldLit, 1);
  // Flowers of the photo arch, at the foot.
  for (const [x, y, t] of [[-24, 55, 25], [24, 55, -25], [-12, 62, 8], [12, 62, -8]]) b += at(x, y, inked("M0 0C-4 -5 -10 -5 -14 -1C-9 3 -4 3 0 0Z", G.leaf, 1.1), x < 0 ? `rotate(${t})` : `scale(-1 1) rotate(${-t})`);
  b += flower(-13, 57.4, 5.6, G.lilac, 10) + flower(13, 57.4, 5.6, G.pink, 40) + flower(0, 60, 7, "#fff0a8", -18);
  return svg(b);
}
function sunCrest() {
  let b = "";
  const c = [0, -49.5], ray = (a, len, w) => { const p = (r, d) => { const [x, y] = pt(r, d); return [f(x + c[0]), f(y + c[1])]; }; return [p(13, a - w), p(len, a), p(13, a + w), p(11, a), p(len - 2.6, a)]; };
  const set = [[-168, 21, 0], [-12, 21, 0], [-149, 25, 1], [-31, 25, 1], [-129, 24.4, 0], [-51, 24.4, 0], [-110, 27.6, 1], [-70, 27.6, 1], [-90, 29.2, 0]];
  for (const [a, len, gold] of set) { const [l, t, r, m, u] = ray(a, len, 9.6); b += inked(`M${P(l, t, r)}Z`, gold ? G.gold : G.glass[1], 1.4) + `<path d='M${P(m, u, r)}Z' fill='${gold ? G.goldDeep : G.deep}' opacity='.5'/>` + line(`M${P(m)}L${P(u)}`, gold ? G.goldLit : "#fff", 0.8); }
  b += inked("M-13.4 -48.4A13.4 13.4 0 0 1 13.4 -48.4Q0 -51.4 -13.4 -48.4Z", G.goldMid, 1.6) + inked("M-9.4 -49.6A9.4 9.4 0 0 1 9.4 -49.6Q0 -51.4 -9.4 -49.6Z", G.gold, 1) + line("M-6.6 -52.2A7 7 0 0 1 -1 -56.4", G.goldLit, 1.6);
  return b;
}

// ---------- 5B: Prismell out for a stroll ----------
const N5 = { marble: "#f3e6d2", marbleLit: "#fffaf0", marbleDeep: "#c3a888", vein: "#c9ab84", body: "#d9c2f2", bodyLit: "#f6ebff", bodyDeep: "#9d7fc8", shell: ["#c79bff", "#a8f0d8", "#ffb7dc", "#9fd8ff", "#e3c6ff", "#ffe9a3"], shellDeep: "#6b4ab0" };
function marbleRing() {
  let b = bandBase(N5.marbleDeep);
  const cuts = [-90, -52, -14, 27, 63, 90, 117, 153, 194, 232, 270];
  for (let i = 0; i < cuts.length - 1; i++) {
    const a0 = cuts[i] + 0.7, a1 = cuts[i + 1] - 0.7, m = (a0 + a1) / 2;
    b += inked(arcBlock(a0, a1, 51.6, 59.4), i % 2 ? N5.marble : N5.marbleLit, 0.9) + line(`M${P(pt(52, m - 6), pt(54.4, m - 3), pt(55, m + 2), pt(59, m + 5))}`, N5.vein, 0.9) + line(`M${P(pt(55, m + 2), pt(53.4, m + 6))}`, N5.vein, 0.7) + line(arc(a0 + 2.5, a1 - 2.5, 58), "#fff", 1);
  }
  b += shade("m1", 0.24);
  b += `<circle r='51' fill='none' stroke='${G.goldMid}' stroke-width='1.6'/><circle r='60.4' fill='none' stroke='${INK}' stroke-width='3.8'/><circle r='60.4' fill='none' stroke='${G.goldMid}' stroke-width='2.2'/>` + line(arc(186, 262, 60.8), G.goldLit, 1);
  // Gold studs with a lit bulb, like the photo arch.
  for (const a of [-14, 27, 63, 117, 153, 194]) { const [x, y] = pt(55.6, a); b += `<circle cx='${x}' cy='${y}' r='4.4' fill='${G.goldMid}' stroke='${INK}' stroke-width='1.2'/><circle cx='${x}' cy='${y}' r='2.5' fill='#fff6cf'/><circle cx='${f(x - 0.7)}' cy='${f(y - 0.8)}' r='.9' fill='#fff'/>`; }
  // The fan of the promenade's doors, at the foot.
  let fan = "";
  for (let i = 0; i < 5; i++) { const a = 90 + (i - 2) * 30, l = pt(10.4, a - 13), r = pt(10.4, a + 13), t = pt(13, a); fan += inked(`M0 0L${P(l, t, r)}Z`, i % 2 ? G.glass[1] : G.gold, 1.2); }
  b += at(0, 54.4, fan + inked("M-5 -.6A5 5 0 0 0 5 -.6Z", G.goldMid, 1.2));
  return svg(b);
}
function snailCrest() {
  let b = "";
  // The foot lies along the ring; the neck rises at the right.
  const foot = "M-29.6 -51.4C-24 -56.4 -18 -57.6 -8 -58.4C4 -59 11 -58.4 14 -62C16 -65 14.8 -68 16.2 -71C17.8 -74.4 25.4 -74.6 27 -70.4C28.4 -66.6 26 -64 25 -60C24.2 -56.6 26.4 -53.6 23.6 -51.4Q21 -50 17.6 -52.8Q9 -55.6 0 -55.6Q-9 -55.6 -17 -52.8Q-23.6 -49.4 -29.6 -51.4Z";
  for (const [x0, x1, y1] of [[19.4, 17.4, -77.2], [23.4, 26, -77]]) b += line(`M${x0} -71L${x1} ${y1}`, INK, 3.4) + line(`M${x0} -71L${x1} ${y1}`, N5.body, 1.6) + `<circle cx='${x1}' cy='${y1}' r='2' fill='#8a5be0' stroke='${INK}' stroke-width='1'/><circle cx='${x1 - 0.6}' cy='${y1 - 0.6}' r='.6' fill='#fff'/>`;
  b += inked(foot, N5.body, 1.5) + clip("n", foot, `<path d='M-30 -51Q-10 -57 0 -57Q12 -57 22 -51V-46H-30Z' fill='${N5.bodyDeep}' opacity='.7'/><path d='M23 -62Q24 -58 26 -52H20Q22 -57 23 -62Z' fill='${N5.bodyDeep}' opacity='.6'/>`) + line("M17.4 -66C17.6 -63 15.6 -60.4 12.6 -58.8", N5.bodyLit, 1.2) + inked(foot, "none", 1.5);
  // The spiral shell: panes of coloured crystal with gold seams, a heart in the coil.
  const R0 = 12.4, cx = -6, cy = -65, arms = 6;
  const sp = (k, t) => { const [x, y] = pt(R0 * t, k * (360 / arms) + 150 * (1 - t) - 20); return [x, y]; };
  let s = `<circle r='${R0 + 1.4}' fill='${INK}'/>`;
  for (let k = 0; k < arms; k++) {
    const p = Array.from({ length: 9 }, (_, i) => sp(k, i / 8)), q = Array.from({ length: 9 }, (_, i) => sp(k + 1, 1 - i / 8));
    s += `<path d='M${P(...p)}A${R0} ${R0} 0 0 1 ${P(q[0])}L${P(...q)}Z' fill='${N5.shell[k]}'/>`;
  }
  s += `<defs><radialGradient id='g' cx='.32' cy='.26' r='.85'><stop offset='0' stop-color='#fff' stop-opacity='.75'/><stop offset='.42' stop-color='#fff' stop-opacity='0'/><stop offset='1' stop-color='${N5.shellDeep}' stop-opacity='.7'/></radialGradient></defs><circle r='${R0}' fill='url(#g)'/>`;
  for (let k = 0; k < arms; k++) s += line(`M${P(...Array.from({ length: 9 }, (_, i) => sp(k, i / 8)))}`, G.goldDeep, 1.7) + line(`M${P(...Array.from({ length: 9 }, (_, i) => sp(k, i / 8)))}`, G.gold, 0.9);
  s += `<circle r='${R0}' fill='none' stroke='${G.gold}' stroke-width='1.3'/>` + inked("M0 4.2C-6 .4 -4.8 -4.2 -2 -4.2Q-.4 -4.2 0 -2.4Q.4 -4.2 2 -4.2C4.8 -4.2 6 .4 0 4.2Z", "#fff", 1.1) + `<path d='M0 3.2C4.6 .2 3.8 -3.2 2 -3.2Q.8 -3 .3 -1.6Z' fill='${N5.shell[2]}'/>` + line("M-8.6 -5.4A10.4 10.4 0 0 1 -4.4 -9.2", "#fff", 1.6);
  b += at(cx, cy, s);
  // Sunglasses from the stall, and a smile.
  b += inked("M14.8 -70.2H20.6L20.2 -67Q17.8 -64.8 15.6 -67ZM21.8 -70.2H27.8L27 -67Q24.8 -64.8 22.4 -67Z", "#3a2a52", 1.2) + line("M15.4 -70.2H27.2", G.gold, 1.2) + line("M16.4 -68.8L17.6 -69.2M23.4 -68.8L24.6 -69.2", "#fff", 0.9) + line("M19.6 -63.6Q21.8 -62 24 -63.8", INK, 1);
  return b;
}

// ---------- 7A: one spark between two posts ----------
const K = { steel: "#8e9ab0", steelDeep: "#4d576e", steelLit: "#d5ddea", white: "#f7f4ea", whiteDeep: "#b3b4c4", copper: "#d98146", copperDeep: "#8a431f", copperLit: "#ffc896", yellow: "#ffd65b", yellowDeep: "#c98a1a", yellowLit: "#fff6cf", blue: "#5cc4ff", blueDeep: "#2470b8", blueLit: "#dff6ff" };
function cableRing() {
  let b = bandBase(K.steelDeep);
  for (let a = -90; a < 270; a += 45) b += inked(arcBlock(a + 0.5, a + 44.5, 50.8, 59.4), K.steel, 1) + line(arc(a + 3, a + 42, 58.2), K.steelLit, 1.2) + `<path d='${arcBlock(a + 0.8, a + 44.2, 51, 53)}' fill='${K.steelDeep}' opacity='.55'/>`;
  b += shade("k1");
  // A fat cable down each side, yellow and blue, plugged together at the foot.
  for (const s of [-1, 1]) {
    const [c, d, l] = s < 0 ? [K.yellow, K.yellowDeep, K.yellowLit] : [K.blue, K.blueDeep, K.blueLit], span = (r, x, y) => arc(Math.min(-90 + s * x, -90 + s * y), Math.max(-90 + s * x, -90 + s * y), r);
    b += line(span(56.4, 26, 164), INK, 8.6) + line(span(56.4, 26, 164), d, 6) + line(span(57, 26, 164), c, 4.4) + line(span(58.2, 30, 100), l, 1.3);
    for (const deg of [50, 90, 130]) { const [x, y] = pt(56, -90 + s * deg); b += at(x, y, inked("M-3.4 -6.8H3.4V6.8H-3.4Z", K.steel, 1.3) + `<path d='M.6 -6H2.8V6H.6Z' fill='${K.steelDeep}' opacity='.6'/>` + line("M-2 -5.4V5", K.steelLit, 1.1) + `<circle r='1.7' fill='${K.steelLit}' stroke='${INK}' stroke-width='.8'/>`, `rotate(${-90 + s * deg + 90})`); }
  }
  // Plug (yellow) and socket (blue), pressed together, a small heart of light in the gap.
  b += at(0, 56.4, inked("M-19 -4.6L-12 -7.4H-3V7.4H-12L-19 4.6Z", K.yellow, 1.5) + `<path d='M-18 2L-12 3.4H-3.6V6.6H-12L-18 4Z' fill='${K.yellowDeep}' opacity='.8'/>` + line("M-11.6 -5H-5", K.yellowLit, 1.5) + inked("M19 -4.6L12 -7.4H3V7.4H12L19 4.6Z", K.blue, 1.5) + `<path d='M18 2L12 3.4H3.6V6.6H12L18 4Z' fill='${K.blueDeep}' opacity='.8'/>` + line("M5 -5H11.6", K.blueLit, 1.5) + line("M-2.4 -3.4H2.4M-2.4 3.4H2.4", K.steelLit, 1.8));
  return svg(b);
}
function postCrest() {
  let b = "";
  const zig = [[-21, -71.6], [-13.4, -74.6], [-11, -67.4], [-3.4, -73], [0, -64.6], [4.4, -73.4], [10.6, -67], [13.6, -74.4], [21, -71.6]];
  b += line(`M${P(...zig)}`, INK, 6.2) + line(`M${P(...zig.slice(0, 5))}`, K.yellow, 3.6) + line(`M${P(...zig.slice(4))}`, K.blue, 3.6) + line(`M${P(...zig)}`, "#fff", 1.3);
  for (const s of [-1, 1]) {
    const [c, d, l] = s < 0 ? [K.yellow, K.yellowDeep, K.yellowLit] : [K.blue, K.blueDeep, K.blueLit];
    let p = inked("M-7.6 1H7.6L6.2 -4H-6.2Z", K.steel, 1.3) + line("M-5.4 -2.6H3", K.steelLit, 1.1) + inked("M-2.6 -4H2.6V-22H-2.6Z", K.whiteDeep, 1.2);
    for (const [y, w] of [[-6.4, 6.8], [-11, 6], [-15.6, 5.2]]) p += inked(`M${-w} ${y}Q${-w} ${y - 3.4} ${-w + 2.6} ${y - 3.4}H${w - 2.6}Q${w} ${y - 3.4} ${w} ${y}Q0 ${y + 2} ${-w} ${y}Z`, K.white, 1.2) + `<path d='M${w * 0.25} ${y - 2.8}H${w - 2.6}Q${w - 0.7} ${y - 2.8} ${w - 0.7} ${y - 0.5}Q${w * 0.6} ${y + 0.3} ${w * 0.25} ${y + 0.4}Z' fill='${K.whiteDeep}'/>`;
    p += `<circle cy='-22.6' r='5.2' fill='${c}' stroke='${INK}' stroke-width='1.4'/><path d='M4.2 -24A4.5 4.5 0 0 1 -3.4 -19.8A6 6 0 0 0 4.2 -24Z' fill='${d}'/><circle cx='-1.6' cy='-24.4' r='1.4' fill='${l}'/>`;
    b += at(s * 25.4, -48.6, p, `rotate(${s * 9})`);
  }
  return b;
}

// ---------- 7B: the last tram, round and round ----------
const V = { ballast: "#7d7694", sleeper: "#b87a4c", sleeperDeep: "#74452a", sleeperLit: "#e8b884", red: "#d8453d", redDeep: "#8f2430", cream: "#ffeecb", creamDeep: "#d6b98a", roof: "#6f7f9d", roofLit: "#b9c6de", window: "#ffc75a", windowLit: "#fff2b8" };
function trackRing() {
  let b = "";
  // A street lamp each side: Crackle's blue, Fizz's yellow.
  for (const s of [-1, 1]) {
    const [c, l] = s < 0 ? [K.blue, K.blueLit] : [K.yellow, K.yellowLit], d = `M${s * 46} -32L${s * 51} -50Q${s * 53} -60 ${s * 59.6} -56`;
    b += line(d, INK, 5) + line(d, "#58607a", 2.6) + line(d, "#9aa4bd", 0.8);
    b += `<defs><radialGradient id='lg${s + 1}'><stop offset='.35' stop-color='${c}' stop-opacity='.75'/><stop offset='1' stop-color='${c}' stop-opacity='0'/></radialGradient></defs><circle cx='${s * 60.4}' cy='-48.6' r='9.2' fill='url(#lg${s + 1})'/><circle cx='${s * 60.4}' cy='-48.4' r='4.6' fill='${c}' stroke='${INK}' stroke-width='1.3'/><circle cx='${s * 60.4 - 1.2}' cy='-49.8' r='1.6' fill='${l}'/>` + inked(`M${s * 60.4 - 5.6} -51Q${s * 60.4} -59 ${s * 60.4 + 5.6} -51Z`, "#58607a", 1.2);
  }
  b += bandBase(V.ballast);
  for (let i = 0; i < 24; i++) { const a = i * 15 - 82.5, d = `M${P(pt(50.8, a - 3.2), pt(63.4, a - 3), pt(63.4, a + 3), pt(50.8, a + 3.2))}Z`; b += inked(d, V.sleeper, 1.2) + `<path d='M${P(pt(51.4, a + 0.4), pt(62.8, a + 0.8), pt(62.8, a + 2.4), pt(51.4, a + 2.6))}Z' fill='${V.sleeperDeep}' opacity='.7'/>` + line(`M${P(pt(52, a - 1.8))}L${P(pt(62.2, a - 1.7))}`, V.sleeperLit, 0.8); }
  for (const r of [53, 58.4]) b += `<circle r='${r}' fill='none' stroke='${INK}' stroke-width='3'/><circle r='${r}' fill='none' stroke='#c6cfe2' stroke-width='1.5'/>` + line(arc(180, 300, r + 0.4), "#fff", 0.8);
  b += shade("v1");
  // A buffer with a charge on each side, at the foot.
  b += at(0, 56, inked("M-12 -6.6H12V6.6H-12Z", "#ffcf4a", 1.5) + clip("bf", "M-11.3 -5.9H11.3V5.9H-11.3Z", [-14, -6, 2, 10].map((x) => `<path d='M${x} 7L${x + 8} -7H${x + 12}L${x + 4} 7Z' fill='#2b2438'/>`).join("") + `<path d='M-12 3H12V7H-12Z' fill='#000' opacity='.25'/>`) + line("M-10 -5H10", "#fff3c0", 1));
  return svg(b);
}
function tramCrest() {
  let b = line("M4 -73L18 -78", INK, 3) + line("M4 -73L18 -78", "#c3cbdd", 1.3) + `<circle cx='18.4' cy='-77.6' r='1.5' fill='${K.yellow}' stroke='${INK}' stroke-width='.9'/>`;
  for (const x of [-15.6, -8.6, 8.6, 15.6]) b += `<circle cx='${x}' cy='${x * x > 100 ? -55.4 : -56.6}' r='3.6' fill='#3b3b52' stroke='${INK}' stroke-width='1.3'/><circle cx='${x}' cy='${x * x > 100 ? -55.4 : -56.6}' r='1.3' fill='#aab4c9'/>`;
  const body = "M-24 -70H24V-59.6Q24 -57.6 22 -57.6H-22Q-24 -57.6 -24 -59.6Z";
  b += inked(body, V.cream, 1.5) + clip("tb", body, `<path d='M-24 -63.4H24V-57H-24Z' fill='${V.red}'/><path d='M-24 -59.8H24V-57H-24Z' fill='${V.redDeep}'/><path d='M18 -70H24V-57H18Z' fill='#3a1230' opacity='.22'/>`) + line("M-23 -63.4H23", "#fff6dd", 0.9);
  for (const x of [-20.4, -9.8, -4, 1.8, 14]) b += inked(`M${x} -68.4H${x + 4.4}V-64H${x}Z`, V.window, 1) + line(`M${x + 0.9} -67.4L${x + 0.9} -65.4`, V.windowLit, 1);
  for (const x of [-15, 7.6]) b += inked(`M${x} -68.8H${x + 4.6}V-58H${x}Z`, V.redDeep, 1.1) + `<path d='M${x + 0.9} -67.6H${x + 2}V-61.4H${x + 0.9}ZM${x + 2.7} -67.6H${x + 3.8}V-61.4H${x + 2.7}Z' fill='${V.window}'/>`;
  b += inked("M-26 -69.4Q-25 -74.2 -18 -74.2H18Q25 -74.2 26 -69.4Z", V.roof, 1.5) + line("M-21 -72.6H12", V.roofLit, 1.3);
  b += `<circle cx='22' cy='-61' r='1.9' fill='${V.windowLit}' stroke='${INK}' stroke-width='.9'/><circle cx='-22' cy='-61' r='1.9' fill='${V.windowLit}' stroke='${INK}' stroke-width='.9'/>`;
  return b;
}

const crest = (draw, box) => ({ svg: svg(draw(), box.join(" ")), box });
export const DRAFTS = {
  "2A": { ring: tideRing(), crest: crest(tideCrest, [-28, -80, 56, 34]), glow: "#4fd6c8aa" },
  "2B": { ring: houseRing(), crest: crest(houseCrest, [-66, -80, 132, 64]), glow: "#f0a08aaa" },
  "5A": { ring: sunRing(), crest: crest(sunCrest, [-28, -80, 56, 34]), glow: "#ffe27aaa" },
  "5B": { ring: marbleRing(), crest: crest(snailCrest, [-32, -80, 64, 34]), glow: "#c6a5ffaa" },
  "7A": { ring: cableRing(), crest: crest(postCrest, [-38, -80, 76, 36]), glow: "#5cc4ffaa" },
  "7B": { ring: trackRing(), crest: crest(tramCrest, [-28, -80, 56, 30]), glow: "#ffc75aaa" },
};
