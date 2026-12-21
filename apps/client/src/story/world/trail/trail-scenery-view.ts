/**
 * The trail's landscape as markup, painted once when the trail opens:
 * two distant ranges fading into the sky (with clouds and the skyline
 * landmarks), the ground with its hills, stream, landmarks, props, fences
 * and the road, and a near strip in front. Static SVG in the page, moved
 * only by CSS transforms as the player pans (trail-pan.ts), so nothing is
 * redrawn per frame; never drawn into a canvas (CLAUDE.md, battle
 * smoothness).
 *
 * Everything comes from the chapter's row in trail-scenery.ts and the
 * trail's layout; a seed (the chapter's order) keeps a chapter's scenery
 * in the same places every time. Pieces: trail-props.ts (small things),
 * trail-landmarks.ts (large ones). Units: 100 to a height. Colours:
 * classes in themes/poster/story-trail.css, from tokens.
 */
import {
  LANDMARK_HALF,
  fence,
  landmark,
  roadStones,
  signpost,
  stream,
} from "./trail-landmarks";
import { roadPath, roadYAt, type TrailLayout } from "./trail-layout";
import { PROP_HEIGHT, prop } from "./trail-props";
import type {
  LandmarkKind,
  PropKind,
  RidgeShape,
  TrailScenery,
} from "./trail-scenery";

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

/** Landmarks that stand on the skyline, not on the ground. */
const ON_SKYLINE: ReadonlySet<LandmarkKind> = new Set(["mesa"]);
/** The far layer's parallax rate (trail-view.ts TRAIL_RATES.far). */
const FAR_RATE = 0.45;

/* ------------------------------------------------------------- skylines */

/**
 * A range of peaks or swells along y `base`, up to `tall` units high;
 * each peak gets a shaded right face.
 */
function range(
  shape: RidgeShape,
  width: number,
  base: number,
  tall: number,
  rnd: () => number,
  cls: string,
) {
  const w = width * 100;
  let d = `M0 ${f(base + 30)} L0 ${f(base)}`;
  let faces = "";
  for (let x = 0; x < w;) {
    if (shape === "peaks") {
      const step = 16 + rnd() * 18;
      const top = base - tall * (0.5 + rnd() * 0.5);
      const foot = base - rnd() * 4;
      d += ` L${f(x + step / 2)} ${f(top)} L${f(x + step)} ${f(foot)}`;
      faces += `M${f(x + step / 2)} ${f(top)} L${f(x + step)} ${f(foot)} L${f(x + step * 0.64)} ${f(foot + 1)} Z `;
      x += step;
    } else {
      const step = 26 + rnd() * 22;
      d += ` Q${f(x + step / 2)} ${f(base - tall * (0.6 + rnd() * 0.4))} ${f(x + step)} ${f(base - rnd() * 3)}`;
      x += step;
    }
  }
  return `<path class="${cls}" d="${d} L${f(w)} ${f(base + 30)} Z"/>${faces ? `<path class="${cls}-shade" d="${faces}"/>` : ""}`;
}

/** The farthest range, pale in the haze. */
export function distantMarkup(s: TrailScenery, width: number, seed: number) {
  const rnd = seeded(seed * 5 + 2);
  return svg(
    width,
    "wt-far-art",
    range(s.ridge, width, 30, 16, rnd, "wt-haze"),
  );
}

/**
 * The far layer: a nearer range, the skyline landmarks and the clouds.
 * `centre` is where a stop shows when centred, in heights from the view's
 * left edge, so a skyline landmark shows behind its gap as it passes.
 */
export function farMarkup(
  s: TrailScenery,
  layout: TrailLayout,
  seed: number,
  centre = 0.6,
) {
  const rnd = seeded(seed * 7 + 1);
  const width = layout.width;
  const marks = placedLandmarks(layout, s)
    .filter((m) => ON_SKYLINE.has(m.kind))
    .map((m) =>
      landmark(
        m.kind,
        (FAR_RATE * m.x + (1 - FAR_RATE) * centre) * 100,
        36,
        1.1,
      ),
    )
    .join("");
  const many = Math.max(4, Math.round(width / 1.1));
  const clouds = Array.from({ length: many })
    .map((_, i) => {
      const x = ((i + rnd() * 0.6) / many) * 100;
      const y = 3 + rnd() * 13;
      const size = 0.7 + rnd() * 0.5;
      return `<i class="wt-cloud" style="left:${f(x)}%;top:${f(y)}%;--s:${f(size)};--d:${f(-rnd() * 60)}s"></i>`;
    })
    .join("");
  return `${svg(width, "wt-far-art", `${range(s.ridge, width, 36, 20, rnd, "wt-ridge")}${marks}`)}${clouds}`;
}

