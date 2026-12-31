/**
 * The Reel's camera, for each frame of a take. It closes slowly on the downed
 * friend with the Echoes round them, opens for the blow that finishes the
 * fight, then pushes in on the friends and the High Five. It knows the
 * whole take, so it moves before the fight does, and never turns sharply.
 */
import type { Spot } from "../../app-store/preview/battle-sim";

/** Centre in world units; z multiplies the court-wide view (1600 units). */
export type Cam = { x: number; y: number; z: number };

const COURT = 1600;
/** The painted court and its wall, top to bottom. */
const TOP = 0,
  BOTTOM = 1040;
/** The frame's height for its width (1080 x 1920). */
const TALL = 1920 / 1080;
const FPS = 30;
/** World units across the frame, in the order of the film: the two friends
 * close, then room for the Echoes before one of them falls, the slow push
 * toward the downed friend (from, to), the finishing blow, the High Five
 * (close enough that the floor's number is below the picture), the end card
 * (the friends cheer in the top third, clear of it). */
const OPENING = 250;
const FALLEN = 500;
/** The night sky the game draws over the wall, in the opening only: the
 * friends stand by the wall, and an app's top bar would cover their names. */
const SKY = 38;
const PUSH_FROM = 500,
  PUSH_TO = 442;
const BLOW = 580;
const PAWS_AT = 240;
const CARD = 535;
/** Seconds the last two moves take. */
const PUSH_IN = 1.9,
  OUT = 1.1;
/** World units a second the frame keeps closing by after a move, so the
 * picture never stands while the friends hold their last pose. */
const DRIFT = 2.5;
/** Room each side of a fighter for its body, name and health bar. */
const SIDE = 62;
/** From the winner to the far edge of the High Five (its paws meet a step
 * out from it, skins/signature/high-five.ts). */
const PAWS = 125;
/** Seconds the camera averages over, each way. */
const SMOOTH = 0.7;
/** The same for keeping you in the picture, and your room at its edge. */
const SMOOTH_ROOM = 0.35;
const EDGE = 40;
/** The same for the close opening. */
const SMOOTH_NEAR = 0.25;
const FRIENDS = ["me", "p2"];

function smooth(list: number[], seconds = SMOOTH) {
  const n = Math.round(seconds * FPS);
  return list.map((_, i) => {
    let sum = 0,
      weight = 0;
    for (let k = -n; k <= n; k++) {
      const j = Math.max(0, Math.min(list.length - 1, i + k));
      const w = 1 + Math.cos((Math.PI * k) / (n + 1));
      sum += list[j] * w;
      weight += w;
    }
    return sum / weight;
  });
}

const ease = (t: number) => {
  const k = Math.max(0, Math.min(1, t));
  return k * k * (3 - 2 * k);
};
const between = (i: number, from: number, to: number) =>
  (i - from) / (to - from);

/** The film's moments, in frames of the take. */
export type Moments = {
  /** The camera pulls back, to be still when the friend goes down. */
  open: { from: number; to: number };
  /** The friend goes down: the picture is on them. */
  fall: { from: number; to: number };
  /** The slow push toward the downed friend. */
  push: { from: number; to: number };
  /** The friends finish the Echoes, seen round `x`. */
  blow: { from: number; to: number; x: number };
  /** The climb is won: the winners' victory plays from here. */
  won: number;
  /** The camera leaves for the end card. */
  card: number;
};

/** The lowest value within the smoothing's reach (`seconds`): smoothed, it never
 * passes the list it came from. */
const lowest = (list: number[], seconds: number) => {
  const n = Math.round(seconds * FPS);
  return list.map((_, i) =>
    Math.min(...list.slice(Math.max(0, i - n), i + n + 1)),
  );
};

