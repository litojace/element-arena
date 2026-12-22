/**
 * The gold road that joins the App Store screenshots into one strip
 * (docs/app-store-screenshots.md, "The road"): where it runs on each
 * device, its curve, and how it is drawn.
 *
 * The App Store shows the pictures with a gap between them, so the road
 * crosses every seam dead level, at one height on both sides: its two ends
 * line up whatever the gap is. It lies over every shot's backdrop and under
 * its figures, screens and stickers. It starts inside the first shot and
 * ends inside the last, and it ends or starts only behind something.
 */
import type { Ctx } from "./compose";
import { token } from "./tokens";

/** A point of the road: in shot `shot` (from 1), x and y as shares of its canvas. */
type Via = { shot: number; x: number; y: number };
/** A seam the road crosses level: seam k joins shot k to shot k + 1. */
type Crossing = { seam: number; y: number };
type Waypoint = Via | Crossing;

const at = (shot: number, x: number, y: number): Via => ({ shot, x, y });
const seam = (k: number, y: number): Crossing => ({ seam: k, y });

/**
 * How far the road runs level and in plain sight on each side of a seam, in
 * u: as far as the seam's medallion reaches (seamMedallion, r).
 */
export const LEVEL = 15;

/**
 * The road's stretches on each device, left to right. Every end lies behind
 * something: a sticker, a bubble, a heart or a game screen.
 */
export const ROAD: Record<"iphone" | "ipad", Waypoint[][]> = {
  iphone: [
    [
      at(1, 0.77, 0.635), // behind "Danger zone"
      seam(1, 0.31),
      seam(2, 0.38),
      at(3, 0.36, 0.44),
      seam(3, 0.39),
      at(4, 0.7, 0.4),
      at(4, 0.8, 0.25), // behind "Red team"
      seam(4, 0.24),
      at(5, 0.25, 0.36),
      at(5, 0.5, 0.5),
      at(5, 0.74, 0.36),
      seam(5, 0.29),
      at(6, 0.335, 0.28), // over Astrabun's ears
      at(6, 0.42, 0.36),
      seam(6, 0.345),
      at(7, 0.16, 0.345), // behind "ur pet is so cute"
    ],
    [
      at(7, 0.905, 0.465), // behind the heart
      seam(7, 0.44),
      at(8, 0.35, 0.41),
      at(8, 0.62, 0.37),
      seam(8, 0.64),
      at(9, 0.3, 0.6),
      at(9, 0.7, 0.4),
      seam(9, 0.37),
      at(10, 0.3, 0.45), // behind the PLAY screen
    ],
  ],
  ipad: [
    [
      at(1, 0.74, 0.515), // behind "7 giant bosses"
      seam(1, 0.38),
      seam(2, 0.34),
      seam(3, 0.43),
      at(4, 0.6, 0.42),
      at(4, 0.73, 0.3), // behind "Red team"
      seam(4, 0.26),
      at(5, 0.3, 0.4),
      at(5, 0.7, 0.46),
      seam(5, 0.445),
      at(6, 0.42, 0.445),
      at(6, 0.78, 0.42),
      seam(6, 0.3),
      at(7, 0.3, 0.33),
      at(7, 0.55, 0.55),
      seam(7, 0.45),
      at(8, 0.5, 0.43),
      seam(8, 0.64),
      at(9, 0.3, 0.6),
      at(9, 0.7, 0.46),
      seam(9, 0.42),
      at(10, 0.35, 0.5), // behind the PLAY screen
    ],
  ],
};

type Point = { x: number; y: number };
type Size = Pick<Ctx, "width" | "height" | "u" | "ipad">;

/** A stretch's waypoints in the strip's px, a crossing as its two level ends. */
function points(c: Size, run: Waypoint[]): Point[] {
  return run.flatMap((w) => {
    const y = w.y * c.height;
    if ("shot" in w) return [{ x: (w.shot - 1 + w.x) * c.width, y }];
    return [-1, 1].map((s) => ({ x: w.seam * c.width + s * LEVEL * c.u, y }));
  });
}