/* ---------------------------------------------------------- the ground */

/** Rolling land from y `top` down: its fill and its lit rim. */
function hills(
  width: number,
  top: number,
  swing: number,
  rnd: () => number,
  cls: string,
) {
  const w = width * 100;
  let curve = "";
  for (let x = 0; x < w;) {
    const step = Math.min(40 + rnd() * 40, w - x);
    curve += ` Q${f(x + step / 2)} ${f(top - swing * (0.4 + rnd()))} ${f(x + step)} ${f(top + rnd() * swing * 0.5)}`;
    x += step;
  }
  return `<path class="${cls}" d="M0 100 L0 ${f(top)}${curve} L${f(w)} 100 Z"/><path class="${cls}-rim" d="M0 ${f(top)}${curve}"/>`;
}

interface Placed {
  kind: LandmarkKind;
  /** Its foot: x in heights, y a share of the height. */
  x: number;
  y: number;
}

/** The middles of the gaps between stops. */
function gaps(layout: TrailLayout) {
  return layout.spots
    .slice(0, -1)
    .map(([x], i) => (x + layout.spots[i + 1][0]) / 2);
}

/** Which gaps the streams cross, spread along the trail. */
function streamGaps(layout: TrailLayout, s: TrailScenery) {
  const n = layout.spots.length - 1;
  if (n < 1) return [];
  return Array.from({ length: s.streams }, (_, j) =>
    Math.min(n - 1, Math.floor(((j + 0.62) * n) / Math.max(1, s.streams))),
  );
}

/** Each landmark in its own gap, spread evenly, clear of the streams. */
function placedLandmarks(layout: TrailLayout, s: TrailScenery): Placed[] {
  const wet = streamGaps(layout, s);
  const free = gaps(layout).filter((_, i) => !wet.includes(i));
  return s.landmarks.flatMap((kind, j) => {
    const x = free[Math.floor(((j + 0.5) * free.length) / s.landmarks.length)];
    if (x === undefined) return [];
    const road = roadYAt(layout.bends, x);
    // Below the road when it runs high, on the hill above it when low.
    const y = road < 0.55 ? Math.min(0.95, road + 0.24) : road - 0.1;
    return [{ kind, x, y }];
  });
}

type Item = { y: number; markup: string };

/** Props in clusters, clear of the road, the stops, landmarks and water. */
function propItems(
  layout: TrailLayout,
  s: TrailScenery,
  rnd: () => number,
  keepOut: readonly { x: number; half: number }[],
) {
  const out: Item[] = [];
  const fits = (kind: PropKind, x: number, y: number, k: number) => {
    if (x < 0.04 || x > layout.width - 0.04 || y < 0.37 || y > 0.98)
      return false;
    const road = roadYAt(layout.bends, x);
    const top = y - PROP_HEIGHT[kind] * k;
    if (road > top - 0.07 && road < y + 0.08) return false;
    const nearStop = layout.spots.some(
      ([sx, sy]) => Math.abs(sx - x) < 0.17 && y > sy - 0.24 && y < sy + 0.27,
    );
    return !nearStop && !keepOut.some((o) => Math.abs(o.x - x) < o.half);
  };
  for (const row of s.props) {
    const many = Math.round(row.per * layout.width);
    let made = 0;
    for (let tries = 0; tries < many * 4 && made < many; tries++) {
      const x = rnd() * layout.width;
      const y = 0.37 + rnd() * 0.61;
      const group = 1 + Math.floor(rnd() * (row.cluster ?? 1));
      for (let g = 0; g < group && made < many; g++) {
        const gx = x + (g ? (rnd() - 0.5) * 0.14 : 0);
        const gy = y + (g ? (rnd() - 0.5) * 0.06 : 0);
        const k = 0.75 + gy * 0.6 + rnd() * 0.25;
        if (!fits(row.kind, gx, gy, k)) continue;
        out.push({ y: gy, markup: prop(row.kind, gx * 100, gy * 100, k) });
        made++;
      }
    }
  }
  return out;
}

/** Fence runs beside the road, in gaps clear of everything else. */
function fenceItems(
  layout: TrailLayout,
  s: TrailScenery,
  rnd: () => number,
  keepOut: readonly { x: number; half: number }[],
): Item[] {
  const free = gaps(layout).filter(
    (x) => !keepOut.some((o) => Math.abs(o.x - x) < o.half),
  );
  return Array.from({ length: s.fences }, (_, j) => {
    const x =
      free[Math.floor(((j + 0.3) * free.length) / Math.max(1, s.fences))];
    if (x === undefined) return null;
    const side = rnd() < 0.5 ? -1 : 1;
    return {
      y: roadYAt(layout.bends, x) + side * 0.075,
      markup: fence(layout.bends, x - 0.09, x + 0.09, side),
    };
  }).filter((i): i is Item => !!i);
}

