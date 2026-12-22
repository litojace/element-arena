/**
 * A comic's cast as pictures: each champion is the game's own rig
 * (animation/rig.ts) in its own pose, held still, in the skin it wears
 * ("you" is your champion in your skin). What a pose is, how it is held
 * still and how its picture is cut out of the rig game's canvas
 * (comic-rig-game.ts draws them all in one frame, once, when the comic
 * opens). The panels show these canvases; a panel that plays shows its
 * live rigs instead (comic-live.ts).
 */
import { CHARACTERS } from "@arena/shared";
import type { AnimationPose, AnimationState } from "../../animation/controller";
import type { Mood, SkinLook } from "../../creature-design";
import { isGuest, type ComicSpeaker } from "./cast";
import type { ComicRig } from "./cast/guest";

/** One pose to paint: who, in which look, how far into which move. */
export interface PoseOrder {
  who: ComicSpeaker;
  skin: SkinLook | null;
  pose: AnimationState;
  at: number;
  facing: "down" | "left" | "right" | "up";
  shell: boolean;
  /** How brightly its lights burn (ComicActor.light). */
  light?: number;
  /** Leaning, in degrees (ComicActor.lean). */
  lean?: number;
  /** Turned into its next look (ComicActor.turns), as the still shows it. */
  turned?: boolean;
  /** Its face at the panel's end (the still's), if not its pose's own. */
  mood?: Mood;
}

/** The same pose is painted once, however many panels show it. */
export const poseKey = (p: PoseOrder) =>
  [
    p.who,
    p.skin?.skin ?? "",
    p.skin?.stage ?? 0,
    p.pose,
    p.at,
    p.facing,
    p.shell ? "shell" : "",
    p.light ?? "",
    p.lean ?? "",
    p.turned ? "turned" : "",
    p.mood ?? "",
  ].join("|");

export const ANGLE = {
  down: Math.PI / 2,
  right: 0,
  left: Math.PI,
  up: -Math.PI / 2,
};
/** Rig units per pose's cell: a champion and its pose's reach fit in it. */
export const CELL = 200;
/** Moves the rig plays by itself from its pose flags, not from trigger(). */
const HELD: readonly AnimationState[] = [
  "idle",
  "wave",
  "victory",
  "sit",
  "walk",
  "run",
];
/** How long a triggered move plays, ms. */
export const TRIGGER_MS = 700;
/** Pixels of empty room kept round a trimmed figure. */
const TRIM_ROOM = 6;

/** Most pixels per rig unit: six poses at 6 are a 4800 × 2400 canvas. */
const MAX_ZOOM = 6;
/** Poses per row of the painting canvas. */
export const ROW = 4;

/**
 * Pixels per rig unit: sharp at the size a panel shows a figure on this
 * screen. A page is at most the screen's height, and about 2.4 times
 * wider than tall (story.css); a figure about 100 rig units tall fills it.
 */
export function comicZoom(
  dpr = window.devicePixelRatio || 1,
  width = window.innerWidth,
  height = window.innerHeight,
) {
  const page = Math.min(height, width / 2.4);
  return Math.min(MAX_ZOOM, Math.max(3, Math.ceil((dpr * page) / 100)));
}

/**
 * Where a painted pose's picture lies round the rig's anchor (the point
 * render() was given), in rig units: a live rig (comic-live.ts) stands
 * exactly where its still picture stood.
 */
export interface PoseBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
}
export interface PaintedPose {
  canvas: HTMLCanvasElement;
  box: PoseBox;
}

/** Where a rig stands in its cell: across the middle, 70% down. */
export const ANCHOR_X = 0.5;
export const ANCHOR_Y = 0.7;

/** The figure cut out of its cell, trimmed to its drawing (feet at its foot). */
export function cutOut(
  source: HTMLCanvasElement,
  cell: number,
  index: number,
  zoom: number,
): PaintedPose {
  const sx = (index % ROW) * cell,
    sy = Math.floor(index / ROW) * cell;
  const whole = document.createElement("canvas");
  whole.width = whole.height = cell;
  const g = whole.getContext("2d", { willReadFrequently: true });
  if (!g) throw new Error(`comic-actors: no 2D context for a ${cell} px cell`);
  g.drawImage(source, sx, sy, cell, cell, 0, 0, cell, cell);
  const d = g.getImageData(0, 0, cell, cell).data;
  let x0 = cell,
    y0 = cell,
    x1 = -1,
    y1 = -1;
  for (let y = 0; y < cell; y++)
    for (let x = 0; x < cell; x++)
      if (d[(y * cell + x) * 4 + 3] > 8) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  if (x1 < 0) throw new Error(`comic-actors: pose ${index} drew nothing`);
  x0 = Math.max(0, x0 - TRIM_ROOM);
  y0 = Math.max(0, y0 - TRIM_ROOM);
  x1 = Math.min(cell - 1, x1 + TRIM_ROOM);
  y1 = Math.min(cell - 1, y1 + TRIM_ROOM);
  const out = document.createElement("canvas");
  out.width = x1 - x0 + 1;
  out.height = y1 - y0 + 1;
  out
    .getContext("2d")!
    .drawImage(
      whole,
      x0,
      y0,
      out.width,
      out.height,
      0,
      0,
      out.width,
      out.height,
    );
  whole.width = whole.height = 0;
  return {
    canvas: out,
    box: {
      left: (x0 - ANCHOR_X * cell) / zoom,
      right: (x1 + 1 - ANCHOR_X * cell) / zoom,
      top: (y0 - ANCHOR_Y * cell) / zoom,
      bottom: (y1 + 1 - ANCHOR_Y * cell) / zoom,
    },
  };
}

/** Whether the rig plays this move from its pose flags, not trigger(). */
export const heldMove = (move: AnimationState) => HELD.includes(move);

/**
 * The rig's pose for an order showing `move` (the still's or a live
 * panel's), walking at `speed` (rig units a second, 0 standing), with the
 * face `mood` (undefined: the pose's own). A still passes `order.mood`, a
 * live panel the actor's mood at that moment.
 */
export function poseFor(
  order: PoseOrder,
  move: AnimationState,
  speed: number,
  mood: Mood | undefined,
): AnimationPose {
  return {
    hp: isGuest(order.who) ? 1 : CHARACTERS[order.who].health,
    speed,
    angle: ANGLE[order.facing],
    dash: false,
    jump: false,
    skin: order.skin,
    greet: move === "wave",
    victory: move === "victory",
    sit: move === "sit",
    shell: order.shell,
    mood,
    // No skin ring on the painted road: at the fight's perspective it sat
    // too wide on the ground (owner, 18 Dec).
    skinGround: false,
  };
}

/** Hold each rig still `at` seconds into its pose, as its own frames would. */
export function holdStill(
  rig: ComicRig,
  order: PoseOrder,
  x: number,
  y: number,
) {
  const start = 5000;
  if (!heldMove(order.pose)) rig.trigger(order.pose, start, TRIGGER_MS);
  const end = start + order.at * 1000;
  for (let now = start; ; now = Math.min(end, now + 1000 / 60)) {
    rig.render(
      {
        order,
        held: order.pose,
        speed: 0,
        mood: order.mood,
        turned: order.turned ? 1 : 0,
      },
      x,
      y,
      now,
      1,
      1,
    );
    if (now >= end) return end;
  }
}
