/**
 * The comic's one small Phaser game (canvas renderer, loaded on demand:
 * phaser-runtime.ts). When the comic opens it loads every actor's rig
 * parts once, kept as pixels (animation/rig-raster.ts: a canvas never gets
 * an SVG image in a frame), and paints each pose's still picture in one
 * frame (comic-actors.ts). Then, with motion on, it plays the panel being
 * read: its canvas goes into that panel and the panel's actors move as the
 * game's own rigs do, breathing, blinking, walking in, flinching, cheering
 * (comic-timing.ts says when). One panel plays at a time; the others show
 * their stills. Its loop sleeps whenever no panel plays.
 */
import type PhaserLib from "phaser";
import { loadPhaser } from "../../phaser-runtime";
import {
  partSheetsInSteps,
  sheetImage,
  type SizedPart,
} from "../../animation/part-sheet";
import {
  keepRigPartsAsPixels,
  type RigPixels,
} from "../../animation/rig-raster";
import { capGameFrames, FrameCap } from "../../frame-cap";
import {
  TRIGGER_MS,
  heldMove,
  holdStill,
  hasMoreOn,
  inOwnLook,
  liveDensity,
  partShare,
  poseKey,
  uniquePoses,
  type PaintedPose,
  type PoseOrder,
} from "./comic-actors";
import { GUESTS, isGuest, roomOf } from "./cast";
import { championRig } from "./cast/champion";
import { championParts } from "./cast/champion-parts";
import { withStars } from "./cast/seeing-stars";
import { stonePictures, withStone } from "./cast/stone-coat";
import { glassesPictures, withGlasses } from "./cast/sunglasses";
import { loadPictures } from "./scenery/pictures";
import { withThing } from "./cast/thing-in-hand";
import { canvasOf } from "./scenery/picture-canvas";
import { spotWidth } from "./spot-width";
import type { ComicRig, RigMaker, RigPart } from "./cast/guest";
import { CastLight, type Within } from "./cast-light";
import { aimShade } from "./panel-shades";
import { washOf } from "./figure-wash";
import { WholeFigure } from "./whole-figure";
import { actorFrame, ownAlpha, type ActorFrame } from "./comic-timing";
import { leaveShade, restShade } from "./panel-nodes";
import type { ComicActor } from "./comic-types";
import { paintedSizes } from "./painted-size";
import { cutOut } from "./cut-out";
import { layOutStills, splitSheets } from "./still-sheet";
import { Pace } from "./pace";

/** What stands in front of a panel's cast. */
const IN_FRONT = ".sc-layer.is-near, .is-front, .sc-light, .sc-dark";

/**
 * The first thing of the panel's camera layer in front of its cast. One that
 * comes or slides is inside a wrapper (timed-picture.ts): then that. (A prop
 * in front within a scenery layer is behind the cast with that layer.)
 */
const firstInFront = (host: HTMLElement) =>
  Array.from(host.children).find(
    (n) =>
      n.matches(IN_FRONT) ||
      (n.matches(".sc-timed") && n.querySelector(IN_FRONT)),
  ) ?? null;

/** An actor of the playing panel, with its pose's still picture. */
export interface LiveActor {
  actor: ComicActor;
  order: PoseOrder;
  painted: PaintedPose;
  /** Its shadow on the ground, which goes where it goes. */
  shade?: HTMLElement;
  /** The one a dark place's light throws, in it. */
  thrown?: HTMLElement;
}

/** A figure being played. */
interface Performer extends LiveActor {
  rig: ComicRig;
  /** What makes it fade as one, if it ever isn't whole. */
  whole?: WholeFigure;
  last: number;
  /** How far from its spot its shadow was last aimed for (px). */
  moved: number;
  /** Where it was last drawn: the point it is drawn at, CSS px. */
  at?: { x: number; y: number; scale: number };
}

interface Playing {
  host: HTMLElement;
  cast: Performer[];
  start: number;
  /** Its last frame's time: a frame stamped before it is passed over. */
  now: number;
  width: number;
  height: number;
  /** As close as the panel's camera comes. */
  closest: number;
  watch: ResizeObserver;
  /** Reduce motion: poses change, nothing walks, slides or rises. */
  still: boolean;
  /** The lamps' light on its cast, in a scene that has them. */
  light?: CastLight;
}

