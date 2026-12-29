/**
 * Prismell in the battle scene. Every piece (boss-prismell-paint.ts) is
 * painted once into one atlas when the raid's scene starts (fixed density,
 * never read back); each frame only places, turns, scales and fades images
 * from it (boss-prismell.ts says which and where). Glows go in their own
 * additive layer. Like the other bosses' rigs, the images live in a
 * container that follows the boss's graphics layer, just above it, and go
 * away with that layer.
 */
import type Phaser from "phaser";
import { noteBossAnchors } from "./boss-anchors/boss-anchors";
import { addCanvasTexture } from "./canvas-texture";
import { keepPrepainted, takePrepainted } from "./boss-prepaint";
import {
  keepPage,
  pageTexture,
  queuePage,
  type DesignPage,
} from "./boss-redesign/kit/page";
import { withCells, type Splits } from "./boss-redesign/kit/split";
import { pageAtHand } from "./boss-redesign/page-at-hand";
import { bossRedesignOf } from "./boss-redesign/registry";
import { standIn } from "./boss-redesign/stand-in/silhouette";
import { fxFor } from "./fx-engine";
import {
  paintPrismellAtlas,
  paintPrismellClose,
  prismellFacing,
  prismellPlacements,
  prismellPose,
  type PrismellCue,
  type PrismellFrame,
  type PrismellPose,
} from "./boss-prismell";

export const PRISMELL_ATLAS = "prismell-atlas";
/** Seen close, in a comic (boss-prismell.ts, paintPrismellClose). */
const CLOSE_ATLAS = "prismell-atlas-close";
type AtlasKey = typeof PRISMELL_ATLAS | typeof CLOSE_ATLAS;

export interface PrismellLook extends PrismellCue {
  /** The boss's position in the graphics layer (its floor point). */
  x: number;
  y: number;
  /** Where it faces (screen radians). */
  angle: number;
  gilded: boolean;
  /** Parts of the pose set by the caller, over the fight's (a story comic). */
  pose?: Partial<PrismellPose>;
  /** Drawn from the classic close atlas (readyAtlas), with no fight's marks. */
  close?: boolean;
}

type Sorted = Phaser.GameObjects.Image & { vz: number };
interface Rig {
  root: Phaser.GameObjects.Container;
  actor: Phaser.GameObjects.Container;
  glows: Phaser.GameObjects.Container;
  front: Phaser.GameObjects.Graphics;
  /** The shut shell's ring, among the images: made for a design that asks. */
  ring?: Phaser.GameObjects.Graphics & { vz: number };
  images: Map<string, Sorted>;
  frame: number;
  facing?: number;
}
const rigs = new WeakMap<Phaser.GameObjects.Graphics, Rig>();
const frames: Record<AtlasKey, Map<string, PrismellFrame>> = {
  [PRISMELL_ATLAS]: new Map(),
  [CLOSE_ATLAS]: new Map(),
};
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/** Paint the atlas now (while the battle loads), not on the first frame. */
export const prewarmAtlas = (scene: Phaser.Scene) => {
  atlas(scene, PRISMELL_ATLAS);
};
/** The design it is drawn in, if not today's (boss-redesign/). */
const design = () => bossRedesignOf("prismatail");
const designPage = (): DesignPage | undefined => {
  const drawn = design();
  return (
    drawn && {
      boss: "prismatail",
      key: `${PRISMELL_ATLAS}-${drawn.name}`,
      pieces: drawn.pieces,
      picture: drawn.picture,
    }
  );
};
/** Does its own page have its shade on the floor? */
export const prismellCastsShade = () => !!design()?.build.ground;
/** Ask the battle's loader for its page, if it ships as a picture. */
export const queueAtlas = (scene: Phaser.Scene) => {
  const page = designPage();
  if (page) queuePage(scene, page);
};
/** Paint the atlas ahead, in the raid room (boss-prepaint.ts). */
export const prepaintAtlas = () => {
  const page = designPage();
  if (page) keepPage(page);
  else keepPrepainted("prismatail", paintPrismellAtlas);
};
const CLOSE_KEY = "prismatail:close";
/** Paint the classic drawing's close view ahead (boss-prepaint.ts). */
export const prepaintCloseAtlas = () =>
  keepPrepainted(CLOSE_KEY, paintPrismellClose);
