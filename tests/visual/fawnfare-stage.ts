// A page stage for Fawnfare's rig (story/fawnfare/), loaded by
// fawnfare-rig.spec.ts from the visual harness: a Phaser game in the page
// that paints the atlas the way a scene does and shows the rig in a row of
// cells, each its own stage, view, move and moment. Frames are stepped by
// hand, so every picture is one exact moment.
import Phaser from "phaser";
import type { CharacterId } from "@arena/shared";
import { CHARACTERS } from "@arena/shared";
import { rigAssets } from "../../apps/client/src/animation/assets";
import { FighterRig } from "../../apps/client/src/animation/rig";
import { loadRigTextures } from "../../apps/client/src/animation/rig-textures";
import type { Stage } from "../../apps/client/src/story/fawnfare/anatomy";
import { paintFawnAtlas } from "../../apps/client/src/story/fawnfare/atlas";
import type { Expression } from "../../apps/client/src/story/fawnfare/face";
import {
  paintFawnfare,
  type FawnLook,
} from "../../apps/client/src/story/fawnfare/fawnfare-rig";
import type { Facing } from "../../apps/client/src/story/fawnfare/placement";
import type { Going } from "../../apps/client/src/story/fawnfare/gait";
import type { FawnMove } from "../../apps/client/src/story/fawnfare/poses";
import { stageDefs, stillSvg } from "../../scripts/story/fawnfare-rig/still";

export interface Cell {
  /** A champion in this cell instead, for scale (standing, idle). */
  champion?: CharacterId;
  stage: Stage;
  facing: Facing;
  move: FawnMove;
  /** Seconds into the move, and the clock (breath, blink). */
  t: number;
  time?: number;
  /** How far and fast it goes, if not at its own walking pace. */
  going?: Going;
  /** Its coat turning into the tuned one, 0 to 1. */
  coat?: number;
  expression?: Expression;
  reduced?: boolean;
}

export interface StageOptions {
  cells: Cell[];
  /** Pixels per art unit on the page. */
  zoom: number;
  /** The atlas's pixels per art unit (1 in a fight). */
  q: number;
  /** Each cell's size in art units, and the colour behind. */
  cell?: [number, number];
  background?: string;
}

/** Champions' rig origin in their art (assets.ts): x 100, y 130. */
const CHAMPION_ORIGIN_ABOVE_GROUND = (169 - 130) * 0.5;
const ANGLE = { down: Math.PI / 2, right: 0, left: Math.PI, up: -Math.PI / 2 };

/**
 * Show the cells and draw one frame; resolves when drawn. The world is in
 * the champions' rig pixels (an art unit is half of one) and the camera
 * zooms it, as a fight's camera does.
 */