/** How a panel plays (ComicRigGame.play). */
interface PlayHow {
  /** Reduce motion: poses change, nothing walks or rises. */
  still?: boolean;
  /** How far into the panel it opens, ms. */
  from?: number;
  /** Its cast is lit by the scene's lanterns (cast-light.ts). */
  lanterns?: boolean;
}

/** Px a rig unit the poses others are measured by are painted at. */
const OWN_LOOK_ZOOM = 2;

/** Depth between two figures: more than a champion rig's own tiers span. */
const CAST_DEPTH = 10;

/** Paint the champions' `parts` from their sheets, each sheet as it loads. */
async function paintParts(
  parts: readonly SizedPart[],
  pixels: RigPixels,
  pace: Pace,
) {
  const sheets = await pace.all(partSheetsInSteps(parts));
  await Promise.all(
    sheets.map(async (sheet) => {
      await pace.pause();
      const image = await sheetImage(sheet);
      for (const [key, cell] of sheet.cells) {
        await pace.pause();
        pixels.add(key, image, cell);
      }
    }),
  );
}

/** The guests among `orders`, their art painted, by who they are. */
async function rigMakers(orders: readonly PoseOrder[], pace: Pace) {
  const guests = [...new Set(orders.map((o) => o.who))].filter(isGuest);
  return new Map<string, RigMaker>(
    await Promise.all(
      guests.map(async (id) => {
        await pace.pause();
        const seen = orders.filter((o) => o.who === id);
        return [id, await GUESTS[id].prepare(seen, pace.rest)] as const;
      }),
    ),
  );
}

/** Room for a move past the box of its pose, in shares of its height. */
const REACH = 0.4;

/** The part of `canvas` the cast is drawn on, if any of it is there. */
function castBox(
  cast: readonly Performer[],
  density: number,
  canvas: HTMLCanvasElement,
): Within | undefined {
  const boxes = cast.flatMap(({ at, painted: { picture } }) => {
    if (!at) return [];
    const px = at.scale * density;
    const room = (picture.bottom - picture.top) * REACH;
    return [
      {
        left: at.x * density + (picture.left - room) * px,
        top: at.y * density + (picture.top - room) * px,
        right: at.x * density + (picture.right + room) * px,
        bottom: at.y * density + (picture.bottom + room) * px,
      },
    ];
  });
  const box = {
    left: Math.max(0, Math.floor(Math.min(...boxes.map((b) => b.left)))),
    top: Math.max(0, Math.floor(Math.min(...boxes.map((b) => b.top)))),
    right: Math.min(
      canvas.width,
      Math.ceil(Math.max(...boxes.map((b) => b.right))),
    ),
    bottom: Math.min(
      canvas.height,
      Math.ceil(Math.max(...boxes.map((b) => b.bottom))),
    ),
  };
  return box.right > box.left && box.bottom > box.top ? box : undefined;
}

/** Its shadow stays under it, paler and smaller as it leaves the ground. */
function followShade(
  shade: HTMLElement,
  f: ActorFrame,
  moved: number,
  hop: number,
) {
  shade.style.transform = `translateX(${moved.toFixed(1)}px)`;
  // None once it goes into the ground.
  leaveShade(shade, f.aloft, f.ground === undefined ? f.alpha : 0, hop);
}

/** The pictures of what they have in hand and what covers them, by name. */
async function thingsInHand(orders: readonly PoseOrder[]) {
  const pictures = await loadPictures(
    orders.flatMap((o) => [
      ...(o.has ? [o.has.picture] : []),
      ...(o.stone ? stonePictures : []),
    ]),
  );
  return new Map([...pictures].map(([name, p]) => [name, canvasOf(p)]));
}

/** A pose whose still didn't come out, by its key (poseKey). */
export class PoseUnpainted extends Error {
  constructor(
    readonly pose: string,
    cause: unknown,
  ) {
    const why = cause instanceof Error ? cause.message : String(cause);
    super(`comic-rig-game: ${pose}: ${why}`, { cause });
  }
}

