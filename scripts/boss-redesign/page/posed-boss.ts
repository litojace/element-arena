// In the harness page: a redesigned boss on an empty board, held in a pose by
// the battle's own rig, for the pictures drawn from it (guide.ts, end.ts).
import Phaser from "phaser";
import {
  bossAnchors,
  type BossSeat,
} from "../../../apps/client/src/boss-anchors/boss-anchors";
import {
  bossRedesignOf,
  useBossRedesign,
  type BossDesigns,
} from "../../../apps/client/src/boss-redesign/registry";
import { queueBossPage } from "../../../apps/client/src/boss-vector-prewarm";
import type { TidelotlDesign } from "../../../apps/client/src/boss-redesign/tidelotl/design";
import type { RaidBossId } from "../../../packages/shared/src/raid-roster";
import { paintVectorTwin } from "../../../apps/client/src/boss-vector-twins-rig";
import { actorOf } from "./actors";
import { showDesign } from "./designs";
import { AT_REST as TWIN_AT_REST } from "./twins-moves";

/** How a boss holds itself in each look. */
interface Posed {
  /** Its bodies: a boss is one, the twins are two. */
  seats: BossSeat[];
  show(g: Phaser.GameObjects.Graphics, time: number, cue: object): void;
  calm?: object;
  exposed: object;
  /** At rest in the fight, if that isn't how it is calm in a diagram. */
  fight?: object;
}
/** Facing the camera, turned to its left or right (radians on the screen). */
const turned = (degrees: number) => ((90 - degrees) * Math.PI) / 180;
const THREE_QUARTER = 45;
/** A boss at three-quarter, as its moves are drawn. */
const alone = (boss: RaidBossId): Pick<Posed, "seats" | "show"> => ({
  seats: [""],
  show: (g, time, cue) =>
    actorOf(boss).show(
      g,
      {
        x: 0,
        y: 0,
        angle: turned(THREE_QUARTER),
        time,
        phase: 1,
        gilded: false,
        ascendant: false,
      },
      cue,
    ),
});
/** Half the way from one twin to the other: their arms clear of each other. */
export const APART = 74;
export const POSED: Record<keyof BossDesigns, Posed> = {
  grumblecrag: { ...alone("grumblecrag"), exposed: { exposed: true } },
  // A diagram has a floor under it, not water (see onItsLegs).
  tidewyrm: {
    ...alone("tidewyrm"),
    calm: { wet: () => false },
    exposed: { stranded: true },
    fight: {},
  },
  gloomshade: {
    ...alone("gloomshade"),
    seats: ["strip"],
    calm: { flicker: false },
    exposed: { flicker: false, exposed: true },
  },
  somnara: { ...alone("somnara"), exposed: { exposed: true } },
  prismatail: { ...alone("prismatail"), exposed: { exposed: true } },
  emberwing: {
    ...alone("emberwing"),
    exposed: { exposed: true, stagger: true, groundAge: 3 },
  },
  "storm-twins": {
    seats: [0, 1],
    // Side by side, turned towards each other.
    show(g, clock, cue) {
      for (const twin of [0, 1] as const)
        paintVectorTwin(g, {
          ...TWIN_AT_REST,
          twin,
          x: twin ? APART : -APART,
          angle: turned(twin ? -THREE_QUARTER : THREE_QUARTER),
          clock,
          ...cue,
        });
    },
    exposed: { exposed: true },
  },
};

/** Drawn this many times the battle's size, then brought down to the picture's. */
export const DRAWN = 3;

/** Wide enough for the widest boss at DRAWN, with its feet at FLOOR. */
export const BOARD = { width: 1500, height: 1500, floor: 1050 };
/** Fainter than this (of 255) is a glow's last trace, not the boss. */
const SEEN = 24;

/** Rigs ease into their pose over the first frames. */
const SETTLE = 8;
const FRAME_MS = 50;
const CLOCK = 0.6;

export const context = (canvas: HTMLCanvasElement) =>
  canvas.getContext("2d", { willReadFrequently: true })!;
