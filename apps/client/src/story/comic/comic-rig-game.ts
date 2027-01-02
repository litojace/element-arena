/**
 * The comic's one small Phaser game (canvas renderer, loaded on demand:
 * phaser-runtime.ts). It loads the actors' rig parts once, kept as pixels
 * (animation/rig-raster.ts: a canvas never gets an SVG image in a frame;
 * cast-art.ts), and paints each pose's still picture off the screen
 * (still-painter.ts), a page's at a time. With motion on, it plays the panel
 * being read, also while the pages after it are painted: its canvas goes
 * into that panel and the panel's actors move as the game's own rigs do,
 * breathing, blinking, walking in, flinching, cheering (comic-timing.ts says
 * when). One panel plays at a time; the others show their stills. Its loop
 * sleeps whenever no panel plays.
 */
import type PhaserLib from "phaser";
import { loadPhaser } from "../../phaser-runtime";
import {
  keepRigPartsAsPixels,
  type RigPixels,
} from "../../animation/rig-raster";
import { onShown } from "../../app/lifecycle";
import { capGameFrames, FrameCap } from "../../frame-cap";
import {
  heldMove,
  partShare,
  poseKey,
  uniquePoses,
  type PaintedPose,
  type PoseOrder,
  actingOf,
} from "./comic-actors";
import { spotWidth } from "./spot-width";
import type { ComicRig, RigPart } from "./cast/guest";
import { CAST_DEPTH, CastArt } from "./cast-art";
import { CastLight, type Within } from "./cast-light";
import { washOf } from "./figure-wash";
import { WholeFigure } from "./whole-figure";
import { actorFrame, ownAlpha, type ActorFrame } from "./comic-timing";
import { leaveCast, restCast } from "./cast-shadow";
import { farther } from "./figure-shade";
import { leaveShade, restShade } from "./shade-node";
import type { ComicActor } from "./comic-types";
import { ComicDropped, Pace } from "./pace";
import { StillPainter, type AtFullSize } from "./still-painter";
import { TRIGGER_MS } from "./move-ms";
import { COMIC_SHARPNESS, liveDensity, type Sharpness } from "./sharpness";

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
  shade?: HTMLCanvasElement;
  /** Its thrown shape there (cast-shadow.ts), which goes along. */
  shape?: HTMLCanvasElement;
}

/** A figure being played. */
interface Performer extends LiveActor {
  rig: ComicRig;
  /** What makes it fade as one, if it ever isn't whole. */
  whole?: WholeFigure;
  last: number;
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
  /** Its cast comes to rest, once it may (PlayHow.rest). */
  rest?: PlayHow["rest"];
  /** Whether it is coming to rest. */
  resting: boolean;
  /** Its panel is told that it is live, or that its stills show meanwhile. */
  shows: (live: boolean) => void;
  /** Its art is being painted finer (sharpen). */
  blurred: boolean;
}

/** How a panel plays (ComicRigGame.play). */
interface PlayHow {
  /** Reduce motion: poses change, nothing walks or rises. */
  still?: boolean;
  /** How far into the panel it opens, ms. */
  from?: number;
  /** Its cast is lit by the scene's lanterns (cast-light.ts). */
  lanterns?: boolean;
  /**
   * Its cast may come to rest: from when `due`, this far into the panel (ms),
   * it plays REST_MS more while its stills come back over it (`begins`: the
   * panel's to show), and then stops.
   */
  rest?: { due: (ms: number) => boolean; begins: () => void };
}

/** A panel coming to rest: its stills come up behind its live cast, which then
 *  fades off them, ms (themes/poster/story.css, .is-resting). */
const REST_MS = 700;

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

