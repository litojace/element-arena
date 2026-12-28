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

/** Something growing out of the ring at angle `a`, from radius `r`. */
export const on = (a, turn, body, r = 58) =>
  at(...pt(r, a), a + 90 + turn, body);

/** Gold is the same metal on every frame. */
export const GOLD = {
  light: "#fff0b4",
  mid: "#f2a92c",
  dark: "#9a4d10",
  ink: "#3a1c08",
};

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

/** Where a canvas point is in the picture's own box, for transform-origin. */
export const originAt = (x, y) =>
  `${f(((x - CANVAS.x) / CANVAS.w) * 100)}% ${f(((y - CANVAS.y) / CANVAS.h) * 100)}%`;

/** A smooth ring lit from above, in short slices. `tint(a, light)` colors
    each one; a material alone is lit by where it faces. */
export function ring(ri, ro, m, tint = null, step = 5) {
  let b = band(ro + 1, ri - 0.6, `fill='${m.ink}'`);
  for (let a = -90; a < 270; a += step) {
    const up = -Math.sin(R(a + step / 2));
    const slice = [
      ...polar(() => ro, a, a + step + 0.5, step / 2),
      ...polar(() => ri, a, a + step + 0.5, step / 2).reverse(),
    ];
    b += `<path d='${pathOf(slice)}' fill='${tint ? tint(a, up) : lit(m, up * 0.75)}'/>`;
  }
  return b;
}

/** A metal hoop: dark below, bright where it faces the light. */
export const hoop = (r, w, m) =>
  `<circle r='${r}' fill='none' stroke='${m.ink}' stroke-width='${f(w + 1.4)}'/><circle r='${r}' fill='none' stroke='${m.dark}' stroke-width='${w}'/>` +
  `<path d='${arc(r, 184, 356)}' fill='none' stroke='${m.mid}' stroke-width='${w}'/><path d='${arc(r, 210, 330)}' fill='none' stroke='${m.light}' stroke-width='${f(w * 0.55)}'/>`;

/** A round tube along a path: ink edge, shaded below, a lit line on top. */
export const tube = (d, m, w) => {
  const line = (color, width, dy = 0) =>
    `<path d='${d}' transform='translate(0 ${f(dy)})' stroke='${color}' stroke-width='${f(width)}'/>`;
  return `<g fill='none' stroke-linecap='round' stroke-linejoin='round'>${line(m.ink, w + 2.4)}${line(m.dark, w)}${line(m.mid, w * 0.74, -w * 0.12)}${line(m.light, w * 0.26, -w * 0.24)}</g>`;
};

/** A crescent round 0,0, open to the right: radius r, bitten by a circle of
    radius k whose center is d to the right. Its horns are where they meet. */
export function crescent(r, k, d) {
  const x = (r * r - k * k + d * d) / (2 * d);
  const y = Math.sqrt(r * r - x * x);
  return `M${f(x)} ${f(-y)}A${f(r)} ${f(r)} 0 ${x > 0 ? 1 : 0} 0 ${f(x)} ${f(y)}A${f(k)} ${f(k)} 0 ${x > d ? 1 : 0} 1 ${f(x)} ${f(-y)}Z`;
}
/** A moon with a body: shaded rim, lit face, two craters. */
export const moon = (m, r, bite = 0.8, off = 0.46) =>
  `<path d='${crescent(r, r * bite, r * off)}' fill='${m.dark}' stroke='${m.ink}' stroke-width='${f(Math.min(1.7, r * 0.13))}' stroke-linejoin='round'/>` +
  `<path d='${crescent(r * 0.9, r * bite * 1.02, r * off)}' fill='${m.mid}'/>` +
  `<path d='${crescent(r * 0.8, r * bite * 1.0, r * off * 0.86)}' fill='${m.light}'/>` +
  `<circle cx='${f(-r * 0.62)}' cy='${f(r * 0.16)}' r='${f(r * 0.09)}' fill='${m.mid}'/><circle cx='${f(-r * 0.5)}' cy='${f(r * 0.48)}' r='${f(r * 0.07)}' fill='${m.mid}'/>`;

