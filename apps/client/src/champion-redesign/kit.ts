/**
 * Drawing helpers for the redesigned champions: shapes with a form (a fill,
 * shading clipped inside it, then its outline), softly cut stone, ribbons
 * that taper along a spine. All coordinates are art units before the chibi
 * proportions (creature-design.ts PROPORTIONS).
 */
export type Pt = readonly [number, number];
const f = (v: number) => +v.toFixed(2);

/** An outlined shape (the renderer's own outline), or a bare one. */
export const path = (d: string, fill: string, extra = "") =>
  `<path d="${d}" fill="${fill}"${extra}/>`;
/** A shape with no outline. */
export const flat = (d: string, fill: string, opacity = 1) =>
  path(d, fill, ` stroke="none"${opacity < 1 ? ` opacity="${opacity}"` : ""}`);
export const oval = (
  x: number,
  y: number,
  rx: number,
  ry: number,
  fill: string,
  extra = "",
) =>
  `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}"${extra}/>`;
export const dot = (
  x: number,
  y: number,
  rx: number,
  ry: number,
  fill: string,
  opacity = 1,
) =>
  oval(
    x,
    y,
    rx,
    ry,
    fill,
    ` stroke="none"${opacity < 1 ? ` opacity="${opacity}"` : ""}`,
  );
export const line = (d: string, color: string, width = 2, opacity = 1) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${opacity < 1 ? ` opacity="${opacity}"` : ""}/>`;
export const group = (art: string, transform: string) =>
  `<g transform="${transform}">${art}</g>`;
/** The same art mirrored about x = 100. */
export const mirrored = (art: string) =>
  group(art, "translate(200 0) scale(-1 1)");

/**
 * A path mirrored about x = 100 in its own numbers (absolute M, L, Q, C, Z
 * only), for a shape that other art measures where it is drawn.
 */
export const mirroredPath = (d: string) =>
  d.replace(
    /(-?\d+(?:\.\d+)?)[ ,](-?\d+(?:\.\d+)?)/g,
    (_, x, y) => `${f(200 - Number(x))} ${y}`,
  );

/** Collects the gradients and clips one view of a champion defines. */
export function definitions(prefix: string) {
  let defs = "";
  let clips = 0;
  const url = (name: string) => `url(#${prefix}-${name})`;
  const stops = (list: readonly (readonly [number, string, number?])[]) =>
    list
      .map(
        ([at, color, alpha]) =>
          `<stop offset="${at}" stop-color="${color}"${alpha === undefined ? "" : ` stop-opacity="${alpha}"`}/>`,
      )
      .join("");
  return {
    url,
    /** A straight gradient between two points, in art units. */
    linear(
      name: string,
      [x1, y1, x2, y2]: readonly [number, number, number, number],
      list: readonly (readonly [number, string, number?])[],
    ) {
      defs += `<linearGradient id="${prefix}-${name}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops(list)}</linearGradient>`;
      return url(name);
    },
    /** A round gradient at a point, in art units. */
    radial(
      name: string,
      [cx, cy, r]: readonly [number, number, number],
      list: readonly (readonly [number, string, number?])[],
    ) {
      defs += `<radialGradient id="${prefix}-${name}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}">${stops(list)}</radialGradient>`;
      return url(name);
    },
    /**
     * A shape with a form: its fill, `inner` (shading, markings, light) kept
     * inside it, then its outline over both. `outline` draws the line along
     * another path, where part of the edge runs into its neighbor.
     */
    form(
      d: string,
      fill: string,
      inner: string,
      { outline = d, extra = "" }: { outline?: string; extra?: string } = {},
    ) {
      const id = `${prefix}-clip${clips++}`;
      defs += `<clipPath id="${id}"><path d="${d}"/></clipPath>`;
      return `<path d="${d}" fill="${fill}" stroke="none"${extra}/><g clip-path="url(#${id})" stroke="none">${inner}</g>${outline ? `<path d="${outline}" fill="none"/>` : ""}`;
    },
    take: () => `<defs>${defs}</defs>`,
  };
}

/** A polygon whose corners are worn round: cut stone, softened. */
export function stone(points: readonly Pt[], round = 4) {
  const n = points.length;
  let d = "";
  for (let i = 0; i < n; i++) {
    const p = points[i],
      a = points[(i + n - 1) % n],
      b = points[(i + 1) % n];
    const toward = (q: Pt) => {
      const len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1,
        r = Math.min(round, len * 0.45);
      return `${f(p[0] + ((q[0] - p[0]) / len) * r)} ${f(p[1] + ((q[1] - p[1]) / len) * r)}`;
    };
    d += `${i ? "L" : "M"}${toward(a)}Q${f(p[0])} ${f(p[1])} ${toward(b)}`;
  }
  return `${d}Z`;
}

/** A closed curve through the points (Catmull–Rom), for organic shapes. */
export function smooth(points: readonly Pt[], closed = true, tension = 1) {
  const n = points.length,
    at = (i: number) =>
      closed ? points[(i + n) % n] : points[Math.max(0, Math.min(n - 1, i))];
  let d = `M${f(points[0][0])} ${f(points[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)],
      k = tension / 6;
    d += `C${f(p1[0] + (p2[0] - p0[0]) * k)} ${f(p1[1] + (p2[1] - p0[1]) * k)} ${f(p2[0] - (p3[0] - p1[0]) * k)} ${f(p2[1] - (p3[1] - p1[1]) * k)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return closed ? `${d}Z` : d;
}

type Spine = readonly (readonly [number, number, number])[];
function ribbonSides(spine: Spine) {
  const left: Pt[] = [],
    right: Pt[] = [];
  spine.forEach(([x, y, half], i) => {
    const a = spine[Math.max(0, i - 1)],
      b = spine[Math.min(spine.length - 1, i + 1)],
      len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      nx = -(b[1] - a[1]) / len,
      ny = (b[0] - a[0]) / len;
    left.push([x + nx * half, y + ny * half]);
    right.unshift([x - nx * half, y - ny * half]);
  });
  return [...left, ...right];
}
/** A shape that follows a spine, `half` wide on each side at each point. */
export const ribbon = (spine: Spine) => smooth(ribbonSides(spine));
/**
 * That shape's edge, left open at the root, where it runs into a body: the
 * line starts `skip` spine points down on its left and on its right side.
 */
export function ribbonEdge(spine: Spine, [left, right] = [1, 1]) {
  const sides = ribbonSides(spine);
  return smooth(sides.slice(left, sides.length - right), false);
}
