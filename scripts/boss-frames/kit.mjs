// The pen and brushes the boss frames share (scripts/boss-frame-art.mjs):
// geometry, light from above, and materials with a form of their own (cut
// stone, a horn, fleece, a crystal, a pearl). One frame, one file beside
// this one; a boss's own things are drawn there.
//
// Every full picture of a frame is drawn on one canvas, CANVAS: the portrait
// is the disc of radius 50 round 0,0, with 20 units beside it, 34 above and
// 20 below. That is all the room a frame has (frame-reach.spec.ts).
// Angles: 0 = right, 90 = bottom, 270 (or -90) = top: SVG's y points down.

export const CANVAS = { x: -70, y: -84, w: 140, h: 154 };

const R = (d) => (d * Math.PI) / 180;
/** Two decimals are a hundredth of a unit: finer than any screen shows. */
export const f = (n) => +n.toFixed(2);
export const pt = (r, a) => [f(Math.cos(R(a)) * r), f(Math.sin(R(a)) * r)];
export const polar = (radius, from = 0, to = 358, step = 2) => {
  const points = [];
  for (let a = from; a <= to + 1e-6; a += step) points.push(pt(radius(a), a));
  return points;
};
export const pathOf = (points, close = true) =>
  "M" +
  points.map((p) => `${f(p[0])} ${f(p[1])}`).join("L") +
  (close ? "Z" : "");
export const circle = (r) => pathOf(polar(() => r));
export const arc = (r, from, to, step = 2) =>
  pathOf(
    polar(() => r, from, to, step),
    false,
  );
/** A filled band between two radii. */
export const band = (outer, inner, paint) =>
  `<path d='${circle(outer)} ${circle(inner)}' fill-rule='evenodd' ${paint}/>`;

/** A picture on the frame's canvas. */
export const picture = (body) =>
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${CANVAS.x} ${CANVAS.y} ${CANVAS.w} ${CANVAS.h}'>${body}</svg>`;
/** A small picture with a box of its own (an ornament). */
export const smallPicture = (body, viewBox) =>
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${viewBox}'>${body}</svg>`;

/** The same numbers every run, so a rewrite changes nothing by itself. */
export function dice(seed) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

