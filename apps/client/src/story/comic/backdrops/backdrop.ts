/**
 * What a comic's backdrop is, as data (docs/story-comics.md): painted
 * pictures in layers at three depths, and what ground the cast stands on.
 * Each place has its own file here; index.ts lists them.
 *
 * Each says where a cast can stand: `floor` holds its perspective, and the
 * file's note the strip its cast stands on, both in percent of the panel's
 * height from its foot, as a figure's `spot.bottom` is. One row shares one
 * `bottom`; whoever is further back is higher, smaller by as much, and drawn
 * first.
 */
import type { PictureTiming } from "../timed-picture";
import type { LoopPlay, LoopSheet } from "./loops";
import type { Strikes } from "./lightning";
import type { RainFall, RainLands } from "./rain";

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
   * Which part of a wide picture a panel narrower than it shows: 0 its left
   * end, 100 its right, 50 (the default) its middle. One picture serves
   * several shots of a place.
   */
  across?: number;
  /**
   * Clouds drift, birds glide across, a near tuft sways, crystals' light
   * rises and falls, firelight dips and burns up again, or flickers as the
   * flames drawn over it do (story-scenery.css).
   */
  motion?: "drift" | "glide" | "sway" | "breathe" | "burn" | "flicker";
  /** The picture is a tile of rain that falls over the whole layer. */
  falls?: RainFall;
  /** The picture holds the splashes rain makes where it lands. */
  lands?: RainLands;
  /** The picture holds a loop's drawings: it plays at each of these. */
  loops?: { of: LoopSheet; plays: readonly LoopPlay[] };
  /** The picture is a bolt of lightning: dark, but when it strikes. */
  strikes?: Strikes;
  /** What a dark place's light throws: as strong as it burns (story-lamp.css). */
  lamplit?: true;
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
  /** In front of who stands in its layer (ComicActor.layer): the side of the
   *  boat they sit in. */
  front?: true;
  /**
   * What its pages speak of (the lantern somebody hung up): the bubbles keep
   * off its box as off a face. Only for a small boxed picture. (A prop's:
   * PictureProp.keepClear.)
   */
  keepClear?: true;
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
 * scene is painted at night already, so only its cast is dimmed. "lanterns":
 * so is this one, with lamps in it at the left, which light its cast from
 * that side (cast-light.ts).
 */
export type SceneLight =
  "late" | "dusk" | "dim" | "night" | "moon" | "lanterns";

/**
 * A place's perspective, read off its picture before anyone is placed in it
 * (owner, 22 Dec: "phân tích khung cảnh ... trước khi đặt nhân vật"). Heights
 * are in percent of the panel, from its foot, as an actor's spot is.
 *
 * Feet go on the open floor, under `wall`. The nearer the bigger: a figure's
 * height goes with how far its feet lie under `eye`. comic-feet.ts (the
 * visual tests) holds every panel to these notes.
 */
export interface Floor {
  /** Its eye line: where its floor's lines meet. */
  eye: number;
  /** Where the floor ends: the foot of the wall, the hedge, the water. */
  wall: number;
  /** Where the part to stand on begins, where the picture's foot is not it:
   *  the road's near edge, with the grass before it. */
  near?: number;
  /** What stands on it. */
  things?: readonly FloorThing[];
}

/** A pillar, a pot, a step, a bench: what no figure may stand inside. */
export interface FloorThing {
  what: string;
  /** From its left to its right, in the frame's units. */
  from: number;
  to: number;
  /** Where it meets the floor: whoever stands before it has its feet lower. */
  foot: number;
  /** How high it reaches, if it is low: whoever's feet are above that is
   *  behind it (a nest, a root lying on the floor). */
  top?: number;
  /** Its painted top, if someone is up `on` it (ComicActor.on, by this name):
   *  the heights of its back edge and its front edge where they are. Their
   *  soles are between the two (comic-feet.ts), and their shadow ends at the
   *  back. One seen edge on: how far down its face a foot may come. */
  surface?: { back: number; front: number };
}

/** The top of the thing somebody is `on`, if the place's list has it. */
export const surfaceUnder = (
  floor: Floor | undefined,
  on: string | undefined,
) => floor?.things?.find((t) => t.what === on)?.surface;

/** A place on the floor: `x` in the frame's units, `up` in percent of the
 *  panel from its foot. */
export interface GroundPoint {
  x: number;
  up: number;
}

/** Where a ground ends. Whoever stands past an end is on other ground. */
export interface GroundEnds {
  /** Each as points along its edge, from the farthest down to the nearest. */
  left?: readonly GroundPoint[];
  right?: readonly GroundPoint[];
  /** Its front edge, in percent of the panel from its foot. */
  front?: number;
}

/**
 * The light behind a place's cast that throws their own shapes along its
 * ground (cast-shadow.ts), read off its picture: a lantern or the moon `x`
 * percent across a panel as wide as the page, so they fan out from it, no more
 * than `farthest` of their heights to the side; or one out of the picture,
 * which throws them all alike, `lean` to the side (over 0: to the right).
 */
export type ThrowingLight = (
  { x: number; farthest?: number } | { lean: number }
) & {
  /** Its ground's front edge, percent of the panel: no shadow goes past. */
  front?: number;
};

export interface Backdrop {
  /** Its pictures, by layer (near goes in front of the cast). */
  layers: Readonly<Partial<Record<LayerName, readonly ScenePiece[]>>>;
  /**
   * The ground under the cast: in the pictures ("painted"), a plain strip
   * in the comic's element ("strip"), or none (a halftone close-up, where
   * no figure casts a shade).
   */
  ground: "painted" | "strip" | "none";
  /** Its perspective, for whoever places the cast. */
  floor?: Floor;
  light?: SceneLight;
  /**
   * Where its ground stops, if it does in the picture (a dock's end): no
   * shadow on it goes past.
   */
  groundEnds?: GroundEnds;
  /**
   * Only in the chapter about shadows (owner, 1 Jan): what throws the shape of
   * everybody with their feet on this ground. Elsewhere, and where no shape has
   * room to lie (a jetty, a step), a figure has the one soft shadow.
   */
  throws?: ThrowingLight;
  /**
   * A dark place with one light in it, drawn live over everybody (never
   * painted in; panel-lamp.ts): where it stands, in percent of its middle
   * picture (4:1, placed as that picture is). How bright it is, each panel
   * says (ComicPanel.lamp); full when it doesn't. `carried`: somebody's own
   * flame, so only what it lights is drawn. `behind`: it is behind them all
   * and in the pictures, so only the dark without it is drawn. `comes`: its
   * glow is there from the start, the light itself fades in then. `glow`:
   * how much of its glow falls on the cast (0 to 1), all of it if not said:
   * less where somebody stands right in it and would be bleached.
   */
  lamp?: {
    x: number;
    bottom: number;
    carried?: true;
    behind?: true;
    comes?: { at: number; over: number };
    glow?: number;
  };
}
