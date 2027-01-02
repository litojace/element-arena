/**
 * When things happen in a playing panel (motion comic): the camera's move,
 * each actor's entrance and beats, bubbles and lettered sound, and how long
 * the panel wants before Auto turns to the next. Pure, from the panel's
 * data, so the screen, the live rigs and the unit test agree.
 */
import type { AnimationState } from "../../animation/controller";
import {
  facesOnce,
  isEverydayFace,
  turnedOver,
  type Gaze,
  type ToldFace,
} from "../../art/story-faces";
import type { AnyMood } from "../../creature-design";
import { moodsOf } from "./acting/acts";
import { lidsAt } from "./acting/turn-lids";
import { BACKDROPS } from "./backdrops";
import { panelCaption } from "./comic-caption";
import type {
  ActorLeg,
  CameraShot,
  ComicActor,
  ComicPanel,
  Facing,
  ThingInHand,
} from "./comic-types";
import { CRUMBLES } from "./cast/stone-coat/times";
import { timingEnds, type PictureTiming } from "./timed-picture";
import { pulledAt } from "./pulled";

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

export const cameraOf = (
  panel: ComicPanel,
): NonNullable<ComicPanel["camera"]> => panel.camera ?? DEFAULT_CAMERA;

/**
 * Whether a shot keeps the panel covered: a pan of x percent needs a zoom
 * of at least 1 + 2x/100, or an edge of the picture shows.
 */
export const shotCovers = (s: CameraShot) =>
  s.zoom >= 1 + (2 * Math.max(Math.abs(s.x), Math.abs(s.y))) / 100 - 1e-9;

/**
 * Where a point of the picture (px from the panel's top left, before the
 * camera) shows on a panel of `width` by `height` px at `shot`: the camera
 * zooms about the panel's middle, then slides (story.css, .sc-shot).
 */
export const throughCamera = (
  point: { x: number; y: number },
  { width, height }: { width: number; height: number },
  shot: CameraShot,
) => ({
  x: width / 2 + (point.x - width / 2) * shot.zoom + (shot.x / 100) * width,
  y: height / 2 + (point.y - height / 2) * shot.zoom + (shot.y / 100) * height,
});

/** What a camera shows for as long as it moves, percent of the panel: its left,
 *  its right and its foot. */
export function alwaysSeen({ from, to }: NonNullable<ComicPanel["camera"]>) {
  const shots = [from, to];
  return {
    left: Math.max(0, ...shots.map((s) => 50 - (50 + s.x) / s.zoom)),
    right: Math.min(100, ...shots.map((s) => 50 + (50 - s.x) / s.zoom)),
    foot: Math.max(0, ...shots.map((s) => 50 - (50 - s.y) / s.zoom)),
  };
}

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
  const caption = panelCaption(panel, words);
  if (caption) ends.push((panel.captionAt ?? 0) + readingMs(caption.text));
  for (const { line, at } of panel.captionThen ?? [])
    ends.push(at + readingMs(words(line)));
  return Math.max(...ends);
}

/** The pictures of a panel that may come, move or go: its place's, its props,
 *  its moving water. */
const picturesOf = (panel: ComicPanel): PictureTiming[] => [
  ...Object.values(BACKDROPS[panel.backdrop].layers).flat(),
  ...(panel.props ?? []).filter((p) => "picture" in p),
  ...(panel.waters ?? []),
];

/**
 * How far into its panel it opens, ms: past the way to a touch, when nothing
 * in it moves (`still`); past the touch too, on the note it made, when both
 * were just seen in the fight (`carried`).
 */
export const opensAt = (
  { touch, rings }: ComicPanel,
  { carried, still }: { carried: boolean; still: boolean },
) => {
  const touched = touch?.at ?? 0;
  if (carried) return rings?.at ?? touched;
  return still ? touched : 0;
};

/** When everything in the panel has started and landed (its motion ends). What
 *  anyone acts (ComicActor.acts) holds no page up: it goes on under the words. */
