/**
 * When things happen in a playing panel (motion comic): the camera's move,
 * each actor's entrance and beats, bubbles and lettered sound, and how long
 * the panel wants before Auto turns to the next. Pure, from the panel's
 * data, so the screen, the live rigs and the unit test agree.
 */
import type { AnimationState } from "../../animation/controller";
import type { CameraShot, ComicActor, ComicPanel } from "./comic-types";

/** A panel with no camera of its own pushes in slowly. */
export const DEFAULT_CAMERA: {
  from: CameraShot;
  to: CameraShot;
  ms: number;
} = {
  from: { x: 0, y: 0, zoom: 1.02 },
  to: { x: 0, y: 0, zoom: 1.06 },
  ms: 5000,
};

export const cameraOf = (panel: ComicPanel) => panel.camera ?? DEFAULT_CAMERA;

/**
 * Whether a shot keeps the panel covered: a pan of x percent needs a zoom
 * of at least 1 + 2x/100, or an edge of the picture shows.
 */
export const shotCovers = (s: CameraShot) =>
  s.zoom >= 1 + (2 * Math.max(Math.abs(s.x), Math.abs(s.y))) / 100 - 1e-9;

/** Ease out: quick start, gentle landing. */
export const easeOut = (k: number) =>
  1 - (1 - Math.min(1, Math.max(0, k))) ** 3;

/** How long a line takes to read, ms: a moment, plus time per letter. */
export function readingMs(line: string) {
  let letters = 0;
  for (const c of line) letters += c.charCodeAt(0) >= 0x2e80 ? 2 : 1;
  return 1400 + letters * 45;
}

/**
 * How long the panel plays before Auto goes on: its camera, its actors'
 * entrances and beats, its sounds, and the time to read each bubble from
 * when it pops in. `words` gives a line's words in the player's language.
 */
export function panelMs(panel: ComicPanel, words: (key: string) => string) {
  const ends = [cameraOf(panel).ms * 0.6];
  for (const a of panel.actors) {
    if (a.walkIn) ends.push(a.walkIn.ms + 600);
    if (a.rise) ends.push(a.rise.at + a.rise.ms + 600);
    for (const b of a.beats ?? []) ends.push(b.at + 900);
  }
  for (const s of panel.sounds ?? []) ends.push((s.at ?? 0) + 900);
  for (const b of panel.bubbles ?? [])
    ends.push((b.at ?? 0) + readingMs(words(b.line)));
  if (panel.caption) ends.push(readingMs(words(panel.caption)));
  return Math.max(...ends);
}

/** A loud sound shakes its panel when it lands. */
export const shakeAt = (panel: ComicPanel) =>
  (panel.sounds ?? []).find((s) => s.size === "loud")?.at;

/** Where a live actor is `ms` into its panel. */
export interface ActorFrame {
  /** The move it plays from its pose flags now (idle, wave, victory, walk). */
  held: AnimationState;
  /** A move to trigger now (a beat crossed since the last frame). */
  trigger?: AnimationState;
  /** Offset from where it stands, in parts of the panel's width / its own height. */
  dx: number;
  dy: number;
  alpha: number;
  /** Walking speed (rig units a second): the rig's walk cycle while > 0. */
  speed: number;
}

/** Rig units a second a walk-in plays its walk cycle at. */
const WALK_SPEED = 180;

/**
 * An actor's frame at `ms`, given the frame before at `last` (so each beat
 * triggers once). Before its first beat a triggered pose stands idle.
 */
export function actorFrame(
  a: ComicActor,
  ms: number,
  last: number,
  held: (move: AnimationState) => boolean,
): ActorFrame {
  const beats = a.beats ?? [];
  const base: AnimationState = held(a.pose) ? a.pose : "idle";
  const frame: ActorFrame = { held: base, dx: 0, dy: 0, alpha: 1, speed: 0 };
  // The pose itself, if triggered and given no beat, plays from the start.
  const cues =
    !held(a.pose) && !beats.length ? [{ at: 0, pose: a.pose }] : beats;
  for (const b of cues)
    if (b.at <= ms && b.at > last) frame.trigger = b.pose;
    else if (b.at === 0 && last < 0 && ms >= 0) frame.trigger = b.pose;
  if (a.walkIn && ms < a.walkIn.ms) {
    const k = Math.max(0, ms) / a.walkIn.ms;
    frame.dx = (a.walkIn.from / 100) * (1 - k);
    frame.held = "walk";
    frame.speed = WALK_SPEED;
  }
  if (a.rise) {
    const k = (ms - a.rise.at) / a.rise.ms;
    frame.alpha = Math.min(1, Math.max(0, k * 2));
    frame.dy = 0.6 * (1 - easeOut(k));
  }
  return frame;
}