/** The signposts at the road's two ends, on the hill side of it. */
function signItems(layout: TrailLayout): Item[] {
  return [
    [0.24, false],
    [layout.width - 0.24, true],
  ].map(([x, flip]) => {
    const y = roadYAt(layout.bends, x as number) - 0.06;
    return {
      y,
      markup: signpost((x as number) * 100, y * 100, 1.1, flip as boolean),
    };
  });
}

/** The gradients the ground's fills use (colours: story-trail.css). */
const DEFS = `<defs><linearGradient id="wt-g-land" x1="0" y1="0" x2="0" y2="1"><stop offset="0.3" class="wt-g-land-top"/><stop offset="0.8" class="wt-g-land-foot"/></linearGradient><linearGradient id="wt-g-low" x1="0" y1="0" x2="0" y2="1"><stop offset="0.72" class="wt-g-low-top"/><stop offset="1" class="wt-g-low-foot"/></linearGradient><linearGradient id="wt-g-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0.3" class="wt-g-water-top"/><stop offset="1" class="wt-g-water-foot"/></linearGradient></defs>`;

/**
 * The ground layer: two bands of rolling land, the stream, then the road
 * (its ink edge, its dirt, the bridge, the dots still ahead and the cream
 * line walked so far, which trail-arrival.ts draws on), its stones, and
 * everything standing on the ground, farthest first.
 */
export function groundMarkup(
  layout: TrailLayout,
  s: TrailScenery,
  seed: number,
  walked: number,
) {
  const rnd = seeded(seed * 13 + 5);
  const middles = gaps(layout);
  const wet = streamGaps(layout, s);
  const streams = wet.map((i) =>
    stream(layout.bends, middles[i] ?? layout.width / 2, rnd),
  );
  const marks = placedLandmarks(layout, s).filter(
    (m) => !ON_SKYLINE.has(m.kind),
  );
  const keepOut = [
    ...marks.map((m) => ({ x: m.x, half: LANDMARK_HALF[m.kind] + 0.04 })),
    ...wet.map((i) => ({ x: middles[i] ?? 0, half: 0.12 })),
  ];
  const items = [
    ...propItems(layout, s, rnd, keepOut),
    ...marks.map((m) => ({
      y: m.y,
      markup: landmark(m.kind, m.x * 100, m.y * 100, 1),
    })),
    ...fenceItems(layout, s, rnd, keepOut),
    ...signItems(layout),
  ].sort((a, b) => a.y - b.y);
  const road = roadPath(layout.bends);
  const steps = layout.bends
    .map(
      (_, i) =>
        `<path class="wt-road-walk${i <= walked ? " is-walked" : ""}" data-bend="${i}" pathLength="1" d="${roadPath([layout.bends[i]])}"/>`,
    )
    .join("");
  return svg(
    layout.width,
    "wt-ground-art",
    `${DEFS}${hills(layout.width, 32, 10, rnd, "wt-land")}${hills(layout.width, 78, 6, rnd, "wt-land-low")}${streams.map((x) => x.water).join("")}<path class="wt-road-edge" d="${road}"/><path class="wt-road-bed" d="${road}"/>${streams.map((x) => x.bridge).join("")}<path class="wt-road-ahead" d="${road}"/>${steps}${roadStones(layout.bends, rnd)}${items.map((i) => i.markup).join("")}`,
  );
}

/** The near strip: a few big tufts, bushes and rocks along the bottom. */
export function nearMarkup(layout: TrailLayout, s: TrailScenery, seed: number) {
  const rnd = seeded(seed * 31 + 9);
  const width = layout.width * 1.35;
  const kinds = s.props
    .map((p) => p.kind)
    .filter((k) => k === "tuft" || k === "bush" || k === "boulder");
  const bits = Array.from({ length: Math.round(width * 1.1) }, (_, i) => {
    const kind = kinds[i % Math.max(1, kinds.length)] ?? "tuft";
    const x = (i + rnd()) * (100 / 1.1);
    return prop(kind, x, 104, 2 + rnd() * 0.8);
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
    if (near || y < 0.38 || y > 0.97) return "";
    return `<i class="wt-amb is-${s.ambient}" style="--x:${f(x * 100) / 100};--y:${f(y * 100) / 100};--d:${f(-rnd() * 3)}s"></i>`;
  }).join("");
}
