// What every story frame is drawn with (index.mjs lists the frames). Frame
// art: viewBox -70 -70 140 140, the portrait disc is r = 50, the band runs
// from r = 49.5 to 60.5. Angles in degrees, clockwise from the right; the
// top is -90.
export const INK = "#0d0d0f";
export const R = (d) => (d * Math.PI) / 180;
export const f = (n) => +n.toFixed(2);
export const pt = (r, a) => [f(Math.cos(R(a)) * r), f(Math.sin(R(a)) * r)];
export const P = (...pts) => pts.map((p) => p.join(" ")).join(" ");
export const svg = (body, vb = "-70 -70 140 140") =>
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${vb}'>${body}</svg>`;

/** The band every frame shares: a hard shadow, an ink ring, its base colour. */
export const bandBase = (colour) =>
  `<circle cx='1.6' cy='2.2' r='55' fill='none' stroke='${INK}' stroke-width='11' opacity='.55'/>` +
  `<circle r='55' fill='none' stroke='${INK}' stroke-width='11'/>` +
  `<circle r='55' fill='none' stroke='${colour}' stroke-width='8.4'/>`;

/**
 * Round puffs (wool, cloud) read as one mass: one ink outline round them all
 * (each drawn a size up in ink first), then the shade, then the lit part.
 */
export function puffs(spots, { shade, lit }) {
  const of = (v, i) => (typeof v === "function" ? v(i) : v);
  let b = "";
  for (const { x, y, size } of spots)
    b += `<circle cx='${x}' cy='${y}' r='${f(size + 1.3)}' fill='${INK}'/>`;
  spots.forEach(({ x, y, size }, i) => {
    b += `<circle cx='${x}' cy='${f(y + 0.7)}' r='${size}' fill='${of(shade, i)}'/>`;
  });
  spots.forEach(({ x, y, size }, i) => {
    b += `<circle cx='${f(x - 0.3)}' cy='${f(y - 0.6)}' r='${f(size - 1)}' fill='${of(lit, i)}'/>`;
  });
  return b;
}
