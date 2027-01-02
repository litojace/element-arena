/**
 * The Spire's court in the battle scene (spire-court-art.ts paints it).
 * Everything is drawn into textures before it shows: the zone's floor (a
 * court floor, baked by main.ts's floorTexture), and per floor its sky and
 * an atlas of its blocks, their shadows, the stairs and the carved number.
 * The scene's start paints the floor it starts on (prewarmSpireCourt); a
 * cleared floor paints the next one's while the stairs are open, so a new
 * floor never paints mid-fight. Each frame only places images and sets a
 * few alphas:
 *  - the sky: four images round the court (none behind it);
 *  - per block its shadow and its stone (sorted with the fighters by its
 *    front edge, like the duel courts' blocks), the stairs the same way;
 *  - the number on the floor;
 *  - a few twinkling stars on higher floors (fixed on Low and with reduced
 *    motion), and once the floor is cleared the lit stairs and one glow
 *    through the effects engine.
 * Floor 10 keeps its raid's court; only the sky (the darkest) shows round it.
 */
import type Phaser from "phaser";
import type { Rect } from "@arena/shared";
import {
  SPIRE_FLOORS,
  spireZoneOf,
  type SpireFloorKind,
} from "../../../packages/shared/src/spire";
import {
  SPIRE_STAIRS,
  spireCourtLayout,
  type SpireCourtFloor,
} from "../../../packages/shared/src/spire-court";
import { coverOf } from "./battle/block-covers";
import { addCanvasTexture } from "./canvas-texture";
import {
  packSpirePieces,
  paintSpireAtlas,
  paintSpireFloor,
  paintLagoonSummitGrade,
  paintDreamSummitGrade,
  paintEmberSummitGrade,
  paintStormSummitGrade,
  paintRadiantSummitGrade,
  paintLanternSummitGrade,
  paintSpireSky,
  paintSpireSummitGrade,
  spireFloorPieces,
  tintAtHeight,
  spireStairsGlow,
  spireStarSpots,
  starGlints,
  spireZoneTheme,
} from "./spire-court-art";
import { SPIRE_SKY, SPIRE_SKY_K } from "./spire-court-frame";
import {
  skyNames,
  framedSheets,
  modeledZoneOf,
  paintModeledFloor,
  standingOn,
  MODELED_ZONES,
} from "./courts/modeled-spire";
import { spireModelId } from "./courts/model-ids";
import { BOLT_PIECES, SkyBolts } from "./courts/modeled-bolts";
import { LAMP_PIECE, lampLight, lampScale } from "./courts/modeled-lamps";
import type { PieceSheet } from "./courts/modeled-pieces";
import { frontOf, type Cover } from "./battle/cover-order";
import type { Fx } from "./fx-engine";
import { dropLights, placeLights } from "./story/court/court-lights";
import { dropSheet } from "./story/court/court-sheet";
import { dropStones, placeStones } from "./story/court/court-stones";
import {
  storyCourtOf,
  storyFloorId,
  type StoryCourtId,
} from "./story/court/story-courts";

/** Atlas pixels per world px (as the Cragmuff pillars: sharp at 2×, small). */
export const SPIRE_ATLAS_K = 1.4;
export interface SpireCourtView {
  zone: number;
  floor: number;
  kind: SpireFloorKind;
  /** The bare floor, no cover (a story stage: spire-court.ts). */
  open?: boolean;
  /** A story stage's: no floor number in its middle (it is no floor). */
  story?: boolean;
  /** A story stage's own court: other pictures, the same cover. */
  look?: StoryCourtId;
}
const atlasKey = (v: SpireCourtView) =>
  `spire-court-${v.zone}-${v.floor}${v.open ? "-open" : ""}${v.look ? `-${v.look}` : ""}${v.story ? "-story" : ""}`;
const skyKey = (v: SpireCourtView) => `spire-sky-${v.zone}-${v.floor}`;
type Img = Phaser.GameObjects.Image;
const ADD = 1;