export function motionEnds(panel: ComicPanel) {
  const camera = cameraOf(panel);
  // (A camera that starts late ends late; one that starts at once may
  // drift on under the words.)
  const ends = [panel.ms, camera.at ? camera.at + camera.ms : 0];
  for (const a of panel.actors) {
    if (a.leans) ends.push(a.leans.at + a.leans.ms);
    if (a.changes) ends.push(a.changes.at + a.changes.ms);
    if (a.stone?.wakes !== undefined) ends.push(a.stone.wakes + CRUMBLES.ends);
    for (const s of [
      a.walkIn && { at: 0, ...a.walkIn },
      a.rise,
      a.fall,
      a.comes,
      a.leaves,
      a.looms,
      ...(a.legs ?? []),
    ])
      if (s) ends.push(s.at + s.ms);
    if (a.blinkOff) ends.push(a.blinkOff.at + BLINK_MS);
    for (const t of a.turns ?? []) ends.push(t.at);
    if (a.has) ends.push(a.has.from ?? 0, a.has.until ?? 0);
    if (a.glasses?.at) ends.push(a.glasses.at + GLASSES_MS);
    for (const b of [...(a.beats ?? []), ...(a.holds ?? [])])
      ends.push(b.at + 700);
    for (const at of a.crest?.tugs ?? []) ends.push(at + TUG_MS);
    if (a.rocks) ends.push((a.rocks.at ?? 0) + a.rocks.every * a.rocks.times);
    if (a.charged && a.charged !== "holds")
      ends.push(a.charged.until + CHARGE.goes);
    for (const at of a.pounds ?? []) ends.push(at + POUND.press + POUND.lift);
    for (const l of a.bears?.lifts ?? []) ends.push(l.at + l.ms + BOW_MS);
  }
  for (const p of picturesOf(panel)) ends.push(timingEnds(p));
  for (const s of panel.sounds ?? []) ends.push((s.at ?? 0) + 300);
  for (const b of panel.bubbles ?? [])
    ends.push((b.until ?? b.at ?? 0) + BUBBLE_MS);
  if (panel.caption || panel.nextChapter)
    ends.push((panel.captionAt ?? 0) + 300);
  for (const { at } of panel.captionThen ?? []) ends.push(at + 300);
  return Math.max(...ends);
}

/** How long a bubble takes to come in, ms (story.css; motionEnds). */
const BUBBLE_MS = 340;
/** When the last of the panel's bubbles is up, ms. */
export const bubblesUp = ({ bubbles = [] }: ComicPanel) =>
  Math.max(0, ...bubbles.map((b) => (b.at ?? 0) + BUBBLE_MS));

/** A figure so high up, in its own heights, has a shadow as wide, soft and pale
 *  as one gets; and from so high on a tail's reach is none of it. (As in the
 *  films, where it takes nearly a whole height: our cheers hop a third.) */
const HIGH = 0.5,
  WIDEST = 1.4,
  PALEST = 0.3,
  NO_TAIL = 0.12;

/**
 * What is left of a figure's shadow with it `up` over the ground, in its own
 * heights (on its way through the air, or in a hop), and `alpha` of it
 * showing: how big, how dark, how much of its dark core, and of its reach to a
 * tail. The higher, the wider, the softer, the paler and the rounder. It pales more slowly than the figure
 * fades, or that of an Echo, which is always see-through, is lost on a dark
 * floor.
 */
export function shadeLeft(up: number, alpha: number) {
  const high = Math.min(1, Math.max(0, up) / HIGH);
  return {
    size: 1 + (WIDEST - 1) * high,
    dark: Math.sqrt(alpha) * (1 - (1 - PALEST) * high),
    core: 1 - high,
    tail: 1 - Math.min(1, Math.max(0, up) / NO_TAIL),
  };
}

/** How soon the shadow in a Keeper's own drawing is gone as it leaves the
 *  ground, ms. */
const OFF_GROUND_MS = 130;

/**
 * How much there is at `ms` of the shadow a Keeper's own drawing has under
 * it. One without a shadow where it ends (in the water) has it only while it
 * still stands where it `begins`: on its way over ice and through the air it
 * would hang there, level with its feet (Tidelotl, 25 Dec).
 */
