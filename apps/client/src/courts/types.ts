import type { CourtLayout } from "@arena/shared";

export type Ctx = CanvasRenderingContext2D;
export type Rect = { x: number; y: number; w: number; h: number };
/**
 * What a floor painter returns: nothing (painted in one go), or its stages
 * (a generator that yields between them). The battle paints a staged floor
 * one stage a frame on the same canvas (court-paint/ground-textures.ts), so
 * no frame holds all of a big floor; anything else paints it whole
 * (paintCourtFloor). A stage ends only where the canvas's state is back to
 * where it began (every save restored).
 */
export type FloorPaint = void | Iterable<void>;

/**
 * One PvP court's pictures, each baked once into a canvas (arena-courts.ts
 * sizes and places them). Coordinates are world px; every painter draws the
 * same court from the same camera and sun (see arena-courts.ts).
 */
export interface CourtArt {
  /** The court's floor (1600 × 900): ground, hazards at rest, block shadows. */
  floor(c: Ctx, layout: CourtLayout): FloorPaint;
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
  /** Round everything (SURROUND_RECT, from its corner). */
  surround(c: Ctx): void;
}
