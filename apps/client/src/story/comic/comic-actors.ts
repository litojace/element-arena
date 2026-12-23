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
import type { ComicRig, RigFrame } from "./cast/guest";
import type { Arms } from "./comic-timing";
import type { Facing, ThingInHand } from "./comic-types";
import type { SheetCell } from "./still-sheet";
import { figureBox, type PixelBox } from "./figure-box";
import type { WornGlasses } from "./comic-types";

/** One pose to paint: who, in which look, how far into which move. */
export interface PoseOrder {
  who: ComicSpeaker;
  skin: SkinLook | null;
  pose: AnimationState;
  at: number;
  facing: Facing;
  /** The other ways it looks before (ComicActor.turns): their art is fitted too. */
  turnsFrom?: readonly Facing[];
  shell: boolean;
  /** Without what it holds (ComicActor.emptyHands). */
  emptyHands?: boolean;
  /** Only its shape (ComicActor.silhouette). */
  silhouette?: boolean;
  /** Its yuzu has a stripe burned across it (ComicActor.singed). */
  singed?: boolean;
  /** How brightly its lights burn (ComicActor.light). */
  light?: number;
  /** Turned about its middle, degrees clockwise (ComicActor.tilt). */
  tilt?: number;
  /** Left for right (ComicActor.mirrored). */
  mirrored?: boolean;
  /** How far its crest leans at rest (ComicActor.crest). */
  crest?: number;
  /** Its arms at the panel's end, if one is held out to the last. */
  arms?: Arms;
  /** It bears something up at the panel's end (ComicActor.bears). */
  bears?: boolean;
  /** The sunglasses it wears (ComicActor.glasses). */
  glasses?: WornGlasses;
  /** Stars go round over its head (ComicActor.stars). */
  stars?: boolean;
  /** What it has with it (ComicActor.has). */
  has?: ThingInHand;
  /** Its face at the panel's end (the still's), if not its pose's own. */
  mood?: Mood;
  /** Its eyes closed in sleep at the panel's end (ComicActor.asleep). */
  asleep?: boolean;
}

/** `order` in the champion's own look and no stars: what it is sized by. */
export const inOwnLook = (order: PoseOrder): PoseOrder => ({
  ...order,
  skin: null,
  stars: undefined,
});
/** Whether its picture holds more than what it is sized by. */
export const hasMoreOn = (order: PoseOrder) => !!order.skin || !!order.stars;

/** Every way it looks in its panel: at the end, and before each turn. */
export const facingsOf = (order: PoseOrder): readonly Facing[] => [
  order.facing,
  ...(order.turnsFrom ?? []),
];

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
    p.emptyHands ? "empty-handed" : "",
    p.silhouette ? "silhouette" : "",
    p.singed ? "singed" : "",
    p.light ?? "",
    p.tilt ?? 0,
    p.mirrored ? "mirrored" : "",
    p.crest ?? "",
    p.arms ? `${p.arms.near}/${p.arms.free}` : "",
    p.bears ? "bears" : "",
    p.glasses
      ? `${p.glasses.pair}-glasses:${p.glasses.slipped ?? 0},${p.glasses.crooked ?? 0}`
      : "",
    p.stars ? "stars" : "",
    p.mood ?? "",
    p.asleep ? "asleep" : "",
    p.has ? JSON.stringify(p.has) : "",
  ].join("|");

/**
 * Each pose of `orders` once. Panels that end in the same pose may come to it
 * from other ways of looking (turnsFrom): it keeps them all, or the art of a
 * way only one of them looks would never load.
 */
export function uniquePoses(orders: readonly PoseOrder[]): PoseOrder[] {
  const poses = new Map<string, PoseOrder>();
  for (const order of orders) {
    const key = poseKey(order);
    const turnsFrom = [
      ...(poses.get(key)?.turnsFrom ?? []),
      ...(order.turnsFrom ?? []),
    ];
    poses.set(key, { ...order, turnsFrom: [...new Set(turnsFrom)] });
  }
  return [...poses.values()];
}

export const ANGLE = {
  down: Math.PI / 2,
  right: 0,
  left: Math.PI,
  up: -Math.PI / 2,
};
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

/** Most pixels per rig unit. */
export const MAX_ZOOM = 6;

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
 * Canvas px a CSS px, at most, for a panel that plays: as sharp as the
 * stills. With each part drawn from a copy near its size, a frame costs
 * what 1.5 did from the full parts (four figures, CPU slowed 4×: 29 ms
 * against 28).
 */
const LIVE_DENSITY = 2;
/** Most pixels the playing panel's canvas has: all are cleared and drawn
 *  to the screen each frame. A 2× phone's panel is about 0.8 million. */