/** What code paints on every zone, modeled or not. */
const ALWAYS_PAINTED = ["number", "star"];
/** What a view shows of its floor's painted pieces. */
const piecesOf = (v: SpireCourtView) => {
  const zone = modeledZoneOf(v);
  return [
    ...spireFloorPieces(v.zone, v.floor, v.kind, SPIRE_ATLAS_K, v.open)
      .filter((p) => p.name !== "number" || !v.story)
      .filter((p) => !zone || ALWAYS_PAINTED.includes(p.name)),
    ...(zone?.sky.lamps ? [LAMP_PIECE] : []),
    ...(zone?.sky.bolts ? BOLT_PIECES : []),
  ];
};
/** A stone's (or the stairs') frames on a view's court, by its footprint:
 * `painted` where code paints the zone. */
function framesOf(
  v: SpireCourtView,
  foot: Rect,
  painted: ReturnType<typeof standingOn>,
) {
  const zone = modeledZoneOf(v);
  return zone ? standingOn(zone, foot) : painted;
}
/** Paint a floor's sky and atlas now (cheap if they exist already). */
export function prepareSpireCourt(scene: Phaser.Scene, v: SpireCourtView) {
  // A story court brings its own (story/court/).
  if (v.look) return;
  const sky = skyKey(v);
  // A modeled zone's is a sheet of its own, painted with the ground.
  if (!modeledZoneOf(v) && !scene.textures.exists(sky)) {
    const S = SPIRE_SKY,
      k = SPIRE_SKY_K;
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(S.w * k);
    canvas.height = Math.ceil(S.h * k);
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.setTransform(k, 0, 0, k, -S.x * k, -S.y * k);
      paintSpireSky(ctx, spireZoneTheme(v.zone), v.floor);
    }
    const texture = addCanvasTexture(scene.textures, sky, canvas);
    // Four bands round the court (each reaches 4 px under it: no seams).
    const px = (x: number) => Math.round((x - S.x) * k),
      py = (y: number) => Math.round((y - S.y) * k);
    const band = (
      name: string,
      x0: number,
      y0: number,
      x1: number,
      y1: number,
    ) =>
      texture?.add(name, 0, px(x0), py(y0), px(x1) - px(x0), py(y1) - py(y0));
    band("top", S.x, S.y, S.x + S.w, 4);
    band("bottom", S.x, 896, S.x + S.w, S.y + S.h);
    band("left", S.x, 4, 4, 896);
    band("right", 1596, 4, S.x + S.w, 896);
  }
  const key = atlasKey(v);
  if (!scene.textures.exists(key)) {
    const k = SPIRE_ATLAS_K;
    const packed = packSpirePieces(piecesOf(v), k);
    const canvas = document.createElement("canvas");
    canvas.width = packed.width;
    canvas.height = packed.height;
    const ctx = canvas.getContext("2d");
    if (ctx) paintSpireAtlas(ctx, packed.spots, k);
    // A plain image source (canvas-texture.ts): no pixel read-back.
    const texture = addCanvasTexture(scene.textures, key, canvas);
    for (const s of packed.spots)
      texture?.add(s.piece.name, 0, s.x + 1, s.y + 1, s.pw - 2, s.ph - 2);
  }
}
/** The scene is starting on a Spire floor: paint it now, not on its first frame. */
export function prewarmSpireCourt(
  scene: Phaser.Scene,
  v: SpireCourtView | undefined,
) {
  if (v) prepareSpireCourt(scene, v);
}

