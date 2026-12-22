/**
 * What a comic's backdrop is, as data (docs/story-comics.md): painted
 * pictures in layers at three depths, and what ground the cast stands on.
 * Each place has its own file here; index.ts lists them.
 */

/** How deep each layer is: how much of the camera's pan it follows. */
export const LAYER_DEPTH = { far: 0.2, mid: 1, near: 1.6 } as const;
export type LayerName = keyof typeof LAYER_DEPTH;
export const LAYER_ORDER: readonly LayerName[] = ["far", "mid", "near"];

/** One painted picture in a layer: which, where it sits, how it moves. */
export interface ScenePiece {
  /** Its name: scenery/painted/<picture>.webp. */
  picture: string;
  /**
   * Where it sits (story-scenery.css): centred at full height, its sides
   * cropped (a wide picture); the sky's top half; the panel's left foot;
   * small and high (the birds).
   */
  anchor?: "centre" | "top" | "left" | "flock";
  /**
   * Which part of a wide picture a panel narrower than it shows: 0 its left
   * end, 100 its right, 50 (the default) its middle. One picture serves
   * several shots of a place.
   */
  across?: number;
  /** Clouds drift, birds glide across, a near tuft sways (story-scenery.css). */
  motion?: "drift" | "glide" | "sway";
}

export interface Backdrop {
  /** Its pictures, by layer (near goes in front of the cast). */
  layers: Readonly<Partial<Record<LayerName, readonly ScenePiece[]>>>;
  /**
   * The ground under the cast: in the pictures ("painted"), a plain strip
   * in the comic's element ("strip"), or none (a halftone close-up, where
   * no figure casts a shade).
   */
  ground: "painted" | "strip" | "none";
  /**
   * A dark place with one light in it, drawn live over everybody (never
   * painted in): where it stands, in percent of its middle picture (4:1,
   * placed as that picture is). How bright it
   * is, each panel says (ComicPanel.light); full when it doesn't.
   */
  light?: { x: number; bottom: number };
}
