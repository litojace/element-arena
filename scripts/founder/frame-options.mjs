// Founder frame candidates for the owner's design review (docs/founder/).
// Sheet-only: the picked one moves into scripts/frame-art.mjs like every
// other frame (frames/collection-founder-*.svg), and this file goes.
// Frame art: viewBox -70 -70 140 140, the portrait disc is r = 50; ::before
// is the ring, ::after the crest (collection-frames.css).
const INK = "#0d0d0f";
const R = (d) => (d * Math.PI) / 180;
const f = (n) => +n.toFixed(2);
const pt = (r, a) => [f(Math.cos(R(a)) * r), f(Math.sin(R(a)) * r)];
const svg = (body, vb = "-70 -70 140 140") =>
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${vb}'>${body}</svg>`;
const arc = (r, from, to) => {
  const [x0, y0] = pt(r, from),
    [x1, y1] = pt(r, to);
  return `M${x0} ${y0}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${x1} ${y1}`;
};
const heart = (x, y, s, fill, stroke = INK, sw = 1.2) =>
  `<path d='M${x} ${f(y + s * 0.9)}C${f(x - s * 1.5)} ${f(y - s * 0.1)} ${f(x - s * 0.9)} ${f(y - s * 1.2)} ${x} ${f(y - s * 0.45)}C${f(x + s * 0.9)} ${f(y - s * 1.2)} ${f(x + s * 1.5)} ${f(y - s * 0.1)} ${x} ${f(y + s * 0.9)}Z' fill='${fill}' stroke='${stroke}' stroke-width='${sw}' stroke-linejoin='round'/>`;
/** The band every frame shares: a drop shadow, ink, then its colour. */
const band = (fill, w = 7.4) =>
  `<circle cx='1.6' cy='2.2' r='55' fill='none' stroke='${INK}' stroke-width='11' opacity='.55'/>` +
  `<circle r='55' fill='none' stroke='${INK}' stroke-width='11'/>` +
  `<circle r='55' fill='none' stroke='${fill}' stroke-width='${w}'/>`;

/** A · Keystone: midnight indigo, platinum pinstripes and studs; a cut
 * keystone gem with a platinum heart on top. */
export function keystone(p) {
  let ring = band(p.deep);
  ring += `<circle r='57.6' fill='none' stroke='${p.shine}' stroke-width='1.1'/>`;
  ring += `<circle r='52.4' fill='none' stroke='${p.shine}' stroke-width='1.1'/>`;
  ring += `<path d='${arc(55, 200, 300)}' fill='none' stroke='${p.main}' stroke-width='1.8' stroke-linecap='round' opacity='.9'/>`;
  for (let i = 0; i < 8; i++) {
    const a = 22.5 + i * 45;
    if (a > 250 && a < 290) continue; // under the crest
    const [x, y] = pt(55, a);
    ring += `<g transform='translate(${x} ${y}) rotate(${a + 90})'><path d='M0 -3.6L2.6 0L0 3.6L-2.6 0Z' fill='${p.shine}' stroke='${INK}' stroke-width='1'/></g>`;
  }
  // Two short platinum scrolls at the foot.
  for (const s of [-1, 1])
    ring += `<path d='M${s * 9} 56Q${s * 16} 66 ${s * 24} 58Q${s * 19} 55 ${s * 17} 60' fill='none' stroke='${INK}' stroke-width='4' stroke-linecap='round'/><path d='M${s * 9} 56Q${s * 16} 66 ${s * 24} 58Q${s * 19} 55 ${s * 17} 60' fill='none' stroke='${p.shine}' stroke-width='2' stroke-linecap='round'/>`;
  ring += heart(0, 58.5, 5, p.main);
  let crest = "";
  // Wings of platinum filigree either side of the gem.
  for (const s of [-1, 1])
    crest += `<path d='M${s * 9} 4Q${s * 22} -2 ${s * 27} 8Q${s * 20} 6 ${s * 16} 12Q${s * 22} 13 ${s * 22} 19Q${s * 15} 15 ${s * 8} 15Z' fill='${p.shine}' stroke='${INK}' stroke-width='1.4' stroke-linejoin='round'/>`;
  crest += `<path d='M-13 -10L13 -10L17 2L0 26L-17 2Z' fill='${p.deep}' stroke='${INK}' stroke-width='1.8' stroke-linejoin='round'/>`;
  crest += `<path d='M-9 -6L9 -6L12 2L0 19L-12 2Z' fill='${p.main}'/>`;
  crest += `<path d='M-9 -6L0 2L9 -6M-12 2H12M0 2V19' fill='none' stroke='${p.deep}' stroke-width='.9' opacity='.8'/>`;
  crest += `<path d='M-9 -6L-12 2L0 2Z' fill='#fff' opacity='.45'/>`;
  crest += heart(0, 3.5, 4.4, p.shine, INK, 1.1);
  return { ring: svg(ring), crest: svg(crest, "-30 -14 60 42") };
}