export class SpireCourtRig {
  private sky: Img[] = [];
  private blocks: { stone: Img; shadow: Img; front: number }[] = [];
  /** A story court's lights, one for each note sung on it; a modeled zone's lanterns. */
  private lights: Img[] = [];
  /** A modeled storm zone's lightning. */
  private bolts?: SkyBolts;
  private stairs?: Img;
  /** Its frames, before and after the floor is cleared. */
  private stairsLooks = { stone: "", lit: "" };
  /** A modeled zone's textures, kept for the climb. */
  private sheets: PieceSheet[] = [];
  private stairsShadow?: Img;
  private number?: Img;
  private stars: { img: Img; phase: number; base: number }[] = [];
  private view?: SpireCourtView;
  private key = "";
  private lit = false;
  private painted = new Map<string, SpireCourtView>();
  /** What stands on the court, for the effects to pass behind (Fx.at). */
  covers: Cover[] = [];
  constructor(
    private scene: Phaser.Scene,
    private depth: (groundY: number) => number,
  ) {}
  /** Show a floor's court (undefined: hide it all). */
  show(v: SpireCourtView | undefined) {
    const key = v ? `${atlasKey(v)}:${v.kind}` : "";
    if (key === this.key) return;
    this.key = key;
    this.view = v;
    this.clear();
    // Floors painted earlier (the last one, one prepared for a climb that
    // ended) give their memory back.
    for (const [k, old] of this.painted)
      if (!v || k !== atlasKey(v)) {
        this.release(old);
        this.painted.delete(k);
      }
    this.keepSheets(v ? framedSheets(this.scene.textures, v) : []);
    if (!v) return;
    this.prepare(v);
    if (v.look) {
      const feet = spireCourtLayout(v.floor, v.kind, v.open)?.blocks ?? [];
      this.blocks = placeStones(this.scene, v.look, feet, this.depth);
      this.covers = feet.map((o) => coverOf(undefined, o));
      this.lights = placeLights(this.scene, v.look);
      return;
    }
    const add = this.scene.add;
    const zone = modeledZoneOf(v);
    const sky = skyKey(v);
    const S = SPIRE_SKY;
    const sheets = [
      { key: atlasKey(v), k: SPIRE_ATLAS_K, pieces: piecesOf(v) },
      ...this.sheets,
    ];
    const has = (name: string) =>
      sheets.find((s) => s.pieces.some((p) => p.name === name));
    const place = (name: string, depth: number) => {
      const { key, k, pieces } = has(name)!;
      const { x, y } = pieces.find((p) => p.name === name)!;
      return add
        .image(x, y, key, name)
        .setOrigin(0)
        .setScale(1 / k)
        .setDepth(depth)
        .setName(`spire-${name}`);
    };
    if (zone)
      for (const name of skyNames(zone))
        this.sky.push(
          place(name, -13)
            .setTint(tintAtHeight(v.floor, ...zone.sky.lights))
            .setName(`spire-sky-${name}`),
        );
    else
      for (const [name, x, y, w, h] of [
        ["top", S.x, S.y, S.w, -S.y + 4],
        ["bottom", S.x, 896, S.w, S.y + S.h - 896],
        ["left", S.x, 4, -S.x + 4, 892],
        ["right", 1596, 4, S.x + S.w - 1596, 892],
      ] as const)
        this.sky.push(
          add
            .image(x, y, sky, name)
            .setOrigin(0)
            .setDisplaySize(w, h)
            .setDepth(-13)
            .setName(`spire-sky-${name}`),
        );
    if (zone?.sky.lamps) {
      const light = lampLight(tintAtHeight(v.floor, ...zone.sky.lights));
      for (const lamp of light ? zone.sky.lamps : [])
        this.lights.push(
          place("lamp", -12.6)
            .setPosition(lamp.x, lamp.y)
            .setOrigin(0.5)
            .setScale(lampScale(lamp) / SPIRE_ATLAS_K)
            .setTint(light)
            .setBlendMode(ADD),
        );
    }
    if (zone?.sky.bolts)
      this.bolts = new SkyBolts(zone.sky.bolts, SPIRE_ATLAS_K, (name) =>
        place(name, -12.8).setBlendMode(ADD),
      );
    const stars = zone
      ? starGlints(v.floor, zone.sky.stars, zone.sky.starsAtFirst)
      : spireStarSpots(v.floor);
    for (const [i, spot] of stars.entries()) {
      const img = place("star", -12.5)
        .setPosition(spot.x, spot.y)
        .setOrigin(0.5)
        .setScale(spot.size)
        .setBlendMode(ADD);
      this.stars.push({
        img,
        phase: spot.phase + i,
        base: 0.55 + spot.size * 0.25,
      });
    }
    const layout = spireCourtLayout(v.floor, v.kind, v.open);
    if (!layout) return;
    // (The height's dusk is in the pieces' stone, painted; main.ts tints the
    // floor. Crystals and the number keep their own light: no tint here, so a
    // modeled zone's stones are the same on every floor.)
    if (has("number")) this.number = place("number", -9.8);
    layout.blocks.forEach((o, i) => {
      const front = o.y + o.h,
        { stone, shadow } = framesOf(v, o, {
          stone: `block${i}`,
          shadow: `shadow${i}`,
          lit: `block${i}`,
        });
      this.blocks.push({
        shadow: place(shadow, -9.5),
        stone: place(stone, this.depth(front)),
        front,
      });
    });
    const stairs = framesOf(v, SPIRE_STAIRS, {
      stone: "stairs",
      shadow: "stairs-shadow",
      lit: "stairs-lit",
    });
    this.stairsLooks = stairs;
    this.stairsShadow = place(stairs.shadow, -9.5);
    const sf = frontOf(SPIRE_STAIRS);
    this.stairs = place(stairs.stone, this.depth(sf));
    this.lit = false;
    this.covers = [...layout.blocks, SPIRE_STAIRS].map((o) =>
      coverOf(zone ? spireModelId(v.zone) : undefined, o),
    );
  }
  /** Paint the next floor ahead of time (the stairs are open: no fight on). */
  prepare(v: SpireCourtView) {
    prepareSpireCourt(this.scene, v);
    this.painted.set(atlasKey(v), v);
  }
  /**
   * Each frame: the stairs light once the floor is cleared (and one glow in
   * the arch, through the effects engine); the stars twinkle; a storm's bolts
   * come and go.
   */
  update(
    now: number,
    cleared: boolean,
    reduced: boolean,
    low: boolean,
    fx: Fx,
  ) {
    if (!this.view) return;
    if (this.stairs && cleared !== this.lit) {
      this.lit = cleared;
      this.stairs.setFrame(this.stairsLooks[cleared ? "lit" : "stone"]);
    }
    if (this.stairs && cleared) {
      const g = modeledZoneOf(this.view)?.glow ?? spireStairsGlow();
      const pulse = reduced ? 1 : 0.8 + 0.2 * Math.sin(now / 260);
      fx.at(frontOf(SPIRE_STAIRS));
      fx.glow(g.x, g.y, 46, spireZoneTheme(this.view.zone).glow, 0.55 * pulse);
      fx.at(null);
    }
    this.bolts?.update(now, low, reduced);
    for (const s of this.stars)
      s.img.setAlpha(
        reduced || low
          ? s.base
          : s.base * (0.55 + 0.45 * Math.sin(now / 520 + s.phase)),
      );
  }
  private clear() {
    for (const img of [
      ...this.sky,
      ...this.blocks.flatMap((b) => [b.stone, b.shadow]),
      ...this.stars.map((s) => s.img),
      ...this.lights,
      this.stairs,
      this.stairsShadow,
      this.number,
    ])
      img?.destroy();
    this.bolts?.destroy();
    this.bolts = undefined;
    this.sky = [];
    this.blocks = [];
    this.stars = [];
    this.lights = [];
    this.stairs = this.stairsShadow = this.number = undefined;
    this.covers = [];
  }
  /** These sheets show now: the ones that no longer do give their memory back. */
  private keepSheets(now: PieceSheet[]) {
    for (const { key } of this.sheets)
      if (!now.some((s) => s.key === key)) dropSheet(this.scene, key);
    this.sheets = now;
  }
  /** Drop a floor's textures nothing shows any more (canvas memory back now). */
  private release(v: SpireCourtView) {
    if (v.look) {
      dropStones(this.scene, v.look);
      return dropLights(this.scene, v.look);
    }
    for (const key of [atlasKey(v), skyKey(v)]) dropSheet(this.scene, key);
  }
  destroy() {
    this.clear();
  }
}

