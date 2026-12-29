/**
 * Inkpurr's rig in the battle scene (boss-inkpurr.ts has the poses and
 * placements, boss-inkpurr-paint.ts the painters). Every piece is drawn once
 * into one atlas, at scene creation (`prewarmAtlas`); each frame only moves,
 * turns, scales, fades and re-sorts images from it. Glows go in their own
 * additive layer.
 *
 * Inkpurr splits into copies, so one graphics layer may hold several bodies:
 * each body (by its key) has its own rig, sharing the atlas. A rig follows
 * its graphics layer, drawn just above it, and goes away with that layer, or
 * when it has not been drawn for a while.
 */
import type Phaser from "phaser";
import { amid, noteBossAnchors } from "./boss-anchors/boss-anchors";
import { addCanvasTexture } from "./canvas-texture";
import { fxFor } from "./fx-engine";
import { keepPrepainted, takePrepainted } from "./boss-prepaint";
import {
  INK_SCALE,
  inkPlacements,
  inkPose,
  inkTurn,
  shadowThrown,
  paintInkAtlas,
  type InkCue,
  type InkLookOpts,
  type InkPose,
  type Placement,
} from "./boss-inkpurr";
import { paintedInkAtlas } from "./boss-inkpurr-paint";
import {
  keepPage,
  pageTexture,
  queuePage,
  type DesignPage,
} from "./boss-redesign/kit/page";
import type { Shown } from "./boss-redesign/inkpurr/runs";
import { shadowSide } from "./boss-redesign/inkpurr/shadow-side";
import { InkTrail } from "./boss-redesign/inkpurr/trail";
import { withCells, type Splits } from "./boss-redesign/kit/split";
import { bossRedesignOf } from "./boss-redesign/registry";
import { pageAtHand } from "./boss-redesign/page-at-hand";
import { standIn } from "./boss-redesign/stand-in/silhouette";

export interface InkpurrLook extends Omit<InkCue, "clock"> {
  /** The floor under the body. */
  x: number;
  y: number;
  /** Where it faces (screen radians). */
  angle: number;
  clock: number;
  gilded: boolean;
  /** Ascendant Inkpurr: a cooler, moonlit violet (every body alike). */
  ascendant?: boolean;
  /** The body's own fade (a copy appearing or bursting). */
  alpha: number;
  /** A copy: drawn exactly alike, but without the idle drips. */
  cheap?: boolean;
  /** His copies are out: whatever moves on one body moves alike on all. */
  crowd?: boolean;
  /** The real one in lantern light: the light it stands in, and its shadow's strength. */
  shadow?: { x: number; y: number };
  shadowAlpha?: number;
  /** A pose set by hand over the battle's own (curled up, asleep). */
  pose?: Partial<InkPose>;
  /** Its size against the raid's (1). */
  scale?: number;
}

type Sorted = Phaser.GameObjects.Image & {
  vz: number;
  /** The last frame of the game it was placed in. */
  placed: number;
};
const outOfOrder = (list: Sorted[]) =>
  list.some((image, i) => i > 0 && image.vz < list[i - 1].vz);
interface Rig {
  root: Phaser.GameObjects.Container;
  actor: Phaser.GameObjects.Container;
  glows: Phaser.GameObjects.Container;
  front: Phaser.GameObjects.Graphics;
  images: Map<string, Sorted>;
  frame: number;
  facing?: number;
  yaw: number;
  clock: number;
  /** Where it was last frame, and how fast it goes (0 to 1), smoothed. */
  was?: { x: number; y: number };
  pace: number;
  trail: InkTrail;
  shadowSide: ReturnType<typeof shadowSide>;
}
const rigs = new WeakMap<Phaser.GameObjects.Graphics, Map<string, Rig>>();
/** The speed (px/s) of its full walk, and how quickly it falls into step. */
const WALKS = 60,
  EASES = 7;
/** How fast it goes now: 0 still, 1 its full walk. */
function paceOf(rig: Rig, { x, y }: { x: number; y: number }, dt: number) {
  if (rig.was && dt > 0) {
    const now = Math.hypot(x - rig.was.x, y - rig.was.y) / dt / WALKS;
    rig.pace += (clamp(now) - rig.pace) * Math.min(1, dt * EASES);
  }
  rig.was = { x, y };
  return rig.pace;
}
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const INK_ATLAS = "inkpurr-atlas";
type InkFrames = ReturnType<typeof paintInkAtlas>["frames"];
/** Each scene's pieces on today's atlas. */
const frames = new WeakMap<Phaser.Scene, InkFrames>();

