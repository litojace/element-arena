import type Phaser from "phaser";
import { battleCurves } from "../battle-curves";
import { addCanvasTexture } from "../canvas-texture";
import { generateGraphicsTexture } from "../graphics-bake";
import { turnAbout, type Point } from "./turn-about";
import {
  paintRing,
  ringCanvas,
  ringPicturesOn,
  ringRes,
  RingCache,
  RING_SETTLE_MS,
  trackDrawn,
  type BakedRing,
  type RingPainter,
  type RingPicture,
  type RingSink,
  type RingSurface,
} from "../skins/ring-bake";

/**
 * A stage rig's ring pictures (skins/ring-bake.ts) and the layers over them.
 * A rig draws its effects on three Graphics: behind the fighter, a back
 * halo's just over its body, and the front effects over everything
 * (rig-depth.ts). A ring placed as a picture must lie over what the frame
 * drew before it and under what it draws after. So each picture placed on a
 * side opens a tier there: the picture, and a fresh Graphics over it, which
 * the frame moves on to for what it draws next on that side. In depth order
 * a side is: the rig's own layer, then each tier's picture and layer in the
 * order they were placed. The frame's drawing order is kept by
 * construction, however many pictures it places.
 *
 * Only for a rig drawn by Phaser's canvas renderer (the menus' stages): a
 * fight's WebGL draws its rings live (ring-bake.ts says why).
 */

/** Whether this scene is drawn on a 2D canvas (a stage), not by WebGL. */
export function drawnOnCanvas(scene: Phaser.Scene) {
  const renderer = scene.sys?.game?.renderer as object | undefined;
  return !!renderer && !("gl" in renderer);
}

/**
 * Phaser's own Graphics, drawn by its canvas renderer onto a plain canvas:
 * the stage's renderer, so the picture's shapes are the frame's.
 */
function phaserRingSurface(scene: Phaser.Scene): RingSurface {
  return {
    layers(width, height) {
      const make = () => {
        // As a rig's own layers are made (rig.ts).
        const g = battleCurves(scene.make.graphics({}, false));
        return { g, ...trackDrawn(g) };
      };
      const under = make(),
        front = make();
      const paint = (l: ReturnType<typeof make>) => {
        if (!l.drawn()) {
          l.g.destroy();
          return null;
        }
        const canvas = ringCanvas(width, height);
        // (Through the helper: Phaser's shared bake camera keeps every
        // Graphics and scene it was given otherwise, graphics-bake.ts.)
        generateGraphicsTexture(l.g, canvas, width, height);
        l.g.destroy();
        return canvas;
      };
      return {
        under: under.layer,
        front: front.layer,
        finish: () => ({ under: paint(under), front: paint(front) }),
      };
    },
  };
}

/** A stage keeps this many pictures (a look's rings, at a few sizes). */
const SCENE_KEPT = 24;
/** Each scene's pictures: its textures go with them. */
const painted = new WeakMap<Phaser.Scene, RingCache>();
function sceneRings(scene: Phaser.Scene) {
  let cache = painted.get(scene);
  if (!cache) {
    cache = new RingCache(SCENE_KEPT, (ring) => {
      for (const pic of [ring.under, ring.front])
        if (pic && scene.textures.exists(pic.key))
          scene.textures.remove(pic.key);
    });
    painted.set(scene, cache);
  }
  return cache;
}

/** The ring painted for `key` in this scene (painting it the first time). */
function rigRing(
  scene: Phaser.Scene,
  key: string,
  halfW: number,
  halfH: number,
  res: number,
  paint: RingPainter,
) {
  return sceneRings(scene).get(key, () => {
    const ring = paintRing(
      phaserRingSurface(scene),
      key,
      halfW,
      halfH,
      res,
      paint,
    );
    // (No read-back of their pixels, as Phaser's addCanvas does:
    // canvas-texture.ts.)
    for (const pic of [ring.under, ring.front])
      if (pic) addCanvasTexture(scene.textures, pic.key, pic.canvas);
    return ring;
  });
}

/** A rig's layers a picture can go over (rig-depth.ts). */
export type RingSide = "under" | "halo" | "over";
const SIDES = ["under", "halo", "over"] as const;
const perSide = <T>(make: () => T): Record<RingSide, T> => ({
  under: make(),
  halo: make(),
  over: make(),
});
/** The effect's layers, which placing a picture moves on (FxContext). */
interface FxLayers {
  g: Phaser.GameObjects.Graphics;
  under: Phaser.GameObjects.Graphics;
  halo?: Phaser.GameObjects.Graphics;
}
/** A picture and the layer over it. */
interface Tier {
  picture: Phaser.GameObjects.Image;
  layer: Phaser.GameObjects.Graphics;
}
/**
 * Depth between one tier's picture and its layer, and the next tier's: far
 * finer than the rig's own tiers (rig-depth.ts: the pet's is a thousandth
 * over the halo's), so a halo's pictures stay under its fighter's pet.
 */
