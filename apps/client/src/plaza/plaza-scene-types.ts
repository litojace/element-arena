/**
 * The Plaza scene's own types (plaza-scene.ts): who is drawn, their
 * pictures, the touch stick, the places you can use, and the props.
 * Kept apart so the scene file stays under its size cap.
 */
import type { Stepping } from "./plaza-steps";
import type { PlazaView, PlazaViewState } from "./plaza-view";
import type { PlazaRig } from "./plaza-rig";
import type { Wearer } from "./plaza-cosmetics";
import type { Facing } from "../animation/controller";
import type { SkinLook } from "../creature-design";
import type { EmotePose } from "./plaza-emote-moves";
import type { PlazaTitleArt } from "./plaza-title-art";
import type { BakedSprite } from "./plaza-sprite";
import type { FigureLook } from "./plaza-figure";
import type { petFor } from "./plaza-pets";
import type { PLAZA_PAIR_EMOTES } from "../../../../packages/shared/src/plaza";

/** A point on the Plaza, in world pixels. */
export type Pt = { x: number; y: number };
/** A place you can use when you stand by it (the E button). */
export interface Spot {
  id: string;
  x: number;
  y: number;
  r: number;
  label: string;
  icon: string;
  act: () => void;
}
/** A photo on screen, before it goes in the album. */
export interface AlbumShot {
  canvas: HTMLCanvasElement;
  caption: string;
  place: string;
  at: number;
}
/** An animal that walks to a spot, waits, and picks another (`st`: what
 * it is doing; `tx`/`ty`: where it is going, none while it waits). */
export interface Wanderer {
  x: number;
  y: number;
  face: number;
  st: string;
  tx: number | null;
  ty: number | null;
  wait: number;
}
/** A point as [x, y], and a box as [x0, y0, x1, y1]. */
export type XY = [number, number];
export type Box = [number, number, number, number];
/** A string-light bulb: `c` picks its colour, `ph` its twinkle. */
export interface Bulb {
  x: number;
  y: number;
  c: number;
  ph: number;
}
/** A wired string of lights: a curve (a → b through c) or a chain of points. */
export type LightString =
  | { pts: XY[]; bulbs: Bulb[]; box: Box }
  | { a: XY; b: XY; c: XY; pts?: undefined; bulbs: Bulb[]; box: Box };
/** A pair emote (PLAZA_PAIR_EMOTES). */
export type PairEmote = (typeof PLAZA_PAIR_EMOTES)[number];
/** The touch stick: at rest, or held by one finger from where it went down
 * (`k`: the screen's scale, `max`: the ring's radius). */
export type Joystick =
  | { x: number; y: number; id: null }
  | {
      x: number;
      y: number;
      id: number;
      ox: number;
      oy: number;
      k: number;
      max?: number;
    };
/** A stretch of stone path already laid (the cobbles skip it). */
export interface PavedSegment {
  a: Pt;
  b: Pt;
  w: number;
}

/** A fighter's picture: the <img> (its src shows in cards and the feed),
 * the bitmap the canvas draws once painted, and its other views. */
export interface FighterImage extends HTMLImageElement {
  sprite: BakedSprite | null;
  views: Map<Facing, { sprite: BakedSprite | null }>;
  look: [string, SkinLook | null];
}
/** A dash trail's ghost. */
export interface TrailMark {
  x: number;
  y: number;
  z: number;
  t: number;
}
/**
 * Someone drawn on the Plaza: you (`P`, a whole PlazaBody) or another
 * player or bot (`others`, the fields decorate() gives). The optional
 * fields are written as they are first needed.
 */
export interface Figure extends PlazaViewState, Wearer {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  air: number;
  dash: number;
  stun: number;
  face: 1 | -1;
  id?: number;
  me?: boolean;
  name: string;
  title?: string | null;
  titleColor?: string | null;
  bot?: boolean;
  character: string;
  skin: SkinLook | null;
  aura?: string | null;
  entrance?: string | null;
  victory?: string | null;
  arrived?: number;
  img: FighterImage;
  pet?: ReturnType<typeof petFor>;
  emote: string | null;
  /** The comic sticker shown in place of `emote`, its stand-in. */
  sticker?: string | null;
  emoteT: number;
  emoteIdx?: number;
  sp: number;
  trail: TrailMark[];
  dance: number;
  buff: number;
  view?: PlazaView;
  rig?: PlazaRig;
  greeted?: boolean;
  titleShown?: boolean;
  /** A pair emote playing (PLAZA_PAIR_EMOTES), and who shares it. */
  pairKind?: string;
  pairT?: number;
  partner?: Figure | null;
  petRig?: boolean;
  /** The server's latest spot and flags for another player. */
  tx?: number | null;
  ty?: number;
  tz?: number;
  flags?: number;
  /** You: seconds pushing into something without moving. */
  stuckT?: number;
  /** Drawing state, kept between frames (drawBody, bodyPose, gaitMove). */
  rigged?: boolean;
  gait?: boolean;
  pose?: EmotePose;
  gaitPose?: EmotePose;
  rigStep?: number;
  /** How the body itself was last drawn, and in which frame (plaza-figure.ts). */
  look?: FigureLook;
  bobT?: number;
  breathPh?: number;
  wWalk?: number;
  /** Its steps over the ground (plaza-steps.ts). */
  steps?: Stepping["steps"];
  wGround?: number;
  titleTier?: PlazaTitleArt["tier"] | null;
  titleMoving?: boolean;
  titleY?: number | null;
  titleW?: number;
  /** The name tag: the name its width was measured for, that width, and
   *  its fade under the HUD (alpha, whether covered, the frame's time). */
  tagFor?: string;
  tagW?: number;
  tagAlpha?: number;
  tagCovered?: boolean;
  tagAt?: number;
  /** The plate's size, name and title together (plaza-name-plates.ts). */
  plateHalf?: number;
  plateTall?: number;
  /** The speech bubble: the emote it was laid out for, its lines, width. */
  bubbleFor?: string | null;
  bubbleLines?: string[];
  bubbleW?: number;
}
