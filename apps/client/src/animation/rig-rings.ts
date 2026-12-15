import type Phaser from "phaser";
import { battleCurves } from "../battle-curves";
import {
  paintRing,
  ringPx,
  ringCanvas,
  trackDrawn,
  type BakedRing,
  type RingPainter,
  type RingSink,
  type RingSurface,
} from "../skins/ring-bake";

/**
 * A fighter rig's Mythic back ring pictures (skins/ring-bake.ts) and the
 * layers over them. A rig draws its effects on two Graphics, behind the
 * fighter and over it; a ring placed as a picture must sit at its place in
 * that drawing, over what was drawn before it and under what comes after.
 * So each side has, in depth order: the rig's own layer (what comes before
 * the ring), the ring's picture, and a layer over it (`under` / `over`
 * here), which the frame moves on to once the ring is placed and keeps for
 * the rest of the frame. With no ring placed, the layers over are just the
 * end of the same drawing.
 */

/** Rings painted so far, by key, for every rig and scene. */
const PAINTED = new Map<string, BakedRing>();

/**
 * Phaser's own Graphics, drawn by its canvas renderer onto a plain canvas
 * (Graphics.generateTexture): the Lobby's renderer, and the same shapes as
 * a fight's (its ellipses are Phaser's polygons, not a canvas's curves).
 */
export function phaserRingSurface(scene: Phaser.Scene): RingSurface {
  return {
    layers(width, height) {
      const make = () => {
        const g = scene.make.graphics({}, false);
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
        l.g.generateTexture(canvas as unknown as string, width, height);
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

/** The ring painted for `key` (painting it the first time). */
export function rigRing(
  scene: Phaser.Scene,
  key: string,
  half: number,
  res: number,
  paint: RingPainter,
) {
  let ring = PAINTED.get(key);
  if (!ring) {
    ring = paintRing(phaserRingSurface(scene), key, half, res, paint);
    PAINTED.set(key, ring);
  }
  for (const pic of [ring.under, ring.front])
    if (pic && !scene.textures.exists(pic.key))
      scene.textures.addCanvas(pic.key, pic.canvas);
  return ring;
}

export class RigRings {
  /** The layers over each side's ring picture. */
  readonly under: Phaser.GameObjects.Graphics;
  readonly over: Phaser.GameObjects.Graphics;
  private pictures: {
    under?: Phaser.GameObjects.Image;
    over?: Phaser.GameObjects.Image;
  } = {};
  /** The depths of the rig's own layers behind and over the fighter. */
  private depths = { under: 0, over: 0 };
  private visible = true;
  constructor(
    private scene: Phaser.Scene,
    under: number,
    over: number,
  ) {
    this.under = battleCurves(scene.add.graphics());
    this.over = battleCurves(scene.add.graphics());
    this.setDepths(under, over);
  }
  /** A new frame: no ring placed yet, the layers over it empty. */
  begin() {
    this.under.clear();
    this.over.clear();
    this.pictures.under?.setVisible(false);
    this.pictures.over?.setVisible(false);
  }
  /**
   * The size rings are painted at, pinned by `warm` for a fight (pixels per
   * unit of the fighter's drawing): the camera's zoom and the fighter's
   * size move in a fight (an ultimate's punch, a knockout, a raid's
   * framing, Giant), and a picture painted ahead scales with them rather
   * than being painted again mid-fight. Unpinned, rings are painted at the
   * size on screen (the Lobby, previews).
   */
  private pinnedPx?: number;
  /** Paints still to come for the fight, by `warm`. */
  private toPaint: (() => void)[] = [];
  private warmedFor = "";
  private sinkFor(
    fx: {
      g: Phaser.GameObjects.Graphics;
      under: Phaser.GameObjects.Graphics;
    },
    zoom: number,
  ): RingSink {
    return {
      px: (sc) => this.pinnedPx ?? ringPx(sc * zoom),
      ring: (key, half, r, paint) => rigRing(this.scene, key, half, r, paint),
      place: (ring, x, y, alpha) => {
        this.show("under", ring.under?.key, ring, x, y, alpha);
        this.show("over", ring.front?.key, ring, x, y, alpha);
        fx.under = this.under;
        fx.g = this.over;
      },
    };
  }
  /**
   * The sink for one frame's effects, at the camera's zoom: placing a ring
   * shows its pictures and moves `fx` on to the layers over them.
   */
  sink(
    fx: {
      g: Phaser.GameObjects.Graphics;
      under: Phaser.GameObjects.Graphics;
    },
    zoom: number,
  ): RingSink {
    return this.sinkFor(fx, zoom);
  }
  /**
   * Paints ahead every picture this look's ring can take in a fight (the
   * loading screen: nothing is painted mid-fight), `paints` from
   * skin-fx.ts ringPaints at the fighter's scale and the camera's zoom,
   * pinning their size. Works for at most `budgetMs` a call (0: only asks);
   * true once all are painted.
   */
  warm(
    look: string,
    zoom: number,
    sc: number,
    paints: (sink: RingSink) => (() => void)[],
    budgetMs: number,
  ) {
    if (look !== this.warmedFor) {
      this.warmedFor = look;
      this.pinnedPx = ringPx(sc * zoom);
      const fx = { g: this.over, under: this.under };
      this.toPaint = paints(this.sinkFor(fx, zoom));
    }
    const start = performance.now();
    while (this.toPaint.length && performance.now() - start < budgetMs)
      this.toPaint.shift()!();
    return this.toPaint.length === 0;
  }
  private show(
    side: "under" | "over",
    key: string | undefined,
    ring: BakedRing,
    x: number,
    y: number,
    alpha: number,
  ) {
    if (!key) return;
    let pic = this.pictures[side];
    if (!pic) {
      pic = this.pictures[side] = this.scene.add
        .image(0, 0, key)
        .setVisible(this.visible);
      this.setDepths(this.depths.under, this.depths.over);
    }
    const source = this.scene.textures.get(key).getSourceImage();
    pic
      .setTexture(key)
      .setOrigin(ring.ox / source.width, ring.oy / source.height)
      .setScale(1 / ring.res)
      .setPosition(x, y)
      .setAlpha(alpha)
      .setVisible(this.visible);
  }
  /**
   * Just over the rig's own layers, behind the fighter (`under`) and over it
   * (`over`): each picture just above its layer, and the layer over it just
   * above the picture.
   */
  setDepths(under: number, over: number) {
    this.depths = { under, over };
    this.pictures.under?.setDepth(under + 0.001);
    this.under.setDepth(under + 0.002);
    this.pictures.over?.setDepth(over + 0.001);
    this.over.setDepth(over + 0.002);
  }
  setVisible(visible: boolean) {
    this.visible = visible;
    this.under.setVisible(visible);
    this.over.setVisible(visible);
    if (!visible) {
      this.pictures.under?.setVisible(false);
      this.pictures.over?.setVisible(false);
    }
  }
  destroy() {
    this.under.destroy();
    this.over.destroy();
    this.pictures.under?.destroy();
    this.pictures.over?.destroy();
  }
}