export const TIER_STEP = 0.0001;

export class RigRings {
  /** Each side's tiers, reused frame after frame, and how many are in use. */
  private tiers = perSide<Tier[]>(() => []);
  private used = perSide(() => 0);
  private visible = true;
  /** The size the stage last drew at, and when it last changed (ms). */
  private size = { res: 0, since: 0 };
  /** The depths of the rig's own layers, which the tiers lie just above. */
  private depths = perSide(() => 0);
  constructor(private scene: Phaser.Scene) {}
  /** A new frame: no picture placed yet, every tier's layer empty. */
  begin() {
    for (const side of SIDES) {
      for (let i = 0; i < this.used[side]; i++) {
        this.tiers[side][i].picture.setVisible(false);
        this.tiers[side][i].layer.clear();
      }
      this.used[side] = 0;
    }
  }
  /**
   * The sink for one frame's effects, at the camera's zoom (pixels per
   * world unit) and the frame's time `now` (ms): placing a ring shows its
   * pictures and moves `fx` on to the layers over them. None while pictures
   * are off, or while the size on screen is still moving (a picture for
   * every size on the way would be painted once and thrown away): the
   * rings draw live then.
   */
  sink(fx: FxLayers, zoom: number, now: number): RingSink | undefined {
    if (!ringPicturesOn()) return undefined;
    const size = ringRes(zoom);
    if (size !== this.size.res) this.size = { res: size, since: now };
    if (Math.abs(now - this.size.since) < RING_SETTLE_MS) return undefined;
    return {
      res: zoom,
      ring: (key, halfW, halfH, paint) =>
        rigRing(this.scene, key, halfW, halfH, zoom, paint),
      place: (ring, x, y, alpha, pair = "effect") => {
        if (ring.under)
          fx.under = this.show("under", ring.under, ring, x, y, alpha);
        if (!ring.front) return;
        // A back halo's near side goes on its own layer where the rig has
        // one, under the pet; anything else over the fighter's effects.
        if (pair === "halo" && fx.halo)
          fx.halo = this.show("halo", ring.front, ring, x, y, alpha);
        else fx.g = this.show("over", ring.front, ring, x, y, alpha);
      },
    };
  }
  /** The layer over everything placed on a side this frame, if any was. */
  top(side: RingSide) {
    const n = this.used[side];
    return n ? this.tiers[side][n - 1].layer : undefined;
  }
  /** Opens the side's next tier with this picture; returns its layer. */
  private show(
    side: RingSide,
    pic: RingPicture,
    ring: BakedRing,
    x: number,
    y: number,
    alpha: number,
  ) {
    const i = this.used[side]++;
    let tier = this.tiers[side][i];
    if (!tier) {
      tier = {
        picture: this.scene.add.image(0, 0, pic.key),
        layer: battleCurves(this.scene.add.graphics()),
      };
      this.tiers[side].push(tier);
      this.setDepths(this.depths);
    }
    tier.picture
      .setTexture(pic.key)
      .setOrigin(ring.ox / pic.canvas.width, ring.oy / pic.canvas.height)
      .setScale(1 / ring.res)
      .setPosition(x, y)
      .setAlpha(alpha)
      .setVisible(this.visible);
    tier.layer.setVisible(this.visible);
    return tier.layer;
  }
  /** Each side's tiers just over the rig's own layer there, in order. */
  setDepths(depths: Record<RingSide, number>) {
    this.depths = depths;
    for (const side of SIDES)
      this.tiers[side].forEach((tier, i) => {
        tier.picture.setDepth(this.depths[side] + TIER_STEP * (2 * i + 1));
        tier.layer.setDepth(this.depths[side] + TIER_STEP * (2 * i + 2));
      });
  }
  setVisible(visible: boolean) {
    this.visible = visible;
    for (const side of SIDES)
      this.tiers[side].forEach((tier, i) => {
        tier.layer.setVisible(visible);
        tier.picture.setVisible(visible && i < this.used[side]);
      });
  }
  /** Turn this frame's pictures and layers with their fighter (rig.turn). */
  turn(pivot: Point, angle: number) {
    for (const side of SIDES)
      for (const { picture, layer } of this.tiers[side].slice(
        0,
        this.used[side],
      )) {
        turnAbout(picture, picture, pivot, angle);
        turnAbout(layer, { x: 0, y: 0 }, pivot, angle);
      }
  }
  destroy() {
    for (const side of SIDES)
      for (const tier of this.tiers[side]) {
        tier.picture.destroy();
        tier.layer.destroy();
      }
  }
}
