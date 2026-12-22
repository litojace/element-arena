/**
 * When things happen in a playing panel (motion comic): the camera's move,
 * each actor's entrance and beats, bubbles and lettered sound, and how long
 * the panel wants before Auto turns to the next. Pure, from the panel's
 * data, so the screen, the live rigs and the unit test agree.
 */
import type { AnimationState } from "../../animation/controller";
import type { Mood } from "../../creature-design";
import type { CameraShot, ComicActor, ComicPanel } from "./comic-types";

/** A panel with no camera of its own pushes in slowly. */
export const DEFAULT_CAMERA: {
  from: CameraShot;
  to: CameraShot;
  ms: number;
  at?: number;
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

/** Ease in and out: gentle at both ends. */
export const easeInOut = (k: number) => {
  const t = Math.min(1, Math.max(0, k));
  return t * t * (3 - 2 * t);
};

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
 * How long the panel plays before Auto goes on: its own duration, or longer
 * if a bubble needs more time to be read from when it pops in. `words`
 * gives a line's words in the player's language.
 */
export function panelMs(panel: ComicPanel, words: (key: string) => string) {
  const ends = [panel.ms];
  for (const b of panel.bubbles ?? [])
    ends.push((b.at ?? 0) + readingMs(words(b.line)));
  if (panel.caption)
    ends.push((panel.captionAt ?? 0) + readingMs(words(panel.caption)));
  return Math.max(...ends);
}

/** When everything in the panel has started and landed (its motion ends). */
export function motionEnds(panel: ComicPanel) {
  const camera = cameraOf(panel);
  // (A camera that starts late ends late; one that starts at once may
  // drift on under the words.)
  const ends = [panel.ms, camera.at ? camera.at + camera.ms : 0];
  for (const a of panel.actors) {
    if (a.walkIn) ends.push(a.walkIn.ms);
    if (a.rise) ends.push(a.rise.at + a.rise.ms);
    if (a.fall) ends.push(a.fall.at + a.fall.ms);
    if (a.blinkOff) ends.push(a.blinkOff.at + BLINK_MS);
    for (const b of [...(a.beats ?? []), ...(a.holds ?? [])])
      ends.push(b.at + 700);
    for (const at of a.crest?.tugs ?? []) ends.push(at + TUG_MS);
    for (const at of a.pounds ?? []) ends.push(at + POUND.press + POUND.lift);
  }
  for (const s of panel.sounds ?? []) ends.push((s.at ?? 0) + 300);
  for (const b of panel.bubbles ?? []) ends.push((b.at ?? 0) + 340);
  if (panel.caption) ends.push((panel.captionAt ?? 0) + 300);
  return Math.max(...ends);
}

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
  /** Its face now, if the data gives one (else its pose's own). */
  mood?: Mood;
  /** How far its crest leans now, if the data bends it. */
  crest?: number;
  /** How far its arms are held out now, if the data says so. */
  arms?: Arms;
}

/** How long a tug of a crest lasts, ms, and how far it goes, of its lean. */
const TUG_MS = 420;
const TUG = 0.5;

/** How far an actor's crest leans at `ms`: its lean, further in each tug. */
export function crestAt(a: ComicActor, ms: number): number | undefined {
  if (!a.crest) return undefined;
  let k = 1;
  for (const at of a.crest.tugs ?? [])
    if (ms > at && ms < at + TUG_MS)
      k += TUG * Math.sin(((ms - at) / TUG_MS) * Math.PI);
  return a.crest.lean * k;
}

/** How far each arm swings out over its pose, radians (AnimationPose). */
export interface Arms {
  near: number;
  free: number;
}

type Reach = NonNullable<ComicActor["reach"]>;
/** An actor's arms once its panel is over: out, if nothing takes them back. */
export function armsAtRest(a: ComicActor): Arms | undefined {
  if (!a.reach || a.reach.until !== undefined) return undefined;
  const { by, free } = a.reach;
  return free ? { near: 0, free: by } : { near: by, free: 0 };
}

/** How long an arm takes to swing out, and back, ms. */
const REACH_MS = 600;

/** How far an arm is held out at `ms`. */
function reachAt(reach: Reach, ms: number): number {
  const { by, at, until } = reach;
  const out = easeInOut((ms - at) / REACH_MS);
  const back =
    until === undefined ? 0 : easeInOut((ms - until + REACH_MS) / REACH_MS);
  return by * (out - back);
}

/** How far an actor's arms are held out at `ms`. */
function armsAt(a: ComicActor, ms: number, still: boolean): Arms | undefined {
  if (still || !(a.reach || a.pounds)) return armsAtRest(a);
  const out = a.reach ? reachAt(a.reach, ms) : 0;
  const mallet = poundAt(a, ms).arm;
  return a.reach?.free
    ? { near: mallet, free: out }
    : { near: mallet + out, free: 0 };
}