export async function showFawnStage(o: StageOptions) {
  const [cw, ch] = o.cell ?? [200, 220];
  const width = Math.round(o.cells.length * cw * o.zoom),
    height = Math.round(ch * o.zoom);
  let ready!: () => void;
  const created = new Promise<void>((r) => (ready = r));
  let scene!: Phaser.Scene;
  const champions = [
    ...new Set(o.cells.flatMap((c) => (c.champion ? [c.champion] : []))),
  ];
  const host = document.createElement("div");
  host.id = "fawn-stage";
  host.style.cssText = `position:fixed;left:0;top:0;width:${width}px;height:${height}px;z-index:99999;background:${o.background ?? "transparent"}`;
  document.body.append(host);
  const game = new Phaser.Game({
    type: Phaser.WEBGL,
    parent: host,
    width,
    height,
    transparent: !o.background,
    backgroundColor: o.background,
    scene: {
      preload(this: Phaser.Scene) {
        for (const id of champions) loadRigTextures(this, rigAssets(id));
      },
      create(this: Phaser.Scene) {
        scene = this;
        ready();
      },
    },
    banner: false,
    audio: { noAudio: true },
    scale: { mode: Phaser.Scale.NONE },
    render: { preserveDrawingBuffer: true, antialias: true },
  });
  await created;
  game.loop.sleep();
  scene.cameras.main.setZoom(o.zoom * 2).setOrigin(0, 0);
  const stages = [
    ...new Set(
      o.cells.flatMap((c) =>
        c.champion ? [] : c.coat ? [c.stage, "tuned" as const] : [c.stage],
      ),
    ),
  ];
  await Promise.all(stages.map((s) => paintFawnAtlas(scene, s, o.q)));
  // One graphics layer per cell: the rig follows it.
  const layers = o.cells.map(() => scene.add.graphics());
  const fighters = o.cells.map((c) =>
    c.champion
      ? new FighterRig(scene, c.champion, rigAssets(c.champion))
      : undefined,
  );
  const unit = 0.5;
  const anchors = o.cells.map((c, i) => {
    const x = (i + 0.5) * cw * unit,
      ground = (ch - 30) * unit;
    const fighter = fighters[i];
    if (fighter) {
      fighter.render(
        {
          hp: CHARACTERS[c.champion!].health,
          speed: 0,
          angle: ANGLE[c.facing],
          dash: false,
          jump: false,
          skin: null,
        } as never,
        x,
        ground - CHAMPION_ORIGIN_ABOVE_GROUND,
        5000,
        1,
        true,
      );
      return true;
    }
    const look: FawnLook = {
      x,
      y: ground,
      stage: c.stage,
      move: c.move,
      t: c.t,
      time: c.time ?? 0,
      going: c.going,
      ...(c.coat && { turning: { to: "tuned" as const, mix: c.coat } }),
      facing: c.facing,
      expression: c.expression,
      reduced: c.reduced,
      q: o.q,
    };
    return paintFawnfare(layers[i], look);
  });
  game.step(performance.now(), 16);
  game.step(performance.now() + 16, 16);
  (window as any).__fawnGame = game;
  return { width, height, anchors };
}

/**
 * It at rest composed from its pieces as one picture, beside the rig's own at
 * rest, as pixels: how many differ by more than `tolerance` (0–255, any
 * channel). The rig is a cell at the top left of the stage.
 */
export async function compareWithPicture(
  stage: Stage,
  facing: Facing,
  zoom: number,
  tolerance = 48,
  background = "#dfe9d6",
) {
  const w = 200 * zoom,
    h = 220 * zoom;
  // The ground's middle where the stage has it: the cell's middle, 30 units
  // above its foot.
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="-100 -190 200 220"><defs>${stageDefs(stage)}</defs>${stillSvg({ stage, facing, move: "stand", t: 0, reduced: true })}</svg>`;
  const url = URL.createObjectURL(
    new Blob([svg], { type: "image/svg+xml;charset=utf-8" }),
  );
  const img = new Image();
  img.src = url;
  await img.decode();
  const pic = document.createElement("canvas");
  pic.width = w;
  pic.height = h;
  const g = pic.getContext("2d", { willReadFrequently: true })!;
  g.fillStyle = background;
  g.fillRect(0, 0, w, h);
  g.drawImage(img, 0, 0, w, h);
  URL.revokeObjectURL(url);
  const game = (window as any).__fawnGame as Phaser.Game;
  const rig = document.createElement("canvas");
  rig.width = w;
  rig.height = h;
  const r = rig.getContext("2d", { willReadFrequently: true })!;
  r.drawImage(game.canvas, 0, 0, w, h, 0, 0, w, h);
  const a = g.getImageData(0, 0, w, h).data,
    b = r.getImageData(0, 0, w, h).data;
  // The creature's own pixels: where the picture isn't the background.
  const bg = g.getImageData(0, 0, 1, 1).data;
  const off = (d: Uint8ClampedArray, i: number, c: ArrayLike<number>) =>
    Math.max(
      Math.abs(d[i] - c[0]),
      Math.abs(d[i + 1] - c[1]),
      Math.abs(d[i + 2] - c[2]),
    );
  let differ = 0,
    drawn = 0;
  for (let i = 0; i < a.length; i += 4) {
    if (off(a, i, bg) > 8 || off(b, i, bg) > 8) drawn++;
    if (off(a, i, [b[i], b[i + 1], b[i + 2]]) > tolerance) differ++;
  }
  return { differ, drawn, picture: pic.toDataURL(), rig: rig.toDataURL() };
}
