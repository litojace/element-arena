import type Phaser from "phaser";
import { canvasGraphics, type CanvasGraphics } from "./fx-canvas";

/**
 * A Mythical's still rings, painted once and then placed as pictures
 * (owner, 15 Dec: Mythic skins lagged in the Lobby and the Plaza, and must
 * look exactly as they did). The Goldmend halo's seven bands and both
 * lines' rings on the ground were stroked anew every frame, hundreds of
 * segments each. They never turn, so each is painted once per look (its
 * colours, its size on screen, and for the halo its width as the fighter
 * turns) and drawn as one picture after that. What turns (fleurons, gems,
 * diamonds, spokes, studs, rune ticks) is still drawn live, so its strokes
 * keep their width on screen at every angle, as before.
 *
 * Only where a 2D canvas draws the frame: the menus' stages (Phaser's
 * canvas renderer) and the Plaza. There every stroke is a path the browser
 * rasterizes again each frame, and a picture is a copy. A fight draws with
 * WebGL, where the same strokes are a few triangles: measured with four
 * Goldmends at Stage III, pictures made a fight's frame slower, not faster,
 * so fights draw their rings live (docs/network-performance.md, section 30).
 *
 * A ring is painted by the same code that draws it live, on the same kind
 * of surface the frame is drawn on (Phaser's own canvas renderer for a rig,
 * the 2D stand-in for the Plaza), at the size on screen: the picture is the
 * drawing, to the pixel (tests/visual/ring-bake.spec.ts).
 */

/**
 * Paints a ring's still parts on the two layers, `under` (behind the
 * fighter) and `front` (over it), centred on (cx, cy), at the size on
 * screen (the caller scales every size to pixels).
 */
export type RingPainter = (
  under: Phaser.GameObjects.Graphics,
  front: Phaser.GameObjects.Graphics,
  cx: number,
  cy: number,
) => void;

/** One layer's picture: its canvas, and its texture's key in a Phaser game. */
export interface RingPicture {
  canvas: HTMLCanvasElement;
  key: string;
}

/**
 * Which pair of layers a ring's pictures go on: the effect's own (FxContext
 * `under` and `g`), or a back halo's (`haloBehind` and `halo`, each falling
 * back to the effect's), which keep a halo under its fighter's pet
 * (animation/rig-depth.ts, plaza/halo-mask.ts).
 */
export type RingLayerPair = "effect" | "halo";

/** A pair of layers: behind the fighter, and in front of it. */
export interface RingLayers {
  under: Phaser.GameObjects.Graphics;
  front: Phaser.GameObjects.Graphics;
}

/** A ring's still parts, painted: either layer may hold nothing. */
export interface BakedRing {
  key: string;
  under?: RingPicture;
  front?: RingPicture;
  /** The ring's centre in each canvas (pixels). */
  ox: number;
  oy: number;
  /** Pixels per world unit it was painted at. */
  res: number;
}

/**
 * Where a frame's rings go (FxContext.rings): a rig's Phaser layers or the
 * Plaza's canvas. Unset, a ring draws live, as it always did.
 */
export interface RingSink {
  /** Pixels per world unit this frame is drawn at. */
  readonly res: number;
  /**
   * The ring for `key`, painted the first time it is asked for: `halfW`
   * and `halfH` pixels out from its centre.
   */
  ring(
    key: string,
    halfW: number,
    halfH: number,
    paint: RingPainter,
  ): BakedRing;
  /**
   * Draws it centred on (x, y) at `alpha`, on the effect's own layers or a
   * back halo's (`on`). In a rig, every picture of a frame lies under
   * everything the effect draws after the first one is placed
   * (rig-rings.ts), so place a frame's pictures before drawing what lies
   * over them.
   */
  place(
    ring: BakedRing,
    x: number,
    y: number,
    alpha: number,
    on?: RingLayerPair,
  ): void;
}

/**
 * Whether rings are placed as painted pictures (on by default). Off, every
 * ring draws live, as before they were painted: what the pictures are
 * checked against (tests/visual/ring-bake.spec.ts).
 */
let picturesOn = true;
export function setRingPictures(on: boolean) {
  picturesOn = on;
}
export const ringPicturesOn = () => picturesOn;

/**
 * A frame's size on screen (pixels per world unit) in hundredths: two
 * frames of one value are the same size, for telling when it has settled.
 */
export const ringRes = (res: number) => Math.round(res * 100) / 100;
/**
 * A painted size (pixels) as part of a ring's key, in hundredths: sizes
 * that close share a picture.
 */
export const ringSize = (px: number) => Math.round(px * 100);

/**
 * Pictures kept, the least lately used let go past `max`: a look's rings
 * are a handful, but sizes on screen come and go (a zoom, a bigger window).
 */
export class RingCache {
  private kept = new Map<string, BakedRing>();
  constructor(
    private max: number,
    private drop: (ring: BakedRing) => void = () => {},
  ) {}
  get(key: string, paint: () => BakedRing) {
    let ring = this.kept.get(key);
    if (ring) this.kept.delete(key);
    else ring = paint();
    this.kept.set(key, ring);
    for (const [old, gone] of this.kept) {
      if (this.kept.size <= this.max) break;
      this.kept.delete(old);
      this.drop(gone);
    }
    return ring;
  }
  clear() {
    for (const ring of this.kept.values()) this.drop(ring);
    this.kept.clear();
  }
  get size() {
    return this.kept.size;
  }
}