const LIVE_PIXELS = 2_000_000;

/**
 * Canvas px a CSS px for a playing panel `width` by `height` CSS px whose
 * camera comes as close as `zoom`: the camera scales the canvas (story.css),
 * so a close-up is drawn that much bigger, within LIVE_PIXELS.
 */
export const liveDensity = (
  width: number,
  height: number,
  zoom: number,
  dpr: number,
) =>
  Math.min(
    Math.max(1, Math.min(LIVE_DENSITY, dpr)) * Math.max(1, zoom),
    Math.sqrt(LIVE_PIXELS / Math.max(1, width * height)),
  );

/** A part is drawn from this many times the pixels it fills: crisp as it
 *  turns and stretches, and under the 2 past which a canvas skips pixels
 *  (shrunk-texture.ts). */
const PART_ROOM = 1.7;

/**
 * How much of its size a texture painted at `painted` px a rig unit is
 * drawn from, for a figure `scale` canvas px a rig unit.
 */
export const partShare = (scale: number, painted: number) =>
  Math.min(1, (scale * PART_ROOM) / painted);

/** A box round the rig's anchor (the point render() was given), rig units. */
export interface PoseBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
}
export interface PaintedPose {
  /** All it drew, its sparks and glow included. */
  canvas: HTMLCanvasElement;
  /** Where the canvas lies. */
  picture: PoseBox;
  /**
   * Where the figure itself does (figure-box.ts): what a panel's spot sizes
   * and stands on the ground, a still and its live rig alike. In a skin it
   * is the champion's own look's in this pose (comic-rig-game.ts): a tall
   * hat or a halo makes nobody smaller, nor a flame left at home bigger.
   */
  figure: PoseBox;
}

/** The figure cut out of its cell, trimmed to its drawing. */
export function cutOut(
  source: HTMLCanvasElement,
  cell: SheetCell,
  zoom: number,
): PaintedPose {
  const wide = (cell.left + cell.right) * zoom,
    tall = (cell.top + cell.bottom) * zoom;
  const whole = document.createElement("canvas");
  whole.width = wide;
  whole.height = tall;
  const g = whole.getContext("2d", { willReadFrequently: true });
  if (!g)
    throw new Error(
      `comic-actors: no 2D context for a ${wide}×${tall} px cell`,
    );
  const [sx, sy] = [cell.x * zoom, cell.y * zoom];
  g.drawImage(source, sx, sy, wide, tall, 0, 0, wide, tall);
  const d = g.getImageData(0, 0, wide, tall).data;
  let x0 = wide,
    y0 = tall,
    x1 = -1,
    y1 = -1;
  for (let y = 0; y < tall; y++)
    for (let x = 0; x < wide; x++)
      if (d[(y * wide + x) * 4 + 3] > 8) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  const body = figureBox(d, wide);
  if (x1 < 0 || !body) throw new Error("comic-actors: the pose drew no figure");
  x0 = Math.max(0, x0 - TRIM_ROOM);
  y0 = Math.max(0, y0 - TRIM_ROOM);
  x1 = Math.min(wide - 1, x1 + TRIM_ROOM);
  y1 = Math.min(tall - 1, y1 + TRIM_ROOM);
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
  const roundAnchor = (b: PixelBox): PoseBox => ({
    left: b.left / zoom - cell.left,
    right: b.right / zoom - cell.left,
    top: b.top / zoom - cell.top,
    bottom: b.bottom / zoom - cell.top,
  });
  return {
    canvas: out,
    picture: roundAnchor({ left: x0, top: y0, right: x1 + 1, bottom: y1 + 1 }),
    figure: roundAnchor(body),
  };
}

/** Whether the rig plays this move from its pose flags, not trigger(). */
export const heldMove = (move: AnimationState) => HELD.includes(move);

/**
 * The rig's pose for an order showing `move` (the still's or a live
 * panel's), walking at `speed` (rig units a second, 0 standing), with its
 * face (`mood` undefined: the pose's own). A still passes `order.mood`, a
 * live panel the actor's mood at that moment.
 */
export function poseFor(
  order: PoseOrder,
  move: AnimationState,
  speed: number,
  {
    mood,
    crest,
    asleep,
    arms,
  }: Pick<RigFrame, "mood" | "crest" | "asleep" | "arms">,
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
    crest,
    reach: arms?.near,
    offer: arms?.free,
    shell: order.shell,
    mood,
    asleep,
    // No skin ring on the painted road: at the fight's perspective it sat
    // too wide on the ground (owner, 18 Dec).
    skinGround: false,
    noEffects: order.silhouette,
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
        crest: order.crest,
        arms: order.arms,
        bears: order.bears ? 1 : undefined,
        asleep: order.asleep,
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