export class ComicRigGame {
  private playing?: Playing;
  private density = 1;

  private constructor(
    private readonly Phaser: typeof PhaserLib,
    private readonly game: PhaserLib.Game,
    /** Holds a playing panel to about 60 frames a second. */
    private readonly cap: FrameCap,
    private readonly scene: PhaserLib.Scene,
    private readonly unique: PoseOrder[],
    /** What the poses that hold more than a body are measured by. */
    private readonly ownLooks: PoseOrder[],
    private readonly makers: ReadonlyMap<string, RigMaker>,
    /** What they wear, by its picture's name. */
    private readonly worn: ReadonlyMap<string, HTMLImageElement>,
    private readonly things: ReadonlyMap<string, HTMLCanvasElement>,
    private readonly pixels: RigPixels,
    /** Px a rig unit each figure is painted at (painted-size.ts). */
    private readonly sizes: ReadonlyMap<string, number>,
    private readonly parking: HTMLElement,
  ) {}

  /**
   * Boot, and load every order's rig parts (once, as pixels), for figures
   * painted at most `zoom` px a rig unit.
   */
  static async boot(
    orders: readonly PoseOrder[],
    zoom: number,
    pace = Pace.hurried(),
  ) {
    const Phaser: typeof PhaserLib = await loadPhaser();
    await pace.pause();
    const unique = uniquePoses(orders);
    const sizes = paintedSizes(orders, zoom);
    const ownLooks = uniquePoses(unique.filter(hasMoreOn).map(inOwnLook));
    let pixels!: RigPixels;
    let ready!: (scene: PhaserLib.Scene) => void;
    let game!: ComicRigGame;
    const loaded = new Promise<PhaserLib.Scene>((resolve) => (ready = resolve));
    class ComicRigs extends Phaser.Scene {
      preload() {
        pixels = keepRigPartsAsPixels(this);
      }
      create() {
        ready(this);
      }
      update(time: number) {
        game?.frame(time);
      }
    }
    const cap = new FrameCap();
    const parking = document.createElement("div");
    parking.style.cssText =
      "position:fixed;left:-99999px;top:0;pointer-events:none";
    document.body.append(parking);
    const phaserGame = new Phaser.Game({
      type: Phaser.CANVAS,
      parent: parking,
      // (paintSheet and fit size it for what they draw.)
      width: 1,
      height: 1,
      transparent: true,
      banner: false,
      audio: { noAudio: true },
      input: { keyboard: false, mouse: false, touch: false, gamepad: false },
      scale: { mode: Phaser.Scale.NONE },
      fps: { target: 60, smoothStep: false },
      scene: [ComicRigs],
      callbacks: { postBoot: (booted) => void capGameFrames(booted, cap) },
    });
    const letGo = () => {
      phaserGame.destroy(true);
      parking.remove();
    };
    const [scene, makers, worn, things] = await Promise.all([
      loaded.then(async (scene) => {
        phaserGame.loop.sleep();
        const parts = await championParts(
          unique,
          sizes,
          ownLooks,
          OWN_LOOK_ZOOM,
          pace,
        );
        await paintParts(parts, pixels, pace);
        return scene;
      }),
      rigMakers(unique, pace),
      loadPictures(
        unique.flatMap((o) => (o.glasses ? glassesPictures(o.glasses) : [])),
      ),
      thingsInHand(unique),
    ]).catch((error: unknown) => {
      letGo();
      throw error;
    });
    phaserGame.events.on(Phaser.Core.Events.POST_RENDER, () => game?.lit());
    game = new ComicRigGame(
      Phaser,
      phaserGame,
      cap,
      scene,
      unique,
      ownLooks,
      makers,
      worn,
      things,
      pixels,
      sizes,
      parking,
    );
    return game;
  }

