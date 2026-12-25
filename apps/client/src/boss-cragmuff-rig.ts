/**
 * Cragmuff in the battle scene. Every piece (boss-cragmuff-art.ts) is
 * painted once into one atlas when the raid's scene starts; each frame only
 * places, turns, scales and fades images from it (boss-cragmuff.ts says
 * which and where). Glows go in their own additive layer. Like the other
 * bosses' rigs, the images live in a container that follows the boss's
 * graphics layer, just above it, and go away with that layer.
 *
 * Ascendant Cragmuff (`look: "ascendant"`, the Spire's evolved form) has its
 * own atlas, painted the same way once: obsidian fleece, magma crystal, a
 * crest of crystals and magma veins from chapter 1 (boss-cragmuff-art.ts).
 */
import type Phaser from "phaser";
import { noteBossAnchors } from "./boss-anchors/boss-anchors";
import { addCanvasTexture } from "./canvas-texture";
import { keepPrepainted, takePrepainted } from "./boss-prepaint";
import { buildAtlas } from "./boss-cragmuff-art";
import {
  keepPage,
  pageTexture,
  queuePage,
  type DesignPage,
} from "./boss-redesign/kit/page";
import { withCells, type Splits } from "./boss-redesign/kit/split";
import { overShade, type FloorShade } from "./boss-redesign/kit/shade";
import { bossRedesignOf } from "./boss-redesign/registry";
import { standIn } from "./boss-redesign/stand-in/silhouette";
import { fxFor } from "./fx-engine";
import { nextFacing } from "./boss-vector-grumble";
import {
  CRAGMUFF_FEET,
  CRAGMUFF_SCALE,
  cragmuffPlacements,
  cragmuffPose,
  type CragmuffCue,
  type CragmuffPose,
  type Phase,
} from "./boss-cragmuff";
import { pictureNow } from "./boss-redesign/stand-in/late-page";
import type { CragmuffLookId } from "./boss-cragmuff-art";

export const CRAGMUFF_ATLAS = "cragmuff-atlas";
/**
 * The page a look is drawn from. The story's is the classic drawing in a pen
 * line; a redesign is inked already, so its comics show the raid's page.
 */
const pageLook = (look: CragmuffLookId): CragmuffLookId =>
  look === "story" && bossRedesignOf("grumblecrag") ? "raid" : look;
/** Each look's atlas texture: the design's own, if he is drawn anew. */
export const cragmuffAtlasKey = (look: CragmuffLookId = "raid") =>
  [
    CRAGMUFF_ATLAS,
    bossRedesignOf("grumblecrag")?.name,
    pageLook(look) === "raid" ? undefined : look,
  ]
    .filter(Boolean)
    .join("-");

export interface CragmuffLook extends Omit<CragmuffCue, "stride" | "speed"> {
  /** The boss's position in the graphics layer (the floor is FEET below). */
  x: number;
  y: number;
  /** Where it faces (screen radians). */
  angle: number;
  gilded: boolean;
  /** The raid's look (none given), Ascendant Cragmuff's or the story's. */
  look?: CragmuffLookId;
  /** Its shade on the floor, for a design that has its own. */
  shade?: FloorShade;
  /** Parts of the pose set by the caller, over the fight's (a story comic). */
  pose?: Partial<CragmuffPose>;
}

type Frame = { w: number; h: number; q: number; ox: number; oy: number };
type Sorted = Phaser.GameObjects.Image & { vz: number };
interface Rig {
  root: Phaser.GameObjects.Container;
  actor: Phaser.GameObjects.Container;
  glows: Phaser.GameObjects.Container;
  front: Phaser.GameObjects.Graphics;
  images: Map<string, Sorted>;
  look: CragmuffLookId;
  dispose: () => void;
  frame: number;
  facing?: number;
  clock: number;
  x: number;
  y: number;
  speed: number;
  stride: number;
}
const rigs = new WeakMap<Phaser.GameObjects.Graphics, Rig>();
/** Each atlas's pieces, by its texture. */
const frames = new Map<string, Record<string, Frame>>();
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/** Paint the atlas now (while the battle loads), not on the first frame. */
export const prewarmAtlas = (
  scene: Phaser.Scene,
  _phase?: Phase,
  look: CragmuffLookId = "raid",
) => {
  atlas(scene, look);
};
/** What buildAtlas paints: one page, and where each piece lies on it. */
interface Painted {
  pages: HTMLCanvasElement[];
  pieces: Record<string, (Frame & { sx: number; sy: number }) | null>;
}
/** Does its own page have the shade on the floor? */
export const cragmuffCastsShade = () =>
  !!bossRedesignOf("grumblecrag")?.build.shade;
