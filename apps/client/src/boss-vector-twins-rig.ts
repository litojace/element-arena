/**
 * The Storm Twins' vector rigs in the battle scene (boss-vector-twins.ts has
 * the pose and the drawing). As with Tidewyrm (boss-vector-tide-rig.ts), every
 * piece is drawn once per phase into one atlas, shared by both twins; each
 * frame only moves, turns, scales and re-sorts images from it. Glows (the
 * aura and the sparks) go in their own additive layer. Each twin has its own
 * rig, in a container that follows the graphics layer it is drawn for, just
 * above it, and goes away with that layer.
 */
import type Phaser from "phaser";
import { noteBossAnchors } from "./boss-anchors/boss-anchors";
import { addCanvasTexture } from "./canvas-texture";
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
import { bossRedesignOf } from "./boss-redesign/registry";
import { standIn } from "./boss-redesign/stand-in/silhouette";
import { mixed, through } from "./boss-redesign/kit/tint";
import { fxFor } from "./fx-engine";
import type { Phase } from "./boss-vector-grumble";
import type { FaceView } from "./boss-vector-face";
import { pageAtHand } from "./boss-redesign/page-at-hand";
import type { JoinCue } from "./boss-redesign/twins/skeleton";
import {
  packTwinPieces,
  paintTwinPieces,
  TWINS_SCALE,
  twinPlacements,
  twinPose,
  twinTurn,
  twinsPieces,
  type TwinCue,
  type TwinIndex,
  type TwinPose,
} from "./boss-vector-twins";
export { TWINS_SCALE };

/** Texture pixels per world pixel: sharp on 2× screens and close cameras. */
const Q = 2;
const PX = TWINS_SCALE * Q;

export interface VectorTwinLook extends Omit<TwinCue, "clock"> {
  /** The floor under the twin. */
  x: number;
  y: number;
  /** Where it faces (screen radians). */
  angle: number;
  clock: number;
  gilded: boolean;
  /** Its shade on the floor, for a design that has its own. */
  shade?: FloorShade;
  /** Parts of the pose set by the caller, over the fight's (a story comic). */
  pose?: Partial<TwinPose>;
}

type Sorted = Phaser.GameObjects.Image & { vz: number };
interface Rig {
  root: Phaser.GameObjects.Container;
  actor: Phaser.GameObjects.Container;
  glows: Phaser.GameObjects.Container;
  /** The aura, behind the body (the sparks glow in front). */
  halo: Phaser.GameObjects.Container;
  front: Phaser.GameObjects.Graphics;
  /** Where its floor was asked for, on its layer. */
  ground?: { x: number; y: number };
  images: Map<string, Sorted>;
  frame: number;
  facing?: number;
  yaw: number;
  clock: number;
  view?: FaceView;
}
const rigs = new WeakMap<Phaser.GameObjects.Graphics, Map<TwinIndex, Rig>>();
/** Every live rig, so a phase change can move all of them off an old atlas. */
const live = new Set<Rig>();
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const atlasKey = (phase: Phase) => `vtwins-atlas-${phase}`;
const sizes = new Map(twinsPieces(1).map((p) => [p.name, p]));

/** Draw the phase's atlas now (while the battle loads), not on the first frame. */
export const prewarmAtlas = (scene: Phaser.Scene, phase: Phase) => {
  sheetOf(scene, phase);
};
/** The design they are drawn in, if not today's (boss-redesign/). */
const design = () => bossRedesignOf("storm-twins");
/** Does their own page have the shade on the floor? */
export const twinsCastShade = () => !!design()?.build.shade;
/** Is a redesign's Fizz on Crackle now, and so drawn over him? */
export function twinsJoin(cue: JoinCue) {
  return !!cue.partner && !!design()?.build.joins?.(cue);
}
const designPage = (): DesignPage | undefined => {
  const drawn = design();
  return (
    drawn && {
      boss: "storm-twins",
      key: `vtwins-atlas-${drawn.name}`,
      pieces: drawn.pieces,
      picture: drawn.picture,
    }
  );
};
/** Ask the battle's loader for their page, if it ships as a picture. */
export const queueAtlas = (scene: Phaser.Scene) => {
  const page = designPage();
  if (page) queuePage(scene, page);
};
/** Have a redesign's page ready, in the raid room (today's paints in no time). */
export const prepaintAtlas = () => {
  const page = designPage();
  if (page) keepPage(page);
};
/**
 * Their art made ready for a scene that has no loading screen of its own (a
 * story comic): what it resolves to puts it in the scene.
 * (It returns the page it is drawn from, if not the classic atlas.)
 */
