import { drawnPoints } from "./graphics-list/drawn-points";
import { battleCurves } from "./battle-curves";
import { drawToken, type TokenShape } from "./battle/fx-tokens";
import { addCanvasTexture } from "./canvas-texture";
import { pushCamera, type PushOptions } from "./battle/camera-push";
import { FxPictures, type PicturePlace } from "./battle/fx-pictures";
import { FxStrips, type StripPlace } from "./battle/fx-strips";
import { whereSeen } from "./battle/stealth";
import { reducedMotion } from "./reduced-motion";
import { FloorMarks } from "./floor-marks/floor-marks";
import type { Mark } from "./floor-marks/mark";
import { Track, type TrackLook } from "./floor-marks/track";
import { ScreenVeil, makeVeil } from "./screen-veil";
import { fadeInOut, smoothstep } from "./animation/fade-curves";
import { RULES, type Vec } from "@arena/shared";
import {
  behindCover,
  coverAt,
  frontOf,
  meetsCover,
  sortLine,
  struckCover,
  type Aloft,
  type Cover,
  restBetween,
  restOn,
  type Rest,
} from "./battle/cover-order";
import { bandOf, putBand, ShotBands, type Band } from "./battle/fx-bands";
import { shotHiddenBy, type Flying, type Standing } from "./battle/shot-order";
import { WORLD_ART } from "../../../packages/shared/src/world-art";
import type { Drawn, Follow, PartPoint } from "./fx-kits";
import type Phaser from "phaser";
// Phaser constants as literals, so this module loads without Phaser (tests).
const ADD = 1; // ADD
const PRE_UPDATE = "preupdate"; // PRE_UPDATE
const POST_UPDATE = "postupdate"; // POST_UPDATE
const SHUTDOWN = "shutdown"; // SHUTDOWN
/**
 * Battle VFX engine: additive light, physical particles, lightning and ground
 * marks. Purely cosmetic and self-contained: it attaches to a scene the first
 * time an effect asks for it and cleans up with the scene.
 *
 * Particles live in a shallow 3D space: (x, y) on the arena floor and z for
 * height, so sparks arc up, fall under gravity and bounce on the ground
 * instead of sliding flat across the screen.
 */
export type ParticleKind =
  | "spark"
  | "mote"
  | "ember"
  | "smoke"
  | "debris"
  | "drop"
  | "flame"
  /** A themed piece (fx-tokens.ts): a coin, a petal, a star... */
  | "token";