export function ownShadeAt(a: ComicActor, ms: number) {
  if (!a.noShadow) return 1;
  const leaves = a.begins && a.legs?.[0]?.at;
  if (leaves === undefined) return 0;
  return Math.min(1, Math.max(0, 1 - (ms - leaves) / OFF_GROUND_MS));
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
  /** Where its feet stand, in percent of the panel, and its size there beside
   *  its spot's (ComicActor.goesFar). */
  bottom: number;
  size: number;
  /** How high off the ground it is on its way, in percent of the panel. */
  aloft: number;
  /** How much there is of its own drawing's shadow (ownShadeAt). */
  ownShade: number;
  alpha: number;
  facing: Facing;
  /** How far it leans, in degrees, and how far that moves it to the right of
   *  its spot, in its own heights (ComicActor.leans). */
  lean: number;
  aside: number;
  /** Walking speed (rig units a second): the rig's walk cycle while > 0. */
  speed: number;
  /** The ground it has walked away over, its own heights, and its step
   *  (ComicActor.goesFar). */
  treads?: { gone: number; stepMs: number };
  /** The ground it sinks into, percent of the panel (ComicActor.into). */
  ground?: number;
  /** Its face now, if the data gives one (else its pose's own). */
  mood?: AnyMood;
  gaze?: Gaze;
  /** How far its turns leave its eyes open (acting/turn-lids.ts). */
  lids?: number;
  /** Its eyes are closed in sleep. */
  asleep: boolean;
  /** How far it has changed into its next look, 0 to 1 (ComicActor.changes). */
  changed: number;
  /** How far its crest leans now, if the data bends it. */
  crest?: number;
  /** How strongly its tail glows now, 0 to 1 (ComicActor.charged). */
  tailCharge?: number;
  /** How far it rocks on the ground now, degrees (ComicActor.rocks). */
  rocks: number;
  /** How far its arms are held out now, if the data says so. */
  arms?: Arms;
  /** How far its sunglasses have come into view, 0 to 1, if it wears any. */
  worn?: number;
  /** How far down it is, bearing something up, 0 to 1 (ComicActor.bears). */
  bears?: number;
}

/** How long looking up from what it bears, or going back down, takes, ms. */
const BOW_MS = 420;

