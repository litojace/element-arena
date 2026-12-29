/**
 * Lumiwick in the battle scene (boss-lumiwick.ts has the pose and the
 * placements, boss-lumiwick-paint.ts the painters). Every piece is painted
 * once into one atlas when the scene is created (prewarm); each frame only
 * moves, turns, scales and fades images from it. The images live in a
 * container that follows the boss's graphics layer, drawn just above it.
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
import {
  FLOATING,
  overShade,
  type FloorShade,
} from "./boss-redesign/kit/shade";
import { pageAtHand } from "./boss-redesign/page-at-hand";
import { bossRedesignOf } from "./boss-redesign/registry";
import { standIn } from "./boss-redesign/stand-in/silhouette";
import { fxFor } from "./fx-engine";
import {
  paintLumiwickAtlas,
  paintedLumiwickAtlas,
  type AtlasFrame,
} from "./boss-lumiwick-paint";
import {
  lumiwickFacing,
  lumiwickPlacements,
  lumiwickPose,
  type LumiCue,
  type LumiFrame,
  type LumiPose,
} from "./boss-lumiwick";

export const LUMI_ATLAS = "lumiwick-atlas";
/** Atlas bytes and frames, per texture manager (the frames carry each piece's density and origin). */
const atlases = new WeakMap<
  Phaser.Textures.TextureManager,
  { frames: Record<string, AtlasFrame>; bytes: number }
>();

export interface LumiwickLook extends Omit<LumiCue, "clock"> {
  /** The boss's spot on the floor. */
  x: number;
  y: number;
  /** Where it faces (screen radians): its travel, or its attack's aim. */
  angle: number;
  clock: number;
  gilded: boolean;
  /** Its shade on the floor, for a design that has its own. */
  shade?: FloorShade;
  /** How much of it shows (1 unless it fades). */
  alpha?: number;
  /** Parts of the pose set by the caller, over the fight's (a story comic). */
  pose?: Partial<LumiPose>;
}
type Img = Phaser.GameObjects.Image;
interface Rig {
  root: Phaser.GameObjects.Container;
  actor: Phaser.GameObjects.Container;
  front: Phaser.GameObjects.Graphics;
  images: Map<string, Img>;
  frame: number;
  facing?: number;
}
const rigs = new WeakMap<Phaser.GameObjects.Graphics, Rig>();

/** Paint the atlas now (when the battle scene is created), not on the first frame. */
export function prewarmLumiwick(scene: Phaser.Scene) {
  sheetOf(scene);
}
/** Paint the atlas ahead, in the raid room (boss-prepaint.ts). */
export const prepaintLumiwick = () => {
  const page = designPage();
  if (page) keepPage(page);
  else keepPrepainted("emberwing", lumiAtlas);
};
/** The design it is drawn in, if not today's (boss-redesign/). */
const design = () => bossRedesignOf("emberwing");
/** Does its own page have the shade on the floor? */
export const lumiwickCastsShade = () => !!design()?.build.shade;
const designPage = (): DesignPage | undefined => {
  const drawn = design();
  return (
    drawn && {
      boss: "emberwing",
      key: `${LUMI_ATLAS}-${drawn.name}`,
      pieces: drawn.pieces,
      picture: drawn.picture,
    }
  );
};
/** Ask the battle's loader for its page, if it ships as a picture. */
export const queueAtlas = (scene: Phaser.Scene) => {
  const page = designPage();
  if (page) queuePage(scene, page);
};
/**
 * Its art made ready for a scene that has no loading screen of its own (a
 * story comic, the finale's room): what it resolves to puts it in the scene.
 * (It returns the page it is drawn from, if not the classic atlas.)
 */
export async function readyAtlas() {
  const page = designPage();
  if (!page?.picture) prepaintLumiwick();
  const placePicture = await pageAtHand(page);
  return (scene: Phaser.Scene) => {
    placePicture(scene);
    prewarmLumiwick(scene);
    return page;
  };
}
/** A piece on a page: its density, and where in it its own (0, 0) is, 0..1. */
type Found = Pick<AtlasFrame, "q" | "ox" | "oy">;
interface Sheet {
  key: string;
  find(piece: string): Found | undefined;
  /** Pieces in more than one cell (a redesign's page only). */
  splits?: Splits;
}
function sheetOf(scene: Phaser.Scene): Sheet {
  const page = designPage();
  if (!page) {
    const frames = atlas(scene);
    return { key: LUMI_ATLAS, find: (piece) => frames[piece] };
  }
  const { frames, splits } = pageTexture(scene, page);
  return {
    key: page.key,
    splits,
    find(piece) {
      const f = frames[piece];
      return f && { q: f.q, ox: (f.ox * f.q) / f.w, oy: (f.oy * f.q) / f.h };
    },
  };
}
/** The last battle's atlas if it's still in memory (a rematch), else a new one. */
const lumiAtlas = () => paintedLumiwickAtlas() ?? paintLumiwickAtlas();
function atlas(scene: Phaser.Scene) {
  const known = atlases.get(scene.textures);
  if (known && scene.textures.exists(LUMI_ATLAS)) return known.frames;
  const painted = takePrepainted("emberwing", lumiAtlas);
  const texture = addCanvasTexture(scene.textures, LUMI_ATLAS, painted.canvas);
  for (const [name, f] of Object.entries(painted.frames))
    texture?.add(name, 0, f.x, f.y, f.w, f.h);
  atlases.set(scene.textures, { frames: painted.frames, bytes: painted.bytes });
  return painted.frames;
}

