/**
 * What a painted picture and a place's set of them are, for every scenery
 * painter (docs/story-scenery.md; the trails' too, story/world/trail/paint).
 */
import { FRAME } from "../vale-frame";
import type { Ctx } from "./brush";

/** One picture: its size, whether it covers every pixel, how it's painted. */
export interface ScenePicture {
  /** Its size in the frame's units (what the painter draws to). */
  w: number;
  h: number;
  opaque?: boolean;
  /**
   * Pixels per unit it is saved at (build.ts): 1 unless given. The big
   * layers are saved at DEN_SCALE.
   */
  scale?: number;
  paint(c: Ctx): void;
}

/**
 * Pixels per frame unit the big layers are saved at: 720 px tall, a den's
 * own 1 px a drawing unit (lobby-dens/paint-kit.ts paintScale), and the
 * dens' pen exactly (pen() draws at INK_LINE of a den width at this scale).
 * At 900 px their decoded pixels took 61 to 65 MB at 844x390 3x; at 720,
 * 39 MB, looking the same (docs/story-scenery.md, "Memory").
 */
export const DEN_SCALE = 720 / FRAME.h;

/** A place's pictures: `paint/<id>.ts` makes them, scripts/story-paint saves them. */
export interface ScenerySet {
  id: string;
  /** Every picture by its name (scenery/painted/<name>.webp). */
  pictures: Readonly<Record<string, ScenePicture>>;
  /** Pictures made from one of `pictures` out of focus: which, and the blur in px. */
  soft?: Readonly<Record<string, { from: string; blur: number }>>;
}
