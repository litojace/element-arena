/**
 * A moment Reel's camera (README.md here): both fighters always in the
 * picture, clear of the words at its top and of Instagram's own at its foot,
 * from wide to steadily closer over the film. It knows the whole take, so it
 * moves before the fight does.
 */
import type { Spot } from "../../app-store/preview/battle-sim";
import type { Shot } from "../../app-store/preview/director";
import { ROOM, holds } from "../../pvp-video/moments/portrait";
import { FPS, PICTURE } from "./plan";
import type { Reel } from "./reel";

/** The middle of the part they stay in, px down, unless the Reel says. */
const FREE_MIDDLE = 1040;
/** The painted world, top and foot, in world units (arena-courts.ts): past it
 * there is nothing to see. */
const WORLD = { top: -280, bottom: 1180 };
/** Under the end card they stand this much lower (px), clear of its badge, and
 * get there in this long (s). */
const END_LOWER = 230;
const END_MOVES = 0.8;
/** Seconds each way the camera's place and its width are averaged over. */
const MOVES = 0.3;
const ZOOMS = 0.3;
/** Kept each side of a fighter's middle (px): half its name, which never
 * shrinks, and a little air. */
const NAME = 110;
/** Seconds a lean takes to come and to go. */
const LEANS = 0.6;

const near = (list: number[], i: number, n: number) =>
  list.slice(Math.max(0, i - n), i + n + 1);

/** A cosine-weighted average over `seconds` each way. */
function smooth(list: number[], seconds: number) {
  const n = Math.round(seconds * FPS);
  return list.map((_, i) => {
    let sum = 0,
      weight = 0;
    for (let k = -n; k <= n; k++) {
      const w = 1 + Math.cos((Math.PI * k) / (n + 1));
      sum += w * list[Math.max(0, Math.min(list.length - 1, i + k))];
      weight += w;
    }
    return sum / weight;
  });
}

/**
 * The camera over one unbroken stretch, a frame each; `z` is against a view
 * as wide as `whole` world units.
 */
export function track(
  where: Spot[][],
  { wide, close, middle = FREE_MIDDLE }: Reel["camera"],
  whole: number,
): Shot[] {
  const raw = where.map(holds);
  const x = smooth(
    raw.map((r) => r.x),
    MOVES,
  );
  const y = smooth(
    raw.map((r) => r.y),
    MOVES,
  );
  // From where the camera really is: on a dash it comes a moment late.
  const least = raw.map((r, i) => {
    const aside = Math.max(...where[i].map((s) => Math.abs(s.x - x[i])));
    return Math.max(
      r.wide,
      2 * (aside + ROOM.side),
      (2 * aside) / (1 - (2 * NAME) / PICTURE.width),
    );
  });
  // As far as the average reaches, so it never falls below what is needed.
  const look = Math.round(ZOOMS * FPS);
  const widths = smooth(
    raw.map((_, i) =>
      Math.max(
        wide + (close - wide) * (i / Math.max(1, raw.length - 1)),
        ...near(least, i, look),
      ),
    ),
    ZOOMS,
  );
  return widths.map((w, i) => {
    const scale = w / PICTURE.width;
    const half = (PICTURE.height * scale) / 2;
    const centre = y[i] - (middle - PICTURE.height / 2) * scale;
    return {
      x: x[i],
      y: Math.max(WORLD.top + half, Math.min(WORLD.bottom - half, centre)),
      z: whole / w,
    };
  });
}

/**
 * The camera for a whole take: each stretch the Reel plays (`runs`, in frames
 * after `lead` warm-up ones) framed on its own, so nothing the Reel leaves out
 * pulls it wide; what is not shown holds the nearest shot.
 */
export function filmed(
  where: Spot[][],
  lead: number,
  runs: [from: number, to: number][],
  { wide, close, middle = FREE_MIDDLE }: Reel["camera"],
  whole: number,
): Shot[] {
  const shown = runs.reduce((sum, [from, to]) => sum + to - from, 0);
  const shots: Shot[] = [];
  let done = 0;
  const widthAt = (frames: number) => wide + (close - wide) * (frames / shown);
  for (const [i, [from, to]] of runs.entries()) {
    const run = track(
      where.slice(lead + from, lead + to),
      {
        wide: widthAt(done),
        close: widthAt((done += to - from)),
        middle,
      },
      whole,
    );
    while (shots.length < lead + from) shots.push(shots.at(-1) ?? run[0]);
    if (run.length !== to - from)
      throw new Error(`camera: run ${i} (${from} to ${to}) is past the film`);
    shots.push(...run);
  }
  while (shots.length < where.length) shots.push(shots.at(-1)!);
  return shots;
}

/** 0 to 1, soft at both ends. */
export const eased = (t: number) => {
  const k = Math.max(0, Math.min(1, t));
  return k * k * (3 - 2 * k);
};

/** The same camera, its fighters let down before the end card comes at frame
 * `card`, so nothing of it lies over a face: as far as the painted world goes. */
export function underEndCard(shots: Shot[], card: number, whole: number) {
  const from = card - END_MOVES * FPS;
  return shots.map((shot, f): Shot => {
    const scale = whole / shot.z / PICTURE.width;
    const highest = WORLD.top + (PICTURE.height * scale) / 2;
    const down = END_LOWER * eased((f - from) / (END_MOVES * FPS));
    const lower = shot.y - down * scale;
    return { ...shot, y: Math.max(Math.min(highest, shot.y), lower) };
  });
}

/** The same camera, looking `px` further right (left below 0) and `down` px
 * further up, which lets the fighters down, from frame `from` to `to`. */
export function leaning(
  shots: Shot[],
  { from, to, px = 0, down = 0 }: NonNullable<Reel["lean"]>,
  whole: number,
) {
  const n = LEANS * FPS;
  return shots.map((shot, f): Shot => {
    const k = Math.min(eased((f - from) / n + 1), eased((to - f) / n + 1));
    const scale = whole / shot.z / PICTURE.width;
    return {
      ...shot,
      x: shot.x + px * k * scale,
      y: shot.y - down * k * scale,
    };
  });
}

/** Where a spot of the court is in the picture (px). */
export function inPicture(
  spot: { x: number; y: number },
  shot: Shot,
  whole: number,
) {
  const scale = (PICTURE.width * shot.z) / whole;
  return {
    x: PICTURE.width / 2 + (spot.x - shot.x) * scale,
    y: PICTURE.height / 2 + (spot.y - shot.y) * scale,
  };
}