/**
 * The court a snapshot's climb is on (undefined: not a Spire room). Its
 * zone (its look: spireZoneTheme) is the snapshot's when it carries one,
 * else the floor's (floors 11-20: zone 2). A story stage borrows the floor
 * without its number, or has a court of its own (story/court/).
 */
export function spireCourtView(
  raid: { spire?: SpireCourtFloor & { zone?: number } } | undefined,
  storyStage?: string,
): SpireCourtView | undefined {
  const s = raid?.spire;
  if (!s) return undefined;
  const look = storyCourtOf(storyStage);
  return {
    zone: s.zone ?? spireZoneOf(s.floor),
    floor: s.floor,
    kind: s.kind,
    ...(s.open ? { open: true } : {}),
    ...(storyStage ? { story: true } : {}),
    ...(look ? { look } : {}),
  };
}
/**
 * The floor after `v` (painted while the stairs are open). A floor not in
 * SPIRE_FLOORS takes its place in its zone (10th: boss, 5th: elite, else
 * waves); the caller only asks for floors the party may climb to.
 */
export function nextSpireCourtView(
  v: SpireCourtView,
): SpireCourtView | undefined {
  const floor = v.floor + 1,
    next = SPIRE_FLOORS[floor];
  if (next) return { zone: next.zone, floor, kind: next.kind };
  const place = ((floor - 1) % 10) + 1;
  return {
    zone: spireZoneOf(floor),
    floor,
    kind: place === 10 ? "boss" : place === 5 ? "elite" : "wave",
  };
}
/**
 * A boss floor's court texture by its raid's arena (the lagoon: floor 20's;
 * the Lantern Yard: floor 30's; the Cloud Deck: floor 40's; the Sun
 * Atrium: floor 50's; the Sky Terrace: floor 60's; the Conductor Ring:
 * floor 70's; any other: floor 10's graded Coliseum).
 */
