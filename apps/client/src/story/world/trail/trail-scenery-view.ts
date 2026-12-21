/**
 * The trail's landscape as markup, painted once when the trail opens: a
 * far skyline (with its clouds), the ground with its props and the road,
 * and a near strip in front. Static SVG in the page, moved only by CSS
 * transforms as the player pans (trail-pan.ts), so nothing is redrawn per
 * frame; never drawn into a canvas (CLAUDE.md, battle smoothness).
 *
 * Everything comes from the chapter's row in trail-scenery.ts and the
 * trail's layout; a seed (the chapter's order) keeps a chapter's props in
 * the same places every time. Units: 100 to a height (trail-layout.ts).
 * Colours: classes in themes/poster/story-trail.css, from tokens.
 */
import { roadPath, roadYAt, type TrailLayout } from "./trail-layout";
import type { PropKind, RidgeShape, TrailScenery } from "./trail-scenery";

/** A small, steady random stream (mulberry32). */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f = (n: number) => Math.round(n * 10) / 10;
const svg = (w: number, cls: string, body: string) =>
  `<svg class="${cls}" viewBox="0 0 ${f(w * 100)} 100" preserveAspectRatio="none" aria-hidden="true">${body}</svg>`;

/* ------------------------------------------------------------- skyline */

function ridge(shape: RidgeShape, width: number, rnd: () => number) {
  const w = width * 100;
  let d = `M0 44 L0 ${f(24 + rnd() * 6)}`;
  if (shape === "peaks") {
    for (let x = 0; x < w;) {
      const step = 14 + rnd() * 16;
      const top = 6 + rnd() * 14;
      d += ` L${f(x + step / 2)} ${f(top)} L${f(x + step)} ${f(22 + rnd() * 8)}`;
      x += step;
    }
  } else {
    for (let x = 0; x < w;) {
      const step = 26 + rnd() * 22;
      d += ` Q${f(x + step / 2)} ${f(8 + rnd() * 10)} ${f(x + step)} ${f(24 + rnd() * 5)}`;
      x += step;
    }
  }
  return `<path class="wt-ridge" d="${d} L${f(w)} 44 Z"/>`;
}

/** The far layer: the skyline and a few clouds that drift by. */
export function farMarkup(s: TrailScenery, width: number, seed: number) {
  const rnd = seeded(seed * 7 + 1);
  const clouds = Array.from({ length: Math.max(4, Math.round(width / 1.1)) })
    .map((_, i) => {
      const x = ((i + rnd() * 0.6) / Math.max(4, width / 1.1)) * 100;
      const y = 4 + rnd() * 14;
      const size = 0.7 + rnd() * 0.5;
      return `<i class="wt-cloud" style="left:${f(x)}%;top:${f(y)}%;--s:${f(size)};--d:${f(-rnd() * 60)}s"></i>`;
    })
    .join("");
  return `${svg(width, "wt-far-art", ridge(s.ridge, width, rnd))}${clouds}`;
}

/* -------------------------------------------------------------- props */

/** A prop standing on (x, y), `k` its size; ink outlines, token fills. */
function prop(kind: PropKind, x: number, y: number, k: number) {
  const p = (pts: number[][]) =>
    pts
      .map(([a, b], i) => `${i ? "L" : "M"}${f(x + a * k)} ${f(y + b * k)}`)
      .join(" ") + " Z";
  switch (kind) {
    case "pine":
      return `<g class="wt-pine"><path class="wt-trunk" d="${p([
        [-0.6, 0],
        [0.6, 0],
        [0.6, -2.4],
        [-0.6, -2.4],
      ])}"/><path class="wt-leaf" d="${p([
        [-4.2, -2],
        [4.2, -2],
        [2, -5.4],
        [3.3, -5.4],
        [0, -11.5],
        [-3.3, -5.4],
        [-2, -5.4],
      ])}"/></g>`;
    case "boulder":
      return `<path class="wt-rock" d="M${f(x - 3 * k)} ${f(y)} Q${f(x - 3.4 * k)} ${f(y - 3.2 * k)} ${f(x - 0.4 * k)} ${f(y - 3.6 * k)} Q${f(x + 3.2 * k)} ${f(y - 3.4 * k)} ${f(x + 3.1 * k)} ${f(y)} Z"/>`;
    case "stack":
      return `<g class="wt-stack"><path class="wt-rock" d="${p([
        [-3.6, 0],
        [3.6, 0],
        [3, -3.4],
        [-3.2, -3.2],
      ])}"/><path class="wt-rock is-light" d="${p([
        [-2.4, -3.2],
        [2.6, -3.4],
        [1.8, -6.4],
        [-1.9, -6.2],
      ])}"/><path class="wt-rock" d="${p([
        [-1.3, -6.2],
        [1.5, -6.4],
        [0.6, -8.6],
        [-0.7, -8.4],
      ])}"/></g>`;
    case "tuft":
      return `<path class="wt-tuft" d="M${f(x - 2 * k)} ${f(y)} L${f(x - 1.2 * k)} ${f(y - 2.6 * k)} L${f(x - 0.4 * k)} ${f(y - 0.6 * k)} L${f(x + 0.2 * k)} ${f(y - 3.3 * k)} L${f(x + 0.8 * k)} ${f(y - 0.6 * k)} L${f(x + 1.6 * k)} ${f(y - 2.4 * k)} L${f(x + 2 * k)} ${f(y)} Z"/>`;
    case "reed":
      return `<path class="wt-reed" d="M${f(x)} ${f(y)} L${f(x + 0.5 * k)} ${f(y - 6 * k)} M${f(x + 1.2 * k)} ${f(y)} L${f(x + 2 * k)} ${f(y - 4.4 * k)}"/>`;
  }
}

