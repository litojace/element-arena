/**
 * What a comic's backdrop is, as data (docs/story-comics.md): painted
 * pictures in layers at three depths, and what ground the cast stands on.
 * Each place has its own file here; index.ts lists them.
 *
 * Beside each place is a note, "Where to stand", in percent of the panel's
 * height from its foot, as a figure's `spot.bottom` is: the eye line, where
 * the wall or the far ground ends, the lowest foot of the things that stand
 * in it, and the strip a cast can stand on. One row shares one `bottom`,
 * lower than the foot of what it stands before; whoever is further back is
 * higher, smaller by as much, and drawn first.
 */
import type { PictureTiming } from "../timed-picture";

/** How deep each layer is: how much of the camera's pan it follows. */
export const LAYER_DEPTH = { far: 0.2, mid: 1, near: 1.6 } as const;
export type LayerName = keyof typeof LAYER_DEPTH;
export const LAYER_ORDER: readonly LayerName[] = ["far", "mid", "near"];

/** One painted picture in a layer: which, where it sits, how it moves. */
export interface ScenePiece extends PictureTiming {
  /** Its name: scenery/painted/<picture>.webp. */
  picture: string;
  /**
   * Where it sits (story-scenery.css): centred at full height, its sides
   * cropped (a wide picture); the sky's top half; the panel's left foot;
   * small and high (the birds).
   */
  anchor?: "centre" | "top" | "left" | "flock";
  /**
   * Clouds drift, birds glide across, a near tuft sways, crystals' light
   * rises and falls (story-scenery.css).
   */
  motion?: "drift" | "glide" | "sway" | "breathe";
  /**
   * It is a bell, rung at `at` ms: it swings from its hook, `hook` in
   * percent of the picture.
   */
  rung?: { at: number; hook: { x: number; y: number } };
  /**
   * Where the picture lies in the frame, in its units (scenery/vale-frame.ts
   * FRAME), if it is smaller than the whole frame: something small in the
   * scene, or a light cut to what it lights. It stays on its place in the
   * scene at every panel size, which a prop (placed by the panel) can't.
   */
  box?: SceneBox;
}

/** A place in the frame: its left and top, its size, in the frame's units. */
export interface SceneBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * The light a place stands in, if not plain day: laid thinly over its cast
 * too, so a figure is lit as its scene is (story-scenery.css). "moon": the
 * scene is painted at night already, so only its cast is dimmed. In "dim",
 * "night" and "moon" a caption is cream, not ink.
 */
export type SceneLight = "late" | "dim" | "night" | "moon";

export interface Backdrop {
  /** Its pictures, by layer (near goes in front of the cast). */
  layers: Readonly<Partial<Record<LayerName, readonly ScenePiece[]>>>;
  /**
   * The ground under the cast: in the pictures ("painted"), a plain strip
   * in the comic's element ("strip"), or none (a halftone close-up, where
   * no figure casts a shade).
   */
  ground: "painted" | "strip" | "none";
  light?: SceneLight;
  /** Its sky is too dark for an ink caption: cream, as at night. */
  darkSky?: boolean;
}