export function blank(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

/**
 * Tidelotl stands when it is calm, as in its classic picture: the battle has
 * it afloat then, its legs paddling. (A crab always stands.)
 */
function onItsLegs(design: TidelotlDesign): TidelotlDesign {
  const { build } = design,
    temper = build.temper;
  if (!temper || build.steady) return design;
  return {
    ...design,
    build: {
      ...build,
      temper: {
        ...temper,
        settle(pose, cue) {
          temper.settle(pose, cue);
          if (!cue.stranded)
            Object.assign(pose, { h: 54, legF: "stand", legB: "stand" });
        },
      },
    },
  };
}
/** Draw the bosses in this redesign, standing as a picture shows them. */
export function poseDesign(design: string) {
  showDesign(design);
  const tidelotl = bossRedesignOf("tidewyrm");
  if (tidelotl) useBossRedesign("tidewyrm", onItsLegs(tidelotl));
}

interface Drawing {
  /** A raid draws on the GPU, a comic on a 2D canvas. */
  renderer?: "raid" | "comic";
  /** This many times the battle's size. */
  drawn?: number;
}
/** The boss on an empty board, and where its weak points are on it. */
export async function drawBoss(
  boss: keyof BossDesigns,
  cue: object = {},
  { renderer = "raid", drawn = DRAWN }: Drawing = {},
) {
  const { seats, show } = POSED[boss];
  const used = new Set<string>();
  let scene!: Phaser.Scene, paint: (() => void) | undefined;
  await new Promise<void>((ready) => {
    class Board extends Phaser.Scene {
      preload() {
        queueBossPage(this, boss);
      }
      create() {
        scene = this;
        ready();
      }
      update() {
        paint?.();
      }
    }
    new Phaser.Game({
      type: renderer === "comic" ? Phaser.CANVAS : Phaser.WEBGL,
      width: BOARD.width,
      height: BOARD.height,
      transparent: true,
      scene: [Board],
      banner: false,
      audio: { noAudio: true },
      render: { antialias: true, preserveDrawingBuffer: true },
    });
  });
  const { game } = scene;
  game.loop.sleep();
  const g = scene.add
    .graphics()
    .setPosition(BOARD.width / 2, BOARD.floor)
    .setScale(drawn);
  for (let n = 0; n < SETTLE; n++) {
    const time = CLOCK + (n * FRAME_MS) / 1000;
    game.loop.frame++;
    paint = () => {
      show(g, time, { reduced: true, ...cue });
      onlyTheBoss(scene, used);
    };
    game.step(time * 1000, FRAME_MS);
  }
  const board = blank(BOARD.width, BOARD.height);
  context(board).drawImage(game.canvas, 0, 0);
  const cores = seats.map((seat) => {
    const at = bossAnchors(scene, boss, seat);
    if (!at) throw Error(`${boss}: no body "${seat}" drawn`);
    return {
      x: BOARD.width / 2 + at.core.x * drawn,
      y: BOARD.floor + at.core.y * drawn,
    };
  });
  game.destroy(true);
  return { board, cores, used };
}
/** The piece a frame is of: a large one is cut into cells, "castle~2". */
const pieceOf = (frame: string) => frame.split("~")[0];
/** The pieces that are a boss's shade on the floor. */
const SHADE = /^(castShadow|shadow|deep_|ground_|shade)/;
/**
 * Leave out what the briefing draws itself, or a fight adds: the ring round
 * a weak point, the shade on the floor, and lights. The pieces left are
 * noted in `used`.
 */
function onlyTheBoss(scene: Phaser.Scene, used: Set<string>) {
  for (const thing of scene.children.list) {
    if (thing instanceof Phaser.GameObjects.Container)
      for (const part of thing.list) {
        if (part instanceof Phaser.GameObjects.Graphics) part.setVisible(false);
        if (part instanceof Phaser.GameObjects.Container)
          for (const piece of part.list as Phaser.GameObjects.Image[])
            if (SHADE.test(piece.frame?.name)) piece.setVisible(false);
            else if (piece.visible && piece.frame)
              used.add(pieceOf(piece.frame.name));
      }
    if (thing instanceof Phaser.GameObjects.Image) thing.setVisible(false);
  }
}

/** The box round what is seen on a board. */
export function seenOn(board: HTMLCanvasElement) {
  const { width, height } = board,
    { data } = context(board).getImageData(0, 0, width, height);
  let [x0, y0, x1, y1] = [width, height, -1, -1];
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      if (data[(y * width + x) * 4 + 3] > SEEN) {
        x0 = Math.min(x0, x);
        y0 = Math.min(y0, y);
        x1 = Math.max(x1, x);
        y1 = y;
      }
  if (x1 < 0) throw Error("nothing drawn");
  if (x0 === 0 || y0 === 0 || x1 === width - 1 || y1 === height - 1)
    throw Error("the boss doesn't fit on the board");
  return { x: x0, y: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 };
}