/** B · Heart: rose-quartz band strung with ivory pearls; a winged heart on top. */
export function heartFrame(p) {
  let ring = band(p.main);
  ring += `<circle r='55' fill='none' stroke='${p.deep}' stroke-width='1.3' stroke-dasharray='3 4.2' opacity='.75'/>`;
  ring += `<path d='${arc(55.2, 200, 300)}' fill='none' stroke='${p.shine}' stroke-width='1.6' stroke-linecap='round' opacity='.85'/>`;
  for (let i = 0; i < 16; i++) {
    const a = i * 22.5 + 11.25;
    if (a > 245 && a < 295) continue;
    const [x, y] = pt(55, a);
    ring += `<circle cx='${x}' cy='${y}' r='2.3' fill='${p.shine}' stroke='${INK}' stroke-width='.9'/>`;
  }
  // A bow at the foot.
  ring += `<path d='M0 56L-12 50L-14 62Z' fill='${p.main}' stroke='${INK}' stroke-width='1.4' stroke-linejoin='round'/><path d='M0 56L12 50L14 62Z' fill='${p.main}' stroke='${INK}' stroke-width='1.4' stroke-linejoin='round'/><path d='M-2 57L-7 68L-3 66L-1 69ZM2 57L7 68L3 66L1 69Z' fill='${p.deep}' stroke='${INK}' stroke-width='1.1' stroke-linejoin='round'/><circle cx='0' cy='56' r='3' fill='${p.shine}' stroke='${INK}' stroke-width='1.1'/>`;
  let crest = "";
  for (const s of [-1, 1])
    crest += `<path d='M${s * 9} 2Q${s * 18} -10 ${s * 29} -6Q${s * 24} -2 ${s * 26} 2Q${s * 20} 1 ${s * 21} 7Q${s * 15} 5 ${s * 14} 11Q${s * 10} 9 ${s * 8} 12Z' fill='${p.shine}' stroke='${INK}' stroke-width='1.4' stroke-linejoin='round'/>`;
  crest += heart(0, 6, 12, p.main, INK, 1.8);
  crest += `<path d='M-7.5 2Q-7.5 -1.5 -4.5 -2' fill='none' stroke='#fff' stroke-width='1.8' stroke-linecap='round' opacity='.85'/>`;
  crest += heart(0, 6, 5.5, p.deep, "none", 0);
  return { ring: svg(ring), crest: svg(crest, "-31 -14 62 42") };
}

/** C · First sprout: a jade band with a gold vine; a gold seedling on top. */
export function sprout(p) {
  let ring = band(p.main);
  ring += `<path d='${arc(55.2, 200, 300)}' fill='none' stroke='#fff' stroke-width='1.5' stroke-linecap='round' opacity='.6'/>`;
  ring += `<path d='${arc(55, 300, 600)}' fill='none' stroke='${p.deep}' stroke-width='1.2' opacity='.8'/>`;
  for (let i = 0; i < 14; i++) {
    const a = 290 + i * 23;
    if (a % 360 > 245 && a % 360 < 295) continue;
    const [x, y] = pt(55, a);
    const s = i % 2 ? 1 : -1;
    ring += `<g transform='translate(${x} ${y}) rotate(${a + 90 + s * 40})'><path d='M0 0Q3.6 -4 0 -9Q-3.6 -4 0 0Z' fill='${p.shine}' stroke='${INK}' stroke-width='1'/></g>`;
  }
  let crest = "";
  crest += `<ellipse cx='0' cy='18' rx='12' ry='4.5' fill='${p.deep}' stroke='${INK}' stroke-width='1.6'/>`;
  crest += `<path d='M0 18Q-1 8 0 -2' fill='none' stroke='${INK}' stroke-width='4.4' stroke-linecap='round'/><path d='M0 18Q-1 8 0 -2' fill='none' stroke='${p.shine}' stroke-width='2.4' stroke-linecap='round'/>`;
  crest += `<path d='M0 2Q-6 -10 -20 -6Q-14 6 0 2Z' fill='${p.main}' stroke='${INK}' stroke-width='1.6' stroke-linejoin='round'/>`;
  crest += `<path d='M0 0Q6 -14 21 -11Q16 2 0 0Z' fill='${p.main}' stroke='${INK}' stroke-width='1.6' stroke-linejoin='round'/>`;
  crest += `<path d='M-2 2Q-9 -3 -17 -5M2 0Q9 -7 18 -10' fill='none' stroke='${p.deep}' stroke-width='1'/>`;
  crest += `<path d='M0 -3l1.4 3 3.2.3-2.4 2.1.8 3.1L0 3.9l-3 1.6.8-3.1-2.4-2.1 3.2-.3Z' transform='translate(0 -6)' fill='${p.shine}' stroke='${INK}' stroke-width='.9' stroke-linejoin='round'/>`;
  return { ring: svg(ring), crest: svg(crest, "-22 -16 44 37") };
}

export const PALETTES = {
  keystone: { main: "#8c9bff", deep: "#2b3480", shine: "#eef2fb" },
  heart: { main: "#ff7aa6", deep: "#a3265c", shine: "#fff3e6" },
  sprout: { main: "#3fd6a4", deep: "#13704f", shine: "#ffd65b" },
};
export const FRAMES = { keystone, heart: heartFrame, sprout };
