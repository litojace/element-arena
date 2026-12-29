/**
 * Tidelotl in the battle scene (boss-tidelotl.ts has the pose and the
 * placements, boss-tidelotl-paint.ts the painters). Every piece is painted
 * once into two atlases when the battle loads: a main one (face, gills,
 * pearl, water) and a skin one (head, body, legs, tail), whose colours
 * follow the phase. A new phase repaints the skin atlas in place, a few
 * milliseconds a frame and never while an attack is winding up, and uploads
 * it once when it is done, so the whole body changes colour together and no
 * second atlas is ever held. Each frame only moves, turns, scales, fades and
 * crops (under each part's waterline) images from the two atlases, the
 * water round it included: veil, foam, ripple rings and wake are painted
 * pieces too. Glows and splash drops go through the effects engine.
 *
 * Ascendant Tidelotl (`look: "ascendant"`, the Spire's evolved form) has its
 * own pair of atlases, painted the same way once: abyssal skin with
 * bioluminescent spots, sea-glass gills and a crown of coral and glowing
 * pearls (boss-tidelotl-paint.ts).
 */
import type Phaser from "phaser";
import { noteBossAnchors } from "./boss-anchors/boss-anchors";
import { addCanvasTexture, updateCanvasTexture } from "./canvas-texture";
import { keepPrepainted, takePrepainted } from "./boss-prepaint";
import { fxFor } from "./fx-engine";
import { raidMapLow } from "./raid-map-atlas";
import {
  LOTL_SCALE,
  lotlFacing,
  tidelotlPieces,
  tidelotlPlacements,
  tidelotlPose,
  paintPiece,
  pack,
  type LotlCue,
  type LotlLookId,
  type LotlPiece,
  type LotlPlacement,
  type LotlPose,
  type LotlWater,
} from "./boss-tidelotl";
import type { Frame } from "./boss-redesign/kit/atlas";
import { through } from "./boss-redesign/kit/tint";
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
import {
  dip,
  lightThrough,
  throughWater,
} from "./boss-redesign/tidelotl/waterline";

const MAIN = "lotl-main",
  SKIN = "lotl-skin";
/** Each look's two atlas textures (the raid's, or Ascendant Tidelotl's). */
export const tidelotlAtlasKeys = (look: LotlLookId = "raid") =>
  look === "ascendant"
    ? { main: `${MAIN}-ascendant`, skin: `${SKIN}-ascendant` }
    : { main: MAIN, skin: SKIN };

export interface TidelotlLook extends Omit<LotlCue, "clock"> {
  x: number;
  y: number;
  /** Where it faces (screen radians). */
  angle: number;
  clock: number;
  gilded: boolean;
  /** Its size against the raid's (1). */
  size?: number;
  /** How much of its shadow lies under it, out of the water (1: all). */
  shadow?: number;
  /** Is there water (true) or an island's sand (false) at this floor spot? */
  wet: (x: number, y: number) => boolean;
  /** The raid's look, or Ascendant Tidelotl's. */
  look?: LotlLookId;
  /** Parts of the pose set by the caller, over the fight's (a story comic). */
  pose?: Partial<LotlPose>;
}

// ── the atlases ──
interface Slot {
  sx: number;
  sy: number;
  w: number;
  h: number;
  q: number;
  /** The piece's origin inside its frame (0–1). */
  ox: number;
  oy: number;
}
interface Atlas {
  slots: Map<string, Slot>;
  page: HTMLCanvasElement;
  key: string;
}
interface SceneAtlas {
  main: Atlas;
  skin: Atlas;
  look: LotlLookId;
  phase: number;
  /** A phase repaint under way: the skin pieces still to paint. */
  job?: { phase: number; todo: LotlPiece[] };
  bytes: number;
}
const atlases = new WeakMap<
  Phaser.Scene,
  Partial<Record<LotlLookId, SceneAtlas>>