/** Its shadow stays straight under it, `up` over the ground in its own heights. */
function followShade(
  { shade, shape }: LiveActor,
  f: ActorFrame,
  { x, y }: { x: number; y: number },
  up: number,
) {
  // None once it goes into the ground.
  const alpha = f.ground === undefined ? f.alpha : 0;
  if (shape) leaveCast(shape, x, up, alpha);
  if (!shade) return;
  shade.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)${farther(f.size)}`;
  leaveShade(shade, up, alpha);
}

export class ComicRigGame {
  private playing?: Playing;
  private density = 1;
  /** The height of the tallest panel played so far, CSS px. */
  private tallest = 0;
  private readonly painter: StillPainter;
  /** The parts drawn otherwise than they were painted: smaller, for a panel
   *  that played, or with an edge. By their textures' keys. */
  private readonly altered = new Set<string>();
  /** The cast being painted again, if it is (repaint). */
  private repainting?: Pace;
  private readonly stopRepainting = onShown(() => void this.repaint());

  private constructor(
    private readonly Phaser: typeof PhaserLib,
    private readonly game: PhaserLib.Game,
    /** Holds a playing panel to about 60 frames a second. */
    private readonly cap: FrameCap,
    private readonly scene: PhaserLib.Scene,
    private readonly art: CastArt,
    private readonly parking: HTMLElement,
    private sharpness: Sharpness,
  ) {
    const { atFullSize } = this;
    this.painter = new StillPainter(Phaser, game, scene, art, atFullSize);
  }

  /**
   * Boot, for a comic that shows `orders`, its figures painted at most
   * `zoom` px a rig unit, as `sharpness` has it. Nothing is loaded or painted yet (paintStills).
   */
  static async boot(
    orders: readonly PoseOrder[],
    zoom: number,
    pace = Pace.hurried(),
    sharpness = COMIC_SHARPNESS,
  ) {
    const Phaser: typeof PhaserLib = await loadPhaser();
    await pace.pause();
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
      // (fit sizes it for the panel it plays.)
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
    const scene = await loaded;
    phaserGame.loop.sleep();
    phaserGame.events.on(Phaser.Core.Events.POST_RENDER, () => game?.lit());
    const art: CastArt = new CastArt(
      scene,
      pixels,
      orders,
      zoom,
      sharpness.guests,
      (...at) => game.playedAt(...at),
    );
    game = new ComicRigGame(
      Phaser,
      phaserGame,
      cap,
      scene,
      art,
      parking,
      sharpness,
    );
    return game;
  }

  /**
   * The still pictures of the poses `orders` (all the comic's, if none are
   * named) that are not in `painted` yet, by their keys; throws PoseUnpainted.
   * The art of all is loaded: one whose still is there may turn round where it
   * plays now, and be drawn from a side nobody saw before. A panel may play
   * meanwhile.
   */
  async paintStills(
    pace = Pace.hurried(),
    orders = this.art.poses,
    painted: ReadonlyMap<string, PaintedPose> = new Map(),
  ): Promise<Map<string, PaintedPose>> {
    const stills = new Map<string, PaintedPose>();
    for await (const some of this.art.loaded(uniquePoses(orders), pace)) {
      const missing = some.filter((o) => !painted.has(poseKey(o)));
      for (const [key, still] of await this.painter.paint(missing, pace))
        stills.set(key, still);
    }
    return stills;
  }

  /** CastArt's `playedAt`: in the tallest panel played so far, or before the
   *  first in one as tall as the screen. */
  private playedAt(perUnit: number, painted: number) {
    const { density, room } = this.sharpness;
    const sharp = Math.min(density, window.devicePixelRatio || 1);
    const height = this.tallest || window.innerHeight;
    return partShare(perUnit * height * sharp, painted, room);
  }

  /** The page is shown after being hidden, and Safari may have let its cast's
   *  pixels go meanwhile (rig-raster.ts): whoever plays has theirs back first. */
  private async repaint() {
    this.repainting?.drop();
    const pace = (this.repainting = Pace.hurried());
    const playing = this.playing?.cast.map((c) => c.order) ?? [];
    try {
      await this.art.parts.repaint(playing, pace);
    } catch (error) {
      if (!(error instanceof ComicDropped))
        console.warn("comic-rig-game: its cast wasn't painted again:", error);
    }
  }

  /** (still-painter.ts.) The panel that plays has its small copies back, and
   *  a part that got an edge loses it before anyone else is drawn with it. */
  private readonly atFullSize: AtFullSize = (parts, edged, draw) => {
    const { altered } = this;
    const own = new Map<string, RigPart>();
    for (const part of parts)
      if (edged || altered.has(part.key)) own.set(part.key, part);
    for (const part of own.values()) part.setShare(1);
    try {
      draw();
    } finally {
      for (const key of own.keys())
        if (edged) altered.add(key);
        else altered.delete(key);
      const { playing } = this;
      if (playing && own.size) this.fitParts(playing, own);
    }
  };

  /** Lets the figure at `index` fade, turn over or be cut as one, if it ever
   *  isn't whole and upright. */
  private whole(a: ComicActor, index: number) {
    const alters = a.comes || a.leaves || a.into || a.turned || washOf(a);
    if (!alters && ownAlpha(a) === 1) return undefined;
    const middle = index * CAST_DEPTH,
      half = CAST_DEPTH / 2 - 0.01;
    return new WholeFigure(this.scene, middle - half, middle + half, washOf(a));
  }

  /** The next panel plays with a canvas this sharp, and those after it. (What
   *  its figures are painted from stays.) */
  drawNextAt(sharpness: Sharpness) {
    this.stop();
    this.sharpness = sharpness;
  }

  /**
   * Play a panel: the canvas goes into `host` (the panel's camera layer,
   * story.css) at its size, and the cast moves from now. `closest`: as near
   * as the panel's camera comes. `shows` runs once the first frame is drawn,
   * so the panel can hide its stills; and with false if they are to show
   * again for a moment, as its art is painted for a panel that grew.
   */
  play(
    host: HTMLElement,
    cast: LiveActor[],
    closest: number,
    shows: (live: boolean) => void,
    { still = false, from = 0, lanterns = false, rest }: PlayHow = {},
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
        rig: this.art.rig(c.order, i),
        whole: this.whole(c.actor, i),
        last: from - 1,
      })),
      start: start - from,
      now: start,
      width: rect.width,
      height: rect.height,
      closest,
      watch: new ResizeObserver(() => this.refit()),
      still,
      light: lanterns ? new CastLight() : undefined,
      rest,
      resting: false,
      shows,
      blurred: false,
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
      if (this.playing === playing && !playing.blurred) shows(true);
    });
    // (It slept since the panel before.)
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
    this.tallest = Math.max(this.tallest, p.height);
    this.density = liveDensity(
      this.sharpness,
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

  /** Each part of the cast's art from as many pixels as it fills, once;
   *  `only` those with these keys. */
  private fitParts(p: Playing, only?: { has(key: string): boolean }) {
    const shares = new Map<string, { share: number; part: RigPart }>();
    for (const c of p.cast)
      for (const part of c.rig.parts ?? []) {
        if (only && !only.has(part.key)) continue;
        const scale = this.scaleOf(c, p.height) * this.density;
        const share = partShare(scale, part.painted, this.sharpness.room);
        // Two figures of one look in a panel share its art: the bigger's.
        if (share > (shares.get(part.key)?.share ?? 0))
          shares.set(part.key, { share, part });
      }
    for (const [key, { share, part }] of shares) {
      part.setShare(share);
      this.altered.add(key);
    }
    if (
      [...shares].some(([key, { share }]) => this.art.parts.isShort(key, share))
    )
      void this.sharpen(p);
  }

  /** The cast of `p` has fewer pixels than its panel fills by now (the phone
   *  was turned): its stills show until they are painted. */
  private async sharpen(p: Playing) {
    if (p.blurred) return;
    p.blurred = true;
    p.shows(false);
    try {
      const cast = p.cast.map((c) => c.order);
      await this.art.parts.sharpen(cast, Pace.hurried());
    } catch (error) {
      console.warn("comic-rig-game: its cast wasn't painted finer:", error);
    }
    if (this.playing !== p) return;
    p.shows(true);
    p.blurred = false;
  }

  /** The panel comes to rest on its stills, if it may by now. */
  private restIfDue(p: Playing) {
    if (p.resting || !p.rest?.due(p.now - p.start)) return;
    p.resting = true;
    p.rest.begins();
    setTimeout(() => {
      if (this.playing === p) this.stop();
    }, REST_MS);
  }

  /** One frame of the playing panel (the scene's update). */
  private frame(now: number) {
    const p = this.playing;
    // Waking the loop draws a frame at once, and the browser stamps the next
    // with a moment before it: a move played from before its start has no pose.
    if (!p || now < p.now) return;
    p.now = now;
    this.restIfDue(p);
    const ms = now - p.start;
    for (const c of p.cast) {
      const f = actorFrame(c.actor, ms, c.last, heldMove, p.still);
      c.last = ms;
      if (f.trigger) c.rig.trigger(f.trigger, now, TRIGGER_MS);
      const { figure } = c.painted;
      const { spot } = c.actor;
      const tall = (spot.height / 100) * p.height * f.size;
      const scale = this.scaleOf(c, p.height) * f.size;
      const wide = this.wideOf(c, scale / f.size, p);
      const moved = f.dx * p.width + f.aside * tall;
      const x =
        (spot.x / 100) * p.width +
        (spot.aside ?? 0) * tall -
        (scale * wide * (figure.left + figure.right)) / 2 +
        moved;
      const y =
        p.height * (1 - f.bottom / 100) - scale * figure.bottom + f.dy * tall;
      const order =
        f.facing === c.order.facing
          ? c.order
          : { ...c.order, facing: f.facing };
      c.rig.render(
        {
          order,
          held: f.held,
          speed: f.speed,
          treads: f.treads && {
            gone: f.treads.gone * (figure.bottom - figure.top),
            every: f.treads.stepMs / 1000,
          },
          mood: f.mood,
          gaze: f.gaze,
          asleep: f.asleep,
          changed: f.changed,
          lean: f.lean,
          crest: f.crest,
          tailCharge: f.tailCharge,
          // (Turned over after it is drawn, it is on its head by then.)
          rocks: f.rocks
            ? {
                by: (f.rocks * Math.PI) / 180,
                foot: c.actor.turned ? figure.top : figure.bottom,
              }
            : undefined,
          arms: f.arms,
          lids: f.lids,
          acting: actingOf(order, c.actor.acts, c.rig, {
            ms,
            still: p.still,
            held: f.held,
          }),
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
      followShade(
        c,
        f,
        { x: moved, y: ((spot.bottom - f.bottom) / 100) * p.height },
        f.aloft / spot.height +
          (c.rig.lift ?? 0) / (figure.bottom - figure.top),
      );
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
      if (c.shape) restCast(c.shape, c.actor);
      c.whole?.destroy();
    }
    this.game.loop.sleep();
    this.parking.append(this.game.canvas);
  }

  destroy() {
    this.stopRepainting();
    this.repainting?.drop();
    this.stop();
    this.game.destroy(true);
    // Phaser lets a game go on its next frame, and stop() has just put this
    // one's loop to sleep: awake, that frame comes.
    this.game.loop.wake();
    this.parking.remove();
  }
}
