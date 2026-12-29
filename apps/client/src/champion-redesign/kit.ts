import { mark, type MarkKind } from "../art/marks";
import type { RedesignView } from "./registry";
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
/**
 * An outline with no fill; `kind` names it for the skins that restyle it, and
 * `at` is what they go by where the outline itself doesn't say it.
 */
export const edged = (d: string, kind?: MarkKind, at?: readonly number[]) => {
  const edge = `<path d="${d}" fill="none"/>`;
  return kind ? mark(edge, kind, at) : edge;
};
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
/**
 * The light a lamp or a flame throws round itself, on the open air: what a
 * skin lays over its part (a pattern) stays off it (art/pattern-over.ts).
 */
export const airLight = (x: number, y: number, r: number, fill: string) =>
  `<circle data-light="1" cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${fill}" stroke="none"/>`;
/**
 * Small things that float round the body (a snowflake): no part of its
 * shape, so no print or seam is laid on them (art/pattern-over.ts).
 */
export const inTheAir = (svg: string) => `<g data-air="1">${svg}</g>`;
/**
 * Cloth a champion wears on its fur (Shadopus's blindfold): a print is on the
 * fur, so it goes round this (art/cloth-cut.ts).
 */
export const wornCloth = (svg: string) => `<g data-cloth="1">${svg}</g>`;
export const line = (d: string, color: string, width = 2, opacity = 1) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${opacity < 1 ? ` opacity="${opacity}"` : ""}/>`;
export const group = (art: string, transform: string) =>
  `<g transform="${transform}">${art}</g>`;
/** The same art mirrored about x = 100. */
export const mirrored = (art: string) =>
  group(art, "translate(200 0) scale(-1 1)");

/**
 * A part the body has on one side only (a sprout's long leaf): drawn as from
 * the front, it changes sides in the picture seen from behind.
 */
export const onItsSide = (art: string, dir: RedesignView) =>
  dir === "up" ? mirrored(art) : art;

/**
 * A path mirrored about x = 100 in its own numbers (absolute M, L, Q, C, Z
 * only), for a shape that other art measures where it is drawn.
 */
export const mirroredPath = (d: string) =>
  d.replace(
    /(-?\d+(?:\.\d+)?)[ ,](-?\d+(?:\.\d+)?)/g,
    (_, x, y) => `${f(200 - Number(x))} ${y}`,
  );

/**
 * Strokes that start at an absolute M and go on in relative curves (q, l),
 * mirrored about x = 100: each x step turns round.
 */
export const mirroredStrokes = (d: string) =>
  d.replace(/([Mql])([^Mql]*)/g, (_, command: string, numbers: string) => {
    const values = (numbers.match(/-?(?:\d+\.?\d*|\.\d+)/g) ?? []).map(Number);
    return (
      command +
      values
        .map((v, i) => (i % 2 ? v : f(command === "M" ? 200 - v : -v)))
        .join(" ")
    );
  });

/** Collects the gradients and clips one view of a champion defines. */
export function definitions(prefix: string) {
  /** Each once, though two shapes ask for the same gradient. */
  const defs = new Set<string>();
  let clips = 0,
    tucks = 0;
  const url = (name: string) => `url(#${prefix}-${name})`;
  /** Art kept inside an SVG shape. */
  const within = (art: string, shape: string) => {
    const id = `${prefix}-tuck${tucks++}`;
    defs.add(`<clipPath id="${id}">${shape}</clipPath>`);
    return `<g clip-path="url(#${id})">${art}</g>`;
  };
  /** Art kept inside a path. */
  const cut = (art: string, d: string) => within(art, `<path d="${d}"/>`);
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
      defs.add(
        `<linearGradient id="${prefix}-${name}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops(list)}</linearGradient>`,
      );
      return url(name);
    },
    /** A round gradient at a point, in art units. */
    radial(
      name: string,
      [cx, cy, r]: readonly [number, number, number],
      list: readonly (readonly [number, string, number?])[],
    ) {
      defs.add(
        `<radialGradient id="${prefix}-${name}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}">${stops(list)}</radialGradient>`,
      );
      return url(name);
    },
    /**
     * A shape with a form: its fill, `inner` (shading, markings, light) kept
     * inside it, then its outline over both. `outline` draws the line along
     * another path, where part of the edge runs into its neighbor. `kind`
     * marks that outline, the last thing drawn, so what a skin lays along it
     * (a Goldmend's gold rim) is over the details inside.
     */
    form(
      d: string,
      fill: string,
      inner: string,
      {
        outline = d,
        extra = "",
        kind,
        at,
      }: {
        outline?: string;
        extra?: string;
        kind?: MarkKind;
        at?: readonly number[];
      } = {},
    ) {
      const id = `${prefix}-clip${clips++}`;
      defs.add(`<clipPath id="${id}"><path d="${d}"/></clipPath>`);
      return `<path d="${d}" fill="${fill}" stroke="none"${extra}/><g clip-path="url(#${id})" stroke="none">${inner}</g>${outline ? edged(outline, kind, at) : ""}`;
    },
    /**
     * Art that runs on under another part, stopped a few units inside what
     * covers it: nobody sees the rest, and its texture is smaller. `keep` is
     * the box it stays in; leave room for the parts to move against each other.
     */
    tucked(
      art: string,
      {
        left = -100,
        top = -100,
        bottom = 300,
      }: Partial<Record<"left" | "top" | "bottom", number>>,
    ) {
      return cut(art, `M${left} ${top}H300V${bottom}H${left}Z`);
    },
    cut,
    within,
    take: () => `<defs>${[...defs].join("")}</defs>`,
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
export function ribbonSides(spine: Spine) {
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

/** A line `width` thick at its first point that thins to nothing at its last. */
export const taper = (points: readonly Pt[], width: number) =>
  ribbon(
    points.map(([x, y], i) => [
      x,
      y,
      (width / 2) * (1 - i / (points.length - 1)),
    ]),
  );

/**
 * The same with a soft end, where a line starts on open fur: full from its
 * second point, then thinner and thinner to a fine, round one. Its first point
 * lies hidden in the line it grows out of.
 */
export const swelling = (points: readonly Pt[], width: number) =>
  ribbon(
    points.map(([x, y], i) => {
      const gone = Math.max(0, i - 1) / (points.length - 2);
      const full = i ? 0.16 + 0.84 * (1 - gone ** 1.4) : 0.4;
      return [x, y, (width / 2) * full];
    }),
  );

/** One place on a spine: where it is, how wide, which way it runs. */
export interface SpinePoint {
  x: number;
  y: number;
  half: number;
  /** The unit direction toward the tip. */
  dx: number;
  dy: number;
}
/** `count` places evenly spread from `from` to `to` (0 the root, 1 the tip). */
export function alongSpine(
  spine: Spine,
  count: number,
  [from, to] = [0, 1],
): SpinePoint[] {
  const last = spine.length - 1;
  const at = (i: number) => spine[Math.max(0, Math.min(last, i))];
  const place = (u: number) => {
    const i = Math.min(last - 1, Math.floor(u)),
      s = u - i;
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    return [0, 1, 2].map(
      (axis) =>
        p1[axis] +
        0.5 *
          s *
          (p2[axis] -
            p0[axis] +
            s *
              (2 * p0[axis] -
                5 * p1[axis] +
                4 * p2[axis] -
                p3[axis] +
                s * (3 * (p1[axis] - p2[axis]) + p3[axis] - p0[axis]))),
    );
  };
  return Array.from({ length: count }, (_, i) => {
    const u = last * (from + ((to - from) * i) / Math.max(1, count - 1));
    const [x, y, half] = place(u),
      [ax, ay] = place(Math.max(0, u - 0.05)),
      [bx, by] = place(Math.min(last, u + 0.05)),
      len = Math.hypot(bx - ax, by - ay) || 1;
    return { x, y, half, dx: (bx - ax) / len, dy: (by - ay) / len };
  });
}
/** Bars across a spine at those places, bowed as they go round it. */
export const bars = (places: readonly SpinePoint[], bow = 0.35) =>
  places
    .map(({ x, y, half, dx, dy }) => {
      const reach = half + 1;
      return `M${f(x - dy * reach)} ${f(y + dx * reach)}Q${f(x + dx * half * bow)} ${f(y + dy * half * bow)} ${f(x + dy * reach)} ${f(y - dx * reach)}`;
    })
    .join("");
/**
 * A bushy shape along a spine: locks of fur overlap toward the tip on both
 * sides. `edge` is its line from the second lock on, open across the root.
 */
export function tufted(spine: Spine, locks: number, depth = 0.22) {
  const places = alongSpine(spine, locks + 1);
  const side = (sign: 1 | -1) =>
    places.slice(1).map((p, i) => {
      const a = places[i],
        out = (q: SpinePoint, half: number, ahead = 0): Pt => [
          q.x - q.dy * sign * half + q.dx * ahead,
          q.y + q.dx * sign * half + q.dy * ahead,
        ];
      return {
        from: out(a, a.half * (1 - depth)),
        belly: out(a, a.half * 1.12, Math.hypot(p.x - a.x, p.y - a.y) * 0.55),
        to: out(p, p.half, p.half * 0.18),
        root: out(p, p.half * (1 - depth)),
      };
    });
  const pt = ([x, y]: Pt) => `${f(x)} ${f(y)}`;
  const left = side(1),
    right = side(-1).reverse();
  /** The line up one side, round the tip and back down the other. */
  const outline = (skip: number) => {
    const up = left.slice(skip),
      down = right.slice(0, right.length - skip);
    const [{ from }] = up,
      tip = up[up.length - 1].to;
    return (
      `M${pt(from)}` +
      up
        .map(
          ({ belly, to, root }, i) =>
            `Q${pt(belly)} ${pt(to)}${i < up.length - 1 ? `L${pt(root)}` : ""}`,
        )
        .join("") +
      down
        .map(
          ({ belly, to, from: foot }, i) =>
            `${i ? `L${pt(to)}` : `Q${pt(tip)} ${pt(to)}`}Q${pt(belly)} ${pt(foot)}`,
        )
        .join("")
    );
  };
  return { edge: outline(1), shape: `${outline(0)}Z` };
}