/** A star with `n` points at x,y. */
export const star = (x, y, r, paint, n = 5, inner = 0.46) =>
  `<path d='${pathOf(
    Array.from({ length: n * 2 }, (_, i) => {
      const [px, py] = pt(i % 2 ? r * inner : r, -90 + (i * 180) / n);
      return [x + px, y + py];
    }),
  )}' ${paint}/>`;

/** A soft cloud: puffs that melt into one body, white above and shaded
    along their undersides. Close spots together, big beside small. */
export function cloud(spots, m, ink = 1.2, lightShare = 0.64) {
  const layer = (color, grow, up = 0) =>
    spots
      .map(
        ([x, y, s]) =>
          `<circle cx='${f(x)}' cy='${f(y - s * up)}' r='${f(s * grow.k + (grow.add ?? 0))}' fill='${color}'/>`,
      )
      .join("");
  return (
    layer(m.ink, { k: 1, add: ink }) +
    layer(m.dark, { k: 1 }) +
    layer(m.mid, { k: 0.86 }, 0.13) +
    layer(m.light, { k: lightShare }, 0.3)
  );
}

/** A flame standing on 0,0, `h` tall: red, orange, gold, white at heart. */
export const flame = (h, w = h * 0.36, lean = 0) => {
  const tongue = (k, dy, color, edge = "") =>
    `<path d='M0 ${f(dy)}C${f(-w * 1.25 * k)} ${f(dy)} ${f(-w * 1.15 * k)} ${f(-h * 0.36 * k)} ${f(-w * 0.45 * k)} ${f(-h * 0.56 * k)}C${f(-w * 0.2 * k)} ${f(-h * 0.7 * k)} ${f(-w * 0.1 * k + lean * k)} ${f(-h * 0.84 * k)} ${f(lean * k)} ${f(-h * k)}C${f(w * 0.3 * k + lean * k)} ${f(-h * 0.74 * k)} ${f(w * 1.2 * k)} ${f(-h * 0.5 * k)} ${f(w * 1.05 * k)} ${f(-h * 0.22 * k)}C${f(w * 0.96 * k)} ${f(-h * 0.04 * k)} ${f(w * 0.6 * k)} ${f(dy)} 0 ${f(dy)}Z' fill='${color}' ${edge}/>`;
  return (
    tongue(
      1,
      1,
      "#e23a1a",
      "stroke='#5e1408' stroke-width='1.3' stroke-linejoin='round'",
    ) +
    tongue(0.8, 0.4, "#ff7a1f") +
    tongue(0.58, 0, "#ffc63a") +
    tongue(0.34, -0.4, "#fff6cf")
  );
};

const LANTERN_PAPER = {
  light: "#fff3b8",
  mid: "#ffc247",
  dark: "#e0761c",
  ink: "#4a1d08",
};
/** A round paper lantern on its hook at 0,0, hanging down. */
export const lantern = (s = 1) =>
  `<g transform='scale(${s})'><path d='M0 -4V2' stroke='${GOLD.ink}' stroke-width='2.6' stroke-linecap='round'/><path d='M0 -4V2' stroke='${GOLD.mid}' stroke-width='1.2' stroke-linecap='round'/>` +
  `<ellipse cy='9.6' rx='8.4' ry='8' fill='${LANTERN_PAPER.dark}' stroke='${LANTERN_PAPER.ink}' stroke-width='1.5'/><ellipse cy='9' rx='7.2' ry='6.8' fill='${LANTERN_PAPER.mid}'/><ellipse cx='-.8' cy='8.4' rx='4.4' ry='5' fill='${LANTERN_PAPER.light}'/>` +
  `<path d='M-3.8 2.6Q-6.4 9.6 -3.8 16.4M3.8 2.6Q6.4 9.6 3.8 16.4' fill='none' stroke='${LANTERN_PAPER.dark}' stroke-width='.9'/>` +
  `<path d='M-4 1.4H4V3H-4ZM-4 16.2H4V17.8H-4Z' fill='${GOLD.mid}' stroke='${GOLD.ink}' stroke-width='1'/><path d='M0 18V22' stroke='#e2453c' stroke-width='2' stroke-linecap='round'/></g>`;
