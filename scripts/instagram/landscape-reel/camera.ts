/**
 * The match's camera (README.md here): the previews' director framing
 * everybody who still stands in the part of the picture that Instagram
 * leaves free, slowly, so nobody is lost and nothing swings.
 */
import type { Spot } from "../../app-store/preview/battle-sim";
import {
  direct,
  type DirectorOptions,
  type Shot,
} from "../../app-store/preview/director";
import { WARM_UP } from "../reels-2-0/scene";
import { COVERED, MATCH, WIDE, turned } from "./plan";
import { turnedBy } from "./turn";

/** World units high the whole picture may show, closest and widest. */
const VIEW = { closest: 430, widest: 1220 };
type Framing = { margin: DirectorOptions["margin"]; beyond: number };
/** Room round the fighters, in world units: names and numbers over them; and
 * how far past the court's edge the picture may go. */
const ALL: Framing = { margin: { side: 95, top: 115, bottom: 60 }, beyond: 60 };
/** The upright window cuts a little off the picture's top and foot, and an
 * ultimate's name stands over its caster's. */
const FEW: Framing = {
  margin: { side: 150, top: 200, bottom: 100 },
  beyond: 260,
};

const buttons = turned(COVERED.buttons);
/** The free part of the match's picture, as shares of it. */
const FREE = {
  right: (WIDE.width - COVERED.caption.height - MATCH.x) / MATCH.width,
  top: (buttons.y + buttons.height) / MATCH.height,
};
/** The whole picture, for when the fighters stand too far apart for less. */
const WHOLE = { right: 1, top: 0 };
/** Its framing: more room at the sides, so the slow camera opens in time. */
const APART: Framing = {
  margin: { side: 150, top: 115, bottom: 60 },
  beyond: 60,
};

/** The camera stays on one who falls for this many frames: the blow is seen
 * whole, though the director looks and eases ahead. */
const LINGER = 45;

/**
 * `where`, with each who falls still counted for LINGER frames; the last one
 * to fall, to the end.
 */
export function lingering(where: Spot[][]): Spot[][] {
  const falls = where[0].map((_, seat) => {
    const at = where.findIndex((now) => !now[seat].alive);
    return at < 0 ? Infinity : at;
  });
  const last = Math.max(...falls.filter(isFinite));
  return where.map((now, i) =>
    now.map((spot, seat) => ({
      ...spot,
      alive: i < falls[seat] + LINGER || falls[seat] === last,
    })),
  );
}

/** World units the whole picture shows at its widest. */
const whole = {
  width: (VIEW.widest * MATCH.width) / MATCH.height,
  height: VIEW.widest,
};

/** Each frame's camera on everybody in `where`, kept in `part` of the
 * picture (as shares of it). */
function framed(
  where: Spot[][],
  { margin, beyond }: Framing,
  part = FREE,
): Shot[] {
  const shots = direct(where, {
    view: {
      width: whole.width * part.right,
      height: whole.height * (1 - part.top),
    },
    maxZoom: VIEW.widest / VIEW.closest,
    wholeParty: true,
    margin,
    court: { width: 1600, height: 900, beyond },
  });
  // The part's middle is left of the picture's, and below it.
  return shots.map(({ x, y, z }) => ({
    x: x + (whole.width * (1 - part.right)) / 2 / z,
    y: y - (whole.height * part.top) / 2 / z,
    z,
  }));
}

/** Frames the camera takes to open onto the whole picture, and to close. */
const OPENING = 30;

/** Two cameras in one: `k` of the way from `a` to `b`. */
function between(a: Shot, b: Shot, k: number): Shot {
  const mix = (key: keyof Shot) => a[key] + (b[key] - a[key]) * k;
  return { x: mix("x"), y: mix("y"), z: mix("z") };
}

/**
 * How far each frame needs the whole picture, 0 to 1: not at all while those
 * who stand fit the free part across, wholly once they don't. A fighter
 * under the caption is still seen; one past the picture's edge is not.
 */
export function needsWhole(where: Spot[][]): number[] {
  const room = whole.width * FREE.right - 2 * ALL.margin!.side;
  const apart = where.map((now) => {
    const x = now.filter((spot) => spot.alive).map((spot) => spot.x);
    return Math.max(...x) - Math.min(...x) > room ? 1 : 0;
  });
  const near = (list: number[], i: number) =>
    list.slice(Math.max(0, i - OPENING), i + OPENING + 1);
  const held = apart.map((_, i) => Math.max(...near(apart, i)));
  return held.map((_, i) => {
    const some = near(held, i);
    return some.reduce((sum, k) => sum + k, 0) / some.length;
  });
}

/** The camera on everybody: in the free part, or the whole picture. */
function everybody(where: Spot[][]): Shot[] {
  const free = framed(where, ALL);
  const full = framed(where, APART, WHOLE);
  return needsWhole(where).map((k, i) => between(free[i], full[i], k));
}

/**
 * The film's camera: near the seats it `opensOn` while the window stands
 * upright, then out to all four in one move with the picture's turn.
 */
export function track(where: Spot[][], opensOn: number[]): Shot[] {
  const all = everybody(lingering(where));
  const few = framed(
    where.map((now) => opensOn.map((seat) => now[seat])),
    FEW,
  );
  return all.map((shot, i) => between(few[i], shot, turnedBy(i - WARM_UP)));
}
export const WIDEST = VIEW.widest;