/**
 * Its art made ready for a scene that has no loading screen of its own (a
 * story comic, its close view; the finale's room): what it resolves to puts it
 * in the scene.
 */
export async function readyAtlas({ close = false } = {}) {
  const placePicture = await pageAtHand(designPage());
  return (scene: Phaser.Scene) => {
    placePicture(scene);
    atlas(scene, close ? CLOSE_ATLAS : PRISMELL_ATLAS);
  };
}
interface Sheet {
  key: string;
  find(piece: string): Omit<PrismellFrame, "x" | "y"> | undefined;
  /** Pieces in more than one cell (a redesign's page only). */
  splits?: Splits;
}
const classic = (key: AtlasKey): Sheet => ({
  key,
  find: (name) => frames[key].get(name),
});
/** What it is drawn from: its design's page, seen close or not, or a classic atlas. */
function atlas(scene: Phaser.Scene, key: AtlasKey): Sheet {
  const page = designPage();
  if (page) {
    const { frames: found, splits } = pageTexture(scene, page);
    return { key: page.key, find: (name) => found[name], splits };
  }
  if (scene.textures.exists(key)) return classic(key);
  const A =
    key === CLOSE_ATLAS
      ? takePrepainted(CLOSE_KEY, paintPrismellClose)
      : takePrepainted("prismatail", paintPrismellAtlas);
  // A plain image source (canvas-texture.ts): no pixel read-back.
  const texture = addCanvasTexture(scene.textures, key, A.canvas);
  for (const [name, f] of Object.entries(A.frames)) {
    texture?.add(name, 0, f.x, f.y, f.w, f.h);
    frames[key].set(name, f);
  }
  return classic(key);
}

/**
 * Show Prismell for this frame in the graphics layer `g`. Returns where its
 * head, heart (the weak point), shell and eyes are in that layer, or false
 * when the layer is not in a running scene.
 */