/**
 * A surface to paint on: two Graphics-like layers and their canvases. A rig
 * paints with Phaser's own Graphics (drawn by its canvas renderer, as the
 * Lobby draws), the Plaza with its 2D stand-in.
 */
export interface RingSurface {
  layers(
    width: number,
    height: number,
  ): {
    under: Phaser.GameObjects.Graphics;
    front: Phaser.GameObjects.Graphics;
    /** Paints what was drawn on each layer; null for an empty one. */
    finish(): {
      under: HTMLCanvasElement | null;
      front: HTMLCanvasElement | null;
    };
  };
}

/**
 * Paints a ring on a canvas `halfW` by `halfH` pixels (and two for the
 * smoothing) out from its centre each way, the centre on a whole pixel.
 */
export function paintRing(
  surface: RingSurface,
  key: string,
  halfW: number,
  halfH: number,
  res: number,
  paint: RingPainter,
): BakedRing {
  const ox = Math.ceil(halfW) + 2,
    oy = Math.ceil(halfH) + 2;
  const s = surface.layers(ox * 2, oy * 2);
  paint(s.under, s.front, ox, oy);
  const { under, front } = s.finish();
  return {
    key,
    under: under ? { canvas: under, key: `${key}|under` } : undefined,
    front: front ? { canvas: front, key: `${key}|front` } : undefined,
    ox,
    oy,
    res,
  };
}

/** A canvas of this size (a plain canvas: Phaser's textures take it). */
export function ringCanvas(width: number, height: number) {
  const c = document.createElement("canvas");
  c.width = width;
  c.height = height;
  return c;
}

/**
 * Records which methods were called on a Graphics-like layer, so an empty
 * layer is dropped instead of painted (a ring seen from the front puts
 * nothing in front of the fighter).
 */
export function trackDrawn<T extends object>(target: T) {
  let drawn = false;
  const proxy = new Proxy(target, {
    get(t, k, r) {
      const v = Reflect.get(t, k, r);
      if (typeof v !== "function") return v;
      return (...args: unknown[]) => {
        if (k !== "lineStyle" && k !== "fillStyle") drawn = true;
        const out = v.apply(t, args);
        return out === t ? proxy : out;
      };
    },
  });
  return { layer: proxy, drawn: () => drawn };
}

/**
 * The Plaza's surface: its 2D stand-in for Phaser's Graphics (fx-canvas.ts),
 * which it draws every effect with, so a ring painted here is the one it
 * drew live.
 */
export function canvasRingSurface(): RingSurface {
  return {
    layers(width, height) {
      const make = () => {
        const canvas = ringCanvas(width, height);
        return {
          canvas,
          ...trackDrawn(canvasGraphics(canvas.getContext("2d")!)),
        };
      };
      const under = make(),
        front = make();
      return {
        under: under.layer,
        front: front.layer,
        finish: () => ({
          under: under.drawn() ? under.canvas : null,
          front: front.drawn() ? front.canvas : null,
        }),
      };
    },
  };
}

/** How long a size on screen must have held before it is painted for (ms). */
export const RING_SETTLE_MS = 250;
/** The Plaza keeps this many pictures (a crowd's rings at one zoom). */
const CANVAS_KEPT = 48;
/**
 * Rings painted on the 2D surface, by key. One let go is only forgotten: a
 * frame may still hold its canvas to draw (the Plaza keeps a front layer's
 * calls until its fighter is drawn).
 */
const CANVAS_PAINTED = new RingCache(CANVAS_KEPT);
/** The size the 2D canvas last drew at, and when it last changed (ms). */
const canvasSize = { res: 0, since: 0 };

/**
 * A sink for effects drawn on a 2D canvas (the Plaza's `on`): they draw in
 * call order, so a ring's pictures go straight onto its two layers (the
 * effect's, or a back halo's own pair where the frame has one), at the
 * canvas's size on screen. None while that size is still moving (a zoom
 * easing: a picture for every size on the way would be painted once and
 * thrown away), or where no picture can be painted (no page: the unit
 * tests' stand-in canvases): the rings draw live then.
 */
export function canvasRingSink(
  on: CanvasRenderingContext2D,
  effect: RingLayers,
  now: number,
  halo: RingLayers = effect,
): RingSink | undefined {
  if (!picturesOn || typeof document === "undefined") return undefined;
  const res = on.getTransform().a;
  const size = ringRes(res);
  if (size !== canvasSize.res) {
    canvasSize.res = size;
    canvasSize.since = now;
  }
  if (Math.abs(now - canvasSize.since) < RING_SETTLE_MS) return undefined;
  return {
    res,
    ring: (key, halfW, halfH, paint) =>
      CANVAS_PAINTED.get(key, () =>
        paintRing(canvasRingSurface(), key, halfW, halfH, res, paint),
      ),
    place(ring, x, y, alpha, pair = "effect") {
      const to = pair === "halo" ? halo : effect;
      const put = (layer: Phaser.GameObjects.Graphics, pic?: RingPicture) => {
        if (pic)
          (layer as CanvasGraphics).image(
            pic.canvas,
            x,
            y,
            ring.ox,
            ring.oy,
            1 / ring.res,
            alpha,
          );
      };
      put(to.under, ring.under);
      put(to.front, ring.front);
    },
  };
}