  /** A figure for `order`, drawn over the `index` before it. */
  private rig(order: PoseOrder, index: number): ComicRig {
    const maker = isGuest(order.who)
      ? this.makers.get(order.who)
      : championRig(order.who, order, {
          pixels: this.pixels,
          zoom: this.sizes.get(order.who)!,
        });
    if (!maker) throw new Error(`comic-rig-game: ${order.who} has no rig`);
    const thing = order.has && this.things.get(order.has.picture);
    const holding = thing ? withThing(maker, order.has!, thing) : maker;
    const dressed = order.glasses
      ? withGlasses(holding, order.glasses, this.worn)
      : holding;
    const starry = order.stars ? withStars(dressed) : dressed;
    const whole = order.stone
      ? withStone(starry, order.stone, this.things)
      : starry;
    return whole(this.scene, index * CAST_DEPTH, order);
  }

  /** Lets the figure at `index` fade, turn over or be cut as one, if it ever
   *  isn't whole and upright. */
  private whole(a: ComicActor, index: number) {
    const alters = a.comes || a.leaves || a.into || a.turned || washOf(a);
    if (!alters && ownAlpha(a) === 1) return undefined;
    const middle = index * CAST_DEPTH,
      half = CAST_DEPTH / 2 - 0.01;
    return new WholeFigure(this.scene, middle - half, middle + half, washOf(a));
  }

  /** Every pose's still picture, by its key; throws PoseUnpainted. */
  async paintStills(pace = Pace.hurried()): Promise<Map<string, PaintedPose>> {
    const own = new Map<string, PaintedPose>(),
      stills = new Map<string, PaintedPose>();
    await this.paint(this.ownLooks, OWN_LOOK_ZOOM, own, pace);
    // Those painted the same size, together. One look's figures share its art,
    // and an edge is in the art: those with one, in sheets of their own.
    for (const size of new Set(this.sizes.values()))
      for (const edged of [undefined, true])
        await this.paint(
          this.unique.filter(
            (o) => this.sizes.get(o.who) === size && o.edged === edged,
          ),
          size,
          stills,
          pace,
        );
    for (const o of this.unique)
      if (hasMoreOn(o)) {
        const { figure, stance } = own.get(poseKey(inOwnLook(o)))!;
        Object.assign(stills.get(poseKey(o))!, { figure, stance });
      }
    return stills;
  }

  /** Poses painted `zoom` px a rig unit, `into` by their keys: a frame a
   *  sheet, or, behind what plays, a shorter frame a pose. */
  private async paint(
    orders: readonly PoseOrder[],
    zoom: number,
    into: Map<string, PaintedPose>,
    pace: Pace,
  ) {
    const sheets = splitSheets(orders, roomOf, zoom);
    for (const sheet of sheets)
      for (let i = 0, n = 0; i < sheet.length; i += n) {
        await pace.pause();
        n = pace.waitedFor ? sheet.length : 1;
        await this.paintSheet(sheet.slice(i, i + n), zoom, into, pace);
      }
  }

  /** One sheet of poses, drawn in one frame: each one's picture by its key. */
  private async paintSheet(
    unique: readonly PoseOrder[],
    zoom: number,
    into: Map<string, PaintedPose>,
    pace: Pace,
  ) {
    const { game, scene } = this;
    const { cells, width, height } = layOutStills(unique.map(roomOf));
    game.scale.resize(width * zoom, height * zoom);
    scene.cameras.main.setZoom(zoom).setOrigin(0, 0).setScroll(0, 0);
    const rigs = unique.map((o, i) => this.rig(o, i));
    let last = 0;
    unique.forEach((o, i) => {
      if (o.edged) for (const part of rigs[i].parts ?? []) part.setShare(1);
      const { x, y, left, top } = cells[i];
      last = Math.max(last, holdStill(rigs[i], o, x + left, y + top));
    });
    // Drawn at the poses' own time, which the cap would hold against the
    // page's: on a fast screen it skipped the frame, and no figure showed.
    this.cap.reset();
    game.step(last, 0);
    try {
      for (const [i, o] of unique.entries()) {
        await pace.pause();
        try {
          into.set(poseKey(o), cutOut(game.canvas, cells[i], zoom));
        } catch (error) {
          throw new PoseUnpainted(poseKey(o), error);
        }
      }
    } finally {
      for (const rig of rigs) rig.destroy();
    }
  }