/** A blow of a mallet: raised, brought down, held in the dough, lifted, ms. */
const POUND = { raise: 340, strike: 110, press: 130, lift: 320 } as const;
/** The arm's turns, radians: up beside its head, and level at its side. */
const MALLET = { up: -0.32, down: 1.27 } as const;
/** How high it hops with a blow, of its own height. */
const POUND_HOP = 0.13;

/** How far an actor's mallet arm turns, and how high it is off its feet. */
export function poundAt(
  a: ComicActor,
  ms: number,
): { arm: number; up: number } {
  for (const hit of a.pounds ?? []) {
    const raised = hit - POUND.strike,
      pressed = hit + POUND.press;
    if (ms <= raised - POUND.raise || ms >= pressed + POUND.lift) continue;
    if (ms < raised) {
      const k = easeInOut((ms - raised + POUND.raise) / POUND.raise);
      return { arm: MALLET.up * k, up: POUND_HOP * k };
    }
    if (ms < hit) {
      const k = ((ms - raised) / POUND.strike) ** 2;
      return {
        arm: MALLET.up + (MALLET.down - MALLET.up) * k,
        up: POUND_HOP * (1 - k),
      };
    }
    return {
      arm: MALLET.down * (1 - easeInOut((ms - pressed) / POUND.lift)),
      up: 0,
    };
  }
  return { arm: 0, up: 0 };
}

/** An actor's face at `ms`: its last mood change by then, or its first mood. */
export function moodAt(a: ComicActor, ms: number): Mood | undefined {
  let mood = a.mood;
  for (const m of a.moods ?? []) if (m.at <= ms) mood = m.mood;
  return mood;
}

/** The pose an actor holds at `ms`: its last change by then, or its first. */
export function heldAt(a: ComicActor, ms: number): AnimationState {
  let pose = a.pose;
  for (const h of a.holds ?? []) if (h.at <= ms) pose = h.pose;
  return pose;
}

/** An actor's pose once its panel has played (what its still shows). */
export const finalPose = (a: ComicActor) => heldAt(a, Infinity);

/** An actor's face once its panel has played (what its still shows). */
export const finalMood = (a: ComicActor) => moodAt(a, Infinity);

/** Rig units a second a walk-in plays its walk cycle at. */
const WALK_SPEED = 180;
/** A blink off: the figure's own fade, and until its stars have landed. */
const BLINK_FADE_MS = 200;
const BLINK_MS = 1500;

/**
 * An actor's frame at `ms`, given the frame before at `last` (so each beat
 * triggers once). Before its first beat a triggered pose stands idle.
 * With Reduce motion (`still`) it still changes pose, as the stages' rigs
 * do, but walks, rises and falls in no steps: it stands at its place, and a
 * rise or a fall is a cut.
 */
export function actorFrame(
  a: ComicActor,
  ms: number,
  last: number,
  held: (move: AnimationState) => boolean,
  still = false,
): ActorFrame {
  const beats = a.beats ?? [];
  const pose = heldAt(a, ms);
  const base: AnimationState = held(pose) ? pose : "idle";
  const frame: ActorFrame = {
    held: base,
    dx: 0,
    dy: 0,
    alpha: 1,
    speed: 0,
    mood: moodAt(a, ms),
    crest: still ? a.crest?.lean : crestAt(a, ms),
    arms: armsAt(a, ms, still),
  };
  // The pose itself, if triggered and given no beat, plays from the start.
  const cues =
    !held(a.pose) && !beats.length ? [{ at: 0, pose: a.pose }] : beats;
  for (const b of cues)
    if (b.at <= ms && b.at > last) frame.trigger = b.pose;
    else if (b.at === 0 && last < 0 && ms >= 0) frame.trigger = b.pose;
  if (still) {
    const enters = a.rise?.at ?? (a.fall ? a.fall.at + a.fall.ms : 0);
    if (enters) frame.alpha = ms >= enters ? 1 : 0;
    return frame;
  }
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
  if (a.fall) {
    const k = Math.min(1, Math.max(0, (ms - a.fall.at) / a.fall.ms));
    // From just over the panel's top, as a thing falls: slowly, then fast.
    const high = (100 - a.spot.bottom) / a.spot.height;
    frame.dy = -high * (1 - k * k);
    frame.alpha = ms < a.fall.at ? 0 : 1;
  }
  if (a.pounds) {
    frame.dy -= poundAt(a, ms).up;
  }
  if (a.blinkOff)
    frame.alpha = Math.max(
      0,
      1 - Math.max(0, ms - a.blinkOff.at) / BLINK_FADE_MS,
    );
  return frame;
}