/** How far down an actor is under what it bears at `ms`, 0 (up) to 1. */
export function bearsAt(a: ComicActor, ms: number): number | undefined {
  if (!a.bears) return undefined;
  let up = 0;
  for (const lift of a.bears.lifts ?? []) {
    const since = (ms - lift.at) / BOW_MS,
      left = (lift.at + lift.ms + BOW_MS - ms) / BOW_MS;
    up = Math.max(up, Math.min(1, since, left));
  }
  return 1 - up * up * (3 - 2 * up);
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

/** How long a tail's glow takes to come and to go, ms, and how much of it is
 *  there at first: it is at its strongest as what it pulls arrives. */
const CHARGE = { comes: 420, goes: 650, from: 0.7, holds: 0.55 } as const;

/** How strongly an actor's tail glows at `ms`, 0 to 1. */
export function chargeAt({ charged }: ComicActor, ms: number) {
  if (!charged) return undefined;
  if (charged === "holds") return CHARGE.holds;
  const { at, until } = charged,
    part = (k: number) => smooth(Math.min(1, Math.max(0, k)));
  return (
    part((ms - at) / CHARGE.comes) *
    (1 - part((ms - until) / CHARGE.goes)) *
    (CHARGE.from + (1 - CHARGE.from) * part((ms - at) / (until - at)))
  );
}
const smooth = (k: number) => k * k * (3 - 2 * k);

/** How far an actor rocks at `ms`, degrees: it comes to rest upright. */
export function rocksAt({ rocks }: ComicActor, ms: number) {
  if (!rocks) return 0;
  const beat = (ms - (rocks.at ?? 0)) / rocks.every;
  if (beat <= 0 || beat >= rocks.times) return 0;
  return rocks.by * Math.sin(beat * 2 * Math.PI) * (1 - beat / rocks.times);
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

/** How long a pair of sunglasses takes to fade in, ms. */
const GLASSES_MS = 260;

/** How far an actor's sunglasses have come into view at `ms`. */
export function wornAt(a: ComicActor, ms: number): number | undefined {
  if (!a.glasses) return undefined;
  const { at } = a.glasses;
  return at === undefined ? 1 : easeInOut((ms - at) / GLASSES_MS);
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
export function moodAt(a: ComicActor, ms: number): AnyMood | undefined {
  let mood = a.mood;
  for (const m of moodsOf(a)) if (m.at <= ms) mood = m.mood;
  return mood;
}

/** Where an actor's eyes look at `ms`, or undefined for where its face does. */
export function gazeAt(a: ComicActor, ms: number): Gaze | undefined {
  let gaze = a.gaze;
  for (const g of a.gazes ?? []) if (g.at <= ms) gaze = g.gaze;
  return gaze;
}

/** The look its rig draws for that: a `mirrored` picture is turned over after
 *  it is drawn, and its eyes with it. */
export const drawnGazeAt = (a: ComicActor, ms: number) =>
  a.mirrored ? turnedOver(gazeAt(a, ms)) : gazeAt(a, ms);

/** Every face an actor has in its panel that not every rig has loaded. */
export function toldFaces(a: ComicActor): ToldFace[] {
  const changes = [...moodsOf(a), ...(a.gazes ?? [])].map(({ at }) => at);
  const faces = [-1, ...changes]
    .map((ms) => ({
      mood: moodAt(a, ms) ?? "normal",
      gaze: drawnGazeAt(a, ms),
    }))
    .filter((face) => !isEverydayFace(face));
  return facesOnce(faces);
}

/** Whether an actor sleeps at `ms`: all along, or since it nodded off. */
export const asleepAt = ({ asleep }: ComicActor, ms: number) =>
  asleep === true || (!!asleep && asleep.at <= ms);

/** The pose an actor holds at `ms`: its last change by then, or its first. */
export function heldAt(a: ComicActor, ms: number): AnimationState {
  let pose = a.pose;
  for (const h of a.holds ?? []) if (h.at <= ms) pose = h.pose;
  return pose;
}

/** Whether a thing is in its hands `ms` into the panel (it may be handed on). */
export const inHand = ({ from = 0, until }: ThingInHand, ms = Infinity) =>
  ms >= from && (until === undefined || ms < until);

/** Which way an actor looks at `ms`: its last turn by then, or its first way. */
export function facingAt(a: ComicActor, ms: number): Facing {
  let facing = a.facing ?? "down";
  for (const t of a.turns ?? []) if (t.at <= ms) facing = t.facing;
  return facing;
}

/** Which way an actor looks once its panel has played (what its still shows). */
export const finalFacing = (a: ComicActor) => facingAt(a, Infinity);

/** How much of an Echo shows: enough to stand there, the wall still through. */
export const ECHO_ALPHA = 0.72;
/** One before a busy wall: more, so the wall's lines don't cross its face. */
export const DENSE_ECHO_ALPHA = 0.9;
/** How much of a copy that is no Echo shows. */
export const COPY_ALPHA = 0.65;
/** How dark a silhouette lies on its wall. */
const SILHOUETTE_ALPHA = 0.66;
/** How much of an actor shows when all of it is there: less of an Echo, a
 *  copy, or a shadow on a wall. (A shape in the night air is as solid as its
 *  crowd, whatever the air.) */
export function ownAlpha(a: ComicActor) {
  if (a.echo) return a.echo === "dense" ? DENSE_ECHO_ALPHA : ECHO_ALPHA;
  if (a.copy) return COPY_ALPHA;
  return a.silhouette && a.haze === undefined ? SILHOUETTE_ALPHA : 1;
}

/** How much of an actor shows at `ms`: it comes, it leaves, it is an Echo. */
export function alphaAt(a: ComicActor, ms: number): number {
  const part = (s: { at: number; ms: number }) =>
    Math.min(1, Math.max(0, (ms - s.at) / s.ms));
  return (
    ownAlpha(a) *
    (a.comes ? part(a.comes) : 1) *
    (a.leaves ? 1 - part(a.leaves) : 1)
  );
}

/** How much of an actor its still shows: how it is once its panel has played.
 *  (Somebody of a layer comes and goes by its picture's own timing.) */
export const stillAlpha = (a: ComicActor): number =>
  alphaAt(
    {
      ...a,
      comes: a.layer ? undefined : a.comes,
      leaves: a.layer ? undefined : a.leaves,
    },
    Infinity,
  );

/** How long a still takes to show, there as its figure lands from a fall, or
 *  gets to its spot from outside the picture, ms. */
const LANDS_IN_STILLS_MS = 200;
const ARRIVES_IN_STILLS_MS = 300;

/** A fade that is over at `end`. */
const fadeTo = (end: number, ms: number) => ({ at: end - ms, ms });

/** How much of a panel a resting camera (1.04 and up) keeps out of sight at
 *  each side, percent. */
const OUT_OF_SIGHT = 2;

/** Whether it starts where nobody sees it: its middle is past a side of the
 *  picture, all of it is over it, or it is down behind a thing. */
function startsUnseen({ spot, walkIn, begins, noShadow }: ComicActor) {
  if (!walkIn && !begins) return false;
  const { x = 0, up = 0 } = begins ?? {};
  const middle = spot.x + x + (walkIn?.from ?? 0);
  return (
    middle <= OUT_OF_SIGHT ||
    middle >= 100 - OUT_OF_SIGHT ||
    spot.bottom + up >= 100 ||
    (noShadow === "behind a thing" && up <= -spot.height)
  );
}

/** When somebody who wasn't there at first is, if it can't walk, climb or drop
 *  in: it fades in where it will stand. */
function showsInPlace(a: ComicActor): { at: number; ms: number } | undefined {
  const { comes, rise, fall } = a;
  if (comes) return comes;
  if (rise) return { at: rise.at, ms: rise.ms / 2 };
  if (fall)
    return fadeTo(fall.at + fall.ms, Math.min(LANDS_IN_STILLS_MS, fall.ms));
  return startsUnseen(a)
    ? fadeTo(arrivesAt(a), ARRIVES_IN_STILLS_MS)
    : undefined;
}

/** When a live figure shows with Reduce motion, if not from the start. */
function showsCalmly(a: ComicActor) {
  const { comes, stillComes } = a;
  if (comes || !stillComes) return showsInPlace(a);
  return stillComes.lowOnly ? undefined : stillComes;
}

/**
 * The one fade a figure's still has while its panel plays in stills (Low
 * graphics), from `there` of it at `at` to how it ends: it comes when its
 * figure would, or goes. (Somebody of a layer fades with its picture.)
 */
export function fadeInStills(
  a: ComicActor,
): { at: number; ms: number; there: number } | undefined {
  if (a.layer) return undefined;
  if (a.leaves?.inStills) {
    const { at, ms } =
      a.leaves.inStills === true ? a.leaves : a.leaves.inStills;
    return { at, ms, there: alphaAt(a, a.leaves.at) };
  }
  const shows = a.stillComes ?? showsInPlace(a);
  return shows && { at: shows.at, ms: shows.ms, there: 0 };
}

/** How long someone takes to walk at its own pace, or to stop: a step. */
const STEP_MS = 260;
/**
 * How much of its way someone on its feet has gone `ms` into the `lasts` it
 * takes: at one pace, but for the step it sets off with and the one it stops
 * with, where the way really starts and stops.
 */
export function strolled(
  ms: number,
  lasts: number,
  { starts, stops }: { starts: boolean; stops: boolean },
) {
  const step = Math.min(STEP_MS, lasts / 2),
    [on, off] = [starts ? step : 0, stops ? step : 0],
    at = Math.min(lasts, Math.max(0, ms)),
    left = lasts - at;
  // The way gone at full pace, less what each slow step lags behind it.
  const lag = (over: number, since: number) =>
    since < over ? since - (since * since) / (2 * over) : over / 2;
  const whole = lasts - on / 2 - off / 2;
  return on && at < on
    ? (at - lag(on, at)) / whole
    : off && left < off
      ? 1 - (left - lag(off, left)) / whole
      : (at - on / 2) / whole;
}

/** Where its legs have taken an actor by `ms`, from its spot, in percent. */
export function wayAt(a: ComicActor, ms: number) {
  const way = {
    x: a.begins?.x ?? 0,
    up: a.begins?.up ?? 0,
    going: undefined as ActorLeg | undefined,
  };
  let leap = 0;
  for (const [i, leg] of (a.legs ?? []).entries()) {
    if (ms < leg.at) break;
    const k = Math.min(1, (ms - leg.at) / leg.ms);
    const { x = 0, up = 0 } = leg.to;
    // On its feet, or on the back of one who is, it goes at one pace
    // (strolled), floating it eases off and in; a leap keeps its pace across.
    const share = onFoot(leg)
      ? strolled(ms - leg.at, leg.ms, {
          starts: !goesOn(a.legs![i - 1], leg),
          stops: !goesOn(leg, a.legs![i + 1]),
        })
      : leg.leap
        ? k
        : k * k * (3 - 2 * k);
    way.x += (x - way.x) * share;
    way.up += (up - way.up) * share;
    leap = 4 * (leg.leap ?? 0) * k * (1 - k);
    way.going = k < 1 ? leg : undefined;
  }
  way.up += leap;
  return way;
}

/** Whether it is walked: by the actor, or by whom it rides. */
const onFoot = (leg?: ActorLeg) => !!leg && !!(leg.gait || leg.rides);
/** Whether one such leg goes straight on into the next. */
const goesOn = (leg?: ActorLeg, next?: ActorLeg) =>
  onFoot(leg) && onFoot(next) && next!.at <= leg!.at + leg!.ms;

/** How far an actor leans at `ms`, in degrees. */
export const leanAt = ({ lean = 0, leans }: ComicActor, ms: number) =>
  leans ? lean * eased(leans, ms) : lean;
/** How far it sways at `ms`, in degrees (ComicActor.sways): it begins gently. */
export function swayAt({ sways }: ComicActor, ms: number) {
  if (!sways || ms <= sways.at) return 0;
  const since = ms - sways.at;
  const begun = Math.min(1, since / (2 * sways.every));
  return sways.by * begun * Math.sin((Math.PI * since) / sways.every);
}

/** How tall, in percent of the panel, a thing is as far off as it is tall:
 *  the painted places' camera (scripts/comic-blender/common/panel_camera.py,
 *  FOCAL over TALL). */
const PANEL_FOCAL = (100 * 2900) / 900;

/**
 * How far down a road an actor has gone by `ms` (ComicActor.goesFar): `gone`
 * over the ground, in its own heights, which makes its size (1 where it set
 * off) and its feet, in percent of the panel. Its steps are all as long, so
 * on the picture each is shorter than the last.
 */
export function farAt({ goesFar, spot }: ComicActor, ms: number) {
  if (!goesFar || ms <= goesFar.at)
    return { gone: 0, size: 1, x: spot.x, bottom: spot.bottom };
  const { at, ms: lasts, pace, eye } = goesFar;
  const ends = { starts: true, stops: false };
  // (Its first step is half as quick: strolled.)
  const all = pace * ((lasts - Math.min(STEP_MS, lasts / 2) / 2) / 1000),
    gone = all * strolled(ms - at, lasts, ends);
  const off = PANEL_FOCAL / spot.height,
    size = off / (off + gone),
    last = off / (off + all),
    along = (1 - size) / (1 - last);
  return {
    gone,
    size,
    bottom: eye - (eye - spot.bottom) * size,
    x: spot.x + (goesFar.x - spot.x) * along,
  };
}

/** When an actor is where it stays, ms: it has walked in, its legs are done. */
export const arrivesAt = (a: ComicActor) =>
  Math.max(
    (a.walkIn?.at ?? 0) + (a.walkIn?.ms ?? 0),
    ...(a.legs ?? []).map((l) => l.at + l.ms),
    a.goesFar ? a.goesFar.at + a.goesFar.ms : 0,
  );

/** An actor's pose once its panel has played (what its still shows). */
export const finalPose = (a: ComicActor) => heldAt(a, Infinity);

/** An actor's face once its panel has played (what its still shows). */
export const finalMood = (a: ComicActor) => moodAt(a, Infinity);
/** Where its eyes look then. */
export const finalGaze = (a: ComicActor) => gazeAt(a, Infinity);

const sine = (degrees: number) => Math.sin((degrees * Math.PI) / 180);

/** How far a change is at `ms`, 0 to 1, eased in and out. */
const eased = (part: { at: number; ms: number }, ms: number) => {
  const k = Math.min(1, Math.max(0, (ms - part.at) / part.ms));
  return k * k * (3 - 2 * k);
};
/** How far an actor has changed into its next look at `ms`. */
export const changedAt = ({ changes }: ComicActor, ms: number) =>
  changes ? eased(changes, ms) : 0;

/** Rig units a second a walk and a run play their cycles at. */
const SPEED = { walk: 180, run: 320 };
/** And someone running flat out, in or away. */
const DASH_SPEED = 420;
/** A blink off: the figure's own fade, and until its stars have landed. */
const BLINK_FADE_MS = 200;
const BLINK_MS = 1500;

/**
 * An actor's frame at `ms`, given the frame before at `last` (so each beat
 * triggers once). Before its first beat a triggered pose stands idle.
 * With Reduce motion (`still`) it still changes pose, as the stages' rigs
 * do, but walks, rises and falls in no steps: it stands at its place, and who
 * comes in from outside, rises or falls fades in there.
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
  const base: AnimationState = a.stays || held(pose) ? pose : "idle";
  const frame: ActorFrame = {
    held: base,
    dx: 0,
    dy: 0,
    bottom: a.spot.bottom,
    size: 1,
    aloft: a.floats ?? 0,
    ownShade: ownShadeAt(a, still ? Infinity : ms),
    alpha: alphaAt(a, ms),
    facing: facingAt(a, ms),
    speed: 0,
    mood: moodAt(a, ms),
    gaze: drawnGazeAt(a, ms),
    lids: lidsAt(a, ms),
    asleep: asleepAt(a, ms),
    changed: changedAt(a, ms),
    lean: leanAt(a, ms),
    aside: 0,
    ground: a.into && ms >= (a.into.at ?? 0) ? a.into.bottom : undefined,
    crest: still ? a.crest?.lean : crestAt(a, ms),
    tailCharge: chargeAt(a, ms),
    rocks: still ? 0 : rocksAt(a, ms),
    arms: armsAt(a, ms, still),
    worn: wornAt(a, ms),
    bears: bearsAt(a, still ? Infinity : ms),
  };
  // The pose itself, if triggered and given no beat, plays from the start.
  const cues =
    !a.stays && !held(a.pose) && !beats.length
      ? [{ at: 0, pose: a.pose }]
      : beats;
  for (const b of cues)
    if (b.at <= ms && b.at > last) frame.trigger = b.pose;
    else if (b.at === 0 && last < 0 && ms >= 0) frame.trigger = b.pose;
  frame.aside = (a.leans?.about ?? 0) * (sine(a.lean ?? 0) - sine(frame.lean));
  if (still) {
    // (`comes` is in its alpha already.)
    const shows = a.comes ? undefined : showsCalmly(a);
    if (shows)
      frame.alpha *= Math.min(1, Math.max(0, (ms - shows.at) / shows.ms));
    return frame;
  }
  frame.lean += swayAt(a, ms);
  if (a.walkIn) {
    const { from, at = 0, how = "walk" } = a.walkIn;
    const k = (ms - at) / a.walkIn.ms;
    // (It comes from out of the picture, walking already.)
    const left =
      how === "pulled"
        ? pulledAt(ms - at, a.walkIn.ms)
        : 1 - strolled(ms - at, a.walkIn.ms, { starts: false, stops: true });
    if (left) frame.dx = (from / 100) * left;
    if (k >= 0 && k < 1 && how !== "pulled") {
      frame.held = how;
      frame.speed = how === "run" ? DASH_SPEED : SPEED.walk;
    }
  }
  if (a.goesFar) {
    const { at, ms: lasts } = a.goesFar;
    const far = farAt(a, ms);
    frame.size = far.size;
    frame.bottom = far.bottom;
    frame.dx += (far.x - a.spot.x) / 100;
    if (ms >= at && ms < at + lasts) {
      frame.held = "walk";
      frame.speed = SPEED.walk;
      frame.treads = { gone: far.gone, stepMs: a.goesFar.stepMs };
    }
  }
  if (a.legs || a.begins) {
    const way = wayAt(a, ms);
    frame.dx += way.x / 100;
    frame.dy -= way.up / a.spot.height;
    frame.aloft += way.up;
    const gait = way.going?.gait;
    if (gait) {
      frame.held = gait;
      frame.speed = SPEED[gait];
    }
  }
  if (a.rise) {
    const k = (ms - a.rise.at) / a.rise.ms;
    frame.alpha *= Math.min(1, Math.max(0, k * 2));
    frame.dy += 0.6 * (1 - easeOut(k));
  }
  if (a.fall) {
    const k = Math.min(1, Math.max(0, (ms - a.fall.at) / a.fall.ms));
    // From just over the panel's top, as a thing falls: slowly, then fast.
    const high = (100 - a.spot.bottom) * (1 - k * k);
    frame.dy -= high / a.spot.height;
    frame.aloft += high;
    frame.alpha = ms < a.fall.at ? 0 : 1;
  }
  if (a.pounds) {
    const { up } = poundAt(a, ms);
    frame.dy -= up;
    frame.aloft += up * a.spot.height;
  }
  if (a.blinkOff)
    frame.alpha = Math.max(
      0,
      1 - Math.max(0, ms - a.blinkOff.at) / BLINK_FADE_MS,
    );
  return frame;
}