>();
const pieceList = (look: LotlLookId) => tidelotlPieces(look);
function addFrames(scene: Phaser.Scene, a: Atlas) {
  const tex = addCanvasTexture(scene.textures, a.key, a.page);
  for (const [name, s] of a.slots) tex?.add(name, 0, s.sx, s.sy, s.w, s.h);
}
/** Where to find a piece: its texture and its place there. */
interface Sheet {
  find(piece: string): { key: string; slot: Slot } | undefined;
  /** Pieces in more than one cell (a redesign's page only). */
  splits?: Splits;
}
/** A look's page in the redesign, if it is drawn in one (boss-redesign/). */
const designPage = (look: LotlLookId): DesignPage | undefined => {
  const design = bossRedesignOf("tidewyrm");
  return (
    design && {
      boss: "tidewyrm",
      key: `${tidelotlAtlasKeys(look).main}-${design.name}`,
      pieces: () => design.pieces(look),
      picture: design.pictures?.[look],
    }
  );
};
/** Ask the battle's loader for its page, if it ships as a picture. */
export const queueAtlas = (scene: Phaser.Scene, look: LotlLookId) => {
  const page = designPage(look);
  if (page) queuePage(scene, page);
};
const slotOf = ({ x, y, w, h, q, ox, oy }: Frame): Slot => ({
  sx: x,
  sy: y,
  w,
  h,
  q,
  ox: (ox * q) / w,
  oy: (oy * q) / h,
});
/** The redesign's pages as sheets, by the frames each was made from. */
const pageSheets = new WeakMap<object, Sheet>();
function pageSheet(scene: Phaser.Scene, page: DesignPage): Sheet {
  const { frames, splits } = pageTexture(scene, page);
  let sheet = pageSheets.get(frames);
  if (!sheet) {
    const found = new Map(
      Object.entries(frames).map(([name, f]) => [
        name,
        { key: page.key, slot: slotOf(f) },
      ]),
    );
    sheet = { find: (piece) => found.get(piece), splits };
    pageSheets.set(frames, sheet);
  }
  return sheet;
}
const atlasSheet = ({ main, skin }: SceneAtlas): Sheet => ({
  find(piece) {
    const atlas = main.slots.has(piece) ? main : skin,
      slot = atlas.slots.get(piece);
    return slot && { key: atlas.key, slot };
  },
});

/** Paint both atlases now (while the battle loads), for the raid's phase and look. */
export function prewarmAtlas(
  scene: Phaser.Scene,
  phase: number,
  look: LotlLookId = "raid",
) {
  const page = designPage(look);
  if (page) pageTexture(scene, page);
  else atlasFor(scene, phase, look);
}
const prepaintKey = (phase: number, look: LotlLookId) =>
  look === "ascendant" ? `tidewyrm:ascendant:${phase}` : `tidewyrm:${phase}`;
/** Both pages (body and the phase's skin), painted and packed. */
function paintPages(phase: number, look: LotlLookId) {
  const all = pieceList(look);
  const paintAll = (list: LotlPiece[]) =>
    list.flatMap((p) => {
      const out = paintPiece(p, phase, look);
      return out ? [{ name: p.name, p: out }] : [];
    });
  return {
    m: pack(paintAll(all.filter((p) => !p.skin))),
    s: pack(paintAll(all.filter((p) => p.skin))),
  };
}
/** Paint both pages ahead, in the raid room (boss-prepaint.ts). */
export const prepaintAtlas = (phase = 1, look: LotlLookId = "raid") => {
  const page = designPage(look);
  if (page) keepPage(page);
  else keepPrepainted(prepaintKey(phase, look), () => paintPages(phase, look));
};
/**
 * The raid's atlas made ready for a scene that has no loading screen of its
 * own (a story comic): what it resolves to puts it in the scene.
 * (It returns the page it is drawn from, if not the classic atlas.)
 */