/** A look's page in the redesign, if he is drawn in one (boss-redesign/). */
const designPage = (look: CragmuffLookId): DesignPage | undefined => {
  const design = bossRedesignOf("grumblecrag");
  return (
    design && {
      boss: "grumblecrag",
      key: cragmuffAtlasKey(look),
      pieces: () => design.pieces(pageLook(look)),
      picture: design.pictures?.[pageLook(look)],
    }
  );
};
/** Ask the battle's loader for his page, if it ships as a picture. */
export const queueAtlas = (scene: Phaser.Scene, look: CragmuffLookId) => {
  const page = designPage(look);
  if (page) queuePage(scene, page);
};
const paintAtlas = (look: CragmuffLookId) => () =>
  buildAtlas(1, look) as Painted;
const prepaintKey = (look: CragmuffLookId) =>
  look === "raid" ? "grumblecrag" : `grumblecrag:${look}`;
/** Paint the atlas ahead, in the raid room (boss-prepaint.ts). */
export const prepaintAtlas = (look: CragmuffLookId = "raid") => {
  const page = designPage(look);
  if (page) keepPage(page);
  else keepPrepainted(prepaintKey(look), paintAtlas(look));
};
/**
 * The atlas made ready for a scene that has no loading screen of its own (a
 * story comic): what it resolves to puts the atlas in the scene, whole from
 * the first frame. A picture that fails is asked for again there.
 */
export async function readyAtlas(look: CragmuffLookId) {
  const page = designPage(look);
  if (!page?.picture) prepaintAtlas(look);
  const image = page?.picture && (await pictureNow(page.key, page.picture.url));
  return (scene: Phaser.Scene) => {
    if (image && page && !scene.textures.exists(page.key))
      scene.textures.addImage(page.key, image);
    atlas(scene, look);
  };
}
function atlas(
  scene: Phaser.Scene,
  look: CragmuffLookId,
): { key: string; frames: Record<string, Frame>; splits?: Splits } {
  const key = cragmuffAtlasKey(look);
  const page = designPage(look);
  if (page) return { key, ...pageTexture(scene, page) };
  const known = frames.get(key);
  if (scene.textures.exists(key) && known) return { key, frames: known };
  const { pages, pieces } = takePrepainted(prepaintKey(look), paintAtlas(look));
  if (scene.textures.exists(key)) scene.textures.remove(key);
  // A plain image source (canvas-texture.ts): no pixel read-back.
  const texture = addCanvasTexture(scene.textures, key, pages[0]);
  const sizes: Record<string, Frame> = {};
  for (const [name, p] of Object.entries(pieces)) {
    if (!p) continue;
    texture?.add(name, 0, p.sx, p.sy, p.w, p.h);
    sizes[name] = { w: p.w, h: p.h, q: p.q, ox: p.ox, oy: p.oy };
  }
  frames.set(key, sizes);
  return { key, frames: sizes };
}

/**
 * Show Cragmuff for this frame in the graphics layer `g`. Returns where its
 * core is in that layer (for the cast aura), or false when the layer is not
 * in a running scene.
 */