export function camera(frames: Spot[][], at: Moments): Cam[] {
  const opened = (i: number) => ease(between(i, at.open.from, at.open.to));
  const w = smooth(
    frames.map((_, i) => {
      if (i >= at.blow.to) {
        const close = at.won + PUSH_IN * FPS;
        return (
          BLOW +
          (PAWS_AT - BLOW) * ease(between(i, at.blow.to, close)) +
          (CARD - PAWS_AT) * ease((i - at.card) / (OUT * FPS)) -
          (DRIFT * Math.max(0, i - close)) / FPS
        );
      }
      if (i >= at.blow.from) return BLOW;
      if (i < at.fall.to)
        return (
          // By the same share each moment, so the pull back looks steady.
          OPENING * (FALLEN / OPENING) ** opened(i)
        );
      return (
        PUSH_FROM +
        (PUSH_TO - PUSH_FROM) *
          Math.max(0, Math.min(1, between(i, at.push.from, at.push.to)))
      );
    }),
  );
  const raw = frames.map((spots, i) => {
    const friends = spots.filter((s) => FRIENDS.includes(s.id));
    const me = friends.find((s) => s.id === "me")!;
    const all = spots.filter((s) => s.alive || FRIENDS.includes(s.id));
    let x0 = Math.min(...friends.map((s) => s.x)) - SIDE,
      x1 = Math.max(...friends.map((s) => s.x)) + SIDE;
    const y = friends.reduce((n, s) => n + s.y, 0) / friends.length;
    const half = (w[i] * TALL) / 2;
    if (i >= at.won)
      return { x: (x0 + Math.max(x1, me.x + PAWS)) / 2, y: TOP + half };
    if (i >= at.blow.from && i <= at.blow.to)
      return { x: at.blow.x, y: BOTTOM };
    const mate = friends.find((s) => s.id !== "me")!;
    if (i < at.fall.from) return { x: (x0 + x1) / 2, y };
    if (i < at.fall.to) return { x: mate.x, y: mate.y };
    // The friends first, then the Echoes the picture has room for.
    for (const f of all.sort(
      (a, b) => Math.abs(a.x - me.x) - Math.abs(b.x - me.x),
    )) {
      const [a, b] = [Math.min(x0, f.x - SIDE), Math.max(x1, f.x + SIDE)];
      if (b - a <= w[i] + SIDE) [x0, x1] = [a, b];
    }
    return { x: (x0 + x1) / 2, y };
  });
  // The one you are stays whole at the left edge, name and all.
  const room = smooth(
    lowest(
      frames.map(
        (spots, i) => spots.find((s) => s.id === "me")!.x - EDGE + w[i] / 2,
      ),
      SMOOTH_ROOM,
    ),
    SMOOTH_ROOM,
  );
  const top = smooth(frames.map((_, i) => TOP - SKY * (1 - opened(i))));
  const far = smooth(raw.map((r) => r.x));
  // Close on the friends as they run, the camera keeps up with them.
  const near = smooth(
    raw.map((r) => r.x),
    SMOOTH_NEAR,
  );
  const x = far.map(
    (v, i) => near[i] + (Math.min(v, room[i]) - near[i]) * opened(i),
  );
  const y = smooth(raw.map((r) => r.y));
  return raw.map((_, i) => {
    const half = (w[i] * TALL) / 2;
    return {
      x: x[i],
      y: Math.max(top[i] + half, Math.min(BOTTOM - half, y[i])),
      z: COURT / w[i],
    };
  });
}

/** For each frame, the fighters an edge of the picture cuts through. */
export function cutThrough(frames: Spot[][], cams: Cam[]) {
  const BODY = 30;
  return frames.map((spots, i) => {
    const half = COURT / cams[i].z / 2;
    return spots
      .filter((s) => {
        const past = Math.abs(s.x - cams[i].x) + BODY - half;
        const inView = Math.abs(s.y - cams[i].y) < half * TALL;
        // The friends may never leave; an Echo may be wholly out.
        return (
          s.alive !== false &&
          inView &&
          past > 0 &&
          (past < 2 * BODY || FRIENDS.includes(s.id))
        );
      })
      .map((s) => s.id);
  });
}
