// The Stonewool frame's pictures (Story mode, chapter 1's star chest:
// docs/story-rewards.md). Stonewool Vale is wool and stone, like Cragmuff's
// coat, with amber crystals in its cliffs (docs/story, 03-chapter-1.md).
// The ring is a band of fitted stones in Cragmuff's roster colour, with
// rolls of wool tucked over it and amber crystals set in it; the crest is a
// woolly boulder holding a cluster of amber. Still, like every frame.
//
// scripts/frame-art.mjs writes them to frames/collection-stonewool-*.svg
// and names them in collection-frames.css. Frame art: viewBox -70 -70 140
// 140, the portrait disc is r = 50.

/** Stone in Cragmuff's colour (RAID_BOSSES.grumblecrag.color), wool, amber. */
export const STONEWOOL = {
  stone: "#d9a35b",
  stoneDeep: "#8a5a2b",
  stoneLit: "#f0c98a",
  wool: "#f6eedb",
  woolShade: "#d8c7a4",
  amber: "#ffb43a",
  amberDeep: "#c9670f",
  amberLit: "#fff1c2",
};
const INK = "#0d0d0f";
const R = (d) => (d * Math.PI) / 180;
const f = (n) => +n.toFixed(2);
const pt = (r, a) => [f(Math.cos(R(a)) * r), f(Math.sin(R(a)) * r)];
const P = (...pts) => pts.map((p) => p.join(" ")).join(" ");
const svg = (body, vb = "-70 -70 140 140") =>
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${vb}'>${body}</svg>`;

/** One fitted stone of the band, between two angles, in an annulus. */
function stone(a0, a1, r0, r1, c) {
  const g = 0.9; // the mortar gap, in degrees
  const pts = [
    pt(r0, a0 + g),
    pt(r1, a0 + g),
    pt(r1, a1 - g),
    pt(r0, a1 - g),
  ];
  const lit = [pt(r1 - 0.8, a0 + g + 1), pt(r1 - 0.8, a1 - g - 1)];
  return (
    `<polygon points='${P(...pts)}' fill='${c.stone}' stroke='${INK}' stroke-width='1.1' stroke-linejoin='round'/>` +
    `<path d='M${P(lit[0])}L${P(lit[1])}' stroke='${c.stoneLit}' stroke-width='1.3' stroke-linecap='round' opacity='.9'/>`
  );
}

/**
 * A roll of wool along an arc: puffs close enough to overlap, alternately
 * a little in and out, so the edge reads as fleece, not as beads. One ink
 * outline round the whole roll (each puff drawn a size up in ink first),
 * then the shade, then the lit wool.
 */
function woolRoll(from, to, r, c, puffs = 9) {
  const step = (to - from) / (puffs - 1);
  const spots = Array.from({ length: puffs }, (_, i) => {
    const end = i === 0 || i === puffs - 1;
    const [x, y] = pt(r + (i % 2 ? 1.6 : -1.2), from + i * step);
    return { x, y, size: end ? 3.6 : i % 2 ? 4.4 : 5 };
  });
  let b = "";
  for (const { x, y, size } of spots)
    b += `<circle cx='${x}' cy='${y}' r='${f(size + 1.3)}' fill='${INK}'/>`;
  for (const { x, y, size } of spots)
    b += `<circle cx='${x}' cy='${f(y + 0.7)}' r='${size}' fill='${c.woolShade}'/>`;
  for (const { x, y, size } of spots)
    b += `<circle cx='${f(x - 0.3)}' cy='${f(y - 0.6)}' r='${f(size - 1)}' fill='${c.wool}'/>`;
  // A few curls on top.
  for (let i = 2; i < puffs - 2; i += 2) {
    const { x, y } = spots[i];
    b += `<path d='M${f(x - 1.6)} ${f(y - 0.4)}q1.6 -2 3.1 0' fill='none' stroke='${c.woolShade}' stroke-width='.9' stroke-linecap='round'/>`;
  }
  return b;
}