export async function readyAtlas() {
  const page = designPage(),
    placePicture = await pageAtHand(page);
  return (scene: Phaser.Scene) => {
    placePicture(scene);
    prewarmAtlas(scene, 1);
    return page;
  };
}
interface Sheet {
  key: string;
  /** A piece's texture pixels per world pixel, and where in it its own (0, 0) is, 0..1. */
  find(piece: string): { q: number; ox: number; oy: number } | undefined;
  /** Pieces in more than one cell (a redesign's page only). */
  splits?: Splits;
}
function sheetOf(scene: Phaser.Scene, phase: Phase): Sheet {
  const page = designPage();
  if (!page)
    return {
      key: atlas(scene, phase),
      find: (piece) => {
        const p = sizes.get(piece);
        return p && { q: Q, ox: p.ox, oy: p.oy };
      },
    };
  const { frames, splits } = pageTexture(scene, page);
  return {
    key: page.key,
    splits,
    find(piece) {
      const f = frames[piece];
      return (
        f && {
          q: f.q / TWINS_SCALE,
          ox: (f.ox * f.q) / f.w,
          oy: (f.oy * f.q) / f.h,
        }
      );
    },
  };
}
/** The phase's atlas, drawn once and kept while the phase lasts. */
function atlas(scene: Phaser.Scene, phase: Phase) {
  const key = atlasKey(phase);
  if (scene.textures.exists(key)) return key;
  const packed = packTwinPieces(phase, PX);
  const canvas = document.createElement("canvas");
  canvas.width = packed.width;
  canvas.height = Math.max(1, packed.height);
  const ctx = canvas.getContext("2d");
  if (ctx) paintTwinPieces(ctx, packed.spots, PX);
  // A plain image source (canvas-texture.ts): no pixel read-back.
  const texture = addCanvasTexture(scene.textures, key, canvas);
  for (const s of packed.spots)
    texture?.add(
      s.piece.name,
      0,
      s.x + 1,
      s.y + 1,
      Math.ceil(s.piece.w * PX),
      Math.ceil(s.piece.h * PX),
    );
  return key;
}
function dropOtherAtlases(scene: Phaser.Scene, phase: Phase) {
  for (const other of [1, 2, 3] as Phase[]) {
    const key = atlasKey(other);
    if (other === phase || !scene.textures.exists(key)) continue;
    for (const rig of live)
      if (rig.root.scene === scene)
        for (const img of rig.images.values())
          if (img.texture.key === key) img.setTexture(atlasKey(phase), "glint");
    scene.textures.remove(key);
  }
}

/** From a twin to the other, where both are drawn on one layer. */
function partnerOn(g: Phaser.GameObjects.Graphics, o: VectorTwinLook) {
  const other = rigs.get(g)?.get(o.twin ? 0 : 1)?.ground;
  return other ? { x: other.x - o.x, y: other.y - o.y } : undefined;
}
/**
 * Show one twin for this frame in the graphics layer `g`. Returns where its
 * head and core are in that layer, or false when the layer is not in a
 * running scene.
 */
