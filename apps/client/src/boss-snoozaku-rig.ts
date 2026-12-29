/**
 * Snoozaku in the battle scene. Every piece (boss-snoozaku-art.ts) is
 * painted once into one atlas when the raid's scene starts; each frame only
 * places, turns, scales and fades images from it (boss-snoozaku.ts says
 * which and where). Glows go in their own additive layer. Like the other
 * bosses' rigs, the images live in a container that follows the boss's
 * graphics layer, just above it, and go away with that layer.
 */
import type Phaser from "phaser";
import { noteBossAnchors } from "./boss-anchors/boss-anchors";
import { isLent, noteRoot } from "./boss-lent-parts";
import { addCanvasTexture } from "./canvas-texture";
import { keepPrepainted, takePrepainted } from "./boss-prepaint";
import { buildAtlas } from "./boss-snoozaku-art";
import {
  keepPage,
  pageTexture,
  queuePage,
  type DesignPage,
} from "./boss-redesign/kit/page";
import { withCells, type Splits } from "./boss-redesign/kit/split";
import { overShade, type FloorShade } from "./boss-redesign/kit/shade";
import { pageAtHand } from "./boss-redesign/page-at-hand";
import { bossRedesignOf } from "./boss-redesign/registry";
import { standIn } from "./boss-redesign/stand-in/silhouette";
import type {
  SnoozakuDesign,
  SnoozakuStand,
} from "./boss-redesign/snoozaku/design";
import { fxFor } from "./fx-engine";
import { nextFacing } from "./boss-vector-grumble";
import {
  SNOOZAKU_FEET,
  SNOOZAKU_SCALE,
  snoozakuPlacements,
  snoozakuPose,
  type Phase,
  type SnoozakuCue,
  type SnoozakuPose,
} from "./boss-snoozaku";

export const SNOOZAKU_ATLAS = "snoozaku-atlas";
/** The images of what it slams with: its nightcap and the cap's bob, or
 * version 1's trunk and the light at the trunk's tip. */
export const SNOOZAKU_CAP = ["snoozaku-cap", "snoozaku-bob"] as const;
export const SNOOZAKU_TRUNK = "snoozaku-trunk",
  SNOOZAKU_TIP_LIGHT = "snoozaku-tipglow";
/**
 * The classic drawing seen close, in a comic: painted twice as sharp, but only from the front
 * and the side, and without what only a fight shows. A texture of its own.
 */
const CLOSE_ATLAS = "snoozaku-atlas-close";
const CLOSE_NEEDS = (piece: string) =>
  !/^(body|legs4|leg|paws|head|cap|trunk|eyes|mouth)_[134]|^(over|leg)_|slam$/.test(
    piece,
  );
type AtlasKey = typeof SNOOZAKU_ATLAS | typeof CLOSE_ATLAS;

export interface SnoozakuLook extends Omit<SnoozakuCue, "stride" | "speed"> {
  /** The boss's position in the graphics layer (the floor is FEET below). */
  x: number;
  y: number;
  /** Where it faces (screen radians). */
  angle: number;
  gilded: boolean;
  /** Its shade on the floor, for a design that has its own. */
  shade?: FloorShade;
  /** Parts of the pose set by the caller, over the fight's (a story comic). */
  pose?: Partial<SnoozakuPose>;
  /** Drawn from the classic close atlas (readyAtlas). */
  close?: boolean;
}

