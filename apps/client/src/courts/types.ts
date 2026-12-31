import type { CourtLayout } from "@arena/shared";
import type { CourtWater } from "./court-water";

export type Ctx = CanvasRenderingContext2D;
export type Rect = { x: number; y: number; w: number; h: number };
/** Every canvas call of a picture, made in one go. */
export type Draw = (c: Ctx) => void;
/**
 * A big picture's pure work (no canvas: texels worked out into ImageData),
 * done over frames: a generator that yields between its parts and returns
 * the picture's drawing. The battle runs the parts a frame each
 * (court-paint/ground-textures.ts), then draws the picture in one step, with
 * the same canvas calls in the same order as painting it in one go, so the
 * pixels are the same on any browser. A canvas's queued drawing done part
 * way through gave a few different pixels on CI (#1412), so a part never
 * draws on the picture.
 */
export type Prepare = Generator<void, Draw, undefined>;

/**
 * One PvP court's pictures, each baked once into a canvas (arena-courts.ts
 * sizes and places them). Coordinates are world px; every painter draws the
 * same court from the same camera and sun (see arena-courts.ts).
 */
export interface CourtArt {
  /**
   * The pictures its painters draw (a court modeled in Blender,
   * modeled-court.ts): they must be loaded before any of them runs.
   */
  pictures?: readonly string[];
  /** The court's floor (1600 × 900): ground, hazards at rest, block shadows. */
  floor(c: Ctx, layout: CourtLayout): void;
  /** The floor's pure work over frames, when it is big (Prepare). */
  prepareFloor?(layout: CourtLayout): Prepare;
  /**
   * One block, drawn in world px inside its footprint (the picture fills the
   * footprint exactly; BLOCK_PAD of room round it for chips and glints).
   */
  block(c: Ctx, foot: Rect, index: number, shifting: boolean): void;
  /** Past the back wall: a strip STANDS tall, its bottom at world y 0. */
  stands(c: Ctx): void;
  /** Below the front edge: a strip COURT_APRON tall from world y 900. */
  apron(c: Ctx): void;
  /** Above the stands: COURT_BEYOND tall, ending at world y -STANDS. */
  beyond(c: Ctx): void;
  /** Where its surround lies, if not at SURROUND_RECT (the same size). */
  surroundRect?: Rect;
  /** Round everything (surroundRect, from its corner). */
  surround(c: Ctx): void;
  /** The surround's pure work over frames, when it is big (Prepare). */
  prepareSurround?(): Prepare;
  /** Its moving water as laid out, where it has any (court-water.ts). */
  water?(layout: CourtLayout): CourtWater | undefined;
}
