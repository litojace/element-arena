/**
 * A comic's cast, painted once as pictures when it opens: each champion is
 * the game's own rig (animation/rig.ts) in its own pose, held still, in
 * the skin it wears ("you" is your champion in your skin). The panels show
 * these canvases; nothing is drawn again while the comic is read (CLAUDE.md,
 * "A canvas never gets an SVG image in a frame": the rig's SVG parts are
 * drawn into Phaser's canvas once, then only its pixels are used).
 *
 * One small Phaser game (loaded on demand, phaser-runtime.ts) with the
 * canvas renderer draws every pose side by side in one frame, as the stages' previews draw a fighter
 * (shop-preview.ts), and is destroyed once each pose is cut out.
 */
import type PhaserLib from "phaser";
import { loadPhaser } from "../../phaser-runtime";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { FighterRig } from "../../animation/rig";
import { rigAssets } from "../../animation/assets";
import {
  loadRigTextures,
  setRigTextureScale,
} from "../../animation/rig-textures";
import type { AnimationState } from "../../animation/controller";
import type { SkinLook } from "../../creature-design";

/** One pose to paint: who, in which look, how far into which move. */
export interface PoseOrder {
  champion: CharacterId;
  skin: SkinLook | null;
  pose: AnimationState;
  at: number;
  facing: "down" | "left" | "right";
  shell: boolean;
}

/** The same pose is painted once, however many panels show it. */
export const poseKey = (p: PoseOrder) =>
  [
    p.champion,
    p.skin?.skin ?? "",
    p.skin?.stage ?? 0,
    p.pose,
    p.at,
    p.facing,
    p.shell ? "shell" : "",
  ].join("|");

const ANGLE = { down: Math.PI / 2, right: 0, left: Math.PI };
/** Rig units per pose's cell: a champion and its pose's reach fit in it. */
const CELL = 200;
/** Moves the rig plays by itself from its pose flags, not from trigger(). */
const HELD: readonly AnimationState[] = [
  "idle",
  "wave",
  "victory",
  "walk",
  "run",
];
/** Pixels of empty room kept round a trimmed figure. */
const TRIM_ROOM = 6;

/** Most pixels per rig unit: six poses at 6 are a 4800 × 2400 canvas. */
const MAX_ZOOM = 6;
/** Poses per row of the painting canvas. */
const ROW = 4;

/**
 * Pixels per rig unit: sharp at the size a panel shows a figure on this
 * screen. A page is at most the screen's height, and about 2.4 times
 * wider than tall (story.css); a figure about 100 rig units tall fills it.
 */
export function comicZoom(
  dpr = window.devicePixelRatio || 1,
  width = window.innerWidth,
  height = window.innerHeight,
) {
  const page = Math.min(height, width / 2.4);
  return Math.min(MAX_ZOOM, Math.max(3, Math.ceil((dpr * page) / 100)));
}

/** The figure cut out of its cell, trimmed to its drawing (feet at its foot). */
function cutOut(source: HTMLCanvasElement, cell: number, index: number) {
  const sx = (index % ROW) * cell,
    sy = Math.floor(index / ROW) * cell;
  const whole = document.createElement("canvas");
  whole.width = whole.height = cell;
  const g = whole.getContext("2d", { willReadFrequently: true });
  if (!g) throw new Error(`comic-actors: no 2D context for a ${cell} px cell`);
  g.drawImage(source, sx, sy, cell, cell, 0, 0, cell, cell);
  const d = g.getImageData(0, 0, cell, cell).data;
  let x0 = cell,
    y0 = cell,
    x1 = -1,
    y1 = -1;
  for (let y = 0; y < cell; y++)
    for (let x = 0; x < cell; x++)
      if (d[(y * cell + x) * 4 + 3] > 8) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  if (x1 < 0) throw new Error(`comic-actors: pose ${index} drew nothing`);
  x0 = Math.max(0, x0 - TRIM_ROOM);
  y0 = Math.max(0, y0 - TRIM_ROOM);
  x1 = Math.min(cell - 1, x1 + TRIM_ROOM);
  y1 = Math.min(cell - 1, y1 + TRIM_ROOM);
  const out = document.createElement("canvas");
  out.width = x1 - x0 + 1;
  out.height = y1 - y0 + 1;
  out
    .getContext("2d")!
    .drawImage(
      whole,
      x0,
      y0,
      out.width,
      out.height,
      0,
      0,
      out.width,
      out.height,
    );
  whole.width = whole.height = 0;
  return out;
}

/** Hold each rig still `at` seconds into its pose, as its own frames would. */
function pose(rig: FighterRig, order: PoseOrder, x: number, y: number) {
  const start = 5000;
  rig.controller.reset();
  if (!HELD.includes(order.pose)) rig.trigger(order.pose, start, 700);
  const end = start + order.at * 1000;
  for (let now = start; ; now = Math.min(end, now + 1000 / 60)) {
    rig.render(
      {
        hp: CHARACTERS[order.champion].health,
        speed: 0,
        angle: ANGLE[order.facing],
        dash: false,
        jump: false,
        skin: order.skin,
        greet: order.pose === "wave",
        victory: order.pose === "victory",
        shell: order.shell,
      },
      x,
      y,
      now,
      1,
      false,
    );
    if (now >= end) return end;
  }
}

/**
 * Paint every pose once, each cut out to a canvas, by its key (poseKey).
 * Rejects with which pose failed, so the screen can say so and close.
 */
export async function paintPoses(
  orders: readonly PoseOrder[],
  zoom = comicZoom(),
): Promise<Map<string, HTMLCanvasElement>> {
  const Phaser: typeof PhaserLib = await loadPhaser();
  const unique = [...new Map(orders.map((o) => [poseKey(o), o])).values()];
  const rigs: FighterRig[] = [];
  let ready!: () => void;
  const loaded = new Promise<void>((resolve) => (ready = resolve));
  class ComicPoses extends Phaser.Scene {
    preload() {
      setRigTextureScale(this, zoom);
      for (const o of unique)
        loadRigTextures(this, rigAssets(o.champion, o.skin));
    }
    create() {
      this.cameras.main.setZoom(zoom).setOrigin(0, 0);
      for (const o of unique)
        rigs.push(
          new FighterRig(this, o.champion, rigAssets(o.champion, o.skin)),
        );
      ready();
    }
  }
  const host = document.createElement("div");
  host.style.cssText = "position:fixed;left:-99999px;top:0;pointer-events:none";
  document.body.append(host);
  const cell = CELL * zoom;
  const game = new Phaser.Game({
    type: Phaser.CANVAS,
    parent: host,
    width: Math.min(ROW, unique.length) * cell,
    height: Math.ceil(unique.length / ROW) * cell,
    transparent: true,
    banner: false,
    audio: { noAudio: true },
    input: { keyboard: false, mouse: false, touch: false, gamepad: false },
    scale: { mode: Phaser.Scale.NONE },
    scene: [ComicPoses],
  });
  try {
    await loaded;
    game.loop.sleep();
    let last = 0;
    unique.forEach((o, i) => {
      const x = (i % ROW) * CELL + CELL / 2,
        y = Math.floor(i / ROW) * CELL + CELL * 0.7;
      last = Math.max(last, pose(rigs[i], o, x, y));
    });
    game.step(last, 0);
    const out = new Map<string, HTMLCanvasElement>();
    unique.forEach((o, i) => {
      try {
        out.set(poseKey(o), cutOut(game.canvas, cell, i));
      } catch (error) {
        throw new Error(
          `comic-actors: ${poseKey(o)}: ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    });
    return out;
  } finally {
    game.destroy(true);
    host.remove();
  }
}
