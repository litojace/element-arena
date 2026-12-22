/**
 * The comic's one small Phaser game (canvas renderer, loaded on demand:
 * phaser-runtime.ts). When the comic opens it loads every actor's rig
 * parts once, kept as pixels (animation/rig-raster.ts: a canvas never gets
 * an SVG image in a frame), and paints each pose's still picture, a
 * sheet of them a frame (comic-actors.ts). Then, with motion on, it plays the panel being
 * read: its canvas goes into that panel and the panel's actors move as the
 * game's own rigs do, breathing, blinking, walking in, flinching, cheering
 * (comic-timing.ts says when). One panel plays at a time; the others show
 * their stills. Its loop sleeps whenever no panel plays.
 */
import type PhaserLib from "phaser";
import { loadPhaser } from "../../phaser-runtime";
import {
  loadRigTextures,
  setRigTextureScale,
} from "../../animation/rig-textures";
import {
  keepRigPartsAsPixels,
  type RigPixels,
} from "../../animation/rig-raster";
import { capGameFrames } from "../../frame-cap";
import {
  ANCHOR_X,
  ANCHOR_Y,
  CELL,
  ROW,
  SHEET,
  TRIGGER_MS,
  cutOut,
  heldMove,
  holdStill,
  inOwnLook,
  liveDensity,
  partShare,
  poseKey,
  sheetSize,
  type PaintedPose,
  type PoseOrder,
} from "./comic-actors";
import { GUESTS, isGuest } from "./cast";
import { championAssets, championRig, facingAssets } from "./cast/champion";
import type { ComicRig, RigMaker, RigPart } from "./cast/guest";
import { actorFrame } from "./comic-timing";
import type { ComicActor } from "./comic-types";

/** An actor of the playing panel, with its pose's still picture. */
export interface LiveActor {
  actor: ComicActor;
  order: PoseOrder;
  painted: PaintedPose;
}

interface Playing {
  host: HTMLElement;
  cast: (LiveActor & { rig: ComicRig; last: number })[];
  start: number;
  width: number;
  height: number;
  /** As close as the panel's camera comes. */
  closest: number;
  watch: ResizeObserver;
  /** Reduce motion: poses change, nothing walks, slides or rises. */
  still: boolean;
}

/** Px a rig unit the own looks that skins are sized by are painted at. */
const OWN_LOOK_ZOOM = 2;

/** Depth between two figures: more than a champion rig's own tiers span. */
const CAST_DEPTH = 10;

/** The guests among `orders`, their art painted, by who they are. */
async function rigMakers(orders: readonly PoseOrder[]) {
  const guests = [...new Set(orders.map((o) => o.who))].filter(isGuest);
  return new Map<string, RigMaker>(
    await Promise.all(
      guests.map(async (id) => [id, await GUESTS[id].prepare()] as const),
    ),
  );
}

export class ComicRigGame {
  private playing?: Playing;
  private density = 1;

  private constructor(
    private readonly Phaser: typeof PhaserLib,
    private readonly game: PhaserLib.Game,
    private readonly scene: PhaserLib.Scene,
    private readonly unique: PoseOrder[],
    /** The poses in a skin, in their champion's own look. */
    private readonly ownLooks: PoseOrder[],
    private readonly makers: ReadonlyMap<string, RigMaker>,
    readonly pixels: RigPixels,
    readonly zoom: number,
    private readonly parking: HTMLElement,
  ) {}

  /** Boot, and load every order's rig parts (once, as pixels). */
  static async boot(orders: readonly PoseOrder[], zoom: number) {
    const Phaser: typeof PhaserLib = await loadPhaser();
    const each = (list: readonly PoseOrder[]) => [
      ...new Map(list.map((o) => [poseKey(o), o])).values(),
    ];
    const unique = each(orders);
    const ownLooks = each(unique.filter((o) => o.skin).map(inOwnLook));
    let pixels!: RigPixels;
    let ready!: (scene: PhaserLib.Scene) => void;
    let game!: ComicRigGame;
    const loaded = new Promise<PhaserLib.Scene>((resolve) => (ready = resolve));
    class ComicRigs extends Phaser.Scene {
      preload() {
        pixels = keepRigPartsAsPixels(this);
        const load = (list: readonly PoseOrder[], scale: number) => {
          setRigTextureScale(this, scale);
          for (const o of list)
            if (!isGuest(o.who))
              loadRigTextures(
                this,
                facingAssets(
                  championAssets(o.who, o),
                  o.who,
                  new Set([o.facing]),
                ),
              );
        };
        // (The loader keeps the first of a key: a champion who is in the
        // comic in its own look stays sharp.)
        load(unique, zoom);
        load(ownLooks, OWN_LOOK_ZOOM);
      }
      create() {
        ready(this);
      }
      update(time: number) {
        game?.frame(time);
      }
    }
    const parking = document.createElement("div");
    parking.style.cssText =
      "position:fixed;left:-99999px;top:0;pointer-events:none";
    document.body.append(parking);
    const phaserGame = new Phaser.Game({
      type: Phaser.CANVAS,
      parent: parking,
      ...sheetSize(unique.length, zoom),
      transparent: true,
      banner: false,
      audio: { noAudio: true },
      input: { keyboard: false, mouse: false, touch: false, gamepad: false },
      scale: { mode: Phaser.Scale.NONE },
      fps: { target: 60, smoothStep: false },
      scene: [ComicRigs],
      callbacks: { postBoot: (booted) => capGameFrames(booted) },
    });
    const [scene, makers] = await Promise.all([loaded, rigMakers(unique)]);
    phaserGame.loop.sleep();
    game = new ComicRigGame(
      Phaser,
      phaserGame,
      scene,
      unique,
      ownLooks,
      makers,
      pixels,
      zoom,
      parking,
    );
    return game;
  }