/**
 * The curve through the points: a monotone cubic (Fritsch and Carlson), so
 * it never swings past a waypoint and is flat between two at one height.
 * Returns its height at any x.
 */
function curve(p: Point[]) {
  const n = p.length;
  const slope = p.slice(1).map((q, i) => (q.y - p[i].y) / (q.x - p[i].x));
  const m = p.map((_, i) => {
    if (i === 0) return slope[0];
    if (i === n - 1) return slope[n - 2];
    const [a, b] = [slope[i - 1], slope[i]];
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  return (x: number) => {
    let i = 0;
    while (i < n - 2 && x > p[i + 1].x) i++;
    const h = p[i + 1].x - p[i].x;
    const t = (x - p[i].x) / h;
    const [t2, t3] = [t * t, t * t * t];
    return (
      (2 * t3 - 3 * t2 + 1) * p[i].y +
      (t3 - 2 * t2 + t) * h * m[i] +
      (3 * t2 - 2 * t3) * p[i + 1].y +
      (t3 - t2) * h * m[i + 1]
    );
  };
}

/** The road's stretches on this device: each one's ends and its height at x, in the strip's px. */
export function roadRuns(c: Size) {
  return ROAD[c.ipad ? "ipad" : "iphone"].map((run) => {
    const p = points(c, run);
    return { x0: p[0].x, x1: p[p.length - 1].x, y: curve(p) };
  });
}

/** The road's height at x (the strip's px), or null where it has none. */
export function roadY(c: Size, x: number) {
  const run = roadRuns(c).find((r) => x >= r.x0 && x <= r.x1);
  return run ? run.y(x) : null;
}

/** Widths across the road, in u: its ink edge, its gold and its dashes. */
export const ROAD_WIDTH = { ink: 4.2, gold: 2.4, dash: 0.7 };
const DASH = { mark: 3, gap: 4 };

/** The curve from x0 to x1 as a path, and its length. */
function trace(y: (x: number) => number, x0: number, x1: number, step: number) {
  const n = Math.ceil((x1 - x0) / step);
  const p = Array.from({ length: n + 1 }, (_, i) => {
    const x = x0 + ((x1 - x0) * i) / n;
    return { x, y: y(x) };
  });
  const length = p
    .slice(1)
    .reduce((sum, q, i) => sum + Math.hypot(q.x - p[i].x, q.y - p[i].y), 0);
  return {
    d: `M${p.map((q) => `${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(" L")}`,
    length,
  };
}

/** The road, in a layer over this shot's backdrop. */
export function road(c: Ctx) {
  const { u } = c;
  const line = (d: string, w: number, color: string, extra = "") =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w * u}" stroke-linecap="round" ${extra}/>`;
  const body = roadRuns(c).map((run) => {
    const { d } = trace(run.y, run.x0, run.x1, u);
    // The dashes seam by seam, spaced so the middle of one lies on each
    // seam: both sides of it end in the same mark.
    const stops = [
      run.x0,
      ...Array.from({ length: c.count - 1 }, (_, k) => (k + 1) * c.width),
      run.x1,
    ].filter((x) => x >= run.x0 && x <= run.x1);
    const dashes = stops.slice(1).map((x1, i) => {
      const part = trace(run.y, stops[i], x1, u);
      const period = (DASH.mark + DASH.gap) * u;
      const each = part.length / Math.max(1, Math.round(part.length / period));
      const mark = DASH.mark * u;
      return line(
        part.d,
        ROAD_WIDTH.dash,
        token("paper"),
        `stroke-dasharray="${mark} ${each - mark}" stroke-dashoffset="${mark / 2}"`,
      );
    });
    return (
      line(d, ROAD_WIDTH.ink, token("ink"), 'opacity=".55"') +
      line(d, ROAD_WIDTH.gold, token("gold")) +
      dashes.join("")
    );
  });
  return `<svg width="${c.width * c.count}" height="${c.height}" style="position:absolute;top:0;left:${-c.index * c.width}px;overflow:visible;z-index:1">${body.join("")}</svg>`;
}