export async function readyAtlas() {
  const page = designPage("raid");
  if (!page?.picture) prepaintAtlas();
  const placePicture = await pageAtHand(page);
  return (scene: Phaser.Scene) => {
    placePicture(scene);
    prewarmAtlas(scene, 1);
    return page;
  };
}
function atlasFor(
  scene: Phaser.Scene,
  phase: number,
  look: LotlLookId,
): SceneAtlas | undefined {
  const keys = tidelotlAtlasKeys(look);
  const all = atlases.get(scene) ?? {};
  let A = all[look];
  if (A && scene.textures.exists(keys.main) && scene.textures.exists(keys.skin))
    return A;
  if (typeof document === "undefined") return undefined;
  for (const key of [keys.main, keys.skin])
    if (scene.textures.exists(key)) scene.textures.remove(key);
  const { m, s } = takePrepainted(prepaintKey(phase, look), () =>
    paintPages(phase, look),
  );
  A = {
    main: { ...m, key: keys.main },
    skin: { ...s, key: keys.skin },
    look,
    phase,
    bytes: (m.page.width * m.page.height + s.page.width * s.page.height) * 4,
  };
  addFrames(scene, A.main);
  addFrames(scene, A.skin);
  atlases.set(scene, { ...all, [look]: A });
  return A;
}
/** Repaint skin pieces for a new phase into their own slots, within `ms`; upload once when all are done. */
function stepRepaint(scene: Phaser.Scene, A: SceneAtlas, ms: number) {
  const J = A.job;
  if (!J) return;
  const until = performance.now() + ms,
    g = A.skin.page.getContext("2d")!;
  while (J.todo.length && performance.now() < until) {
    const p = J.todo.shift()!,
      s = A.skin.slots.get(p.name),
      out = paintPiece(p, J.phase, A.look);
    if (!s || !out) continue;
    g.save();
    g.beginPath();
    g.rect(s.sx, s.sy, s.w, s.h);
    g.clip();
    g.clearRect(s.sx, s.sy, s.w, s.h);
    g.drawImage(
      out.canvas,
      Math.round(s.sx + s.ox * s.w - out.ox),
      Math.round(s.sy + s.oy * s.h - out.oy),
    );
    g.restore();
    out.canvas.width = out.canvas.height = 0;
  }
  if (!J.todo.length) {
    A.phase = J.phase;
    A.job = undefined;
    updateCanvasTexture(scene.textures, A.skin.key);
  }
}
/** The atlas's memory in bytes (both pages, of one look), for tests. */
export function tidelotlAtlasBytes(
  scene: Phaser.Scene,
  look: LotlLookId = "raid",
) {
  return atlases.get(scene)?.[look]?.bytes ?? 0;
}
/** The phase the skin atlas currently shows, for tests. */
export function tidelotlSkinPhase(
  scene: Phaser.Scene,
  look: LotlLookId = "raid",
) {
  const A = atlases.get(scene)?.[look];
  return A ? (A.job ? -A.job.phase : A.phase) : 0;
}

// ── the rig ──
type Sorted = Phaser.GameObjects.Image & { vz: number };
interface Rig {
  root: Phaser.GameObjects.Container;
  actor: Phaser.GameObjects.Container;
  front: Phaser.GameObjects.Graphics;
  images: Map<string, Sorted>;
  frame: number;
  facing?: number;
  spin: number;
  clock: number;
  sea: Sea;
  look: LotlLookId;
  dispose: () => void;
}
/** The water's memory: rings left on the surface, the trail of foam, its speed. */
interface Sea {
  /** Ripple rings (the layer's coordinates, so they stay where they were made). */
  rings: { x: number; y: number; at: number; big: number }[];
  puffs: {
    x: number;
    y: number;
    at: number;
    side: number;
    dx: number;
    dy: number;
  }[];
  nextRing: number;
  nextPuff: number;
  px?: number;
  py?: number;
  vx: number;
  vy: number;
  facing?: number;
  surfaced: boolean;
}
const rigs = new WeakMap<Phaser.GameObjects.Graphics, Rig>();
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
/** The water's pieces keep their own colours whatever tints the body. */
const UNTINTED = /^(swirl|foam|lace|ripple|veil|wake|drop)/;
const RING_LIFE = 1.9,
  /** The redesign leaves out a ring fainter than this: nobody sees it go. */
  FAINT = 0.05,
  /** …and keeps this many at full strength, the older ones fading out for the new. */
  CROWD = 3,
  CROWDED_OUT = 0.3,
  PUFF_LIFE = 1.3;