  /** A figure for `order`, drawn over the `index` before it. */
  private rig(order: PoseOrder, index: number): ComicRig {
    const maker = isGuest(order.who)
      ? this.makers.get(order.who)
      : championRig(order.who, order, this);
    if (!maker) throw new Error(`comic-rig-game: ${order.who} has no rig`);
    return maker(this.scene, index * CAST_DEPTH, order);
  }

  /** Every pose's still picture, by its key. */
  paintStills(): Map<string, PaintedPose> {
    const own = this.paint(this.ownLooks, OWN_LOOK_ZOOM);
    const stills = this.paint(this.unique, this.zoom);
    for (const o of this.unique)
      if (o.skin)
        stills.get(poseKey(o))!.figure = own.get(poseKey(inOwnLook(o)))!.figure;
    return stills;
  }

  /** Poses painted `zoom` px a rig unit, a sheet of them a frame, by their keys. */
  private paint(
    unique: readonly PoseOrder[],
    zoom: number,
  ): Map<string, PaintedPose> {
    this.scene.cameras.main.setZoom(zoom).setOrigin(0, 0).setScroll(0, 0);
    const out = new Map<string, PaintedPose>();
    for (let i = 0; i < unique.length; i += SHEET)
      this.paintSheet(unique.slice(i, i + SHEET), zoom, out);
    return out;
  }

  /** Paint one canvas of poses and cut each out of it, into `out`. */
  private paintSheet(
    poses: readonly PoseOrder[],
    zoom: number,
    out: Map<string, PaintedPose>,
  ) {
    const { game } = this;
    const rigs = poses.map((o, i) => this.rig(o, i));
    let last = 0;
    poses.forEach((o, i) => {
      const x = (i % ROW) * CELL + CELL * ANCHOR_X,
        y = Math.floor(i / ROW) * CELL + CELL * ANCHOR_Y;
      last = Math.max(last, holdStill(rigs[i], o, x, y));
    });
    game.step(last, 0);
    poses.forEach((o, i) => {
      try {
        out.set(poseKey(o), cutOut(game.canvas, CELL * zoom, i, zoom));
      } catch (error) {
        throw new Error(
          `comic-rig-game: ${poseKey(o)}: ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    });
    for (const rig of rigs) rig.destroy();
  }

  /**
   * Play a panel: the canvas goes into `host` (the panel's camera layer,
   * story.css) at its size, and the cast moves from now. `closest`: as near
   * as the panel's camera comes. `shown` runs once the first frame is
   * drawn, so the panel can hide its stills.
   */
  play(
    host: HTMLElement,
    cast: LiveActor[],
    closest: number,
    shown: () => void,
    still = false,
  ) {
    this.stop();
    const { game } = this;
    const rect = host.getBoundingClientRect();
    const playing: Playing = {
      host,
      // Each in front of the one listed before it.
      cast: cast.map((c, i) => ({ ...c, rig: this.rig(c.order, i), last: -1 })),
      start: performance.now(),
      width: rect.width,
      height: rect.height,
      closest,
      watch: new ResizeObserver(() => this.fit()),
      still,
    };
    this.playing = playing;
    game.canvas.classList.add("sc-live");
    game.canvas.setAttribute("aria-hidden", "true");
    // Over the backdrop and the stills, under the near layer (a tuft, dirt
    // flying past), the front props and the scene's light, which stay in
    // front of the cast.
    host.insertBefore(
      game.canvas,
      host.querySelector(".sc-layer.is-near, .is-front, .sc-light"),
    );
    this.fit();
    playing.watch.observe(host);
    game.events.once(this.Phaser.Core.Events.POST_RENDER, () => {
      if (this.playing === playing) shown();
    });
    game.loop.wake();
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
    width: number,
  ) {
    if (spot.width === undefined) return 1;
    return (
      ((spot.width / 100) * width) / (scale * (figure.right - figure.left))
    );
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
    if (!p) return;
    const ms = now - p.start;
    for (const c of p.cast) {
      const f = actorFrame(c.actor, ms, c.last, heldMove, p.still);
      c.last = ms;
      if (f.trigger) c.rig.trigger(f.trigger, now, TRIGGER_MS);
      const { figure } = c.painted;
      const { spot } = c.actor;
      const tall = (spot.height / 100) * p.height;
      const scale = this.scaleOf(c, p.height);
      const wide = this.wideOf(c, scale, p.width);
      const x =
        (spot.x / 100) * p.width -
        (scale * wide * (figure.left + figure.right)) / 2 +
        f.dx * p.width;
      const y =
        p.height * (1 - spot.bottom / 100) -
        scale * figure.bottom +
        f.dy * tall;
      c.rig.render(
        {
          order: c.order,
          held: f.held,
          speed: f.speed,
          mood: f.mood,
          crest: f.crest,
          wide,
        },
        x,
        y,
        now,
        scale,
        f.alpha,
      );
    }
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

  /** Stop the playing panel: its rigs go, the loop sleeps. */
  stop() {
    const p = this.playing;
    if (!p) return;
    this.playing = undefined;
    p.watch.disconnect();
    for (const c of p.cast) c.rig.destroy();
    this.game.loop.sleep();
    this.parking.append(this.game.canvas);
  }

  /**
   * Let the game and all its art go. Phaser does that on the game's next
   * frame, and a loop asleep has none: without this wake every closed comic
   * stayed in memory, and the next opened slower.
   */
  destroy() {
    this.stop();
    this.game.destroy(true);
    this.game.loop.wake();
    this.parking.remove();
  }
}
