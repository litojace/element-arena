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
import { lowestBob } from "../../animation/hover";
import { facesOnce, type Gaze, type ToldFace } from "../../art/story-faces";
import type { AnyMood, SkinLook } from "../../creature-design";
import { hasOwnShadow, isGuest, type ComicSpeaker } from "./cast";
import type { ComicRig, RigFrame } from "./cast/guest";
import { actingAt, type Act } from "./acting/acts";
import { inHand, type Arms } from "./comic-timing";
import type {
  ComicActor,
  Facing,
  RibbonTie,
  ThingInHand,
  WornGlasses,
  WornStone,
} from "./comic-types";
import { TRIGGER_MS } from "./move-ms";
import type { Stance } from "./figure-box";

/** One pose to paint: who, in which look, how far into which move. */
export interface PoseOrder {
  who: ComicSpeaker;
  skin: SkinLook | null;
  pose: AnimationState;
  at: number;
  facing: Facing;
  /** How tall it stands at its biggest, 1 as the panel (painted-size.ts). */
  tall?: number;
  /** The other ways it looks before (ComicActor.turns): their art is fitted too. */
  turnsFrom?: readonly Facing[];
  shell: boolean;
  /** In the stone it sleeps in (ComicActor.stone). */
  stone?: WornStone;
  /** Without what it holds (ComicActor.emptyHands). */
  emptyHands?: boolean;
  /** Its arms hang, side on (ComicActor.armsLow). */
  armsLow?: boolean;
  /** Its tail is held, so many degrees up (ComicActor.tailHeld). */
  tailHeld?: number;
  /** Without what it carries on its head (ComicActor.bareHead). */
  bareHead?: boolean;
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
  /** In a dark edge (ComicActor.edged). */
  edged?: true;
  /** How far its crest leans at rest (ComicActor.crest). */
  crest?: number;
  /** Its crest is bent over double (ComicActor.crest). */
  crestBent?: boolean;
  /** How far its head is bowed, degrees (ComicActor.nod). */
  nod?: number;
  /** Its arms at the panel's end, if one is held out to the last. */
  arms?: Arms;
  /** What it does with its body at the panel's end (ComicActor.acts). */
  acts?: readonly Act[];
  /** It bears something up at the panel's end (ComicActor.bears). */
  bears?: boolean;
  /** The sunglasses it wears (ComicActor.glasses). */
  glasses?: WornGlasses;
  /** Stars go round over its head (ComicActor.stars). */
  stars?: boolean;
  /** Leaning, in degrees (ComicActor.lean). */
  lean?: number;
  /** Its head leans on its neck, in degrees (ComicActor.headLean). */
  headLean?: number;
  /** Its seat is in the air (ComicActor.meditates). */
  meditates?: true;
  /** Changed into its next look (ComicActor.changes), as the still shows it. */
  changed?: boolean;
  /** Tied to two who bob (ComicActor.tied). */
  tied?: RibbonTie;
  /** What it has with it (ComicActor.has). */
  has?: ThingInHand;
  /** Its face at the panel's end (the still's), if not its pose's own. */
  mood?: AnyMood;
  /** Where its eyes look then, if not where its face does. */
  gaze?: Gaze;
  /** Its story faces in the panel (toldFaces): their art is loaded too. */
  faces?: readonly ToldFace[];
  /** Its eyes closed in sleep at the panel's end (ComicActor.asleep). */
  asleep?: boolean;
  /** Its feet are on a floor we see (a guest's: cast/foot-shades.ts, and a
   *  Keeper's own shadow). */
  onFloor?: boolean;
}

/** Whether it draws its own shadow, which is no part of its body. */
const inItsLight = ({ who, light }: PoseOrder) => !!light && hasOwnShadow(who);

/**
 * `order` with nothing but its body: what it is sized by. A champion in its
 * own look, not a skin's, its head up, standing plain, and no stars over it; a
 * guest without the light that gives it a shadow.
 */
export const inOwnLook = (order: PoseOrder): PoseOrder => ({
  ...order,
  skin: null,
  stars: undefined,
  stone: undefined,
  headLean: undefined,
  acts: undefined,
  light: inItsLight(order) ? undefined : order.light,
});
/** Whether its picture holds more than what it is sized by. */
export const hasMoreOn = (order: PoseOrder) =>
  !!order.skin ||
  !!order.stars ||
  !!order.stone ||
  !!order.headLean ||
  !!order.acts ||
  inItsLight(order);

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
    p.stone ? JSON.stringify(p.stone) : "",
    p.emptyHands ? "empty-handed" : "",
    p.armsLow ? "arms-low" : "",
    p.tailHeld === undefined ? "" : `tail-held-${p.tailHeld}`,
    p.bareHead ? "bare-headed" : "",
    p.silhouette ? "silhouette" : "",
    p.singed ? "singed" : "",
    p.light ?? "",
    p.tilt ?? 0,
    p.mirrored ? "mirrored" : "",
    p.edged ? "edged" : "",
    p.crest ?? "",
    p.crestBent ? "bent" : "",
    p.nod ? `nod${p.nod}` : "",
    p.arms ? `${p.arms.near}/${p.arms.free}` : "",
    p.acts ? JSON.stringify(p.acts) : "",
    p.bears ? "bears" : "",
    p.glasses
      ? `${p.glasses.pair}-glasses:${p.glasses.slipped ?? 0},${p.glasses.crooked ?? 0}`
      : "",
    p.stars ? "stars" : "",
    p.lean ?? "",
    p.headLean ? `head${p.headLean}` : "",
    p.meditates ? "meditates" : "",
    p.changed ? "changed" : "",
    p.mood ?? "",
    p.gaze ?? "",
    p.asleep ? "asleep" : "",
    p.onFloor ? "on-floor" : "",
    p.tied ? `${p.tied.falls}x${p.tied.size}` : "",
    p.has ? JSON.stringify(p.has) : "",
  ].join("|");

