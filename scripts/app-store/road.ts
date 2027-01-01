/**
 * The gold road that joins the App Store screenshots into one strip
 * (docs/app-store-screenshots.md, "The road"): where it runs on each
 * device, its curve, and how it is drawn.
 *
 * It flows as one wave (owner, 22 Dec: the old curving road, not a straight
 * one). The App Store shows the pictures with a gap between them, so every
 * seam lies on a crest or a trough: a wave is level there by itself, and
 * its two ends line up whatever the gap is. It lies over every shot's
 * backdrop and under its figures, screens and stickers.
 */
import type { Ctx } from "./compose";
import { token } from "./tokens";

/** A crest or a trough inside shot `shot` (from 1); x and y are shares of its canvas. */
type Inside = { shot: number; x: number; y: number };
/** A crest or a trough on a seam: seam k joins shot k to shot k + 1. */
type OnSeam = { seam: number; y: number };
type Turn = Inside | OnSeam;
/** A place along the strip: `x` (a share of the width) in shot `shot`. */
type Place = { shot: number; x: number };
/** A stretch of road: its crests and troughs in turn, drawn only between `from` and `to`. */
type Stretch = {
  turns: Turn[];
  from?: Place;
  to?: Place;
  /** Its right end is in sight, a round tip; every other end hides behind a sign. */
  loose?: true;
};

const at = (shot: number, x: number, y: number): Inside => ({ shot, x, y });
const seam = (k: number, y: number): OnSeam => ({ seam: k, y });

/** How far the road is in plain sight on each side of a seam, in u. */
export const SIGHT = 5;

/**
 * The road's stretches on each device, left to right. It starts behind a
 * sticker in shot 1 and ends loose in shot 10, a round tip among the
 * champions.
 */
export const ROAD: Record<"iphone" | "ipad", Stretch[]> = {
  iphone: [
    {
      turns: [
        at(1, 0.72, 0.66), // behind "Danger zone"
        seam(1, 0.37),
        at(2, 0.26, 0.3),
      ],
      from: { shot: 1, x: 0.76 },
      to: { shot: 2, x: 0.16 }, // behind Wombolder's bubble
    },
    {
      turns: [
        at(2, 0.7, 0.6),
        seam(2, 0.37),
        at(3, 0.55, 0.53),
        seam(3, 0.38),
        seam(4, 0.88),
        at(5, 0.55, 0.38),
        seam(5, 0.67),
        at(6, 0.5, 0.44),
        at(6, 0.6, 0.48),
        seam(6, 0.31),
        at(7, 0.36, 0.7),
        seam(7, 0.345),
        at(8, 0.4, 0.4),
      ],
      from: { shot: 2, x: 0.8 }, // behind the story's screen
      to: { shot: 8, x: 0.16 }, // behind "ur pet is so cute"
    },
    {
      turns: [
        at(8, 0.6, 0.4),
        seam(8, 0.46),
        at(9, 0.28, 0.28),
        seam(9, 0.66),
        at(10, 0.42, 0.4),
        at(10, 0.6, 0.56),
        at(10, 1.05, 0.36),
      ],
      from: { shot: 8, x: 0.905 }, // behind the heart
      to: { shot: 10, x: 0.94 },
      loose: true,
    },
  ],
  ipad: [
    {
      turns: [
        at(1, 0.72, 0.55), // behind "7 giant bosses"
        seam(1, 0.37),
        at(2, 0.3, 0.37),
      ],
      from: { shot: 1, x: 0.81 },
      to: { shot: 2, x: 0.16 }, // behind Wombolder's bubble
    },
    {
      turns: [
        at(2, 0.7, 0.6),
        seam(2, 0.37),
        at(3, 0.5, 0.6),
        seam(3, 0.35),
        seam(4, 0.64),
        at(5, 0.5, 0.4),
        seam(5, 0.66),
        at(6, 0.4, 0.42),
        at(6, 0.65, 0.6),
        seam(6, 0.44),
        at(7, 0.38, 0.74),
        at(7, 0.7, 0.42),
        seam(7, 0.55),
        at(8, 0.4, 0.36),
        seam(8, 0.48),
        at(9, 0.3, 0.3),
        seam(9, 0.64),
        at(10, 0.42, 0.4),
        at(10, 0.62, 0.58),
        at(10, 1.05, 0.36),
      ],
      from: { shot: 2, x: 0.8 }, // behind the story's screen
      to: { shot: 10, x: 0.94 },
      loose: true,
    },
  ],
};