export const spireSummitFloorOf = (arena: string) =>
  arena === "lagoon"
    ? SPIRE_LAGOON_SUMMIT_FLOOR
    : arena === "lantern-yard"
      ? SPIRE_YARD_SUMMIT_FLOOR
      : arena === "cloud-deck"
        ? SPIRE_DECK_SUMMIT_FLOOR
        : arena === "sun-atrium"
          ? SPIRE_ATRIUM_SUMMIT_FLOOR
          : arena === "sky-terrace"
            ? SPIRE_TERRACE_SUMMIT_FLOOR
            : arena === "conductor-ring"
              ? SPIRE_RING_SUMMIT_FLOOR
              : SPIRE_SUMMIT_FLOOR;
/** Raid arenas with a summit court of their own (beside Cragmuff's court). */
export const hasSpireSummitArena = (arena: string) =>
  arena === "lagoon" ||
  arena === "lantern-yard" ||
  arena === "cloud-deck" ||
  arena === "sun-atrium" ||
  arena === "sky-terrace" ||
  arena === "conductor-ring";
/** A Spire floor texture id ("spire-z1": the zone's platform), or a story court's. */
export const spireFloorId = (v: SpireCourtView) =>
  v.look ? storyFloorId(v.look) : `spire-z${v.zone}`;