export function paintCragmuff(g: Phaser.GameObjects.Graphics, o: CragmuffLook) {
  const scene = g.scene;
  if (!scene?.sys?.isActive?.()) return false;
  const phase = clamp(Math.round(o.phase), 1, 3) as Phase;
  const look = o.look ?? "raid";
  let rig = rigs.get(g) ?? createRig(g, look);
  // A new look (the Spire swapping in its Ascendant): a fresh set of images.
  if (rig.look !== look) {
    rig.dispose();
    rig = createRig(g, look);
  }
  const dt = clamp(o.time - rig.clock, 0, 0.1);
  const first = rig.facing === undefined;
  const facing = nextFacing(o.angle, rig.facing);
  rig.facing = facing;
  const moved = Math.hypot(o.x - rig.x, o.y - rig.y);
  if (!first && dt > 0)
    rig.speed += (Math.min(800, moved / dt) - rig.speed) * Math.min(1, dt * 8);
  rig.stride += dt * (o.charging ? 15 : Math.min(7.5, rig.speed * 0.06));
  rig.x = o.x;
  rig.y = o.y;
  rig.clock = o.time;
  const cue: CragmuffCue = {
    ...o,
    stride: rig.stride,
    speed: rig.speed,
    lavish: o.lavish ?? fxFor(scene).lavish,
  };
  const build = bossRedesignOf("grumblecrag")?.build;
  const P = cragmuffPose(cue);
  build?.temper?.settle(P, cue);
  Object.assign(P, o.pose);
  const placed = cragmuffPlacements(
    P,
    facing,
    phase,
    o.time,
    o.reduced,
    look,
    build,
  );
  const { key: sheet, frames: F, splits } = atlas(scene, look);
  const SC = CRAGMUFF_SCALE;
  rig.frame = scene.game.loop.frame;
  rig.root.setData("facing", facing);
  rig.root.setData("view", placed.view);
  rig.root.setData("expr", P.expr);
  rig.root.setDepth(g.depth + 0.001).setAlpha(g.alpha);
  const fy = o.y + CRAGMUFF_FEET;
  rig.actor.setPosition(o.x, fy);
  rig.glows.setPosition(o.x, fy);
  rig.front.setPosition(o.x, fy).clear();
  const tint = o.dead
    ? 0xe2dcd4
    : o.hurt > 0.65
      ? 0xffe5d8
      : o.gilded
        ? 0xffe1ad
        : 0xffffff;
  const gilt =
    o.gilded && !o.dead && o.hurt <= 0.65 ? build?.temper?.gilt : undefined;
  const seen = new Set<string>();
  let z = 0;
  const show = (
    list: typeof placed.images,
    layer: Phaser.GameObjects.Container,
  ) => {
    for (const p of withCells(list, splits)) {
      const f = F[p.piece];
      if (!f) continue;
      let img = rig.images.get(p.key);
      if (!img) {
        img = scene.add.image(0, 0, sheet, p.piece) as Sorted;
        img.setName(`cragmuff-${p.key}`);
        layer.add(img);
        rig.images.set(p.key, img);
      } else if (img.frame.name !== p.piece) img.setTexture(sheet, p.piece);
      seen.add(p.key);
      img.vz = z++;
      img
        .setVisible(true)
        .setOrigin((f.ox * f.q) / f.w, (f.oy * f.q) / f.h)
        .setPosition(p.x * SC, p.y * SC)
        .setRotation(p.rot)
        .setScale((p.sx * SC) / f.q, (p.sy * SC) / f.q)
        .setAlpha(clamp(p.alpha))
        .setTint(p.glow ? 0xffffff : (gilt?.(p.piece) ?? tint));
    }
  };
  show(
    build?.shade && o.shade
      ? overShade(
          placed.images,
          { ...o.shade, y: o.shade.y - CRAGMUFF_FEET },
          SC,
        )
      : placed.images,
    rig.actor,
  );
  show(placed.glows, rig.glows);
  for (const [key, img] of rig.images)
    if (!seen.has(key)) img.setVisible(false);
  rig.actor.sort("vz");
  const core = { x: placed.core.x * SC, y: placed.core.y * SC };
  // the open weak point's ring, as every boss shows it
  if (o.exposed && !o.dead) {
    rig.front.fillStyle(0xaaffdf, 0.15).fillCircle(core.x, core.y, 22);
    rig.front.lineStyle(2.5, 0xd9ffdb, 0.85).strokeCircle(core.x, core.y, 22);
  }
  const at = (p: { x: number; y: number }) => ({
    x: o.x + p.x * SC,
    y: fy + p.y * SC,
  });
  const head = at(placed.head),
    weak = { x: o.x + core.x, y: fy + core.y };
  if (build)
    standIn(rig.root, sheet, {
      boss: "grumblecrag",
      x: o.x,
      y: o.y,
      core: weak,
      facing: facing,
      shade: o.shade,
    });
  noteBossAnchors(scene, "grumblecrag", {
    head,
    core: weak,
    feet: placed.hooves.map(at),
    horns: placed.horns.map(at),
    fists: placed.fists?.map(at),
    facing,
  });
  return {
    ...weak,
    head,
    eyes: placed.eyes.map(at),
    shine: placed.shine && at(placed.shine),
  };
}

function createRig(g: Phaser.GameObjects.Graphics, look: CragmuffLookId): Rig {
  const scene = g.scene;
  const actor = scene.add.container(0, 0);
  const glows = scene.add.container(0, 0).setBlendMode("ADD");
  const front = scene.add.graphics().setName("cragmuff-front");
  const root = scene.add
    .container(0, 0, [actor, glows, front])
    .setName("cragmuff-boss");
  const rig: Rig = {
    root,
    actor,
    glows,
    front,
    images: new Map(),
    look,
    dispose: () => {},
    frame: -1,
    clock: 0,
    x: 0,
    y: 0,
    speed: 0,
    stride: 0,
  };
  rigs.set(g, rig);
  const dispose = () => {
    scene.events.off("prerender", sync);
    g.off("destroy", dispose);
    root.destroy();
    if (rigs.get(g) === rig) rigs.delete(g);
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
  rig.dispose = dispose;
  return rig;
}