interface Particle {
  kind: ParticleKind;
  x: number;
  y: number;
  z: number;
  /** How high what it was thrown from is: a block's top, or 0. */
  base: number;
  vx: number;
  vy: number;
  vz: number;
  age: number;
  /** Keep the first visible frame, including a burst received during a hitch. */
  fresh: boolean;
  life: number;
  size: number;
  color: number;
  drag: number;
  grav: number;
  bounce: number;
  spin: number;
  /** Flames: radius factor of the gold glow (0: none, see shareGlow). */
  glow: number;
  /** Flames: white-hot core as dots on the additive layer (see dotCore). */
  dotCore: boolean;
  /** Tokens: which piece (fx-tokens.ts). */
  token?: TokenShape;
  /** Tokens: laid in place (Fx.lay), turned this far (radians). */
  laid?: number;
}
/** Themed pieces that stay where they are laid (Fx.lay). */
export interface LayOptions {
  token: TokenShape;
  /** Each piece's place, its height over the ground and its turn. */
  at: readonly { x: number; y: number; z?: number; turn?: number }[];
  /** One colour a piece, in turn. */
  colors: readonly number[];
  size: number;
  /** Seconds from the start of its fade in to the end of its fade out. */
  life: number;
}
export interface BurstOptions {
  x: number;
  y: number;
  z?: number;
  count: number;
  kind: ParticleKind;
  color: number | number[];
  /** Ground speed range (px/s). */
  speed: [number, number];
  /** Upward speed range (px/s). */
  up?: [number, number];
  /** Centre direction and half-spread (radians). Default: all around. */
  angle?: number;
  spread?: number;
  life: [number, number];
  size: [number, number];
  grav?: number;
  drag?: number;
  bounce?: number;
  /**
   * Flames: draw the white-hot core as a few additive dots instead of a
   * second glow sprite. The same small bright centre, one glow a flame
   * instead of two (glow sprites are what a phone's GPU pays for).
   */
  dotCore?: boolean;
  /**
   * Flames: one gold glow shared by every `shareGlow` flames of a dense
   * burst, √shareGlow times wider so the light covers the same area. The
   * flame bodies (soft sprites) and their cores stay one a flame, so the
   * burst keeps its shape; only the glow sprites are fewer.
   */
  shareGlow?: number;
  /** Tokens: which piece to draw (kind "token"). */
  token?: TokenShape;
  /**
   * The count as asked at every quality level (not thinned by Low's
   * particle share): for a few pieces that are the effect itself, whose
   * caller picks its own count for Low. Reduce motion still thins it.
   */
  fixed?: boolean;
}
const MAX_PARTICLES = 700;
/** Frames the warm-up dot is drawn in (Fx.prewarm). */
export const FX_WARM_FRAMES = 3;
const TAU = Math.PI * 2;
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const hash = (n: number) => {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

/** How bright each of the two lights is from its middle (0) to its edge (1). */
const GLOW_FALLS = [
    [0, 1],
    [0.18, 0.75],
    [0.45, 0.22],
    [1, 0],
  ],
  /** Nearly even for half its size: seen round what stands in its middle. */
  BROAD_FALLS = [
    [0, 1],
    [0.3, 0.9],
    [0.6, 0.5],
    [0.85, 0.12],
    [1, 0],
  ];
function makeLight(scene: Phaser.Scene, key: string, falls: number[][]) {
  const size = 128;
  // Plain canvases added as images: no pixel read-back (see canvas-texture).
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2,
  );
  for (const [at, alpha] of falls)
    grad.addColorStop(at, `rgba(255,255,255,${alpha})`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  addCanvasTexture(scene.textures, key, canvas);
}
function makeTextures(scene: Phaser.Scene) {
  if (scene.textures.exists("fx-glow")) return;
  makeLight(scene, "fx-glow", GLOW_FALLS);
  makeLight(scene, "fx-broad", BROAD_FALLS);
  makeVeil(scene);
}

/**
 * One frame's effect work, for the effect budget test, the `?perf=1`
 * overlay and the glow budget. Cover is in screens: 1 is a sprite area as
 * big as the canvas (2 is the whole screen filled twice).
 */
export interface FxFrameStats {
  glows: number;
  softs: number;
  particles: number;
  /** Additive light sprites' area, in screens (essential ones included). */
  glowCover: number;
  /** Of glowCover, the part that must never shrink (boss warnings). */
  essentialCover: number;
  /** Soft normal-blend sprites' area (smoke, flame bodies), in screens. */
  softCover: number;
  /** Painted pictures' area (rock, water: fx-pictures.ts), in screens. */
  pictureCover: number;
  /** Radius factor the glow budget applied to decorative glows (1: none). */
  shrink: number;
}
const emptyWork = (): FxFrameStats => ({
  glows: 0,
  softs: 0,
  particles: 0,
  glowCover: 0,
  essentialCover: 0,
  softCover: 0,
  pictureCover: 0,
  shrink: 1,
});
/** Longest motion integration step (s); expiry uses the full elapsed time. */
export const FX_MAX_STEP = 0.2;
/** Decorative glows never shrink below this radius factor. */
const MIN_SHRINK = 0.5;
/** Seconds decorative glows take to grow back once the budget allows
 * (time constant); shrinking is immediate. */
const GLOW_RELEASE = 0.3;

/** Things standing this close together (ground px) share one layer. */
export const STAND_STEP = 16;
/**
 * What keeps the rows raised past one block's front edge in their own order.
 * As wide as it can be under the next fighter's depth, so what a drawing lays
 * a hair under or over its row (its fire, that fire's smoke and dark edge:
 * up to 3e-8) never lands among the rows behind or before it.
 */
const RAISED_STEP = 1e-7;
/** What lies just under a standing layer, over the row behind it, is this much
 * lower: less than the least step between two rows. */
export const UNDER_STAND = RAISED_STEP / 2;
/**
 * How far past the court's top and bottom (ground px) things may stand: the
 * widest ultimate, begun at its very edge.
 */
const STAND_PAST = 256;
/** Every row of ground things can stand on, and so a layer, a step apart. */
const STAND_ROWS = {
  first: Math.round(-STAND_PAST / STAND_STEP),
  last: Math.round((RULES.height + STAND_PAST) / STAND_STEP),
};
/** The front edges of a court's blocks, at most: each can cut a row in two. */
const MOST_EDGES = 8;
/** The first row that is all in front of a block's front edge. */
const rowPast = (front: number) =>
  Math.ceil((front + STAND_STEP / 2) / STAND_STEP) * STAND_STEP;
/** The row something at ground `y` stands on; past the last, it shares it. */
const standRow = (y: number) =>
  Math.min(
    STAND_ROWS.last,
    Math.max(STAND_ROWS.first, Math.round(y / STAND_STEP)),
  );

export class Fx {
  readonly scene: Phaser.Scene;
  /** The band drawn above everything (no cover in front of it). */
  private readonly top: Band;
  /**
   * Bands just behind each row of cover (keyed by its front edge's ground y),
   * so an effect behind a stone block is hidden by it. See setOccluders.
   */
  private readonly bands = new Map<number, Band>();
  private readonly shotBands: ShotBands;
  /** What skills stand on the floor, last frame's and this one's (stands). */
  private stood: Standing[] = [];
  private nowStanding: Standing[] = [];
  private edges: number[] = [];
  private covers: readonly Cover[] = [];
  /** Where on the ground what is drawn now happens, if it told (see from). */
  private spot: (() => Vec) | undefined;
  private depthOf: (y: number) => number = (y) => 2 + y / 10000;
  private current: Band;
  /** Additive layer redrawn every frame (bolts, rings, cores). */
  get g() {
    return this.current.g;
  }
  /** Normal-blend layer redrawn every frame (smoke, debris, dark shapes). */
  get solid() {
    return this.current.solid;
  }
  private get sparks() {
    return this.current.sparks;
  }
  /** What hits leave in the floor (floor-marks/), under everything else. */
  private readonly markLayer: Phaser.GameObjects.Graphics;
  /** Additive layer on the floor, under the fighters (electrified ground, glows). */
  readonly floor: Phaser.GameObjects.Graphics;
  /** Normal-blend layer on the floor, under the light (contrast for bolts). */
  readonly floorSolid: Phaser.GameObjects.Graphics;
  /**
   * Normal-blend layer for solid ground laid over the court (a moon to stand
   * on, a torn-up field): the fighters' own shadows and rings, and every
   * warning on the floor, are drawn on top of it.
   */
  readonly ground: Phaser.GameObjects.Graphics;
  private readonly glows: Phaser.GameObjects.Image[] = [];
  private readonly floorGlows: Phaser.GameObjects.Image[] = [];
  private usedFloor = 0;
  private readonly broadGlows: Phaser.GameObjects.Image[] = [];
  private usedBroad = 0;
  /** Layers for things standing among the fighters, one a row (see stand). */
  private readonly stands: Phaser.GameObjects.Graphics[];
  /** One more for each block's front edge, by its place in `edges` (layerOf). */
  private readonly behindEdge: Phaser.GameObjects.Graphics[];
  /** Those drawn on this frame. */
  private readonly standing = new Set<Phaser.GameObjects.Graphics>();
  /** Soft normal-blend sprites: flame bodies, smoke, dust. */
  private readonly softs: Phaser.GameObjects.Image[] = [];
  private usedSoft = 0;
  private readonly pictures: FxPictures;
  private readonly strips: FxStrips;
  private readonly particles: Particle[] = [];
  private readonly marks = new FloorMarks();
  private readonly lastEmit = new Map<string | number, number>();
  readonly reduced = reducedMotion();
  /** Battle quality (battle-quality.ts): share of decorative particles. */
  density = 1;
  /** Battle quality: trails emit this much less often. */
  trailScale = 1;
  /**
   * Whether to draw an effect's extra layers (an ultimate's flourishes:
   * forks, ground arcs, clouds, rays): at High and Medium. Low and Reduce
   * motion keep the core: the warning, the strike, the hit's own light.
   */
  get lavish() {
    return !this.reduced && this.density >= 0.5;
  }
  /**
   * Battle quality: most screens' worth of decorative glow light a frame
   * (Infinity: no limit). Over it, every decorative glow shrinks alike, so
   * the GPU fills less on an older phone and nothing blinks out. Glows drawn
   * inside `essential` (a boss gathering power: a warning) never shrink.
   */
  glowBudget = Infinity;
  /** The last finished frame's work: what the GPU had to fill (fxStats). */
  readonly stats = emptyWork();
  private work = emptyWork();
  /** Decorative glow area this frame at full size (world px²). */
  private decorArea = 0;
  /** This frame's decorative glow sprites, sized at the frame's end. */
  private decor: { img: Phaser.GameObjects.Image; size: number; sy: number }[] =
    [];
  /** Radius factor the budget gave decorative glows last frame. */
  private shrink = 1;
  private essentialDepth = 0;
  private veil?: ScreenVeil;
  private ult = { start: 0, until: 0, color: 0xffffff, dark: false };
  private flashFill?: Phaser.GameObjects.Rectangle;
  private flashing = { start: 0, until: 0, color: 0xffffff, alpha: 0 };
  private frame = 0;
  /** Seconds between rendered frames, before Phaser smooths/clamps delta. */
  private elapsed = 0;
  private used = 0;
  time = 0;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.pictures = new FxPictures(scene);
    this.strips = new FxStrips(scene);
    makeTextures(scene);
    this.markLayer = this.newLayer().setDepth(-5);
    this.floor = this.newLayer().setDepth(0.3).setBlendMode(ADD);
    this.floorSolid = this.newLayer().setDepth(0.28);
    this.ground = this.newLayer().setDepth(-4);
    // All of them now, behind the loading screen: none is made in the fight.
    this.stands = Array.from(
      { length: STAND_ROWS.last - STAND_ROWS.first + 1 },
      this.newLayer,
    );
    this.behindEdge = Array.from({ length: MOST_EDGES }, this.newLayer);
    this.top = {
      solid: this.newLayer().setDepth(3.6),
      sparks: this.newLayer().setDepth(4.6).setBlendMode(ADD),
      g: this.newLayer().setDepth(4.5).setBlendMode(ADD),
      glowDepth: 4.4,
      softDepth: 3.55,
    };
    this.shotBands = new ShotBands(this.newLayer);
    this.current = this.top;
    const ev = scene.events;
    ev.on(PRE_UPDATE, this.begin, this);
    ev.on(POST_UPDATE, this.end, this);
    ev.once(SHUTDOWN, this.destroy, this);
  }

  /**
   * Points of the shapes drawn this frame. Counting walks every layer's
   * commands, so it is asked for by name: whoever copies `stats` each frame
   * (the frame-time tests) must not pay for it, or time it.
   */
  countPoints(): number {
    return this.layers.reduce((sum, layer) => sum + drawnPoints(layer), 0);
  }

  /**
   * One additive dot, too faint to show, in each of the scene's first
   * frames (behind the briefing and the countdown).
   *
   * Until an effect appears a fight draws with normal blending only, so the
   * first hit was the first additive draw of the match: the graphics driver
   * builds its drawing state for that blend then, in the middle of the
   * fight. Measured in Chromium on a software GPU: the frame after the
   * first basic attack waited 100 ms for it on four cores and 280–600 ms on
   * one, once per match (#1009). Normal and additive are the only blends a
   * fight uses. Drawn into the floor's own additive layer: no scene object
   * comes or goes (specs count them).
   */
  private prewarm() {
    // A pixel wide and under 1/255 of light: drawn, never seen.
    this.floor.fillStyle(0xffffff, 0.003).fillRect(1, 1, 1, 1);
  }

  private begin(time: number) {
    const gap = time - this.time;
    this.elapsed =
      this.frame > 0 && Number.isFinite(gap) && gap > 0 ? gap / 1000 : 0;
    this.time = time;
    this.frame++;
    this.late = [];
    this.used = 0;
    this.usedFloor = 0;
    this.usedBroad = 0;
    this.usedSoft = 0;
    this.pictures.begin();
    this.strips.begin();
    this.work = emptyWork();
    this.decorArea = 0;
    this.decor.length = 0;
    this.floor.clear();
    if (this.frame <= FX_WARM_FRAMES) this.prewarm();
    this.floorSolid.clear();
    this.ground.clear();
    for (const layer of this.standing) layer.clear();
    this.standing.clear();
    // Where everyone shown stood last frame, before the scene moves them: that
    // is where one who hides now was last seen, asked about before or not.
    for (const id of this.drawnAt.keys()) this.follow(id)();
    this.current = this.top;
    this.stood = this.nowStanding;
    this.nowStanding = [];
    this.shotBands.clear();
    for (const band of this.allBands) {
      band.g.clear();
      band.solid.clear();
    }
  }

  /**
   * Cover on the ground that effects can pass behind: the blocks on show, and
   * the depth the scene gives a ground y (fighters and blocks sort by it). No
   * cover: everything draws on top.
   */
  setOccluders(covers: readonly Cover[], depthOf?: (y: number) => number) {
    if (depthOf) this.depthOf = depthOf;
    this.covers = covers;
    this.edges = [...new Set(covers.map(frontOf))].sort((a, b) => a - b);
  }

  /** A new layer holds its default styles, and is drawn for them each frame
   * until it is first cleared: most rows never stand anything. */
  private newLayer = () => {
    const layer = battleCurves(this.scene.add.graphics());
    layer.clear();
    return layer;
  };

  /** Where each fighter is drawn, by id: the scene's own map, read live. */
  private drawnAt: ReadonlyMap<string, Drawn> = new Map();
  /** Who this screen must not show: enemies in stealth, read live. */
  private hidden: ReadonlySet<string> = new Set();
  private partPoint: PartPoint = () => undefined;
  private follows = new Map<string, Follow>();
  setFighters(
    drawnAt: ReadonlyMap<string, Drawn>,
    partPoint: PartPoint = () => undefined,
    hidden: ReadonlySet<string> = new Set(),
  ) {
    this.drawnAt = drawnAt;
    this.hidden = hidden;
    this.partPoint = partPoint;
  }
  /**
   * A fighter for an effect to stay with, by id (a shot's or zone's owner).
   * One this screen hides is where it was last seen (battle/stealth.ts): dough
   * stuck to an enemy who slips into stealth stays behind and tells nobody the
   * way.
   */
  follow(id: string): Follow {
    let follow = this.follows.get(id);
    if (!follow) {
      const where = whereSeen(
        () => this.hidden.has(id),
        () => this.drawnAt.get(id),
      );
      follow = Object.assign(where, {
        id,
        part: ((part, ax, ay, views) =>
          this.hidden.has(id)
            ? undefined
            : this.partPoint(id, part, ax, ay, views)) as Follow["part"],
        looks: () =>
          this.hidden.has(id) ? undefined : this.drawnAt.get(id)?.looks,
        swings: () => void this.swungAt.set(id, this.frame),
      });
      this.follows.set(id, follow);
    }
    return follow;
  }
  /** The frame each fighter's mallet was last drawn swinging, by id. */
  private swungAt = new Map<string, number>();
  /**
   * Whether a move swings this fighter's mallet now: this frame or, since
   * fighters are posed before the effects draw, the one before.
   */
  swinging(id: string) {
    return this.frame - (this.swungAt.get(id) ?? -Infinity) <= 1;
  }
  /**
   * So that what an effect stands up can keep clear of them (see stand). Only
   * those this screen shows: snow parting round nobody gives away who hides.
   * `but` leaves one out, by id.
   */
  *fighters(but?: string) {
    for (const [id, at] of this.drawnAt)
      if (id !== but && !this.hidden.has(id)) yield at;
  }

  /**
   * Draw what follows as standing at ground y (null: on top of everything).
   * It goes just behind the first row of cover in front of y, so a shot
   * flying behind a block is hidden by the block, like a fighter there is.
   * What is higher than a block passes over it: say how high (`aloft`).
   */
  at(y: number | null, aloft?: Aloft) {
    const line =
        y === null || !aloft ? y : sortLine(this.covers, y, this.raised(aloft)),
      edge = line === null ? undefined : this.edges.find((e) => e > line);
    if (edge === undefined) {
      this.current = this.top;
      return;
    }
    let band = this.bands.get(edge);
    if (!band) {
      // Above every fighter in the band, below the block that closes it.
      band = putBand(bandOf(this.newLayer), this.depthOf(edge), 1e-6);
      this.bands.set(edge, band);
    }
    this.current = band;
  }

  /** Call it as a skill draws something that stands on the floor: a shot
   * further off passes behind it (battle/shot-order.ts). */
  hidesShots(standing: Standing) {
    this.nowStanding.push(standing);
  }
  /**
   * What is drawn next is a shot, `r` in radius: over everyone, but
   * behind a block or a standing skill that is nearer and hides it. Says how
   * much of it a skill hides, 0 to 1.
   */
  atShot(at: Flying, r: number): number {
    const hidden = shotHiddenBy(this.stood, at, r),
      edge = this.edges.find((e) => e > at.y);
    if (!hidden || (edge !== undefined && edge <= hidden.line)) {
      this.at(at.y);
      return hidden?.share ?? 0;
    }
    this.current = this.shotBands.behind(
      this.rowDepth(hidden.line),
      UNDER_STAND,
    );
    return hidden.share;
  }

  /**
   * Draw a move that happens at a spot on the ground, read live where it goes
   * with someone. On a block, it is on top of it: nothing it stands up there is
   * hidden by that block. Close behind one, the block hides what stays low.
   * What `draw` leaves running (drawEachFrame) is drawn from there too.
   */
  from<T>(spot: (() => Vec) | undefined, draw: () => T): T {
    const { spot: before, current } = this;
    this.spot = spot;
    const at = spot?.();
    this.at(at && behindCover(this.covers, at) ? at.y : null);
    try {
      return draw();
    } finally {
      this.spot = before;
      this.current = current;
    }
  }
  /** Draw what reaches over the floor from one spot to another: on the block it
   * strikes, if it does (meetsCover). */
  reaching<T>(from: Vec, to: Vec, draw: () => T): T {
    const met = meetsCover(this.covers, from, to);
    return met ? this.from(() => met, draw) : draw();
  }
  /** `draw`, for later: from the spot of what is drawn now. */
  fromHere<T extends unknown[]>(draw: (...args: T) => void) {
    const { spot } = this;
    return spot ? (...args: T) => this.from(spot, () => draw(...args)) : draw;
  }
  /** The block that what is drawn now happens on, if it does. */
  private get landed() {
    return this.spot && coverAt(this.covers, this.spot());
  }
  /** What a move throws up off a block's top is that much higher. */
  private raised(aloft: Aloft): Aloft {
    const on = this.landed;
    return on ? { ...aloft, up: aloft.up + on.high } : aloft;
  }
  /**
   * The ground line something at `y` stands by: its own, or the first row in
   * front of a block it is on, strikes or passes over.
   */
  private standLine(y: number, aloft?: Aloft) {
    const ground = aloft?.ground ?? y,
      on =
        this.landed ??
        (aloft &&
          this.spot &&
          struckCover(this.covers, this.spot(), { x: aloft.x, y: ground }));
    let line = aloft ? sortLine(this.covers, y, this.raised(aloft)) : y;
    if (on && ground >= on.y && line < frontOf(on)) line = frontOf(on);
    return line === y ? y : rowPast(line);
  }

  /**
   * The normal-blend layer for something that stands on the ground at `y`,
   * where its foot meets the floor (a wall, a rock, a hedge): over the
   * fighters behind it, under the ones in front, and behind a stone block it
   * stands behind. Things within a step of each other share a layer, so draw
   * the furthest (lowest y) first. What is in the air over the spot `y` says
   * how high (`aloft`), and passes over the blocks it is higher than.
   */
  stand(y: number, aloft?: Aloft): Phaser.GameObjects.Graphics {
    return this.rowLayer(this.standLine(y, aloft));
  }
  /**
   * The same for what grows out of the floor itself: a maze's walls, a
   * garden's plants. The floor lies under a block, so where one stands it
   * hides them, also when the move is on that block.
   */
  standOnFloor(y: number) {
    return this.rowLayer(y);
  }
  /**
   * The layer of a row. Where a block's front edge cuts through one, what is
   * behind the edge has a layer of its own: one can't be both over the block
   * and under it.
   */
  private layerOf(y: number) {
    const row = standRow(y),
      cut = this.edges.findIndex((edge) => edge > y && standRow(edge) === row);
    return this.behindEdge[cut] ?? this.stands[row - STAND_ROWS.first]!;
  }
  private rowLayer(y: number) {
    const layer = this.layerOf(y);
    if (this.standing.has(layer)) return layer;
    this.standing.add(layer);
    return layer.setDepth(this.rowDepth(y));
  }

  /** The depth of something that stands on the ground at `y` (see stand). */
  standDepth(y: number, aloft?: Aloft): number {
    return this.rowDepth(this.standLine(y, aloft));
  }
  private rowDepth(y: number): number {
    // A fighter sorts by its middle, `fighterFeet` above its own ground. In
    // front of a block's front edge is in front of the block all the same.
    const row = Math.round(y / STAND_STEP),
      depth = this.depthOf(row * STAND_STEP - WORLD_ART.fighterFeet),
      edge = this.edges.filter((edge) => edge <= y).pop();
    if (edge === undefined) return depth;
    // Raised past the same block they keep their own order: two of one depth
    // are drawn as they were first asked for, a hedge's edge over its leaves.
    // The first row is a step over the block's own cracks (a tick over it).
    const past = row - Math.round(edge / STAND_STEP) + 1;
    return Math.max(depth, this.depthOf(edge) + 1e-6 + past * RAISED_STEP);
  }

  /**
   * Where something that comes down at a spot of the ground, reaching `r` to
   * each side, comes to rest: on top of the block there, or on the floor. Draw
   * it at its x and y, in the layer restLayer gives. The marks of a move (its
   * edge, a scorch, a puddle) lie on the floor and don't ask.
   */
  resting(at: Vec, r = 0): Rest {
    return restOn(this.covers, at, r);
  }
  /** The same on its way from one spot to another, `k` 0 to 1. */
  restingBetween(from: Vec, to: Vec, k: number, r = 0): Rest {
    return restBetween(this.covers, from, to, k, r);
  }
  /** The layer for what stands or lies there, or is `above` it in the air. */
  restLayer({ x, ground, up }: Rest, above = 0, r = 0) {
    const { spot } = this;
    // Off the block its move happens on, it is not on top of it.
    if (!up) this.spot = undefined;
    const layer = this.stand(ground, { x, up: up + above, r });
    this.spot = spot;
    return layer;
  }
  /** The depth of restLayer's layer, for a picture of its own. */
  restDepth(rest: Rest) {
    return rest.up
      ? this.standDepth(rest.ground, { x: rest.x, up: rest.up })
      : this.standDepth(rest.ground);
  }
  /** The layer for the shade right under it: on the block, or the floor's. */
  shadeLayer(rest: Rest) {
    return rest.up ? this.restLayer(rest) : this.floorSolid;
  }

  /** What waits for this frame's fighters to be moved; none between frames. */
  private late: (() => void)[] | undefined;
  /**
   * Draw once the scene has moved the fighters this frame. Effects are drawn
   * before that, so where a fighter stands, how it is posed and which way it
   * looks are a frame old: too old for what must meet the body of one who is
   * hauled fast (a tongue in its mouth). Between frames it draws at once.
   *
   * Not the first thing to reach for: a frame late is unseen on nearly every
   * effect. Only for one that visibly parts from a body it must touch.
   */
  afterFighters(draw: () => void) {
    if (this.late) this.late.push(this.fromHere(draw));
    else draw();
  }
  private drawLate() {
    const late = this.late ?? [];
    this.late = undefined;
    this.at(null);
    for (const draw of late) draw();
  }

  /**
   * The lights lit in `draw` stand at ground y among the fighters: over who
   * is behind that line, under who is in front of it. Lights only: lines and
   * fills keep their layer.
   */
  lightsStandingAt(y: number, draw: () => void) {
    const before = this.current;
    this.current = {
      ...before,
      glowDepth: this.landed
        ? this.standDepth(y) - UNDER_STAND
        : this.depthOf(y),
    };
    draw();
    this.current = before;
  }

  private end() {
    this.drawLate();
    // Births/trails follow wall time, so lifetimes must too. Phaser clamps
    // delta to 16.7 ms during warm-up/blur and replaces >200 ms stalls with
    // an older delta: using it lets particles pile up even at Low. Only
    // motion integration is capped; expiry includes the whole elapsed gap.
    this.step(this.elapsed);
    this.drawParticles();
    this.at(null);
    this.markLayer.clear();
    this.marks.paint(this.markLayer, this.elapsed, !this.lavish);
    this.drawUltimate();
    this.drawFlash();
    for (let i = this.used; i < this.glows.length; i++)
      this.glows[i].setVisible(false);
    for (let i = this.usedFloor; i < this.floorGlows.length; i++)
      this.floorGlows[i].setVisible(false);
    for (let i = this.usedBroad; i < this.broadGlows.length; i++)
      this.broadGlows[i].setVisible(false);
    for (let i = this.usedSoft; i < this.softs.length; i++)
      this.softs[i].setVisible(false);
    this.pictures.end();
    this.strips.end();
    this.publishStats(this.elapsed);
  }

  private get allBands(): Band[] {
    return [this.top, ...this.bands.values(), ...this.shotBands.all];
  }

  /** Every layer effects are drawn on. */
  private get layers(): Phaser.GameObjects.Graphics[] {
    return [
      ...[this.markLayer, this.ground, this.floor, this.floorSolid],
      ...this.allBands.flatMap((band) => [band.g, band.solid, band.sparks]),
      ...this.stands,
      ...this.behindEdge,
    ];
  }

  /**
   * Its sprites, kept and used again: as many as its fullest frame needed,
   * shown or hidden. A count of what effects leave behind skips them.
   */
  get pooled(): readonly Phaser.GameObjects.GameObject[] {
    return [
      ...this.glows,
      ...this.floorGlows,
      ...this.broadGlows,
      ...this.softs,
      ...this.pictures.images,
      ...this.strips.strips,
    ];
  }

  /** Areas so far are world px²: turn them into screens, and set the
   * decorative glows' shrink for the next frame from the budget. */
  private publishStats(dt: number) {
    const num = (v: unknown) =>
        typeof v === "number" && Number.isFinite(v) && v > 0 ? v : 1,
      zoom = num(this.scene.cameras?.main?.zoom),
      screen = num(this.scene.scale?.width) * num(this.scene.scale?.height),
      toScreens = (zoom * zoom) / screen,
      w = this.work;
    w.essentialCover *= toScreens;
    w.softCover *= toScreens;
    w.pictureCover = (this.pictures.area + this.strips.area) * toScreens;
    w.particles = this.particles.length;
    // Fit this frame's decorative glows into what the budget leaves after
    // the essential ones (at least a quarter of it), like a compressor: at
    // once when a big effect starts (its own flash hides the change), then
    // back to full size over about a third of a second, so nothing pops.
    // Sized now, at the frame's end, so there is no frame of lag (a burst
    // that peaks in one frame on a slow phone is caught too).
    const decor = this.decorArea * toScreens;
    let target = 1;
    if (Number.isFinite(this.glowBudget) && decor > 0) {
      const room = Math.max(
        this.glowBudget - w.essentialCover,
        this.glowBudget / 4,
      );
      if (decor > room) target = Math.max(MIN_SHRINK, Math.sqrt(room / decor));
    }
    if (target <= this.shrink) this.shrink = target;
    else {
      const ease = 1 - Math.exp(-Math.min(0.5, Math.max(0, dt)) / GLOW_RELEASE);
      this.shrink = Math.min(
        target,
        this.shrink + (target - this.shrink) * ease,
      );
      if (target - this.shrink < 0.005) this.shrink = target;
    }
    const k = this.shrink;
    if (k < 1)
      for (const d of this.decor) d.img.setScale(d.size * k, d.size * k * d.sy);
    w.glowCover = w.essentialCover + decor * k * k;
    w.shrink = k;
    Object.assign(this.stats, w);
  }

  /** Glows drawn in `run` are warnings (a boss gathering power): the glow
   * budget never shrinks them. */
  essential<T>(run: () => T): T {
    this.essentialDepth++;
    try {
      return run();
    } finally {
      this.essentialDepth--;
    }
  }

  destroy() {
    const ev = this.scene.events;
    ev.off(PRE_UPDATE, this.begin, this);
    ev.off(POST_UPDATE, this.end, this);
    // What still waited has no scene to be drawn in, nor has what asks later.
    this.late = [];
    for (const o of [
      ...this.layers,
      ...(this.veil ? [this.veil] : []),
      ...(this.flashFill ? [this.flashFill] : []),
      ...this.glows,
      ...this.floorGlows,
      ...this.broadGlows,
      ...this.softs,
    ])
      o.destroy();
    this.pictures.destroy();
    this.strips.destroy();
    instances.delete(this.scene);
  }

  // ─────────────── Light ───────────────
  /** A soft additive light this frame. Call again next frame to keep it lit. */
  glow(
    x: number,
    y: number,
    radius: number,
    color: number,
    alpha = 1,
    onFloor = false,
    stretchY = 1,
  ) {
    if (radius <= 0 || alpha <= 0) return;
    const pool = onFloor ? this.floorGlows : this.glows,
      index = onFloor ? this.usedFloor++ : this.used++,
      depth = onFloor ? 0.25 : this.current.glowDepth,
      img = (pool[index] ??= this.lightSprite("fx-glow"));
    img.setDepth(depth).setPosition(x, y).setTint(color);
    this.shine(img, radius, alpha, onFloor ? 0.78 : stretchY);
  }
  /**
   * A wide light on the floor this frame, nearly even for half its size: over
   * the floor's lines (`floorSolid`), under all that stands.
   */
  broadGlow(x: number, y: number, radius: number, color: number, alpha = 1) {
    if (radius <= 0 || alpha <= 0) return;
    const img = (this.broadGlows[this.usedBroad++] ??=
      this.lightSprite("fx-broad"));
    img.setDepth(0.29).setPosition(x, y).setTint(color);
    this.shine(img, radius, alpha, 0.78);
  }
  private lightSprite(texture: string) {
    return this.scene.add.image(0, 0, texture).setBlendMode(ADD);
  }
  /** Shows a light's sprite, its size held to the glow budget. */
  private shine(
    img: Phaser.GameObjects.Image,
    radius: number,
    alpha: number,
    stretch: number,
  ) {
    const area = 4 * radius * radius * stretch,
      essential = this.essentialDepth > 0;
    if (essential) this.work.essentialCover += area;
    else this.decorArea += area;
    this.work.glows++;
    img
      .setVisible(true)
      .setScale((radius * 2) / 128, ((radius * 2) / 128) * stretch)
      .setAlpha(Math.min(1, alpha));
    // Its final size is set at the frame's end, within the glow budget.
    if (!essential)
      this.decor.push({ img, size: (radius * 2) / 128, sy: stretch });
  }

  /**
   * A soft normal-blend puff (solid flame body, smoke, dust) this frame: over
   * the fighters of its band, or at a `depth` of its own (`stand`'s layers).
   */
  soft(
    x: number,
    y: number,
    radius: number,
    color: number,
    alpha = 1,
    stretchY = 1,
    depth = this.current.softDepth,
  ) {
    if (radius <= 0 || alpha <= 0) return;
    this.work.softs++;
    this.work.softCover += 4 * radius * radius * stretchY;
    let img = this.softs[this.usedSoft++];
    if (!img) {
      img = this.scene.add.image(0, 0, "fx-glow");
      this.softs.push(img);
    }
    img
      .setDepth(depth)
      .setVisible(true)
      .setPosition(x, y)
      .setScale((radius * 2) / 128, ((radius * 2) / 128) * stretchY)
      .setTint(color)
      .setAlpha(Math.min(1, alpha));
  }

  /** Makes the pictures a fight will need, behind the loading screen. */
  preparePictures(count: number) {
    this.pictures.prepare(count);
  }

  /** And the strips. */
  prepareStrips(count: number) {
    this.strips.prepare(count);
  }
  /** A painted picture bent to a shape, this frame. */
  strip(place: StripPlace) {
    this.strips.draw(place);
  }

  /** A painted picture (sculpted rock, water) this frame. */
  picture(place: PicturePlace) {
    this.pictures.draw(place);
  }

  /** How many pictures this frame has so far: later ones lie on top. */
  get picturesPlaced() {
    return this.pictures.used;
  }

  /** The depth of a fighter at `y`: it sorts by its middle. */
  depthAt(y: number) {
    return this.depthOf(y);
  }

  // ─────────────── Particles ───────────────
  burst(o: BurstOptions) {
    // Reduced motion keeps its own stricter limit at every quality level.
    const count = Math.round(
      o.count * Math.min(this.reduced ? 0.35 : 1, o.fixed ? 1 : this.density),
    );
    // Each shared glow as wide as the light of the flames it stands for.
    const share = Math.max(1, Math.round(o.shareGlow ?? 1)),
      shared = count ? Math.sqrt(count / Math.ceil(count / share)) : 1,
      base = coverAt(this.covers, o)?.high ?? 0;
    for (let i = 0; i < count && this.particles.length < MAX_PARTICLES; i++) {
      const a =
        o.angle === undefined
          ? Math.random() * TAU
          : o.angle + rand(-1, 1) * (o.spread ?? Math.PI);
      const s = rand(o.speed[0], o.speed[1]);
      const colors = Array.isArray(o.color) ? o.color : [o.color];
      this.particles.push({
        kind: o.kind,
        x: o.x,
        y: o.y,
        z: o.z ?? 0,
        base,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        vz: o.up ? rand(o.up[0], o.up[1]) : 0,
        age: 0,
        fresh: true,
        life: rand(o.life[0], o.life[1]),
        size: rand(o.size[0], o.size[1]),
        color: colors[(Math.random() * colors.length) | 0],
        drag: o.drag ?? 2,
        grav: o.grav ?? 0,
        bounce: o.bounce ?? 0.35,
        spin: rand(-8, 8),
        glow: i % share ? 0 : shared,
        dotCore: !!o.dotCore,
        token: o.token,
      });
    }
  }

  /**
   * Lay themed pieces where they are to be seen: they fade in, hold still and
   * fade out. What Reduce motion shows in place of pieces that fly, so the
   * count is never thinned.
   */
  lay({ token, at, colors, size, life }: LayOptions) {
    at.forEach(({ x, y, z = 0, turn = 0 }, i) => {
      if (this.particles.length >= MAX_PARTICLES) return;
      this.particles.push({
        kind: "token",
        x,
        y,
        z,
        base: coverAt(this.covers, { x, y })?.high ?? 0,
        vx: 0,
        vy: 0,
        vz: 0,
        age: 0,
        fresh: true,
        life,
        size,
        color: colors[i % colors.length],
        drag: 0,
        grav: 0,
        bounce: 0,
        spin: 0,
        glow: 0,
        dotCore: false,
        token,
        laid: turn,
      });
    });
  }

  /** Emit at most once per `every` seconds for a moving source (trails). */
  trail(key: string | number, every: number, emit: () => void) {
    const last = this.lastEmit.get(key) ?? -Infinity;
    const slower = Math.max(this.reduced ? 2.5 : 1, this.trailScale);
    if (this.time - last < every * 1000 * slower) return;
    this.lastEmit.set(key, this.time);
    if (this.lastEmit.size > 400) this.lastEmit.clear();
    emit();
  }

  private step(elapsed: number) {
    const dt = Math.min(FX_MAX_STEP, elapsed);
    const ps = this.particles;
    for (let i = ps.length - 1; i >= 0; i--) {
      const p = ps[i];
      // An event can arrive just before this frame. Do not charge a new
      // burst for the preceding hitch and erase it before it is drawn.
      if (p.fresh) {
        p.fresh = false;
        continue;
      }
      p.age += elapsed;
      if (p.age >= p.life) {
        ps[i] = ps[ps.length - 1];
        ps.pop();
        continue;
      }
      const k = Math.exp(-p.drag * dt);
      p.vx *= k;
      p.vy *= k;
      p.vz =
        p.vz *
          (p.kind === "smoke" || p.kind === "ember" || p.kind === "flame"
            ? k
            : 1) -
        p.grav * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      if (p.z < 0 && p.grav > 0) {
        p.z = 0;
        p.vz = -p.vz * p.bounce;
        p.vx *= 0.6;
        p.vy *= 0.6;
      }
    }
  }

  private drawParticles() {
    for (const band of this.allBands) band.sparks.clear();
    for (const p of this.particles) {
      // Each particle sorts by where it is over the ground, and how high.
      this.at(p.y, { x: p.x, up: p.z + p.base });
      const g = this.sparks;
      const k = p.age / p.life,
        fade = 1 - k,
        sx = p.x,
        sy = p.y - p.z;
      switch (p.kind) {
        case "spark": {
          // Motion-stretched streak: length follows real screen velocity.
          const vx = p.vx,
            vy = p.vy - p.vz,
            sp = Math.hypot(vx, vy) || 1,
            len = Math.min(26, 4 + sp * 0.022);
          g.lineStyle(p.size * 2.4, p.color, 0.35 * fade);
          g.lineBetween(sx - (vx / sp) * len, sy - (vy / sp) * len, sx, sy);
          g.lineStyle(p.size, 0xffffff, 0.95 * fade);
          g.lineBetween(
            sx - (vx / sp) * len * 0.6,
            sy - (vy / sp) * len * 0.6,
            sx,
            sy,
          );
          break;
        }
        case "mote":
        case "ember": {
          const flick =
            p.kind === "ember" ? 0.6 + hash(p.x + this.frame) * 0.4 : 1;
          g.fillStyle(p.color, 0.3 * fade * flick).fillCircle(
            sx,
            sy,
            p.size * 2.6,
          );
          g.fillStyle(0xffffff, 0.9 * fade * flick).fillCircle(
            sx,
            sy,
            p.size * 0.8,
          );
          break;
        }
        case "flame": {
          // Solid body that cools from gold to the base colour, white-hot
          // core only while young: reads as fire on light and dark floors.
          const s = p.size * (0.8 + k * 1.3),
            hot = Math.max(0, 1 - k * 2.4);
          this.soft(
            sx,
            sy,
            s * 1.5,
            k < 0.35 ? 0xffa53a : p.color,
            0.85 * fade,
          );
          if (p.glow)
            this.glow(
              sx,
              sy,
              s * 1.1 * p.glow,
              0xffc65a,
              0.5 * fade * (0.3 + hot),
            );
          if (hot <= 0) break;
          if (!p.dotCore) {
            this.glow(sx, sy, s * 0.5, 0xfff4c8, 0.7 * hot);
            break;
          }
          // The glow sprite's falloff in three steps: 0.7 at the centre,
          // gone by half its radius (about what the sprite shows).
          g.fillStyle(0xfff4c8, 0.12 * hot).fillCircle(sx, sy, s * 0.36);
          g.fillStyle(0xfff4c8, 0.22 * hot).fillCircle(sx, sy, s * 0.2);
          g.fillStyle(0xffffff, 0.36 * hot).fillCircle(sx, sy, s * 0.09);
          break;
        }
        case "token":
          if (p.token && p.laid !== undefined)
            drawToken(
              this.solid,
              p.token,
              sx,
              sy,
              p.size,
              p.laid,
              p.color,
              fadeInOut(k, 0.25, 0.45),
            );
          else if (p.token)
            drawToken(
              this.solid,
              p.token,
              sx,
              sy,
              p.size * (k < 0.15 ? 0.6 + k * 2.7 : 1),
              p.spin * p.age,
              p.color,
              Math.min(1, fade * 2.5),
            );
          break;
        case "drop":
          // Solid droplet with a glint; its floor shadow shows the height.
          if (p.z > 2)
            this.solid
              .fillStyle(0x000000, 0.12 * fade)
              .fillEllipse(p.x, p.y + 1, p.size * 1.8, p.size * 0.8);
          this.solid.fillStyle(p.color, 0.9 * fade).fillCircle(sx, sy, p.size);
          this.solid
            .fillStyle(0xffffff, 0.85 * fade)
            .fillCircle(sx - p.size * 0.3, sy - p.size * 0.3, p.size * 0.4);
          break;
        case "smoke":
          this.soft(
            sx,
            sy,
            p.size * 1.6 * (1 + k * 1.6),
            p.color,
            0.5 * fade * Math.min(1, k * 6),
          );
          break;
        case "debris": {
          const r = p.size,
            a = p.age * p.spin;
          // Shadow on the floor sells the height.
          this.solid
            .fillStyle(0x000000, 0.18 * fade)
            .fillEllipse(p.x, p.y + 2, r * 2, r);
          this.solid
            .fillStyle(p.color, fade)
            .fillTriangle(
              sx + Math.cos(a) * r,
              sy + Math.sin(a) * r,
              sx + Math.cos(a + 2.2) * r,
              sy + Math.sin(a + 2.2) * r,
              sx + Math.cos(a + 4.1) * r * 0.8,
              sy + Math.sin(a + 4.1) * r * 0.8,
            );
          break;
        }
      }
    }
  }

  // ─────────────── Ground marks ───────────────
  /** Leaves a mark in the floor where a hit landed (floor-marks/mark.ts). */
  mark(mark: Mark) {
    this.marks.add(mark, !this.lavish);
  }
  /** What something `r` wide leaves along its way: tell it where it stands. */
  track(look: TrackLook, r: number): Track {
    const track = new Track(r, look);
    this.marks.addTrack(track);
    return track;
  }

  // ─────────────── Drawing helpers (additive, this frame) ───────────────
  /**
   * Branching lightning from (x0, y0) to (x1, y1) by midpoint displacement.
   * `seed` changes a few times per second so the bolt crackles.
   */
  bolt(
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    color: number,
    o: {
      width?: number;
      jag?: number;
      branches?: number;
      seed?: number;
      alpha?: number;
      depth?: number;
      onFloor?: boolean;
    } = {},
  ) {
    const width = o.width ?? 3,
      alpha = o.alpha ?? 1,
      seed = o.seed ?? Math.floor(this.time / 50);
    let pts = [
      { x: x0, y: y0 },
      { x: x1, y: y1 },
    ];
    const len = Math.hypot(x1 - x0, y1 - y0);
    let amp = (o.jag ?? 0.22) * len;
    const depth = o.depth ?? (len > 140 ? 5 : 4);
    for (let d = 0; d < depth; d++) {
      const next = [pts[0]];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i],
          b = pts[i + 1],
          dx = b.x - a.x,
          dy = b.y - a.y,
          l = Math.hypot(dx, dy) || 1,
          off = (hash(seed * 31 + d * 97 + i * 13) - 0.5) * amp;
        next.push(
          {
            x: (a.x + b.x) / 2 + (-dy / l) * off,
            y: (a.y + b.y) / 2 + (dx / l) * off,
          },
          b,
        );
      }
      pts = next;
      amp *= 0.55;
    }
    const g = o.onFloor ? this.floor : this.g;
    // A thin dark underlay keeps light readable on bright floors.
    (o.onFloor ? this.floorSolid : this.solid)
      .lineStyle(width * 2.2, 0x1b1638, 0.32 * alpha)
      .strokePoints(pts, false);
    g.lineStyle(width * 4, color, 0.16 * alpha).strokePoints(pts, false);
    g.lineStyle(width * 1.8, color, 0.55 * alpha).strokePoints(pts, false);
    g.lineStyle(Math.max(1, width * 0.7), 0xffffff, 0.95 * alpha).strokePoints(
      pts,
      false,
    );
    const branches = o.branches ?? 0;
    for (let b = 0; b < branches; b++) {
      const i = 2 + Math.floor(hash(seed + b * 5) * (pts.length - 4)),
        p = pts[i];
      if (!p) continue;
      const dir =
          Math.atan2(y1 - y0, x1 - x0) + (hash(seed + b * 11) - 0.5) * 1.8,
        bl = len * (0.18 + hash(seed + b * 3) * 0.22);
      this.bolt(
        p.x,
        p.y,
        p.x + Math.cos(dir) * bl,
        p.y + Math.sin(dir) * bl,
        color,
        {
          width: width * 0.55,
          jag: 0.35,
          branches: 0,
          seed: seed + b * 17,
          alpha: alpha * 0.8,
          depth: 3,
          onFloor: o.onFloor,
        },
      );
    }
  }

  /**
   * Expanding shockwave: bright leading edge with a soft wake. One that
   * starts wide (not from its centre) passes `rise`, the share of its life
   * it fades in over, so it never appears at full in one frame.
   */
  shockwave(
    x: number,
    y: number,
    r: number,
    k: number,
    color: number,
    width = 10,
    squash = 0.82,
    onFloor = true,
    rise = 0,
  ) {
    const a = (1 - k) * smoothstep(0, rise, k),
      g = onFloor ? this.floor : this.g;
    g.lineStyle(width * (1.6 - k), color, 0.25 * a).strokeEllipse(
      x,
      y,
      r * 2,
      r * 2 * squash,
    );
    g.lineStyle(
      Math.max(1, width * 0.45 * (1 - k * 0.6)),
      0xffffff,
      0.85 * a,
    ).strokeEllipse(x, y, r * 2, r * 2 * squash);
  }

  /**
   * The "ultimate moment": the screen edges dim and the view washes with the
   * fighter's colour for a beat. Mild by design; skipped with reduced motion.
   * `dark` keeps the wash out (shadow moves: the lights go out instead).
   */
  ultimate(color: number, ms = 750, dark = false) {
    if (this.reduced) return;
    this.ult = { start: this.time, until: this.time + ms, color, dark };
  }
  private drawUltimate() {
    const { start, until, color, dark } = this.ult,
      k = (this.time - start) / Math.max(1, until - start);
    if (k < 0 || k >= 1) return this.veil?.hide();
    this.veil ??= new ScreenVeil(this.scene);
    this.veil.show(k, color, dark);
  }

  /**
   * An ultimate's flash (ultimate-moment.ts): the whole view lights up in
   * the champion's colour for a moment, peaking at `alpha` within the
   * first fifth of `ms` and fading out. One screen-sized fill, short and
   * light; the glow budget does not count it (like the ultimate's dim and
   * wash above), so keep it that way. None with Reduce motion; the
   * graphics level decides the alpha (battle-quality.ts: none at Low).
   */
  flash(color: number, ms: number, alpha: number) {
    if (this.reduced || ms <= 0 || alpha <= 0) return;
    this.flashing = { start: this.time, until: this.time + ms, color, alpha };
  }
  private drawFlash() {
    const { start, until, color, alpha } = this.flashing,
      k = (this.time - start) / Math.max(1, until - start);
    if (k < 0 || k >= 1) {
      this.flashFill?.setVisible(false);
      return;
    }
    const cam = this.scene.cameras.main,
      z = cam.zoom || 1;
    this.flashFill ??= this.scene.add
      .rectangle(0, 0, 64, 64, 0xffffff)
      .setScrollFactor(0)
      .setDepth(4.97)
      .setBlendMode(ADD);
    // Up fast, then out along a curve, so it reads as a flash, not a fade.
    const env = k < 0.2 ? k / 0.2 : (1 - (k - 0.2) / 0.8) ** 2;
    this.flashFill
      .setVisible(true)
      .setPosition(cam.width / 2, cam.height / 2)
      // Past the edges, so a shaking camera never shows one.
      .setScale((cam.width / z / 64) * 1.2, (cam.height / z / 64) * 1.2)
      .setFillStyle(color, 1)
      .setAlpha(alpha * env);
  }

  /** A skill's or a boss's jolt: one smooth push (battle/camera-push.ts). */
  shake(ms: number, intensity: number, options?: PushOptions) {
    if (!this.reduced)
      pushCamera(this.scene.cameras.main, ms, intensity, options);
  }
}

const instances = new WeakMap<Phaser.Scene, Fx>();
/** What draws later, from the spot of what is drawn now (Fx.from). */
export const fromHere = <T extends unknown[]>(
  scene: Phaser.Scene,
  draw: (...args: T) => void,
) => instances.get(scene)?.fromHere(draw) ?? draw;
/** The scene's effects engine, created on first use. */
export function fxFor(scene: Phaser.Scene): Fx {
  let fx = instances.get(scene);
  if (!fx) {
    fx = new Fx(scene);
    instances.set(scene, fx);
  }
  return fx;
}