/** How much of a ring is left once newer ones crowd it out, 0–1. */
function roomFor(rings: Sea["rings"], i: number, t: number) {
  const newer = rings[i + CROWD];
  return newer ? 1 - clamp((t - newer.at) / CROWDED_OUT) : 1;
}
/** How fast it goes over the water: 0 still, 1 at full tilt. */
const paceOf = ({ vx, vy }: Sea) => clamp((Math.hypot(vx, vy) - 18) / 70);
/**
 * The living water round it, beyond what the pose places: ripple rings that
 * spread from where it floats (more often while it swims or attacks), a
 * wake and a trail of foam behind it as it swims, foam flecks drifting off,
 * and a ring and a splash when it turns or bursts up. Rings and foam stay
 * where they were made while it moves on. Low keeps fewer; reduced motion
 * keeps two still rings and no trail.
 */
function seaPlacements(
  scene: Phaser.Scene,
  rig: Rig,
  o: TidelotlLook,
  water: LotlWater | undefined,
  dt: number,
  turned: boolean,
  spare: boolean,
) {
  const S = rig.sea,
    back: LotlPlacement[] = [],
    front: LotlPlacement[] = [],
    t = o.clock,
    low = raidMapLow();
  // its speed over the water (smoothed), from where the layer puts it
  if (S.px !== undefined && dt > 0) {
    const k = clamp(dt * 6);
    S.vx += ((o.x - S.px) / dt - S.vx) * k;
    S.vy += ((o.y - S.py!) / dt - S.vy) * k;
  }
  S.px = o.x;
  S.py = o.y;
  if (!water) {
    S.rings.length = S.puffs.length = 0;
    S.surfaced = false;
    return { back, front };
  }
  const pl = (
    key: string,
    piece: string,
    x: number,
    y: number,
    sx: number,
    sy: number,
    alpha: number,
    rot = 0,
  ): LotlPlacement => ({ key, piece, x, y, rot, sx, sy, alpha });
  const ring = (
    key: string,
    x: number,
    y: number,
    q: number,
    big: number,
    a: number,
  ) => {
    const rx = water.rx * 1.06 + 4 + q * (60 + 40 * big),
      ry = water.ry * 1.2 + 3 + q * (26 + 16 * big);
    back.push(pl(`${key}b`, "rippleBack", x, y, rx / 100, ry / 50, a * 0.8));
    front.push(pl(`${key}f`, "rippleFront", x, y, rx / 100, ry / 50, a));
  };
  if (o.reduced) {
    // still water: two rings, no trail
    ring("rr0", water.cx, water.cy, 0.25, 0, 0.55);
    ring("rr1", water.cx, water.cy, 0.62, 0, 0.3);
    return { back, front };
  }
  const moving = paceOf(S),
    attacking = !!o.windKind || (!!o.castKind && o.castAge < 0.8);
  // a ring when it turns or bursts up; more often while it swims or attacks
  if (o.rise < 0.4 && !S.surfaced) {
    S.surfaced = true;
    S.rings.push(
      { x: o.x, y: o.y, at: t, big: 1 },
      { x: o.x, y: o.y, at: t - 0.35, big: 1 },
    );
  } else if (o.rise >= 1) S.surfaced = false;
  if (turned) {
    S.rings.push({ x: o.x, y: o.y, at: t, big: 0.6 });
    fxFor(scene).burst({
      x: o.x + water.cx,
      y: o.y + water.cy,
      count: low ? 3 : 7,
      kind: "drop",
      color: [0xe6fbff, 0x9fe8f4],
      speed: [30, 90],
      up: [80, 160],
      life: [0.35, 0.6],
      size: [1.5, 3],
      grav: 700,
    });
  }
  if (t >= S.nextRing) {
    S.rings.push({ x: o.x, y: o.y, at: t, big: attacking ? 0.5 : 0 });
    S.nextRing = t + (attacking ? 0.45 : moving > 0.3 ? 0.6 : 1.3);
  }
  S.nextRing = Math.min(S.nextRing, t + 1.3);
  const maxRings = low ? 2 : 4;
  S.rings = S.rings
    .filter((r) => t - r.at < RING_LIFE && t >= r.at - 1)
    .slice(-maxRings);
  S.rings.forEach((r, i) => {
    const q = clamp((t - r.at) / RING_LIFE),
      a =
        Math.pow(1 - q, 1.4) *
        Math.min(1, q * 8 + 0.15) *
        (0.75 + 0.25 * r.big);
    const left = spare ? a * roomFor(S.rings, i, t) : a;
    if (!spare || left >= FAINT)
      ring(
        `rg${i}`,
        r.x - o.x + water.cx,
        r.y - o.y + water.cy,
        q,
        r.big,
        left,
      );
  });
  // swimming: a wake opening behind it, and a trail of foam left on the water
  const dir = Math.atan2(S.vy, S.vx);
  if (moving > 0.02) {
    const fx = Math.cos(dir),
      fy = Math.sin(dir) * 0.6;
    back.push(
      pl(
        "wake",
        "wake",
        water.cx + fx * water.rx * 0.3,
        water.cy + fy * water.ry * 1.5,
        (water.rx * 2 + 70) / 90,
        0.55 + 0.45 * Math.abs(Math.cos(dir)),
        0.85 * moving,
        Math.atan2(Math.sin(dir) * 0.6, Math.cos(dir)),
      ),
    );
    if (t >= S.nextPuff) {
      S.nextPuff = t + 0.16;
      const side = S.puffs.length % 2 ? 1 : -1;
      S.puffs.push({
        x: o.x + water.cx - fx * water.rx * 1.05,
        y: o.y + water.cy - fy * water.ry * 1.6,
        at: t,
        side,
        dx: -Math.sin(dir) * side,
        dy: Math.cos(dir) * side * 0.6,
      });
    }
  }
  S.puffs = S.puffs.filter((p) => t - p.at < PUFF_LIFE).slice(low ? -4 : -8);
  S.puffs.forEach((p, i) => {
    const q = (t - p.at) / PUFF_LIFE,
      sc = 0.9 + q * 0.9;
    back.push(
      pl(
        `pf${i}`,
        `foam${i % 3}`,
        p.x - o.x + p.dx * q * 18,
        p.y - o.y + p.dy * q * 18,
        sc,
        sc * 0.8,
        (1 - q) * Math.min(1, q * 6),
        p.side * 0.3,
      ),
    );
  });
  // flecks of foam drifting off the waterline
  if (!low)
    for (let i = 0; i < 4; i++) {
      const q = (t * 0.22 + i * 0.25) % 1,
        a = i * 1.9 + Math.floor(t * 0.22 + i * 0.25) * 2.4,
        rr = 1.05 + q * 0.45,
        x = water.cx + Math.cos(a) * water.rx * rr,
        y = water.cy + Math.sin(a) * (water.ry * rr + 4);
      (Math.sin(a) > 0 ? front : back).push(
        pl(
          `fk${i}`,
          `foam${i % 3}`,
          x,
          y,
          0.42,
          0.36,
          0.9 * Math.sin(q * Math.PI),
        ),
      );
    }
  return { back, front };
}

