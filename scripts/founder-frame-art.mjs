// The Founder frame's pictures (the Founder pack, docs/founder/): the
// owner's pick of 15 Dec 2026, "A · Keystone". Midnight indigo band with
// platinum pinstripes and studs, a heart with platinum scrolls at its foot;
// the crest a cut keystone gem holding a platinum heart, between platinum
// filigree wings. Still, like every frame (owner, 15 Dec: it stands out by
// its design, with no effect).
//
// scripts/frame-art.mjs writes them to frames/collection-founder-*.svg and
// names them in collection-frames.css. Frame art: viewBox -70 -70 140 140,
// the portrait disc is r = 50.

/** The Founder colours, as --founder and --founder-deep (poster tokens.css). */
export const FOUNDER = {
  main: "#8c9bff",
  deep: "#2b3480",
  shine: "#eef2fb",
};
const INK = "#0d0d0f";
const R = (d) => (d * Math.PI) / 180;
const f = (n) => +n.toFixed(2);
const pt = (r, a) => [f(Math.cos(R(a)) * r), f(Math.sin(R(a)) * r)];
const svg = (body, vb = "-70 -70 140 140") =>
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${vb}'>${body}</svg>`;
/** A clockwise arc of the circle of radius r, from one angle to another. */
const arc = (r, from, to) => {
  const [x0, y0] = pt(r, from),
    [x1, y1] = pt(r, to);
  return `M${x0} ${y0}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${x1} ${y1}`;
};
/** A heart centred on (x, y), point down. */
const heart = (x, y, s, fill, sw = 1.2) =>
  `<path d='M${x} ${f(y + s * 0.9)}C${f(x - s * 1.5)} ${f(y - s * 0.1)} ${f(x - s * 0.9)} ${f(y - s * 1.2)} ${x} ${f(y - s * 0.45)}C${f(x + s * 0.9)} ${f(y - s * 1.2)} ${f(x + s * 1.5)} ${f(y - s * 0.1)} ${x} ${f(y + s * 0.9)}Z' fill='${fill}' stroke='${INK}' stroke-width='${sw}' stroke-linejoin='round'/>`;

/** The ring: the band every frame shares (a hard shadow, ink, colour), dressed. */
export function founderRing({ main, deep, shine } = FOUNDER) {
  let b =
    `<circle cx='1.6' cy='2.2' r='55' fill='none' stroke='${INK}' stroke-width='11' opacity='.55'/>` +
    `<circle r='55' fill='none' stroke='${INK}' stroke-width='11'/>` +
    `<circle r='55' fill='none' stroke='${deep}' stroke-width='7.4'/>`;
  // Platinum pinstripes either side of the band, a lit arc up on the left.
  b += `<circle r='57.6' fill='none' stroke='${shine}' stroke-width='1.1'/>`;
  b += `<circle r='52.4' fill='none' stroke='${shine}' stroke-width='1.1'/>`;
  b += `<path d='${arc(55, 200, 300)}' fill='none' stroke='${main}' stroke-width='1.8' stroke-linecap='round' opacity='.9'/>`;
  // Platinum studs every 45°, none under the crest.
  for (let i = 0; i < 8; i++) {
    const a = 22.5 + i * 45;
    if (a > 250 && a < 290) continue;
    const [x, y] = pt(55, a);
    b += `<g transform='translate(${x} ${y}) rotate(${a + 90})'><path d='M0 -3.6L2.6 0L0 3.6L-2.6 0Z' fill='${shine}' stroke='${INK}' stroke-width='1'/></g>`;
  }
  // Two platinum scrolls at the foot, round a heart.
  for (const s of [-1, 1]) {
    const d = `M${s * 9} 56Q${s * 16} 66 ${s * 24} 58Q${s * 19} 55 ${s * 17} 60`;
    b += `<path d='${d}' fill='none' stroke='${INK}' stroke-width='4' stroke-linecap='round'/>`;
    b += `<path d='${d}' fill='none' stroke='${shine}' stroke-width='2' stroke-linecap='round'/>`;
  }
  b += heart(0, 58.5, 5, main);
  return svg(b);
}

/** The crest: a keystone gem holding a heart, between filigree wings. */
export function founderCrest({ main, deep, shine } = FOUNDER) {
  let b = "";
  for (const s of [-1, 1])
    b += `<path d='M${s * 9} 4Q${s * 22} -2 ${s * 27} 8Q${s * 20} 6 ${s * 16} 12Q${s * 22} 13 ${s * 22} 19Q${s * 15} 15 ${s * 8} 15Z' fill='${shine}' stroke='${INK}' stroke-width='1.4' stroke-linejoin='round'/>`;
  b += `<path d='M-13 -10L13 -10L17 2L0 26L-17 2Z' fill='${deep}' stroke='${INK}' stroke-width='1.8' stroke-linejoin='round'/>`;
  b += `<path d='M-9 -6L9 -6L12 2L0 19L-12 2Z' fill='${main}'/>`;
  b += `<path d='M-9 -6L0 2L9 -6M-12 2H12M0 2V19' fill='none' stroke='${deep}' stroke-width='.9' opacity='.8'/>`;
  b += `<path d='M-9 -6L-12 2L0 2Z' fill='#fff' opacity='.45'/>`;
  b += heart(0, 3.5, 4.4, shine, 1.1);
  return svg(b, "-30 -14 60 42");
}
