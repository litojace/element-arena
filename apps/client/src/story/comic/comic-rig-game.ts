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
import { FighterRig } from "../../animation/rig";
import { rigAssets } from "../../animation/assets";
import {
  loadRigTextures,
  setRigTextureScale,
} from "../../animation/rig-textures";
import { keepRigPartsAsPixels } from "../../animation/rig-raster";
import { capGameFrames } from "../../frame-cap";
import { previewDensity } from "../../render-budget";
import {
  ANCHOR_X,
  ANCHOR_Y,
  CELL,
  ROW,
  cutOut,
  heldMove,
  holdStill,
  poseFor,
  poseKey,
  type PaintedPose,
  type PoseOrder,
} from "./comic-actors";
import { actorFrame } from "./comic-timing";
import type { ComicActor } from "./comic-types";

/** An actor of the playing panel, with its pose's still picture box. */
export interface LiveActor {
  actor: ComicActor;
  order: PoseOrder;
  painted: PaintedPose;
}

interface Playing {
  host: HTMLElement;
  cast: (LiveActor & { rig: FighterRig; last: number })[];
  start: number;
  /** Its last frame's time: a frame stamped before it is passed over. */
  now: number;
  width: number;
  height: number;
  watch: ResizeObserver;
  /** Reduce motion: poses change, nothing walks, slides or rises. */
  still: boolean;
}

/**
 * Canvas pixels per CSS pixel for the playing panel's rigs: 1.5 looks as
 * sharp as 2 at a panel's size on a phone, and a canvas renderer redraws
 * every pixel each frame (measured: panel 3, two rigs, at 4× slower CPU).
 */
const LIVE_DENSITY = 1.5;

export class ComicRigGame {
  private playing?: Playing;
  private density = 1;

  private constructor(
    private readonly Phaser: typeof PhaserLib,
    private readonly game: PhaserLib.Game,
    private readonly scene: PhaserLib.Scene,
    private readonly unique: PoseOrder[],
    private readonly zoom: number,
    private readonly parking: HTMLElement,
  ) {}

  /** Boot, and load every order's rig parts (once, as pixels). */
  static async boot(orders: readonly PoseOrder[], zoom: number) {
    const Phaser: typeof PhaserLib = await loadPhaser();
    const unique = [...new Map(orders.map((o) => [poseKey(o), o])).values()];
    let ready!: (scene: PhaserLib.Scene) => void;
    let game!: ComicRigGame;
    const loaded = new Promise<PhaserLib.Scene>((resolve) => (ready = resolve));
    class ComicRigs extends Phaser.Scene {
      preload() {
        setRigTextureScale(this, zoom);
        keepRigPartsAsPixels(this);
        for (const o of unique)
          loadRigTextures(this, rigAssets(o.champion, o.skin));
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
    const cell = CELL * zoom;
    const phaserGame = new Phaser.Game({
      type: Phaser.CANVAS,
      parent: parking,
      width: Math.min(ROW, unique.length) * cell,
      height: Math.ceil(unique.length / ROW) * cell,
      transparent: true,
      banner: false,
      audio: { noAudio: true },
      input: { keyboard: false, mouse: false, touch: false, gamepad: false },
      scale: { mode: Phaser.Scale.NONE },
      fps: { target: 60, smoothStep: false },
      scene: [ComicRigs],
      callbacks: { postBoot: (booted) => capGameFrames(booted) },
    });
    const scene = await loaded;
    phaserGame.loop.sleep();
    game = new ComicRigGame(Phaser, phaserGame, scene, unique, zoom, parking);
    return game;
  }

  /** Every pose's still picture, by its key, drawn in one frame. */
  paintStills(): Map<string, PaintedPose> {
    const { game, scene, unique, zoom } = this;
    scene.cameras.main.setZoom(zoom).setOrigin(0, 0).setScroll(0, 0);
    const rigs = unique.map(
      (o) => new FighterRig(scene, o.champion, rigAssets(o.champion, o.skin)),
    );
    let last = 0;
    unique.forEach((o, i) => {
      const x = (i % ROW) * CELL + CELL * ANCHOR_X,
        y = Math.floor(i / ROW) * CELL + CELL * ANCHOR_Y;
      last = Math.max(last, holdStill(rigs[i], o, x, y));
    });
    game.step(last, 0);
    const out = new Map<string, PaintedPose>();
    const cell = CELL * zoom;
    unique.forEach((o, i) => {
      try {
        out.set(poseKey(o), cutOut(game.canvas, cell, i, zoom));
      } catch (error) {
        throw new Error(
          `comic-rig-game: ${poseKey(o)}: ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    });
    for (const rig of rigs) rig.destroy();
    return out;
  }

  /**
   * Play a panel: the canvas goes into `host` (the panel's camera layer,
   * story.css) at its size, and the cast moves from now. `shown` runs once
   * the first frame is drawn, so the panel can hide its stills.
   */
  play(host: HTMLElement, cast: LiveActor[], shown: () => void, still = false) {
    this.stop();
    const { game, scene } = this;
    const rect = host.getBoundingClientRect();
    const start = performance.now();
    const playing: Playing = {
      host,
      cast: cast.map((c) => ({
        ...c,
        rig: new FighterRig(
          scene,
          c.order.champion,
          rigAssets(c.order.champion, c.order.skin),
        ),
        last: -1,
      })),
      start,
      now: start,
      width: rect.width,
      height: rect.height,
      watch: new ResizeObserver(() => this.fit()),
      still,
    };
    this.playing = playing;
    game.canvas.classList.add("sc-live");
    game.canvas.setAttribute("aria-hidden", "true");
    // Over the backdrop and the stills, under the near layer (a tuft, dirt
    // flying past), which stays in front of the cast.
    host.insertBefore(game.canvas, host.querySelector(".sc-layer.is-near"));
    this.fit();
    playing.watch.observe(host);
    game.events.once(this.Phaser.Core.Events.POST_RENDER, () => {
      if (this.playing === playing) shown();
    });
    game.loop.wake();
  }

  /** The canvas at the panel's size, sharp on this screen. */
  private fit() {
    const p = this.playing;
    if (!p) return;
    const rect = p.host.getBoundingClientRect();
    // The camera layer is scaled by its own move; its box is the panel's.
    p.width = p.host.offsetWidth || rect.width;
    p.height = p.host.offsetHeight || rect.height;
    this.density = Math.min(
      LIVE_DENSITY,
      previewDensity(window.devicePixelRatio || 1),
    );
    this.game.scale.resize(
      Math.max(1, Math.round(p.width * this.density)),
      Math.max(1, Math.round(p.height * this.density)),
    );
    this.scene.cameras.main
      .setZoom(this.density)
      .setOrigin(0, 0)
      .setScroll(0, 0);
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
      if (f.trigger) c.rig.trigger(f.trigger, now, 700);
      const { box } = c.painted;
      const { spot } = c.actor;
      const figure = (spot.height / 100) * p.height;
      const scale = figure / (box.bottom - box.top);
      const x =
        (spot.x / 100) * p.width -
        (scale * (box.left + box.right)) / 2 +
        f.dx * p.width;
      const y =
        p.height * (1 - spot.bottom / 100) - scale * box.bottom + f.dy * figure;
      c.rig.root.setScale(scale);
      c.rig.render(
        poseFor(c.order, f.held, f.speed, f.mood),
        x,
        y,
        now,
        f.alpha,
        false,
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

  destroy() {
    this.stop();
    this.game.destroy(true);
    this.parking.remove();
  }
}