/**
 * Show Lumiwick for this frame in the graphics layer `g`. Returns where its
 * head, heart, hem and eyes are in that layer, or false when the layer is
 * not in a running scene.
 */
export function paintLumiwick(
  g: Phaser.GameObjects.Graphics,
  o: LumiwickLook,
): (LumiFrame & { core: { x: number; y: number } }) | false {
  const scene = g.scene;
  if (!scene?.sys?.isActive?.()) return false;
  const sheet = sheetOf(scene),
    build = design()?.build;
  const rig = rigs.get(g) ?? createRig(g);
  const facing = lumiwickFacing(o.angle, rig.facing);
  rig.facing = facing;
  const P = { ...lumiwickPose(o), ...o.pose };
  const dir = { x: Math.cos(o.angle), y: Math.sin(o.angle) };
  build?.temper?.settle(P, { ...o, lavish: fxFor(scene).lavish });
  const placed = lumiwickPlacements(P, facing, dir, build);
  rig.frame = scene.game.loop.frame;
  rig.root.setData("facing", facing).setData("action", P.action);
  rig.root.setDepth(g.depth + 0.001).setAlpha(g.alpha * (o.alpha ?? 1));
  rig.actor.setPosition(o.x, o.y);
  const tint = o.dead
    ? 0xb8b0a8
    : o.hurt > 0.65
      ? 0xffe9dc
      : o.gilded
        ? 0xffe8b8
        : 0xffffff;
  const gilt =
    o.gilded && !o.dead && o.hurt <= 0.65 ? build?.temper?.gilt : undefined;
  const seen = new Set<string>();
  let n = 0;
  const images =
    build?.shade && o.shade
      ? overShade(placed.placements, o.shade, 1, FLOATING)
      : placed.placements;
  for (const p of withCells(images, sheet.splits)) {
    const f = sheet.find(p.piece);
    if (!f) continue;
    let img = rig.images.get(p.key);
    if (!img) {
      img = scene.add.image(0, 0, sheet.key, p.piece);
      img.setName(`vector-part-${p.key}`);
      rig.images.set(p.key, img);
    } else if (img.texture.key !== sheet.key || img.frame.name !== p.piece)
      img.setTexture(sheet.key, p.piece);
    seen.add(p.key);
    img
      .setVisible(true)
      .setOrigin(f.ox, f.oy)
      .setPosition(p.x, p.y)
      .setRotation(p.rot)
      .setScale(p.sx / f.q, p.sy / f.q)
      .setAlpha(p.alpha)
      .setBlendMode(p.add ? 1 : 0)
      .setTint(p.add ? 0xffffff : (gilt?.(p.piece) ?? tint));
    // keep the container's order the placements' order (back to front)
    if (rig.actor.list[n] !== img) {
      if (img.parentContainer === rig.actor) rig.actor.moveTo(img, n);
      else rig.actor.addAt(img, n);
    }
    n++;
  }
  for (const [key, img] of rig.images)
    if (!seen.has(key)) img.setVisible(false);
  const core = { x: o.x + placed.heart.x, y: o.y + placed.heart.y };
  rig.front.clear();
  if (o.exposed && !o.dead) {
    rig.front.fillStyle(0xaaffdf, 0.15).fillCircle(core.x, core.y, 26);
    rig.front.lineStyle(2.5, 0xd9ffdb, 0.85).strokeCircle(core.x, core.y, 26);
  }
  const at = (p: { x: number; y: number }) => ({ x: o.x + p.x, y: o.y + p.y });
  if (build)
    standIn(rig.root, sheet.key, {
      boss: "emberwing",
      x: o.x,
      y: o.y,
      core: core,
      facing: facing,
      shade: o.shade,
    });
  noteBossAnchors(scene, "emberwing", {
    head: at(placed.head),
    core,
    // Its ribbons hang from its hem: what it has for a tail.
    tail: at(placed.hem),
    gaze: placed.gaze && at(placed.gaze),
    back: at(placed.crest),
    facing,
  });
  return { ...placed, core };
}

function createRig(g: Phaser.GameObjects.Graphics): Rig {
  const scene = g.scene;
  const actor = scene.add.container(0, 0);
  const front = scene.add.graphics().setName("vector-boss-front");
  const root = scene.add
    .container(0, 0, [actor, front])
    .setName("vector-boss-emberwing");
  const rig: Rig = { root, actor, front, images: new Map(), frame: -1 };
  rigs.set(g, rig);
  const dispose = () => {
    scene.events.off("prerender", sync);
    g.off("destroy", dispose);
    root.destroy();
    rigs.delete(g);
  };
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