/** Today's pages, their skin repainted a little a frame when a phase begins. */
function todaysSheet(
  scene: Phaser.Scene,
  phase: number,
  look: LotlLookId,
  o: Pick<TidelotlLook, "windKind" | "reduced">,
): Sheet | undefined {
  const A = atlasFor(scene, phase, look);
  if (!A) return undefined;
  // a new phase repaints the skin, but never while an attack winds up
  if (phase !== A.phase && (!A.job || A.job.phase !== phase))
    A.job = { phase, todo: pieceList(look).filter((p) => p.skin) };
  if (A.job && !o.windKind) stepRepaint(scene, A, o.reduced ? 12 : 4);
  return atlasSheet(A);
}
/**
 * Show Tidelotl for this frame in the graphics layer `g`. Returns where its
 * head and pearl are in that layer, or false when the layer is not in a
 * running scene.
 */
export function paintTidelotl(g: Phaser.GameObjects.Graphics, o: TidelotlLook) {
  const scene = g.scene;
  if (!scene?.sys?.isActive?.()) return false;
  const phase = clamp(Math.round(o.phase), 1, 3);
  const look: LotlLookId = o.look === "ascendant" ? "ascendant" : "raid";
  const page = designPage(look),
    build = bossRedesignOf("tidewyrm")?.build;
  const sheet = page
    ? pageSheet(scene, page)
    : todaysSheet(scene, phase, look, o);
  if (!sheet) return false;
  let rig = rigs.get(g) ?? createRig(g, look);
  // A new look (a Spire floor swapping in its Ascendant): a fresh set of images.
  if (rig.look !== look) {
    rig.dispose();
    rig = createRig(g, look);
  }
  const dt = clamp(o.clock - rig.clock, 0, 0.1);
  rig.clock = o.clock;
  rig.facing = lotlFacing(o.angle, rig.facing);
  // spins: the Undertow winds up and pulls; the tail sweep turns once round
  const spinning =
    !build?.steady &&
    !o.reduced &&
    !o.dead &&
    (o.windKind === "undertow" || (o.castKind === "undertow" && o.castAge < 3));
  if (spinning)
    rig.spin +=
      dt * 9 * (o.windKind === "undertow" ? clamp(o.windup * 1.4) : 1);
  else rig.spin = Math.round(rig.spin);
  // the way its crescent of water runs (boss-skills/tidelotl/sweep.ts)
  const sweep =
    !o.reduced && o.castKind === "slam" && o.castAge < 0.6
      ? 8 * (1 - clamp(o.castAge / 0.6) ** 0.8)
      : 0;
  const facing = rig.facing + (rig.spin % 8) + sweep;
  const fx = fxFor(scene),
    cue: LotlCue = { ...o, lavish: fx.lavish },
    P = { ...tidelotlPose(cue), ...o.pose };
  P.pace = o.reduced ? 0 : paceOf(rig.sea);
  build?.temper?.settle(P, cue);
  const wet = !o.stranded && o.wet(o.x, o.y);
  const layout = tidelotlPlacements(
    P,
    spinning || sweep ? facing : Math.round(facing) % 8,
    phase,
    wet,
    raidMapLow(),
    look,
    build,
  );
  const shown = Math.round(facing) % 8,
    turned =
      rig.sea.facing !== undefined &&
      rig.sea.facing !== shown &&
      !spinning &&
      !sweep;
  rig.sea.facing = shown;
  const sea = seaPlacements(scene, rig, o, layout.water, dt, turned, !!build);
  // the far halves of rings and the trail lie under it (after its shadow)
  const all = [
    ...layout.placements.slice(0, 1),
    ...sea.back,
    ...layout.placements.slice(1),
    ...sea.front,
  ];

  rig.frame = scene.game.loop.frame;
  rig.root.setData("facing", Math.round(facing) % 8);
  rig.root.setDepth(g.depth + 0.001).setAlpha(g.alpha);
  const size = o.size ?? 1;
  rig.actor.setPosition(o.x, o.y).setScale(size);
  const state = o.dead
    ? 0x9b97a0
    : o.hurt > 0.65
      ? 0xffe5d8
      : o.gilded && !build?.ownGold
        ? 0xffe1ad
        : 0xffffff;
  // in the redesign a new chapter deepens its skin's color as it roars
  const temper = build?.temper,
    skin = temper && through(state, temper.tint(phase, P.turned ?? 1));
  const tintOf = (piece: string) => {
    if (UNTINTED.test(piece)) return 0xffffff;
    return skin !== undefined && temper!.skin(piece) ? skin : state;
  };
  const seen = new Set<string>();
  let order = 0;
  for (const p of throughWater(withCells(all, sheet.splits))) {
    const found = sheet.find(p.piece);
    if (!found) continue;
    const { key, slot } = found;
    let img = rig.images.get(p.key);
    if (!img) {
      img = scene.add.image(0, 0, key, p.piece) as Sorted;
      img.setName(`vector-part-${p.key}`);
      rig.actor.add(img);
      rig.images.set(p.key, img);
    } else if (img.texture.key !== key || img.frame.name !== p.piece)
      img.setTexture(key, p.piece);
    seen.add(p.key);
    img.vz = order++;
    const isx = p.sx / slot.q,
      isy = p.sy / slot.q;
    img
      .setVisible(true)
      .setOrigin(slot.ox, slot.oy)
      .setPosition(p.x, p.y)
      .setRotation(p.rot)
      .setScale(isx, isy)
      .setAlpha(clamp(p.alpha) * (p.key === "shadow" ? (o.shadow ?? 1) : 1))
      .setTint(
        p.shade === undefined
          ? tintOf(p.piece)
          : through(tintOf(p.piece), p.shade),
      );
    if (build) {
      dip(img, p);
      continue;
    }
    // in the water: keep only what is above the depth where the water turns opaque
    if (p.cut !== undefined && isy > 0) {
      const fh = slot.h,
        top = p.y - slot.oy * fh * isy,
        keep = clamp((p.cut - top) / (fh * isy || 1));
      if (keep <= 0) img.setVisible(false);
      else if (keep < 1) img.setCrop(0, 0, slot.w, fh * keep);
      else if (img.isCropped) img.setCrop();
    } else if (img.isCropped) img.setCrop();
  }
  for (const [key, img] of rig.images)
    if (!seen.has(key)) img.setVisible(false);
  if (!inOrder(rig.actor.list as Sorted[])) rig.actor.sort("vz");
  /** Where a part of the layout is on the court. */
  const at = (p: { x: number; y: number }) => ({
    x: o.x + p.x * size,
    y: o.y + p.y * size,
  });
  const pearl = at(layout.pearl);
  const lit = (part: { y: number }) => (build ? lightThrough(P, part.y) : 1);
  // the pearl's glow and, in the last phase, the top gills' (the effects engine's light)
  if (!o.dead && P.h > -40 && (layout.pearlVisible || P.exposed > 0.05))
    fx.glow(
      pearl.x,
      pearl.y,
      (16 + P.exposed * 12) * LOTL_SCALE * size,
      0xc8fffa,
      (0.25 + 0.35 * P.pearl + 0.1 * (phase - 1)) *
        (layout.pearlVisible ? 1 : 0.5) *
        lit(layout.pearl),
    );
  if (layout.gillTip && phase >= 3 && !o.dead && P.h > -30) {
    const gill = at(layout.gillTip);
    fx.glow(gill.x, gill.y, 14 * size, 0xff78b8, 0.45 * lit(layout.gillTip));
  }
  // the open weak point's ring, as every boss shows it
  rig.front.clear();
  if (P.exposed > 0.02 && !o.dead) {
    rig.front.fillStyle(0xaaffdf, 0.15).fillCircle(pearl.x, pearl.y, 22);
    rig.front.lineStyle(2.5, 0xd9ffdb, 0.85).strokeCircle(pearl.x, pearl.y, 22);
  }
  const head = at(layout.head),
    mouth = at(layout.mouth);
  if (build)
    standIn(rig.root, designPage(look)!.key, {
      boss: "tidewyrm",
      x: o.x,
      y: o.y,
      core: pearl,
      facing: Math.round(facing) % 8,
      alpha: P.alpha,
    });
  noteBossAnchors(scene, "tidewyrm", {
    head,
    core: pearl,
    mouth,
    facing: Math.round(facing) % 8,
  });
  return {
    head,
    top: at(layout.top),
    pearl,
    mouth,
    muzzles: layout.muzzles?.map(at),
    /** Which of its eight facings it is drawn in (FACING, boss-tidelotl.ts). */
    facing: shown,
  };
}

/** Are the images shown already back to front? Most frames they are. */
function inOrder(images: Sorted[]) {
  let last = -1;
  for (const img of images) {
    if (!img.visible) continue;
    if (img.vz < last) return false;
    last = img.vz;
  }
  return true;
}
function createRig(g: Phaser.GameObjects.Graphics, look: LotlLookId): Rig {
  const scene = g.scene;
  const actor = scene.add.container(0, 0);
  const front = scene.add.graphics().setName("vector-boss-front");
  const root = scene.add
    .container(0, 0, [actor, front])
    .setName("vector-boss-tidewyrm");
  const rig: Rig = {
    root,
    actor,
    front,
    images: new Map(),
    frame: -1,
    spin: 0,
    clock: 0,
    look,
    dispose: () => {},
    sea: {
      rings: [],
      puffs: [],
      nextRing: 0,
      nextPuff: 0,
      vx: 0,
      vy: 0,
      surfaced: false,
    },
  };
  rigs.set(g, rig);
  const dispose = () => {
    scene.events.off("prerender", sync);
    g.off("destroy", dispose);
    root.destroy();
    if (rigs.get(g) === rig) rigs.delete(g);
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
  rig.dispose = dispose;
  return rig;
}