/** Draw the atlas now (when the battle scene is created), not on the first frame. */
export const prewarmAtlas = (scene: Phaser.Scene) => {
  atlas(scene);
};
/** The design it is drawn in, if not today's (boss-redesign/). */
const design = () => bossRedesignOf("gloomshade");
const designPage = (): DesignPage | undefined => {
  const drawn = design();
  return (
    drawn && {
      boss: "gloomshade",
      key: `${INK_ATLAS}-${drawn.name}`,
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
/** Paint the atlas ahead, in the raid room (boss-prepaint.ts). */
export const prepaintAtlas = () => {
  const page = designPage();
  if (page) keepPage(page);
  else keepPrepainted("gloomshade", inkAtlas);
};
/**
 * The atlas made ready for a scene that has no loading screen of its own (a
 * story comic): what it resolves to puts it in the scene.
 * (It returns the page it is drawn from, if not the classic atlas.)
 */
export async function readyAtlas() {
  const page = designPage();
  if (!page?.picture) prepaintAtlas();
  const placePicture = await pageAtHand(page);
  return (scene: Phaser.Scene) => {
    placePicture(scene);
    prewarmAtlas(scene);
    return page;
  };
}
/** The last battle's atlas if it's still in memory (a rematch), or a new one. */
const inkAtlas = () => paintedInkAtlas() ?? paintInkAtlas();
function atlas(scene: Phaser.Scene): {
  key: string;
  frames: InkFrames;
  splits?: Splits;
} {
  const page = designPage();
  if (page) {
    const { key } = page;
    return { key, ...pageTexture(scene, page) };
  }
  const key = INK_ATLAS;
  const known = frames.get(scene);
  if (known && scene.textures.exists(key)) return { key, frames: known };
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const built = takePrepainted("gloomshade", inkAtlas);
  // A plain image source (canvas-texture.ts): no pixel read-back each frame.
  const texture = addCanvasTexture(scene.textures, key, built.canvas);
  for (const [name, f] of Object.entries(built.frames))
    texture?.add(name, 0, f.x, f.y, f.w, f.h);
  frames.set(scene, built.frames);
  return { key, frames: built.frames };
}

/** The trail's spots as images: they lie still on the floor as he moves on,
 *  whatever `scale` the body they are placed from is drawn at. */
const trailPlacements = (spots: Shown[], scale: number): Placement[] =>
  spots.map(({ size = 1, ...s }) => ({
    ...s,
    x: s.x / scale,
    y: s.y / scale,
    rot: 0,
    sx: size * INK_SCALE,
    sy: size * INK_SCALE,
  }));

/**
 * Show one Inkpurr body for this frame in the graphics layer `g`. `key`
 * tells bodies drawn into the same layer apart (the real one and each copy).
 * Returns where its head, core and moon are in that layer, or false when the
 * layer is not in a running scene.
 */
export function paintInkpurr(
  g: Phaser.GameObjects.Graphics,
  key: string,
  o: InkpurrLook,
) {
  const scene = g.scene;
  if (!scene?.sys?.isActive?.()) return false;
  const { key: sheet, frames: F, splits } = atlas(scene);
  let group = rigs.get(g);
  if (!group) {
    group = new Map();
    rigs.set(g, group);
  }
  const rig = group.get(key) ?? createRig(g, key, group);
  const dt = clamp(o.clock - rig.clock, 0, 0.1);
  const first = rig.facing === undefined;
  const turn = inkTurn(o.angle, rig.facing, rig.yaw, dt, first || o.reduced);
  rig.facing = turn.facing;
  rig.yaw = turn.yaw;
  rig.clock = o.clock;
  const build = design()?.build,
    cue: InkCue = {
      ...o,
      lavish: fxFor(scene).lavish,
      pace: paceOf(rig, o, dt),
    },
    P = inkPose(cue);
  build?.temper?.settle(P, cue);
  Object.assign(P, o.pose);
  const scale = o.scale ?? 1;
  let shadow: InkLookOpts["shadow"];
  if (o.shadow) {
    const dx = o.x - o.shadow.x,
      dy = o.y - o.shadow.y,
      d = Math.hypot(dx, dy) || 1;
    shadow = { dx: dx / d, dy: dy / d, alpha: (o.shadowAlpha ?? 0.4) * 1.6 };
    if (build) {
      const { aside } = shadowThrown(shadow, turn.facing, build);
      shadow.mirrored = rig.shadowSide.step(aside, dt);
    }
  } else rig.shadowSide.none();
  const placed = inkPlacements(
    P,
    {
      facing: turn.facing,
      phase: o.phase,
      clock: o.clock,
      cheap: o.cheap,
      crowd: o.crowd,
      light: fxFor(scene).density < 0.5,
      still: o.reduced,
      shadow,
    },
    build,
  );
  if (build?.runs)
    placed.placements.push(
      ...trailPlacements(
        rig.trail.step(o, o.clock, !(o.crowd || o.reduced || o.dead)),
        scale,
      ),
    );

  rig.frame = scene.game.loop.frame;
  rig.root.setData("facing", turn.facing);
  rig.root.setData("view", placed.view);
  rig.root.setDepth(g.depth + 0.001).setAlpha(g.alpha * clamp(o.alpha));
  rig.actor.setPosition(o.x, o.y).setScale(scale);
  rig.glows.setPosition(o.x, o.y).setScale(scale);
  const tint = o.dead
    ? 0xb9b4c4
    : o.hurt > 0.6
      ? 0xffe5ee
      : o.gilded && !build?.temper
        ? 0xffe1ad
        : o.ascendant
          ? 0xc8b6ff
          : 0xffffff;
  let images = 0;
  const worn = o.gilded ? build?.temper?.gilded : undefined;
  if (worn) for (const p of placed.placements) p.piece = worn(p.piece);
  for (const p of withCells(placed.placements, splits)) {
    const f = F[p.piece];
    if (!f) continue;
    let img = rig.images.get(p.key);
    if (!img) {
      img = scene.add.image(0, 0, sheet, p.piece) as Sorted;
      img.setName(`vector-part-${p.key}`);
      (p.glow ? rig.glows : rig.actor).add(img);
      rig.images.set(p.key, img);
      img.setOrigin((f.ox * f.q) / f.w, (f.oy * f.q) / f.h);
    } else if (img.texture.key !== sheet || img.frame.name !== p.piece)
      img
        .setTexture(sheet, p.piece)
        .setOrigin((f.ox * f.q) / f.w, (f.oy * f.q) / f.h);
    images++;
    img.placed = rig.frame;
    img.vz = p.z;
    img
      .setVisible(true)
      .setPosition(p.x, p.y)
      .setRotation(p.rot)
      .setScale(p.sx / f.q, p.sy / f.q)
      .setAlpha(clamp(p.alpha))
      .setTint(p.glow ? 0xffffff : tint);
  }
  for (const img of rig.images.values())
    if (img.placed !== rig.frame) img.setVisible(false);
  if (outOfOrder(rig.actor.list as Sorted[])) rig.actor.sort("vz");
  // the open weak point's ring, as every boss shows it
  const core = { x: o.x + placed.core.x, y: o.y + placed.core.y };
  rig.front.clear();
  if (P.core > 0.02 && !o.dead) {
    rig.front.fillStyle(0xaaffdf, 0.15).fillCircle(core.x, core.y, 15);
    rig.front.lineStyle(2.5, 0xd9ffdb, 0.85).strokeCircle(core.x, core.y, 15);
  }
  const at = (p: { x: number; y: number }) => ({ x: o.x + p.x, y: o.y + p.y });
  const head = at(placed.head),
    moon = at(placed.moon),
    paw = at(placed.paw);
  const gem = placed.gem ?? placed.past?.gem,
    mouth = placed.mouth ?? placed.past?.mouth,
    // From behind: the way it looks past itself.
    gaze = amid(placed.eyes) ?? placed.past?.gem ?? gem;
  if (build)
    standIn(rig.root, sheet, {
      boss: "gloomshade",
      x: o.x,
      y: o.y,
      core: core,
      facing: turn.facing,
    });
  noteBossAnchors(
    scene,
    "gloomshade",
    {
      head,
      core,
      mouth: mouth && at(mouth),
      gaze: gaze && at(gaze),
      gem: gem && at(gem),
      feet: placed.paws.map(at),
      tail: moon,
      facing: turn.facing,
    },
    key,
  );
  return {
    head,
    core,
    moon,
    paw,
    // its brow gem (today's: the head, in the views that hide the face)
    gem: at(gem ?? placed.head),
    images,
  };
}

function createRig(
  g: Phaser.GameObjects.Graphics,
  key: string,
  group: Map<string, Rig>,
): Rig {
  const scene = g.scene;
  const actor = scene.add.container(0, 0);
  const glows = scene.add.container(0, 0).setBlendMode("ADD");
  const front = scene.add.graphics().setName("vector-boss-front");
  const root = scene.add
    .container(0, 0, [actor, glows, front])
    .setName(`vector-boss-gloomshade:${key}`);
  const rig: Rig = {
    root,
    actor,
    glows,
    front,
    images: new Map(),
    frame: -1,
    yaw: 0,
    clock: 0,
    pace: 0,
    trail: new InkTrail(),
    shadowSide: shadowSide(),
  };
  group.set(key, rig);
  const dispose = () => {
    scene.events.off("prerender", sync);
    g.off("destroy", dispose);
    root.destroy();
    group.delete(key);
  };
  const sync = () => {
    // a copy that has burst, or a boss that has gone, lets its rig go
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