export function paintPrismell(g: Phaser.GameObjects.Graphics, o: PrismellLook) {
  const scene = g.scene;
  if (!scene?.sys?.isActive?.()) return false;
  const rig = rigs.get(g) ?? createRig(g);
  const facing = prismellFacing(o.angle, rig.facing);
  rig.facing = facing;
  const P = { ...prismellPose(o), ...o.pose };
  const build = design()?.build;
  build?.temper?.settle(P, { ...o, lavish: fxFor(scene).lavish });
  const placed = prismellPlacements(P, facing, o.phase, build);
  const sheet = atlas(scene, o.close ? CLOSE_ATLAS : PRISMELL_ATLAS);
  rig.frame = scene.game.loop.frame;
  rig.root.setData("facing", facing);
  rig.root.setData("view", placed.view);
  rig.root.setData("expr", P.look);
  rig.root.setDepth(g.depth + 0.001).setAlpha(g.alpha);
  rig.actor.setPosition(o.x, o.y);
  rig.glows.setPosition(o.x, o.y);
  rig.front.setPosition(o.x, o.y).clear();
  const tint =
    o.hurt > 0.65 && !o.dead
      ? 0xffe8f4
      : o.gilded && !build?.ownGold
        ? 0xffe6b8
        : 0xffffff;
  const seen = new Set<string>();
  const show = (
    list: typeof placed.images,
    layer: Phaser.GameObjects.Container,
  ) => {
    for (const p of withCells(list, sheet.splits)) {
      const f = sheet.find(p.piece);
      if (!f) continue;
      let img = rig.images.get(p.key);
      if (!img) {
        img = scene.add.image(0, 0, sheet.key, p.piece) as Sorted;
        img.setName(`prismell-${p.key}`);
        layer.add(img);
        rig.images.set(p.key, img);
      } else if (img.texture.key !== sheet.key || img.frame.name !== p.piece)
        img.setTexture(sheet.key, p.piece);
      seen.add(p.key);
      img.vz = p.z;
      img
        .setVisible(true)
        .setOrigin((f.ox * f.q) / f.w, (f.oy * f.q) / f.h)
        .setPosition(p.x, p.y)
        .setRotation(p.rot)
        .setScale(p.sx / f.q, p.sy / f.q)
        .setAlpha(clamp(p.alpha))
        .setTint(p.tint ?? (p.glow ? 0xffffff : tint));
    }
  };
  show(placed.images, rig.actor);
  show(placed.glows, rig.glows);
  for (const [key, img] of rig.images)
    if (!seen.has(key)) img.setVisible(false);
  const ring = ringOf(rig, placed.ringZ);
  if (ring !== rig.front) ring.clear();
  rig.actor.sort("vz");
  const heart = placed.heart;
  if (!o.dead && !o.close) {
    if (P.open > 0.5) {
      // the open weak point's ring, as every boss shows it
      rig.front.fillStyle(0xaaffdf, 0.15).fillCircle(heart.x, heart.y, 20);
      rig.front
        .lineStyle(2.5, 0xd9ffdb, 0.85)
        .strokeCircle(heart.x, heart.y, 20);
    } else {
      // while the heart is closed, a crystal shield stands over the shell
      ring
        .lineStyle(2, 0xb4e8ff, 0.4)
        .strokeEllipse(
          placed.ring.x,
          placed.ring.y,
          placed.ring.w,
          placed.ring.h,
        );
    }
  }
  const at = (q: { x: number; y: number }) => ({ x: o.x + q.x, y: o.y + q.y });
  const head = at(placed.head),
    core = at(heart),
    shellTop = at(placed.shellTop);
  if (build)
    standIn(rig.root, sheet.key, {
      boss: "prismatail",
      x: o.x,
      y: o.y,
      core: core,
      facing: facing,
    });
  noteBossAnchors(scene, "prismatail", {
    head,
    core,
    mouth: placed.mouth && at(placed.mouth),
    back: shellTop,
    facing,
  });
  return {
    head,
    heart: core,
    shell: at(placed.shell),
    shellTop,
    eyes: placed.eyes.map(at),
    open: P.open,
    dim: P.dim,
    shine: P.shine,
    headR: placed.headR,
  };
}

/** The layer the shut shell's ring is drawn in: at `z` among the images, or in front of them all. */
function ringOf(rig: Rig, z?: number): Phaser.GameObjects.Graphics {
  if (z === undefined) return rig.front;
  if (!rig.ring) {
    const ring = rig.root.scene.add.graphics().setName("prismell-ring");
    rig.actor.add(ring);
    rig.ring = Object.assign(ring, { vz: z });
  }
  return rig.ring;
}

function createRig(g: Phaser.GameObjects.Graphics): Rig {
  const scene = g.scene;
  const actor = scene.add.container(0, 0);
  const glows = scene.add.container(0, 0).setBlendMode("ADD");
  const front = scene.add.graphics().setName("prismell-front");
  const root = scene.add
    .container(0, 0, [actor, glows, front])
    .setName("prismell-boss");
  const rig: Rig = {
    root,
    actor,
    glows,
    front,
    images: new Map(),
    frame: -1,
  };
  rigs.set(g, rig);
  const dispose = () => {
    scene.events.off("prerender", sync);
    g.off("destroy", dispose);
    root.destroy();
    rigs.delete(g);
  };
  // Follow the layer (camera, scale) and show only when drawn this frame.
  const sync = () => {
    if (scene.game.loop.frame - rig.frame > 120) {
      dispose();
      return;
    }
    const m = g.getWorldTransformMatrix();
    root
      .setPosition(m.tx, m.ty)
      .setRotation(m.rotation)
      .setScale(m.scaleX, m.scaleY)
      .setVisible(g.visible && g.active && rig.frame === scene.game.loop.frame);
  };
  scene.events.on("prerender", sync);
  g.once("destroy", dispose);
  return rig;
}
