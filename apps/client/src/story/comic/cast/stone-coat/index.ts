/**
 * Terradon asleep, curled up in stone (ComicActor.stone; chapter 1's
 * opening): the boulder that blocks the road is Terradon, so its stone is
 * drawn over the rig as it sits, and comes off it where it sits. Nothing is
 * swapped: the same figure, at the same size, all the way through.
 *
 * From behind to in front, always: the rig, the stone, the grass at its foot,
 * the sprout on top.
 */
import { addCanvasTexture } from "../../../../canvas-texture";
import { reducedMotion } from "../../../../reduced-motion";
import type { StoneWay, WornStone } from "../../comic-types";
import type { ComicRig, RigMaker } from "../guest";
import { CRUMBLES, drawCrumbling } from "./crumbles";
import {
  ANCHOR,
  GROUND,
  PICTURES,
  PX,
  ROOM,
  TALL,
  WIDE,
  eased,
  through,
  type OnLayer,
  type StoneArt,
} from "./frame";
import { drawPebbles } from "./pebbles";
import { drawSliding, SLIDES } from "./slides";
import { drawSprout } from "./sprout";

const FULL = {
  w: ROOM.left + WIDE + ROOM.right,
  h: ROOM.top + TALL + ROOM.bottom,
};
/** Over all of its own figure, and under the next one (comic-rig-game.ts). */
const OVER_FIGURE = 4;

/** Reduce motion: how long each still fades into the next, and how long the
 *  middle one is shown, ms. */
const FADES_MS = 300,
  HALFWAY_MS = 1100;
/** Its three stills: whole, halfway off, off. (Before the panel's start is
 *  soon enough for the first, and past its end late enough for the last.) */
const stills = (half: number) => [
  { of: -1, from: -1e6, until: 0 },
  { of: half, from: 0, until: HALFWAY_MS },
  { of: 1e6, from: HALFWAY_MS, until: 2e6 },
];

const DRAW: Record<
  StoneWay,
  {
    draw: (
      g: CanvasRenderingContext2D,
      art: StoneArt,
      t: number,
      onLayer: OnLayer,
      /** A still: nothing in the air. */
      still: boolean,
    ) => void;
    ends: number;
    /** When half of it is off: Reduce motion's middle still. */
    half: number;
  }
> = {
  crumbles: { draw: drawCrumbling, ends: CRUMBLES.ends, half: 1690 },
  slides: { draw: drawSliding, ends: SLIDES.ends, half: 1750 },
};
/** How long it takes to come off, ms from the poke. */
export const stoneTakes = (way: StoneWay) => DRAW[way].ends;

/** The painted pictures its stone is drawn from. */
export const stonePictures: readonly string[] = Object.values(PICTURES);

/** The flower: when it opens. */
const POPS = { at: 300, ms: 760 };
/** One breath asleep, ms, and how far its stone rises in it. */
const BREATH_MS = 3600,
  BREATH = 0.013;

/** How far into coming off it is at `ms` of its panel: before it, -1. */
const timeOf = (stone: WornStone, ms: number | undefined) => {
  if (stone.wakes === undefined) return stone.off ? Infinity : -1;
  return ms === undefined ? Infinity : ms - stone.wakes;
};

/** The sprout springs open, a little too far, and back. */
function openAt(t: number) {
  const k = through(t, POPS.at, POPS.at + POPS.ms);
  if (k <= 0 || k >= 1) return k;
  return 1 - Math.cos(k * Math.PI * 2.5) * (1 - k) ** 2;
}

/** It shivers when it is poked, and again as it breaks. */
const shiver = (t: number) => {
  if (t < 0) return 0;
  const one = (from: number, ms: number, far: number) => {
    const k = through(t, from, from + ms);
    return k > 0 && k < 1
      ? Math.sin((t - from) * 0.075) * far * Math.sin(Math.PI * k)
      : 0;
  };
  return one(0, 480, 6) + one(860, 420, 4);
};

const contextOf = (canvas: HTMLCanvasElement) => {
  const g = canvas.getContext("2d");
  if (!g)
    throw new Error(
      `stone-coat: no 2D context, ${canvas.width} × ${canvas.height} px`,
    );
  return g;
};

/** Its shadow on the ground, longest away from the Vale's low sun (as the
 *  boulder of the scenery has it). It goes as the stone does: Terradon has a
 *  shadow of its own. */
function drawShade(g: CanvasRenderingContext2D, dark: number) {
  if (dark <= 0) return;
  g.save();
  g.translate(SHADE.x, SHADE.y);
  g.scale(SHADE.half, SHADE.high);
  const soft = g.createRadialGradient(0, 0, 0.55, 0, 0, 1);
  soft.addColorStop(0, `rgba(58,34,44,${0.42 * dark})`);
  soft.addColorStop(1, "rgba(58,34,44,0)");
  g.fillStyle = soft;
  g.fillRect(-1, -1, 2, 2);
  g.restore();
}
const SHADE = { x: 455, y: 546, half: 400, high: 34 } as const;

/** Its canvas, and the ones it is put together on. */
class Slab {
  readonly canvas = document.createElement("canvas");
  private readonly g = contextOf(this.canvas);
  private readonly layers: CanvasRenderingContext2D[] = [];
  private depth = 0;
  private zoom = 1;

