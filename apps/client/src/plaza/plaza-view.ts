import { bossView, type BossView } from "../boss-facing";

/**
 * Which way a fighter in the Plaza shows itself: its face walking down the
 * screen, its back walking up, its side walking across (owner, 1 Dec). The
 * art is the battle's own turnaround (creature-design.ts draws every
 * champion and skin from the front, back and left); the Plaza mirrors the
 * left view for the right, as it always mirrored the front by `face`.
 *
 * Only how someone moves decides it, on each player's own screen, so the
 * server and older apps see nothing new. Standing still for a moment turns
 * the fighter back to the camera, so people talking, posing for a photo,
 * fishing or high-fiving show their faces as before.
 */
export type PlazaView = "down" | "up" | "left";

/** Slower than this (px/s) counts as standing: interpolation's drift and
 * the last steps of a stop don't turn anyone (walking is PLAZA.speed, 240). */
export const PLAZA_VIEW_MOVING = 40;
/** Seconds standing still before a fighter faces the camera again. */
export const PLAZA_VIEW_SETTLE = 0.6;
/** Seconds a new heading must wait after the last turn (no flicker). */
export const PLAZA_VIEW_TURN = 0.12;

export interface PlazaViewState {
  vx?: number;
  vy?: number;
  /** The heading shown (screen-space, like a raid boss's). */
  heading?: BossView;
  /** Seconds since the last turn, and standing still. */
  turnT?: number;
  stillT?: number;
}

/**
 * Advance one body's heading by `dt` seconds of its velocity. `hold` keeps
 * it facing the camera (a paired emote, a dance: art made for the front).
 */
export function stepPlazaView(
  b: PlazaViewState,
  dt: number,
  hold = false,
  turn = PLAZA_VIEW_TURN,
): PlazaView {
  b.turnT = (b.turnT ?? 0) + dt;
  const vx = b.vx ?? 0,
    vy = b.vy ?? 0;
  if (hold) {
    b.heading = "front";
    b.stillT = PLAZA_VIEW_SETTLE;
  } else if (Math.hypot(vx, vy) >= PLAZA_VIEW_MOVING) {
    b.stillT = 0;
    const next = bossView(vx, vy, b.heading);
    if (next !== b.heading && b.turnT >= turn) {
      b.heading = next;
      b.turnT = 0;
    }
  } else {
    b.stillT = (b.stillT ?? 0) + dt;
    if (b.stillT >= PLAZA_VIEW_SETTLE) b.heading = "front";
  }
  return plazaView(b.heading);
}

export interface BotViewState extends PlazaViewState {
  face?: number;
  way?: { vx: number; vy: number };
}
/** … and for a pitch bot, who changes its mind sooner than people do. */
export const BOT_VIEW_TURN = 0.35;
/** Its way, over about so long (s): a step aside is no new heading. */
export const BOT_VIEW_EASE = 0.2;

/**
 * A pitch bot's: it looks where it is drawn going, left or right as well.
 * (Its `face` in the news is a network trip behind the place it is drawn at,
 * and changed with every step aside: it looked the other way and back while
 * walking on.)
 */
export function stepBotView(
  b: BotViewState,
  dt: number,
  hold = false,
): PlazaView {
  const k = 1 - Math.exp(-dt / BOT_VIEW_EASE),
    way = (b.way ??= { vx: 0, vy: 0 });
  way.vx += ((b.vx ?? 0) - way.vx) * k;
  way.vy += ((b.vy ?? 0) - way.vy) * k;
  const seen: PlazaViewState = { ...b, ...way },
    view = stepPlazaView(seen, dt, hold, BOT_VIEW_TURN);
  b.heading = seen.heading;
  b.turnT = seen.turnT;
  b.stillT = seen.stillT;
  if (b.heading === "left") b.face = -1;
  else if (b.heading === "right") b.face = 1;
  return view;
}

/** The art a heading shows: both sides are the left view, mirrored by face. */
export function plazaView(heading: BossView | undefined): PlazaView {
  return heading === "back"
    ? "up"
    : heading === "left" || heading === "right"
      ? "left"
      : "down";
}

/**
 * The view a fighter really shows this frame: the one it turned to once
 * that view's own picture or walking rig is drawn (`ownDrawn`), the front
 * until then (a turned view's art is made on first use, plaza-scene.ts).
 */
export function shownView(
  view: PlazaView | undefined,
  ownDrawn: boolean,
): PlazaView {
  return view && view !== "down" && ownDrawn ? view : "down";
}

/**
 * Which way a fighter is drawn: art faces left (-1) and is mirrored to face
 * right (1). A back is the same either way, so one with a number on it is
 * never mirrored: the number would read backwards.
 */
export function drawnFace(
  shown: PlazaView | undefined,
  face: number,
  numbered: boolean,
) {
  return numbered && shown === "up" ? -1 : face;
}

/**
 * The facing angle a fighter's skin effects take in the Plaza (the battle
 * rig's convention: x across the screen, y toward the camera): the view the
 * Plaza draws, so effects agree with the art. A side view looks the way its
 * `face` mirrors it (1 right). Standing still shows the front, and its
 * effects are the front's (owner, 15 Dec: a Goldmend's halo stood edge-on
 * beside a fighter facing the camera, from an angle of 0 or π).
 */
export function plazaFxAngle(view: PlazaView, face: number) {
  return view === "down"
    ? Math.PI / 2
    : view === "up"
      ? -Math.PI / 2
      : face > 0
        ? 0
        : Math.PI;
}
