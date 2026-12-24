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

/** A stretch of the band between two angles and two radii, edges rounded. */
export function arcBlock(a0, a1, r0, r1) {
  const p = [pt(r0, a0), pt(r1, a0), pt(r1, a1), pt(r0, a1)];
  const large = a1 - a0 > 180 ? 1 : 0;
  return `M${P(p[0])}L${P(p[1])}A${r1} ${r1} 0 ${large} 1 ${P(p[2])}L${P(p[3])}A${r0} ${r0} 0 ${large} 0 ${P(p[0])}Z`;
}

/** An open arc of radius `r`, to stroke. */
export const arc = (a0, a1, r) =>
  `M${P(pt(r, a0))}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${P(pt(r, a1))}`;

/** A filled shape with the frames' ink outline. */
export const inked = (d, fill, width = 1.1) =>
  `<path d='${d}' fill='${fill}' stroke='${INK}' stroke-width='${width}' stroke-linejoin='round'/>`;

/** A stroke with rounded ends. */
export const line = (d, colour, width, more = "") =>
  `<path d='${d}' fill='none' stroke='${colour}' stroke-width='${width}' stroke-linecap='round' stroke-linejoin='round' ${more}/>`;

/** A five-pointed star round (x, y), its first point turned by `turn`. */
export function star(x, y, r, turn, fill, lit) {
  const points = Array.from({ length: 10 }, (_, i) => {
    const [dx, dy] = pt(i % 2 ? r * 0.5 : r, turn - 90 + i * 36);
    return [f(x + dx), f(y + dy)];
  });
  return (
    `<polygon points='${P(...points)}' fill='${fill}' stroke='${INK}' stroke-width='1' stroke-linejoin='round'/>` +
    `<circle cx='${f(x - r * 0.18)}' cy='${f(y - r * 0.2)}' r='${f(r * 0.24)}' fill='${lit}'/>`
  );
}

/** `body` moved to (x, y); `more` is any further transform. */
export const placed = (x, y, body, more = "") =>
  `<g transform='translate(${f(x)} ${f(y)}) ${more}'>${body}</g>`;

/** `body` cut to the outline `d`. Every id is the picture's own. */
export const clipped = (id, d, body) =>
  `<clipPath id='${id}'><path d='${d}'/></clipPath><g clip-path='url(#${id})'>${body}</g>`;

/** Light from above left: the band's lower right in shade, `depth` deep. */
export const bandShade = (depth) =>
  `<defs><linearGradient id='shade' x1='.25' y1='0' x2='.7' y2='1'><stop offset='.45' stop-color='#120a2c' stop-opacity='0'/><stop offset='1' stop-color='#120a2c' stop-opacity='${depth}'/></linearGradient></defs>` +
  `<circle r='55' fill='none' stroke='url(#shade)' stroke-width='9'/>`;