/** An amber crystal: a long hexagonal point, lit on one face. */
function crystal(x, y, len, w, turn, c) {
  const body = `M0 ${f(-len)}L${f(w)} ${f(-len * 0.62)}L${f(w)} 0L0 ${f(len * 0.18)}L${f(-w)} 0L${f(-w)} ${f(-len * 0.62)}Z`;
  return (
    `<g transform='translate(${x} ${y}) rotate(${turn})'>` +
    `<path d='${body}' fill='${c.amber}' stroke='${INK}' stroke-width='1.1' stroke-linejoin='round'/>` +
    `<path d='M0 ${f(-len)}L${f(-w)} ${f(-len * 0.62)}L${f(-w)} 0L0 ${f(len * 0.18)}Z' fill='${c.amberDeep}' opacity='.55'/>` +
    `<path d='M${f(w * 0.35)} ${f(-len * 0.8)}L${f(w * 0.35)} ${f(-len * 0.2)}' stroke='${c.amberLit}' stroke-width='1' stroke-linecap='round'/>` +
    `</g>`
  );
}

/** The ring: the band every frame shares (a hard shadow, ink), in stones. */
export function stonewoolRing(c = STONEWOOL) {
  let b =
    `<circle cx='1.6' cy='2.2' r='55' fill='none' stroke='${INK}' stroke-width='11' opacity='.55'/>` +
    `<circle r='55' fill='none' stroke='${INK}' stroke-width='11'/>` +
    `<circle r='55' fill='none' stroke='${c.stoneDeep}' stroke-width='8.4'/>`;
  // Fitted stones, of uneven lengths, all round (the crest covers the top).
  const cuts = [
    -78, -52, -31, -8, 14, 33, 55, 74, 96, 119, 138, 161, 183, 206, 228, 251,
    282,
  ];
  for (let i = 0; i < cuts.length - 1; i++)
    b += stone(cuts[i], cuts[i + 1], 50.9, 59.1, c);
  // Wool tucked over the band at the sides and the foot.
  b += woolRoll(148, 212, 55, c, 11);
  b += woolRoll(-32, 32, 55, c, 11);
  b += woolRoll(66, 114, 55.5, c, 9);
  // Amber crystals set between the wool, pointing outward.
  for (const a of [-55, 45, 135, 235]) {
    const [x, y] = pt(58, a);
    b += crystal(x, y, 9.5, 2.6, a + 90, c);
  }
  return svg(b);
}

/** The crest: a woolly boulder holding a cluster of amber. */
export function stonewoolCrest(c = STONEWOOL) {
  let b = "";
  // The boulder: a rounded stone, a crack and a lit edge.
  b += `<path d='M-21 13Q-24 1 -14 -4Q-7 -9 1 -8Q11 -10 17 -3Q24 4 21 13Q0 20 -21 13Z' fill='${c.stone}' stroke='${INK}' stroke-width='1.8' stroke-linejoin='round'/>`;
  b += `<path d='M-16 2Q-10 -4 -3 -4' fill='none' stroke='${c.stoneLit}' stroke-width='1.6' stroke-linecap='round'/>`;
  b += `<path d='M8 12L10 8L14 6' fill='none' stroke='${c.stoneDeep}' stroke-width='1.1' stroke-linecap='round' stroke-linejoin='round'/>`;
  // Its wool: a fleece over its shoulders, as Cragmuff wears its coat.
  b += woolRoll(196, 344, 15.5, c, 13).replace(/cy='(-?[\d.]+)'/g, (_, y) => `cy='${f(+y + 4)}'`);
  // Amber: three crystals out of the fleece, the middle tallest.
  b += crystal(-8, -8, 12, 3, -26, c);
  b += crystal(8, -8, 12, 3, 24, c);
  b += crystal(0, -9, 18, 3.8, 0, c);
  return svg(b, "-30 -30 60 52");
}