  /**
   * Play a panel: the canvas goes into `host` (the panel's camera layer,
   * story.css) at its size, and the cast moves from now. `closest`: as near
   * as the panel's camera comes. `shown` runs once the first frame is drawn,
   * so the panel can hide its stills.
   */
  play(
    host: HTMLElement,
    cast: LiveActor[],
    closest: number,
    shown: () => void,
    { still = false, from = 0, lanterns = false }: PlayHow = {},
  ) {
    this.stop();
    const { game } = this;
    const rect = host.getBoundingClientRect();
    const start = performance.now();
    const playing: Playing = {
      host,
      // Each in front of the one listed before it.
      cast: cast.map((c, i) => ({
        ...c,
        rig: this.rig(c.order, i),
        whole: this.whole(c.actor, i),
        last: from - 1,
        moved: 0,
      })),
      start: start - from,
      now: start,
      width: rect.width,
      height: rect.height,
      closest,
      watch: new ResizeObserver(() => this.refit()),
      still,
      light: lanterns ? new CastLight() : undefined,
    };
    this.playing = playing;
    game.canvas.classList.add("sc-live");
    game.canvas.setAttribute("aria-hidden", "true");
    // Over the backdrop and the stills, under the near layer (a tuft, dirt
    // flying past), the front props and the scene's light, which stay in
    // front of the cast.
    host.insertBefore(game.canvas, firstInFront(host));
    this.fit();
    playing.watch.observe(host);
    game.events.once(this.Phaser.Core.Events.POST_RENDER, () => {
      if (this.playing === playing) shown();
    });
    // (Its last frame may be a sheet's, at the poses' time.)
    this.cap.reset();
    game.loop.wake();
  }

  /**
   * The panel's box changed: the canvas follows. An observer also calls once
   * as it starts to watch, the size unchanged: setting a canvas's size wipes
   * it, and the panel would show its first frame empty.
   */
  private refit() {
    const p = this.playing;
    if (!p) return;
    if (p.host.offsetWidth === p.width && p.host.offsetHeight === p.height)
      return;
    this.fit();
  }

  /** The canvas at the panel's size, sharp on this screen, its cast's art
   *  shrunk to the size it stands at. */
  private fit() {
    const p = this.playing;
    if (!p) return;
    const rect = p.host.getBoundingClientRect();
    // The camera layer is scaled by its own move; its box is the panel's.
    p.width = p.host.offsetWidth || rect.width;
    p.height = p.host.offsetHeight || rect.height;
    this.density = liveDensity(
      p.width,
      p.height,
      p.closest,
      window.devicePixelRatio || 1,
    );
    this.fitParts(p);
    this.game.scale.resize(
      Math.max(1, Math.round(p.width * this.density)),
      Math.max(1, Math.round(p.height * this.density)),
    );
    this.scene.cameras.main
      .setZoom(this.density)
      .setOrigin(0, 0)
      .setScroll(0, 0);
  }

  /** How tall a figure stands in the playing panel, CSS px a rig unit. */
  private scaleOf({ painted: { figure }, actor }: LiveActor, height: number) {
    return ((actor.spot.height / 100) * height) / (figure.bottom - figure.top);
  }

  /** How many times its own width it is drawn there (PanelSpot.width). */
  private wideOf(
    { painted: { figure }, actor: { spot } }: LiveActor,
    scale: number,
    panel: { width: number; height: number },
  ) {
    const width = spotWidth(spot, panel);
    if (width === undefined) return 1;
    return width / (scale * (figure.right - figure.left));
  }

  /** Each part of the cast's art from as many pixels as it fills, once. */
  private fitParts(p: Playing) {
    const shares = new Map<string, { share: number; part: RigPart }>();
    for (const c of p.cast)
      for (const part of c.rig.parts ?? []) {
        const scale = this.scaleOf(c, p.height) * this.density;
        const share = partShare(scale, part.painted);
        // Two figures of one look in a panel share its art: the bigger's.
        if (share > (shares.get(part.key)?.share ?? 0))
          shares.set(part.key, { share, part });
      }
    for (const { share, part } of shares.values()) part.setShare(share);
  }

