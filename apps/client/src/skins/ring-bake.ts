import type Phaser from "phaser";
import { canvasGraphics, type CanvasGraphics } from "./fx-canvas";

/**
 * The Mythic back rings' still parts, painted once and then placed as
 * pictures (owner, 15 Dec: the Mythic back ring lagged, on both lines, and
 * must look exactly as it did). The Goldmend halo's seven bands and the
 * Void Knight seal's three were stroked anew every frame, hundreds of
 * segments each; they never turn, so each is painted once per look (its
 * colours, its width as the fighter turns, the size on screen) and drawn as
 * one picture after that. What turns (fleurons, gems, diamonds, spokes,
 * rune ticks) is still drawn live, so its strokes keep their width on
 * screen at every angle, as before.
 *
 * The bands are painted by the same code that draws them live, on the same
 * kind of surface the frame is drawn on (Phaser's own canvas renderer for
 * the rig, the 2D stand-in for the Plaza), at the size on screen: the
 * picture is the drawing, to the pixel (tests/visual/ring-bake.spec.ts).
 */

/**
 * Paints a ring's still parts on the two layers, `under` (behind the
 * fighter) and `front` (over it), centred on (c, c), at the size on screen
 * (the caller scales every size to pixels).
 */
export type RingPainter = (
  under: Phaser.GameObjects.Graphics,
  front: Phaser.GameObjects.Graphics,
  c: number,
) => void;

/** One layer's picture: its canvas, and the ring's centre in it (pixels). */
export interface RingPicture {
  canvas: HTMLCanvasElement;
  /** Its texture in a Phaser game (the rig's sink adds it). */
  key: string;
}

/** A ring's still parts, painted: either layer may hold nothing. */
export interface BakedRing {
  key: string;
  under?: RingPicture;
  front?: RingPicture;
  /** The centre in each canvas (pixels), and pixels per world unit. */
  ox: number;
  oy: number;
  res: number;
}

/**
 * Where a frame's rings go (FxContext.rings): the rig's Phaser layers or the
 * Plaza's canvas. Unset, a ring draws live, as it always did.
 */
export interface RingSink {
  /**
   * The size to paint a ring drawn at the fighter's scale `sc`: screen
   * pixels per unit of its drawing (ringPx). The size on screen where it
   * stays put (the Lobby, the Plaza); in a fight, the size it was painted
   * at ahead of it, whatever the camera's zoom or the fighter's size do
   * meanwhile (the picture scales with them).
   */
  px(sc: number): number;
  /**
   * The ring for `key`, painted the first time it is asked for: `half`
   * pixels out from its centre each way, placed at `res` pixels per world
   * unit.
   */
  ring(key: string, half: number, res: number, paint: RingPainter): BakedRing;
  /**
   * Draws it centred on (x, y) at `alpha`, in its place in this frame's
   * drawing: what the effect draws after this call lands over it.
   */
  place(ring: BakedRing, x: number, y: number, alpha: number): void;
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
 * The width a ring is painted at (its turn to the camera, `kx`), in steps
 * fine enough that a step moves its side by under a third of a pixel: 56
 * between the narrowest (edge-on, `floor`) and full width, both exact. The
 * Lobby (full width) and the Plaza (full or edge-on) land on a step; only a
 * fighter turned part-way in a fight rounds.
 */
export const RING_WIDTH_STEPS = 56;
export function ringWidthStep(kx: number, floor: number) {
  const step = (1 - floor) / RING_WIDTH_STEPS;
  const n = Math.round((Math.min(1, Math.max(floor, kx)) - floor) / step);
  return n === RING_WIDTH_STEPS ? 1 : floor + n * step;
}
/** Every width a ring can be painted at, for painting them all ahead. */
export function ringWidthSteps(floor: number) {
  return Array.from({ length: RING_WIDTH_STEPS + 1 }, (_, n) =>
    ringWidthStep(floor + ((1 - floor) * n) / RING_WIDTH_STEPS, floor),
  );
}
/**
 * A ring's size on screen, as pixels per unit of its drawing (the fighter's
 * scale times the camera's zoom), in hundredths: part of its key.
 */
export const ringPx = (px: number) =>
  Math.max(0.25, Math.round(px * 100) / 100);

/**
 * A surface to paint on: two Graphics-like layers and their canvases. The
 * rig paints with Phaser's own Graphics (drawn by its canvas renderer, as
 * the Lobby draws), the Plaza with its 2D stand-in.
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
 * Paints a ring on a square canvas `half` pixels (and two for the
 * smoothing) out from its centre each way, the centre on a whole pixel.
 */
export function paintRing(
  surface: RingSurface,
  key: string,
  half: number,
  res: number,
  paint: RingPainter,
): BakedRing {
  const c = Math.ceil(half) + 2;
  const s = surface.layers(c * 2, c * 2);
  paint(s.under, s.front, c);
  const { under, front } = s.finish();
  return {
    key,
    under: under ? { canvas: under, key: `${key}|under` } : undefined,
    front: front ? { canvas: front, key: `${key}|front` } : undefined,
    ox: c,
    oy: c,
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

/** Rings painted on the 2D surface so far, by key. */
const CANVAS_PAINTED = new Map<string, BakedRing>();
/**
 * A sink for effects drawn on a 2D canvas (the Plaza's `on`): they draw in
 * call order, so a ring's pictures go straight onto its two layers, at the
 * canvas's size on screen. None where no picture can be painted (no page:
 * the unit tests' stand-in canvases), and the rings draw live there.
 */
export function canvasRingSink(
  on: CanvasRenderingContext2D,
  under: Phaser.GameObjects.Graphics,
  front: Phaser.GameObjects.Graphics,
): RingSink | undefined {
  if (!picturesOn || typeof document === "undefined") return undefined;
  const res = on.getTransform().a;
  return {
    px: (sc) => ringPx(sc * res),
    ring(key, half, r, paint) {
      let ring = CANVAS_PAINTED.get(key);
      if (!ring) {
        ring = paintRing(canvasRingSurface(), key, half, r, paint);
        CANVAS_PAINTED.set(key, ring);
      }
      return ring;
    },
    place(ring, x, y, alpha) {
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
      put(under, ring.under);
      put(front, ring.front);
    },
  };
}