type Point = { x: number; y: number };
type Size = Pick<Ctx, "width" | "height" | "u" | "ipad">;

const alongStrip = (c: Size, p: Place) => (p.shot - 1 + p.x) * c.width;

function turnPoint(c: Size, t: Turn): Point {
  const x = "shot" in t ? alongStrip(c, t) : t.seam * c.width;
  return { x, y: t.y * c.height };
}

/**
 * The wave through its crests and troughs: half a cosine from each to the
 * next, so it is level at every one. Returns its height at any x.
 */
function wave(p: Point[]) {
  return (x: number) => {
    let i = 0;
    while (i < p.length - 2 && x > p[i + 1].x) i++;
    const t = (x - p[i].x) / (p[i + 1].x - p[i].x);
    return p[i].y + ((p[i + 1].y - p[i].y) * (1 - Math.cos(Math.PI * t))) / 2;
  };
}

/** The road's stretches on this device: each one's ends and its height at x, in the strip's px. */
export function roadRuns(c: Size) {
  return ROAD[c.ipad ? "ipad" : "iphone"].map((run) => {
    const p = run.turns.map((t) => turnPoint(c, t));
    return {
      x0: run.from ? alongStrip(c, run.from) : p[0].x,
      x1: run.to ? alongStrip(c, run.to) : p[p.length - 1].x,
      y: wave(p),
      loose: run.loose ?? false,
    };
  });
}

/** The road's ends that must not show, in the strip's px (road-ends.ts checks them). */
export function hiddenEnds(c: Size): Point[] {
  return roadRuns(c).flatMap((r) =>
    (r.loose ? [r.x0] : [r.x0, r.x1]).map((x) => ({ x, y: r.y(x) })),
  );
}

/** The road's height at x (the strip's px), or null where it has none. */
export function roadY(c: Size, x: number) {
  const run = roadRuns(c).find((r) => x >= r.x0 && x <= r.x1);
  return run ? run.y(x) : null;
}

/** Widths across the road, in u: its ink edge, its gold and its dashes. */
export const ROAD_WIDTH = { ink: 4.2, gold: 2.4, dash: 0.7 };
/** How strongly each part covers what is under it: soft, the road lies behind the show. */
const OPACITY = { ink: 0.55, gold: 0.8, dash: 0.9 };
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

type Rgb = [number, number, number];

/** The color its gold shows over its ink edge and a middling backdrop. */
export function roadTone(gold: Rgb, ink: Rgb): Rgb {
  const over = (top: Rgb, under: Rgb, a: number) =>
    top.map((v, i) => v * a + under[i] * (1 - a)) as Rgb;
  const edge = over(ink, [128, 128, 128], OPACITY.ink);
  return over(gold, edge, OPACITY.gold);
}

/** The road, in a layer over this shot's backdrop. */
export function road(c: Ctx) {
  const { u } = c;
  const line = (
    d: string,
    w: number,
    color: string,
    opacity: number,
    extra = "",
  ) =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w * u}" stroke-linecap="round" opacity="${opacity}" ${extra}/>`;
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
        OPACITY.dash,
        `stroke-dasharray="${mark} ${each - mark}" stroke-dashoffset="${mark / 2}"`,
      );
    });
    return (
      line(d, ROAD_WIDTH.ink, token("ink"), OPACITY.ink) +
      line(d, ROAD_WIDTH.gold, token("gold"), OPACITY.gold) +
      dashes.join("")
    );
  });
  return `<svg width="${c.width * c.count}" height="${c.height}" style="position:absolute;top:0;left:${-c.index * c.width}px;overflow:visible;z-index:1">${body.join("")}</svg>`;
}