export const isSpireFloorId = (id: string) => /^spire-z\d+$/.test(id);
/** Paint a Spire floor texture (1600 × 900 world px, context pre-scaled). */
export function paintSpireFloorId(ctx: CanvasRenderingContext2D, id: string) {
  const zone = Number(id.slice(7)) || 1,
    modeled = MODELED_ZONES[zone];
  if (modeled) return paintModeledFloor(ctx, modeled);
  paintSpireFloor(ctx, spireZoneTheme(zone));
}
/** The boss floor's court: its raid's picture, with the summit grade. */
export const SPIRE_SUMMIT_FLOOR = "spire-summit";
/** Floor 20's: Tidelotl's lagoon, with its own (night-sea) summit grade. */
export const SPIRE_LAGOON_SUMMIT_FLOOR = "spire-summit-lagoon";
/** Floor 30's: Inkpurr's Lantern Yard, with its own (midnight ink) grade. */
export const SPIRE_YARD_SUMMIT_FLOOR = "spire-summit-yard";
/** Floor 40's: Snoozaku's Cloud Deck, with its own (dream twilight) grade. */
export const SPIRE_DECK_SUMMIT_FLOOR = "spire-summit-deck";
/** Floor 50's: Prismell's Sun Atrium, with its own (golden hour) grade. */
export const SPIRE_ATRIUM_SUMMIT_FLOOR = "spire-summit-atrium";
/** Floor 60's: Lumiwick's Sky Terrace, with its own (lantern night) grade. */
export const SPIRE_TERRACE_SUMMIT_FLOOR = "spire-summit-terrace";
/** Floor 70's: the Storm Twins' Conductor Ring, with its own (storm's eye) grade. */
export const SPIRE_RING_SUMMIT_FLOOR = "spire-summit-ring";
/** A boss floor's court texture id, by its zone (unknown zones: zone 1's). */
export const spireSummitFloorId = (zone: number) =>
  zone === 2
    ? SPIRE_LAGOON_SUMMIT_FLOOR
    : zone === 3
      ? SPIRE_YARD_SUMMIT_FLOOR
      : zone === 4
        ? SPIRE_DECK_SUMMIT_FLOOR
        : zone === 5
          ? SPIRE_ATRIUM_SUMMIT_FLOOR
          : zone === 6
            ? SPIRE_TERRACE_SUMMIT_FLOOR
            : zone === 7
              ? SPIRE_RING_SUMMIT_FLOOR
              : SPIRE_SUMMIT_FLOOR;
export const isSpireSummitFloorId = (id: string) =>
  id === SPIRE_SUMMIT_FLOOR ||
  id === SPIRE_LAGOON_SUMMIT_FLOOR ||
  id === SPIRE_YARD_SUMMIT_FLOOR ||
  id === SPIRE_DECK_SUMMIT_FLOOR ||
  id === SPIRE_ATRIUM_SUMMIT_FLOOR ||
  id === SPIRE_TERRACE_SUMMIT_FLOOR ||
  id === SPIRE_RING_SUMMIT_FLOOR;
/** The raid picture under a summit floor, and its grade. */
export function spireSummitArt(id: string) {
  return id === SPIRE_LAGOON_SUMMIT_FLOOR
    ? { picture: "lagoon" as const, grade: paintLagoonSummitGrade }
    : id === SPIRE_YARD_SUMMIT_FLOOR
      ? { picture: "lantern-yard" as const, grade: paintLanternSummitGrade }
      : id === SPIRE_DECK_SUMMIT_FLOOR
        ? { picture: "cloud-deck" as const, grade: paintDreamSummitGrade }
        : id === SPIRE_ATRIUM_SUMMIT_FLOOR
          ? { picture: "sun-atrium" as const, grade: paintRadiantSummitGrade }
          : id === SPIRE_TERRACE_SUMMIT_FLOOR
            ? { picture: "sky-terrace" as const, grade: paintEmberSummitGrade }
            : id === SPIRE_RING_SUMMIT_FLOOR
              ? {
                  picture: "conductor-ring" as const,
                  grade: paintStormSummitGrade,
                }
              : {
                  picture: "raid-coliseum" as const,
                  grade: paintSpireSummitGrade,
                };
}