export function paintVectorTwin(
  g: Phaser.GameObjects.Graphics,
  look: VectorTwinLook,
) {
  const scene = g.scene;
  if (!scene?.sys?.isActive?.()) return false;
  const phase = clamp(Math.round(look.phase), 1, 3) as Phase;
  const twin = look.twin;
  const rig = rigs.get(g)?.get(twin) ?? createRig(g, twin);
  rig.ground = { x: look.x, y: look.y };
  const o = { ...look, partner: look.partner ?? partnerOn(g, look) },
    lift = !twin && twinsJoin(o) ? 0.0005 : 0;
  const dt = clamp(o.clock - rig.clock, 0, 0.1);
  const first = rig.facing === undefined;
  const turn = twinTurn(o.angle, rig.facing, rig.yaw, dt, first || o.reduced);
  rig.facing = turn.facing;
  rig.yaw = turn.yaw;
  rig.clock = o.clock;
  const P = { ...twinPose({ ...o, clock: o.clock }), ...o.pose };
  const build = design()?.build;
  build?.temper?.settle(P, {
    ...o,
    yaw: rig.yaw,
    lavish: fxFor(scene).lavish,
  });
  const placed = twinPlacements(P, rig.yaw, twin, rig.view, build);
  rig.view = placed.view;
  const sheet = sheetOf(scene, phase);
  const S = TWINS_SCALE;
  const at = build?.stands?.(o) ?? { x: o.x, y: o.y, shade: 1 },
    shade = o.shade && { ...o.shade, alpha: o.shade.alpha * at.shade };

  rig.frame = scene.game.loop.frame;
  rig.root.setData("facing", turn.facing);
  rig.root.setData("view", placed.view);
  rig.root.setDepth(g.depth + 0.001 + lift).setAlpha(g.alpha);
  rig.actor.setPosition(at.x, at.y);
  rig.glows.setPosition(at.x, at.y);
  rig.halo.setPosition(at.x, at.y);
  const temper = build?.temper,
    gilt = o.gilded ? temper?.gilt : undefined;
  const own =
    o.hurt > 0.65 ? 0xffe5d8 : o.gilded && !gilt ? 0xffe1ad : 0xffffff;
  const tint = P.gray > 0 ? mixed(own, 0x9b97a0, P.gray) : own;
  const tintOf = (piece: string) => {
    if (!temper) return tint;
    const mood = through(tint, temper.tint(piece, twin, phase, P.turned ?? 1));
    return gilt ? through(mood, gilt(piece)) : mood;
  };
  const seen = new Set<string>();
  const images =
    build?.shade && shade
      ? overShade(
          placed.placements,
          shade,
          1,
          build.shade === true ? FLOATING : build.shade,
        )
      : placed.placements;
  for (const p of withCells(images, sheet.splits)) {
    const piece = sheet.find(p.piece);
    // Its picture is still to come.
    if (build && !piece) continue;
    let img = rig.images.get(p.key);
    if (!img) {
      img = scene.add.image(0, 0, sheet.key, p.piece) as Sorted;
      img.setName(`vector-part-${p.key}`);
      (p.glow ? (p.key === "aura" ? rig.halo : rig.glows) : rig.actor).add(img);
      rig.images.set(p.key, img);
    } else if (img.texture.key !== sheet.key || img.frame.name !== p.piece)
      img.setTexture(sheet.key, p.piece);
    seen.add(p.key);
    img.vz = p.z;
    img
      .setVisible(true)
      .setOrigin(piece?.ox ?? 0.5, piece?.oy ?? 0.5)
      .setPosition(p.x * S, p.y * S)
      .setRotation(p.rot)
      .setScale(p.sx / (piece?.q ?? Q), p.sy / (piece?.q ?? Q))
      .setAlpha(clamp(p.alpha))
      .setTint(
        p.glow ? 0xffffff : through(tintOf(p.piece), p.tint ?? 0xffffff),
      );
  }
  for (const [key, img] of rig.images)
    if (!seen.has(key)) img.setVisible(false);
  rig.actor.sort("vz");
  const head = { x: at.x + placed.head.x * S, y: at.y + placed.head.y * S },
    core = { x: at.x + placed.core.x * S, y: at.y + placed.core.y * S };
  /** A place on it, given from its bell's middle, turned and tilted with it. */
  const placeOf = (from: { x: number; y: number }) => {
    const [c, s] = [Math.cos(P.roll) * S, Math.sin(P.roll) * S];
    return {
      x: head.x + from.x * c - from.y * s,
      y: head.y + from.x * s + from.y * c,
    };
  };
  const tip = build?.tip?.(twin),
    rim = build?.rim?.(twin),
    crook = build?.crook?.(twin, P, rig.yaw + P.yaw);
  // the open weak point's ring, as every boss shows it
  rig.front.clear();
  if (P.exposed > 0.02 && !o.dead && !o.down) {
    rig.front.fillStyle(0xaaffdf, 0.15).fillCircle(core.x, core.y, 22);
    rig.front.lineStyle(2.5, 0xd9ffdb, 0.85).strokeCircle(core.x, core.y, 22);
  }
  if (!build) dropOtherAtlases(scene, phase);
  if (build)
    standIn(rig.root, sheet.key, {
      boss: "storm-twins",
      x: at.x,
      y: at.y,
      core: core,
      facing: turn.facing,
      body: twin,
      shade,
    });
  noteBossAnchors(
    scene,
    "storm-twins",
    {
      head,
      core,
      tip: tip && placeOf(tip),
      rim: rim && { ...placeOf(rim), wide: rim.wide * S },
      crook: crook && placeOf(crook),
      facing: turn.facing,
    },
    twin,
  );
  return { head, core };
}

function createRig(g: Phaser.GameObjects.Graphics, twin: TwinIndex): Rig {
  const scene = g.scene;
  const actor = scene.add.container(0, 0);
  const glows = scene.add.container(0, 0).setBlendMode("ADD");
  const halo = scene.add.container(0, 0).setBlendMode("ADD");
  const front = scene.add.graphics().setName("vector-boss-front");
  const root = scene.add
    .container(0, 0, [halo, actor, glows, front])
    .setName(`vector-boss-twin-${twin}`);
  const rig: Rig = {
    root,
    actor,
    glows,
    halo,
    front,
    images: new Map(),
    frame: -1,
    yaw: 0,
    clock: 0,
  };
  let byTwin = rigs.get(g);
  if (!byTwin) rigs.set(g, (byTwin = new Map()));
  byTwin.set(twin, rig);
  live.add(rig);
  const dispose = () => {
    scene.events.off("prerender", sync);
    g.off("destroy", dispose);
    root.destroy();
    live.delete(rig);
    const m = rigs.get(g);
    m?.delete(twin);
    if (m && !m.size) rigs.delete(g);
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