const channels = (hex) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
/** Between two #rrggbb colors, t from 0 to 1. */
export const mix = (a, b, t) => {
  const [p, q] = [channels(a), channels(b)];
  const k = Math.max(0, Math.min(1, t));
  return (
    "#" +
    p
      .map((v, i) =>
        Math.round(v + (q[i] - v) * k)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
};
/** A material's color for a light of -1 (in shade) to 1 (lit from above). */
export const lit = (m, light) =>
  light < 0 ? mix(m.mid, m.dark, -light) : mix(m.mid, m.light, light);

/** The drawing again on the other side: light comes from straight above. */
export const mirror = (body) => `<g transform='scale(-1 1)'>${body}</g>`;
export const both = (body) => body + mirror(body);
export const at = (x, y, turn, body, scale = 1) =>
  `<g transform='translate(${f(x)} ${f(y)}) rotate(${f(turn)})${scale === 1 ? "" : ` scale(${f(scale)})`}'>${body}</g>`;

/**
 * One cut block of a ring between two angles: a raised face, with an outer
 * and an inner bevel lit by which way each one looks.
 */
export function block(a0, a1, ri, ro, m, bevel = 1.7) {
  const mid = (a0 + a1) / 2;
  const up = -Math.sin(R(mid));
  const ring = (r0, r1, trim0, trim1) => [
    ...polar(() => r1, a0 + trim1, a1 - trim1, 3),
    pt(r1, a1 - trim1),
    pt(r0, a1 - trim0),
    ...polar(() => r0, a0 + trim0, a1 - trim0, 3).reverse(),
  ];
  const face = ring(ri + bevel * 0.7, ro - bevel, 1.2, 1.2);
  return (
    `<path d='${pathOf(ring(ri, ro, 0, 1))}' fill='${lit(m, -up * 0.8)}' stroke='${m.ink}' stroke-width='1.1' stroke-linejoin='round'/>` +
    `<path d='${pathOf(ring(ro - bevel, ro - 0.4, 1.2, 1.4))}' fill='${lit(m, up)}'/>` +
    `<path d='${pathOf(face)}' fill='${lit(m, up * 0.3)}'/>` +
    `<path d='${arc(ro - bevel, a0 + 1.6, a1 - 1.6, 3)}' fill='none' stroke='${lit(m, 1)}' stroke-width='.5' opacity='${f(0.35 + 0.4 * Math.max(0, up))}'/>`
  );
}

/**
 * A curled horn: a tapering tube wound inward round 0,0, ridged across, its
 * strips shaded as a round thing lit from above.
 */
export function horn(m, { from, turns, r0, r1, w0, w1, steps = 34 }) {
  const strips = [-1, -0.62, -0.2, 0.25, 0.65, 1];
  const spine = (t) => {
    const a = from + turns * 360 * t;
    return {
      a,
      r: r1 + (r0 - r1) * Math.pow(1 - t, 0.85),
      w: w1 + (w0 - w1) * Math.pow(1 - t, 0.9),
    };
  };
  const edge = (t, u) => {
    const s = spine(t);
    return pt(s.r + (u * s.w) / 2, s.a);
  };
  const line = (u) =>
    Array.from({ length: steps + 1 }, (_, i) => edge(i / steps, u));
  const outline = [...line(1), ...line(-1).reverse()];
  let b = `<path d='${pathOf(outline)}' fill='${m.dark}' stroke='${m.ink}' stroke-width='2.6' stroke-linejoin='round'/>`;
  for (let i = steps - 1; i >= 0; i--) {
    const [t0, t1] = [i / steps, Math.min(1, (i + 1.12) / steps)];
    const up = -Math.sin(R(spine((t0 + t1) / 2).a));
    // Each ridge swells: light where it faces up, a groove at its end.
    const ridge = i % 3 === 0 ? -0.34 : i % 3 === 1 ? 0.18 : 0;
    for (let k = 0; k < strips.length - 1; k++) {
      const u = (strips[k] + strips[k + 1]) / 2;
      const light = up * u * 1.05 + (1 - u * u) * 0.42 - 0.22 + ridge;
      b += `<path d='${pathOf([edge(t0, strips[k]), edge(t1, strips[k]), edge(t1, strips[k + 1]), edge(t0, strips[k + 1])])}' fill='${lit(m, light)}'/>`;
    }
  }
  return b;
}

/**
 * Fleece: puffs with one ink edge round them all, each lit on top, with a
 * curled lock drawn in the bigger ones. `spots`: [x, y, size].
 */
export function fleece(spots, m, ink = 1.2) {
  let b = "";
  for (const [x, y, s] of spots)
    b += `<circle cx='${f(x)}' cy='${f(y)}' r='${f(s + ink)}' fill='${m.ink}'/>`;
  for (const [x, y, s] of spots)
    b += `<circle cx='${f(x)}' cy='${f(y)}' r='${f(s)}' fill='${m.dark}'/>`;
  for (const [x, y, s] of spots)
    b +=
      `<circle cx='${f(x)}' cy='${f(y - s * 0.16)}' r='${f(s * 0.86)}' fill='${m.mid}'/>` +
      `<circle cx='${f(x - s * 0.1)}' cy='${f(y - s * 0.34)}' r='${f(s * 0.6)}' fill='${m.light}'/>`;
  for (const [x, y, s] of spots)
    if (s > 3)
      b += `<path d='M${f(x - s * 0.55)} ${f(y + s * 0.3)}q${f(s * 0.1)} ${f(-s * 0.85)} ${f(s * 0.75)} ${f(-s * 0.6)}q${f(s * 0.45)} ${f(s * 0.35)} ${f(-s * 0.05)} ${f(s * 0.62)}q${f(-s * 0.35)} 0 ${f(-s * 0.25)} ${f(-s * 0.32)}' fill='none' stroke='${m.dark}' stroke-width='${f(Math.min(1, s * 0.16))}' stroke-linecap='round'/>`;
  return b;
}

/** A six-sided crystal standing on 0,0 and pointing up: three cut faces. */
export function crystal(m, len, w) {
  const cut = -len * 0.66;
  return (
    `<path d='M0 ${f(-len)}L${f(w)} ${f(cut)}L${f(w * 0.86)} 1.5H${f(-w * 0.86)}L${f(-w)} ${f(cut)}Z' fill='${m.mid}' stroke='${m.ink}' stroke-width='1.2' stroke-linejoin='round'/>` +
    `<path d='M0 ${f(-len)}L${f(-w)} ${f(cut)}L${f(-w * 0.86)} 1.2H${f(-w * 0.3)}L${f(-w * 0.35)} ${f(cut * 0.94)}Z' fill='${m.light}'/>` +
    `<path d='M0 ${f(-len)}L${f(w)} ${f(cut)}L${f(w * 0.86)} 1.2H${f(w * 0.4)}L${f(w * 0.42)} ${f(cut * 0.94)}Z' fill='${m.dark}'/>` +
    `<path d='M${f(-w * 0.62)} ${f(cut * 0.86)}V${f(cut * 0.3)}' stroke='#fff' stroke-width='${f(w * 0.2)}' stroke-linecap='round' opacity='.85'/>`
  );
}

/** A round gem or pearl at 0,0: shade below, a bright spot above. */
export function bead(m, r) {
  return (
    `<circle r='${f(r)}' fill='${m.dark}' stroke='${m.ink}' stroke-width='${f(Math.min(1.2, r * 0.26))}'/>` +
    `<circle cy='${f(-r * 0.12)}' r='${f(r * 0.8)}' fill='${m.mid}'/>` +
    `<circle cx='${f(-r * 0.14)}' cy='${f(-r * 0.3)}' r='${f(r * 0.5)}' fill='${m.light}'/>` +
    `<circle cx='${f(-r * 0.26)}' cy='${f(-r * 0.42)}' r='${f(r * 0.2)}' fill='#fff'/>`
  );
}

/** A soft round light. `id` must be the picture's own. */
export const glow = (id, x, y, r, color, strength = 0.8) =>
  `<radialGradient id='${id}'><stop offset='0' stop-color='${color}' stop-opacity='${strength}'/><stop offset='1' stop-color='${color}' stop-opacity='0'/></radialGradient><circle cx='${f(x)}' cy='${f(y)}' r='${r}' fill='url(#${id})'/>`;