  /** One frame of the playing panel (the scene's update). */
  private frame(now: number) {
    const p = this.playing;
    // Waking the loop draws a frame at once, and the browser stamps the next
    // with a moment before it: a move played from before its start has no pose.
    if (!p || now < p.now) return;
    p.now = now;
    const ms = now - p.start;
    for (const c of p.cast) {
      const f = actorFrame(c.actor, ms, c.last, heldMove, p.still);
      c.last = ms;
      if (f.trigger) c.rig.trigger(f.trigger, now, TRIGGER_MS);
      const { figure } = c.painted;
      const { spot } = c.actor;
      const tall = (spot.height / 100) * p.height;
      const scale = this.scaleOf(c, p.height);
      const wide = this.wideOf(c, scale, p);
      const moved = f.dx * p.width + f.aside * tall;
      const x =
        (spot.x / 100) * p.width +
        (spot.aside ?? 0) * tall -
        (scale * wide * (figure.left + figure.right)) / 2 +
        moved;
      const y =
        p.height * (1 - spot.bottom / 100) -
        scale * figure.bottom +
        f.dy * tall;
      c.rig.render(
        {
          order:
            f.facing === c.order.facing
              ? c.order
              : { ...c.order, facing: f.facing },
          held: f.held,
          speed: f.speed,
          mood: f.mood,
          gaze: f.gaze,
          asleep: f.asleep,
          changed: f.changed,
          lean: f.lean,
          crest: f.crest,
          arms: f.arms,
          ms,
          wide,
          bears: f.bears,
          aloft: f.aloft,
          ownShade: f.ownShade,
          worn: f.worn,
        },
        x,
        y,
        now,
        scale,
        c.whole ? 1 : f.alpha,
      );
      c.at = { x, y, scale };
      if (c.whole) {
        c.whole.alpha = f.alpha;
        c.whole.floor =
          f.ground === undefined
            ? Infinity
            : p.height * (1 - f.ground / 100) * this.density;
        const { turned } = c.actor;
        if (turned)
          c.whole.turned = {
            by: (turned * Math.PI) / 180,
            // Its middle: where its still turns too (panel-nodes.ts).
            x: (x + (scale * (figure.left + figure.right)) / 2) * this.density,
            y: (y + (scale * (figure.top + figure.bottom)) / 2) * this.density,
          };
      }
      if (c.shade)
        followShade(
          c.shade,
          f,
          moved,
          (c.rig.lift ?? 0) / (figure.bottom - figure.top),
        );
      if (c.thrown && moved !== c.moved) aimShade(c.thrown, p, moved);
      c.moved = moved;
    }
  }

  /** The frame just drawn, lit as its scene is. */
  private lit() {
    const p = this.playing;
    if (!p?.light) return;
    const { canvas } = this.game;
    const g = canvas.getContext("2d");
    const within = castBox(p.cast, this.density, canvas);
    if (g && within)
      p.light.lay(g, { from: 0, to: 1, height: canvas.height, within });
  }

  /**
   * Finish the playing panel's motion at once (a tap while it plays): its
   * cast stands where it ends, with no beat left to play.
   */
  finish() {
    const p = this.playing;
    if (!p) return;
    p.start -= 60_000;
    for (const c of p.cast) c.last = Infinity;
  }

  /**
   * Stop the playing panel: its rigs go, the loop sleeps. Its stills show
   * again, standing where they end, and so do their shadows.
   */
  stop() {
    const p = this.playing;
    if (!p) return;
    this.playing = undefined;
    p.watch.disconnect();
    p.light?.destroy();
    for (const c of p.cast) {
      c.rig.destroy();
      if (c.shade) restShade(c.shade, c.actor);
      c.whole?.destroy();
    }
    this.game.loop.sleep();
    this.parking.append(this.game.canvas);
  }

  destroy() {
    this.stop();
    this.game.destroy(true);
    // Phaser lets a game go on its next frame, and stop() has just put this
    // one's loop to sleep: awake, that frame comes.
    this.game.loop.wake();
    this.parking.remove();
  }
}