type Frame = { w: number; h: number; q: number; ox: number; oy: number };
type Sorted = Phaser.GameObjects.Image & { vz: number };
interface Rig {
  root: Phaser.GameObjects.Container;
  actor: Phaser.GameObjects.Container;
  glows: Phaser.GameObjects.Container;
  front: Phaser.GameObjects.Graphics;
  images: Map<string, Sorted>;
  frame: number;
  facing?: number;
  clock: number;
  x: number;
  y: number;
  speed: number;
  stride: number;
}
const rigs = new WeakMap<Phaser.GameObjects.Graphics, Rig>();
const frames: Record<AtlasKey, Map<string, Frame>> = {
  [SNOOZAKU_ATLAS]: new Map(),
  [CLOSE_ATLAS]: new Map(),
};
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/** Paint the atlas now (while the battle loads), not on the first frame. */
export const prewarmAtlas = (scene: Phaser.Scene, _phase?: Phase) => {
  atlas(scene, SNOOZAKU_ATLAS);
};
/** The design it is drawn in, if not today's (boss-redesign/). */
const design = () => bossRedesignOf("somnara");
/** Does its own page have the shade on the floor? */
export const snoozakuCastsShade = () => {
  const drawn = design();
  return !!(drawn?.shade ?? drawn?.build?.shade);
};
const designPage = (): DesignPage | undefined => {
  const drawn = design();
  return (
    drawn && {
      boss: "somnara",
      key: `${SNOOZAKU_ATLAS}-${drawn.name}`,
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
const paintRaid = () => buildAtlas(1);
/** Have its art at hand in the raid room (boss-prepaint.ts). */
export const prepaintAtlas = () => {
  const page = designPage();
  if (page) keepPage(page);
  else keepPrepainted("somnara", paintRaid);
};
const CLOSE_KEY = "somnara:close";
const paintClose = () => buildAtlas(2, CLOSE_NEEDS);
/** Paint the classic drawing's close view ahead (boss-prepaint.ts). */
export const prepaintCloseAtlas = () => keepPrepainted(CLOSE_KEY, paintClose);
/**
 * Its art made ready for a scene that has no loading screen of its own (a
 * story comic, its close view; the finale's room): what it resolves to puts it
 * in the scene.
 */
export async function readyAtlas({ close = false } = {}) {
  const placePicture = await pageAtHand(designPage());
  return (scene: Phaser.Scene) => {
    placePicture(scene);
    atlas(scene, close ? CLOSE_ATLAS : SNOOZAKU_ATLAS);
  };
}
interface Sheet {
  key: string;
  find(piece: string): Frame | undefined;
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
  const A = (
    key === CLOSE_ATLAS
      ? takePrepainted(CLOSE_KEY, paintClose)
      : takePrepainted("somnara", paintRaid)
  ) as {
    pages: HTMLCanvasElement[];
    pieces: Record<string, Frame & { sx: number; sy: number }>;
  };
  const canvas = A.pages[0];
  // A plain image source (canvas-texture.ts): no pixel read-back.
  const texture = addCanvasTexture(scene.textures, key, canvas);
  for (const [name, p] of Object.entries(A.pieces)) {
    texture?.add(name, 0, p.sx, p.sy, p.w, p.h);
    frames[key].set(name, { w: p.w, h: p.h, q: p.q, ox: p.ox, oy: p.oy });
  }
  return classic(key);
}

/**
 * Show Snoozaku for this frame in the graphics layer `g`. Returns where its
 * star-heart, head and eyes are in that layer, or false when the layer is
 * not in a running scene.
 */
export function paintSnoozaku(g: Phaser.GameObjects.Graphics, o: SnoozakuLook) {
  const scene = g.scene;
  if (!scene?.sys?.isActive?.()) return false;
  const phase = clamp(Math.round(o.phase), 1, 3) as Phase;
  const rig = rigs.get(g) ?? createRig(g);
  const dt = clamp(o.time - rig.clock, 0, 0.1);
  const first = rig.facing === undefined;
  const facing = nextFacing(o.angle, rig.facing);
  rig.facing = facing;
  const moved = Math.hypot(o.x - rig.x, o.y - rig.y);
  if (!first && dt > 0)
    rig.speed += (Math.min(400, moved / dt) - rig.speed) * Math.min(1, dt * 8);
  rig.stride += dt * Math.min(7.5, rig.speed * 0.12);
  rig.x = o.x;
  rig.y = o.y;
  rig.clock = o.time;
  const cue: SnoozakuCue = { ...o, stride: rig.stride, speed: rig.speed };
  const drawn = design(),
    build = drawn?.build;
  const placed = standing(
    drawn,
    { ...cue, lavish: fxFor(scene).lavish, gilded: o.gilded },
    facing,
    phase,
    o.pose,
  );
  const sheet = atlas(scene, o.close ? CLOSE_ATLAS : SNOOZAKU_ATLAS);
  const SC = SNOOZAKU_SCALE;
  rig.frame = scene.game.loop.frame;
  rig.root.setData("facing", facing);
  rig.root.setData("view", placed.view);
  rig.root.setData("expr", placed.expr);
  rig.root.setDepth(g.depth + 0.001).setAlpha(g.alpha);
  const fy = o.y + SNOOZAKU_FEET;
  rig.actor.setPosition(o.x, fy);
  rig.glows.setPosition(o.x, fy);
  rig.front.setPosition(o.x, fy).clear();
  // beaten, it greys as it falls asleep
  const tint = o.dead
    ? lerpColor(0xffffff, 0xb4afc4, placed.dim)
    : o.hurt > 0.65
      ? 0xffe5ef
      : o.gilded && !(drawn?.ownGold ?? build?.ownGold)
        ? 0xffe1ad
        : 0xffffff;
  const seen = new Set<string>();
  let z = 0;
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
        img.setName(`snoozaku-${p.key}`);
        layer.add(img);
        rig.images.set(p.key, img);
      } else if (img.texture.key !== sheet.key || img.frame.name !== p.piece)
        img.setTexture(sheet.key, p.piece);
      seen.add(p.key);
      img.vz = z++;
      img
        .setVisible(!isLent(scene, img.name))
        .setOrigin((f.ox * f.q) / f.w, (f.oy * f.q) / f.h)
        .setPosition(p.x * SC, p.y * SC)
        .setRotation(p.rot)
        .setScale((p.sx * SC) / f.q, (p.sy * SC) / f.q)
        .setAlpha(clamp(p.alpha))
        .setTint(p.glow ? 0xffffff : through(tint, p.tint));
    }
  };
  show(
    snoozakuCastsShade() && o.shade
      ? overShade(
          placed.images,
          { ...o.shade, y: o.shade.y - SNOOZAKU_FEET },
          SC,
        )
      : placed.images,
    rig.actor,
  );
  show(placed.glows, rig.glows);
  for (const [key, img] of rig.images)
    if (!seen.has(key)) img.setVisible(false);
  rig.actor.sort("vz");
  const at = (p: { x: number; y: number }) => ({
    x: o.x + p.x * SC,
    y: fy + p.y * SC,
  });
  noteRoot(scene, SNOOZAKU_TRUNK, {
    // (0 is toward us, then round by its right-hand side.)
    faces: Math.PI / 2 - (facing * Math.PI) / 4,
    x: o.x + placed.trunk.x * SC,
    y: fy + placed.trunk.y * SC,
    behind: placed.view > 2,
    cap: placed.cap && {
      ...placed.cap,
      ...at(placed.cap),
      brim: placed.cap.brim * SC,
    },
  });
  const heart = { x: placed.heart.x * SC, y: placed.heart.y * SC };
  // the open weak point's ring, as every boss shows it
  if (o.exposed && !o.dead) {
    rig.front.fillStyle(0xaaffdf, 0.15).fillCircle(heart.x, heart.y, 22);
    rig.front.lineStyle(2.5, 0xd9ffdb, 0.85).strokeCircle(heart.x, heart.y, 22);
  }
  const head = at(placed.head),
    weak = { x: o.x + heart.x, y: fy + heart.y };
  if (drawn)
    standIn(rig.root, sheet.key, {
      boss: "somnara",
      x: o.x,
      y: o.y,
      core: weak,
      facing: facing,
      shade: o.shade,
    });
  noteBossAnchors(scene, "somnara", {
    head,
    core: weak,
    mouth: at(placed.tip),
    net: placed.net && at(placed.net),
    facing,
  });
  return {
    ...weak,
    head,
    eyes: placed.eyes.map(at),
  };
}
/** The baku in its pose, or a design's own body. */
function standing(
  drawn: SnoozakuDesign | undefined,
  cue: SnoozakuCue & { gilded?: boolean },
  facing: number,
  phase: Phase,
  told?: Partial<SnoozakuPose>,
): SnoozakuStand {
  if (drawn?.stand) return drawn.stand(cue, facing, told);
  const P = { ...snoozakuPose(cue), ...told },
    build = drawn?.build;
  build?.temper?.settle(P, cue);
  return {
    ...snoozakuPlacements(P, facing, phase, cue.time, cue.reduced, build),
    expr: P.expr,
    dim: P.dim,
  };
}
/** One color seen through another. */
function through(a: number, b = 0xffffff) {
  const ch = (s: number) =>
    Math.round((((a >> s) & 255) * ((b >> s) & 255)) / 255);
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}
function lerpColor(a: number, b: number, t: number) {
  const k = clamp(t);
  const ch = (s: number) =>
    Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * k);
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}

function createRig(g: Phaser.GameObjects.Graphics): Rig {
  const scene = g.scene;
  const actor = scene.add.container(0, 0);
  const glows = scene.add.container(0, 0).setBlendMode("ADD");
  const front = scene.add.graphics().setName("snoozaku-front");
  const root = scene.add
    .container(0, 0, [actor, glows, front])
    .setName("snoozaku-boss");
  const rig: Rig = {
    root,
    actor,
    glows,
    front,
    images: new Map(),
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