/**
 * Each pose of `orders` once. Panels that end in the same pose may come to it
 * from other ways of looking (turnsFrom): it keeps them all, or the art of a
 * way only one of them looks would never load. Their faces likewise.
 */
export function uniquePoses(orders: readonly PoseOrder[]): PoseOrder[] {
  const poses = new Map<string, PoseOrder>();
  for (const order of orders) {
    const key = poseKey(order);
    const before = poses.get(key);
    poses.set(key, {
      ...order,
      turnsFrom: [
        ...new Set([...(before?.turnsFrom ?? []), ...(order.turnsFrom ?? [])]),
      ],
      faces: facesOnce([...(before?.faces ?? []), ...(order.faces ?? [])]),
    });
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
   * is the champion's own look's in this pose (inOwnLook): a tall hat or a
   * halo makes nobody smaller, nor a flame left at home bigger.
   * (Its size: sizedBox, figure-size.ts.)
   */
  figure: PoseBox;
  /** How the figure stands, for its shadow (figure-shade.ts), likewise. */
  stance: Stance;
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
    gaze,
    lids,
    crest,
    tailCharge,
    asleep,
    arms,
    acting,
    noSparks,
    lean,
  }: Pick<
    RigFrame,
    | "mood"
    | "gaze"
    | "lids"
    | "crest"
    | "tailCharge"
    | "asleep"
    | "arms"
    | "acting"
    | "noSparks"
    | "lean"
  >,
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
    lean: lean && (lean * Math.PI) / 180,
    crest,
    tailCharge,
    reach: arms?.near,
    offer: arms?.free,
    acting,
    shell: order.shell,
    armsLow: order.armsLow,
    tailHeld:
      order.tailHeld === undefined
        ? undefined
        : (order.tailHeld * Math.PI) / 180,
    hugs: order.has?.hugged,
    meditates: order.meditates,
    headLean: ((order.headLean ?? 0) * Math.PI) / 180,
    mood,
    gaze,
    lids,
    easesFace: true,
    asleep,
    // No aura of its skin's, at its feet or round it: drawn for a fight's
    // ground, it lay wrong on a painted one (owner, 31 Dec).
    wornOnly: true,
    noEffects: order.silhouette,
    noSparks: noSparks || !!order.skin,
    softPuffs: true,
  };
}

/** What `acts` have an order's figure do at `ms`: a champion; a guest has no
 *  such arms. */
export const actingOf = (
  { who, facing, has, pose }: PoseOrder,
  acts: PoseOrder["acts"],
  rig: ComicRig,
  { ms, still, held = pose }: { ms: number; still: boolean; held?: string },
) =>
  isGuest(who)
    ? undefined
    : actingAt(
        acts,
        {
          who,
          facing,
          nearFull: !!has && !has.hugged && inHand(has, ms),
          leadsLeft: !!acts && facing === "down" && !!rig.leadsLeft?.(),
          sits: held === "sit",
        },
        ms,
        still,
      );

/** When a still shows a pose that comes back round to itself, `at` s into it. */
export const stillAt = (at: number) => 5000 + at * 1000;
/** When a still's pose starts and ends: one that floats ends it at its lowest,
 *  so that in its panel it bobs over its line, never through it. */
function heldFor({ who, at, pose }: PoseOrder) {
  const soonest = stillAt(at);
  const end = isGuest(who) ? soonest : lowestBob(who, pose, soonest);
  return { start: end - at * 1000, end };
}

/**
 * Somebody who wakes in its panel (WornStone.wakes) as it is till then:
 * asleep in its whole stone. Undefined for anyone else.
 */
export const inItsStone = (a: ComicActor): ComicActor | undefined =>
  a.stone?.wakes === undefined ? undefined : { ...a, stone: {} };

/**
 * Hold each rig still `at` seconds into its pose, as its own frames would. In
 * its own look, the one a figure is measured by (inOwnLook), nothing flies
 * off it: a spark that touched the tail counted as body, and that champion
 * was painted small and off its shadow, now and then (Voltkit, 23 Dec).
 */
export function holdStill(
  rig: ComicRig,
  order: PoseOrder,
  x: number,
  y: number,
) {
  const { start, end } = heldFor(order);
  if (!heldMove(order.pose)) rig.trigger(order.pose, start, TRIGGER_MS);
  for (let now = start; ; now = Math.min(end, now + 1000 / 60)) {
    rig.render(
      {
        order,
        held: order.pose,
        speed: 0,
        mood: order.mood,
        gaze: order.gaze,
        asleep: order.asleep,
        changed: order.changed ? 1 : 0,
        lean: order.lean,
        crest: order.crest,
        arms: order.arms,
        acting: actingOf(order, order.acts, rig, {
          ms: Infinity,
          still: true,
        }),
        bears: order.bears ? 1 : undefined,
        noSparks: true,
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