/** Each prop's height at size 1, in heights. */
const PROP_HEIGHT: Readonly<Record<PropKind, number>> = {
  pine: 0.115,
  stack: 0.086,
  reed: 0.06,
  boulder: 0.036,
  tuft: 0.033,
};

/** Where props may stand: on the ground, clear of the road and the stops. */
function propSpots(layout: TrailLayout, s: TrailScenery, rnd: () => number) {
  const out: { kind: PropKind; x: number; y: number; k: number }[] = [];
  for (const row of s.props) {
    const many = Math.round(row.per * layout.width);
    for (let i = 0; i < many * 3 && out.length < 400; i++) {
      if (out.filter((o) => o.kind === row.kind).length >= many) break;
      const x = 0.05 + rnd() * (layout.width - 0.1);
      const y = 0.36 + rnd() * 0.6;
      const k = 0.75 + y * 0.6 + rnd() * 0.25;
      // Clear of the road from its foot to its top, with a margin.
      const road = roadYAt(layout.bends, x);
      const top = y - PROP_HEIGHT[row.kind] * k;
      if (road > top - 0.07 && road < y + 0.08) continue;
      // A stop's disc above its spot, its stars below.
      const nearStop = layout.spots.some(
        ([sx, sy]) => Math.abs(sx - x) < 0.2 && y > sy - 0.26 && y < sy + 0.3,
      );
      if (nearStop) continue;
      out.push({ kind: row.kind, x, y, k });
    }
  }
  return out.sort((a, b) => a.y - b.y);
}

/* ------------------------------------------------------------- ground */

function hills(
  width: number,
  top: number,
  swing: number,
  rnd: () => number,
  cls: string,
) {
  const w = width * 100;
  let d = `M0 100 L0 ${f(top)}`;
  for (let x = 0; x < w;) {
    const step = Math.min(40 + rnd() * 40, w - x);
    d += ` Q${f(x + step / 2)} ${f(top - swing * (0.4 + rnd()))} ${f(x + step)} ${f(top + rnd() * swing * 0.5)}`;
    x += step;
  }
  return `<path class="${cls}" d="${d} L${f(w)} 100 Z"/>`;
}

/**
 * The ground layer: two bands of rolling land, the props, then the road
 * (its ink edge, its fill, the cream dashes walked so far over the dim
 * ones still ahead; trail-arrival.ts draws them on).
 */
export function groundMarkup(
  layout: TrailLayout,
  s: TrailScenery,
  seed: number,
  walked: number,
) {
  const rnd = seeded(seed * 13 + 5);
  const road = roadPath(layout.bends);
  const props = propSpots(layout, s, rnd)
    .map((o) => prop(o.kind, o.x * 100, o.y * 100, o.k))
    .join("");
  const steps = layout.bends
    .map(
      (_, i) =>
        `<path class="wt-road-walk${i <= walked ? " is-walked" : ""}" data-bend="${i}" pathLength="1" d="${roadPath([layout.bends[i]])}"/>`,
    )
    .join("");
  return svg(
    layout.width,
    "wt-ground-art",
    `${hills(layout.width, 30, 10, rnd, "wt-land")}${hills(layout.width, 74, 8, rnd, "wt-land is-low")}${props}<path class="wt-road-edge" d="${road}"/><path class="wt-road-bed" d="${road}"/><path class="wt-road-ahead" d="${road}"/>${steps}`,
  );
}

/** The near strip: a few big tufts and rocks along the bottom edge. */
export function nearMarkup(layout: TrailLayout, s: TrailScenery, seed: number) {
  const rnd = seeded(seed * 31 + 9);
  const width = layout.width * 1.35;
  const kinds = s.props
    .map((p) => p.kind)
    .filter((k) => k !== "pine" && k !== "stack");
  const bits = Array.from({ length: Math.round(width * 1.2) }, (_, i) => {
    const kind = kinds[i % Math.max(1, kinds.length)] ?? "tuft";
    const x = (i + rnd()) * (100 / 1.2);
    return prop(kind, x, 101, 2.4 + rnd() * 1.2);
  }).join("");
  return svg(width, "wt-near-art", bits);
}

/**
 * The ambient bits: tufts that sway or glints that shimmer, a few along
 * the road, as their own small boxes so the motion is a CSS transform.
 */
export function ambientMarkup(
  layout: TrailLayout,
  s: TrailScenery,
  seed: number,
) {
  const rnd = seeded(seed * 17 + 3);
  const many = Math.round(layout.width * 2.2);
  return Array.from({ length: many }, () => {
    const x = 0.1 + rnd() * (layout.width - 0.2);
    const side = rnd() < 0.5 ? -1 : 1;
    const y = roadYAt(layout.bends, x) + side * (0.1 + rnd() * 0.06);
    const near = layout.spots.some(([sx]) => Math.abs(sx - x) < 0.16);
    if (near || y < 0.34 || y > 0.97) return "";
    return `<i class="wt-amb is-${s.ambient}" style="--x:${f(x * 100) / 100};--y:${f(y * 100) / 100};--d:${f(-rnd() * 3)}s"></i>`;
  }).join("");
}