  /** Cleared, `zoom` of its pixels one of the frame's. */
  open(zoom: number) {
    this.zoom = zoom;
    return this.clear(this.g);
  }
  private clear(g: CanvasRenderingContext2D) {
    const w = Math.round(FULL.w * this.zoom),
      h = Math.round(FULL.h * this.zoom);
    if (g.canvas.width !== w || g.canvas.height !== h) {
      g.canvas.width = w;
      g.canvas.height = h;
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.clearRect(0, 0, w, h);
    g.setTransform(
      this.zoom,
      0,
      0,
      this.zoom,
      ROOM.left * this.zoom,
      ROOM.top * this.zoom,
    );
    return g;
  }
  readonly onLayer: OnLayer = (draw, to) => {
    const l = this.clear(
      (this.layers[this.depth] ??= contextOf(document.createElement("canvas"))),
    );
    this.depth++;
    draw(l);
    this.depth--;
    to.drawImage(l.canvas, -ROOM.left, -ROOM.top, FULL.w, FULL.h);
  };
  destroy() {
    for (const { canvas } of [this.g, ...this.layers])
      canvas.width = canvas.height = 0;
  }
}

/** Each one's texture has a name of its own. */
let made = 0;

/** `make`'s Terradon in its `stone`, from its painted `pictures`. */
export const withStone =
  (
    make: RigMaker,
    stone: WornStone,
    pictures: ReadonlyMap<string, HTMLCanvasElement>,
  ): RigMaker =>
  (scene, depth, order): ComicRig => {
    const rig = make(scene, depth, order);
    const art = Object.fromEntries(
      Object.entries(PICTURES).map(([part, name]) => {
        const picture = pictures.get(name);
        if (!picture) throw new Error(`stone-coat: no picture "${name}"`);
        return [part, picture];
      }),
    ) as unknown as StoneArt;
    const slab = new Slab();
    /** Its texture, made anew when its canvas has another size: a texture
     *  keeps the size it was made at. */
    let key: string | undefined,
      sized = 0;
    const image = scene.add
      .image(0, 0, "__DEFAULT")
      .setDepth(depth + OVER_FIGURE);
    const texture = (zoom: number) => {
      if (key !== undefined && zoom === sized) return;
      const old = key;
      key = `comic-stone-${made++}`;
      sized = zoom;
      addCanvasTexture(scene.textures, key, slab.canvas);
      image
        .setTexture(key)
        .setOrigin(
          (ROOM.left + ANCHOR.x) / FULL.w,
          (ROOM.top + ANCHOR.y) / FULL.h,
        );
      if (old !== undefined) scene.textures.remove(old);
    };
    const { draw, ends, half } = DRAW[stone.way];

    /** The stone at `t`, breathing while it is whole. */
    const paint = (
      g: CanvasRenderingContext2D,
      t: number,
      now: number,
      still = false,
    ) => {
      g.save();
      const asleep = 1 - eased(t, -300, 0);
      const rise =
        1 + BREATH * asleep * Math.sin((now / BREATH_MS) * Math.PI * 2);
      g.translate(still ? 0 : shiver(t), GROUND * (1 - rise));
      g.scale(1, rise);
      drawShade(g, 1 - eased(t, ends - 1300, ends - 300));
      draw(g, art, t, slab.onLayer, still);
      if (!still) drawPebbles(g, t);
      g.restore();
    };

    return {
      ...rig,
      get lift() {
        return rig.lift;
      },
      render(frame, x, y, now, scale, alpha) {
        rig.render(frame, x, y, now, scale, alpha);
        const t = timeOf(stone, frame.ms);
        const calm = reducedMotion() && frame.ms !== undefined;
        const zoom = Math.min(1, (scale * scene.cameras.main.zoom) / PX);
        const g = slab.open(zoom);
        texture(zoom);
        if (calm && stone.wakes !== undefined) {
          for (const { of, from, until } of stills(half)) {
            const shown =
              eased(t, from, from + FADES_MS) *
              (1 - eased(t, until, until + FADES_MS));
            if (shown > 0)
              slab.onLayer((l) => {
                l.globalAlpha = shown;
                paint(l, of, 0, true);
              }, g);
          }
        } else paint(g, t, now);
        if (!stone.noGrass) g.drawImage(art.grass, 0, 0);
        const flower = rig.crestOn?.();
        /** Still, its flower opens as the first still fades. */
        const open = calm ? eased(t, 0, FADES_MS) : openAt(t);
        if (flower) {
          const own = open >= 1 && (t >= ends || calm);
          flower.setVisible(own);
          if (!own) {
            // Drawn where the rig has its own this frame, sway and all.
            const m = flower.getWorldTransformMatrix();
            const k = PX / scale;
            g.save();
            g.translate(ANCHOR.x - x * k, ANCHOR.y - y * k);
            g.scale(k, k);
            g.transform(m.a, m.b, m.c, m.d, m.tx, m.ty);
            const { width, height, originX, originY } = flower;
            g.translate(-originX * width, -originY * height);
            const art = width / CREST.w;
            g.scale(art, art);
            g.transform(...CREST.in);
            drawSprout(g, open);
            g.restore();
          }
        }
        image
          .setPosition(x, y)
          .setScale(scale / PX / zoom)
          .setAlpha(alpha);
      },
      destroy() {
        rig.destroy();
        image.destroy();
        if (key !== undefined) scene.textures.remove(key);
        slab.destroy();
      },
    };
  };

/** The rig's own crest part: its crop's width, and the matrix its drawing
 *  stands in there (Terradon looking left: its viewBox is 60 2 74 54). */
const CREST = {
  w: 74,
  in: [1.08 * 1.17, 0, 0, 1.17, -8 - 17 * 1.08 - 60, -20.06 - 2],
} as const satisfies { w: number; in: readonly number[] };
