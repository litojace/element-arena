// In the harness page: a move as a film strip, one row for each design, drawn
// by the battle's own rig from the cues the battle gives it.
import Phaser from "phaser";
import { paintCragmuff } from "../../../apps/client/src/boss-cragmuff-rig";
import { AT_REST, MOVES } from "./cragmuff-moves";
import { showDesign } from "./designs";

export interface Strip {
  move: string;
  /** Degrees: 0 the camera, 90 screen right, 180 away. */
  turn: number;
  phase: 1 | 2 | 3;
  variant?: "raid" | "ascendant";
  gilded?: boolean;
}
export interface Strips {
  strips: Strip[];
  /** Which designs, each a row under the last ("" is today's). */
  looks: string[];
  frames: number;
  cell: number;
  zoom: number;
  background: string;
}
/** Steps before each picture, so what eases into its pose has. */
const LEAD = 14;
const STEP = 1 / 30;
const START = 1.7;

export async function drawStrips(o: Strips) {
  let scene!: Phaser.Scene, paint: (() => void) | undefined;
  let ready!: () => void;
  const loaded = new Promise<void>((done) => (ready = done));
  const game = new Phaser.Game({
    type: Phaser.WEBGL,
    width: o.frames * o.cell,
    height: o.strips.length * o.looks.length * o.cell,
    backgroundColor: o.background,
    banner: false,
    audio: { noAudio: true },
    render: { antialias: true, preserveDrawingBuffer: true },
    scene: {
      create(this: Phaser.Scene) {
        scene = this;
        ready();
      },
      update: () => paint?.(),
    },
  });
  await loaded;
  game.loop.sleep();
  const cells = o.strips.flatMap((strip, s) =>
    o.looks.flatMap((look, l) =>
      Array.from({ length: o.frames }, (_, n) => ({
        strip,
        look,
        move: MOVES[strip.move],
        at: (MOVES[strip.move].seconds * (n + 0.5)) / o.frames,
        g: scene.add
          .graphics()
          .setPosition(
            (n + 0.5) * o.cell,
            (s * o.looks.length + l + 0.64) * o.cell,
          )
          .setScale(o.zoom),
      })),
    ),
  );
  const longest = LEAD + Math.max(...cells.map((c) => Math.round(c.at / STEP)));
  for (let step = longest; step >= 0; step--) {
    game.loop.frame++;
    paint = () => {
      for (const { strip, look, move, at, g } of cells) {
        // From a little before the move began, so its stride is where it would be.
        if (step > LEAD + Math.round(at / STEP)) continue;
        showDesign(look);
        const angle = Math.PI / 2 - (strip.turn * Math.PI) / 180,
          t = Math.max(0, at - step * STEP),
          gone = -(move.speed ?? 0) * step * STEP;
        g.clear();
        g.fillStyle(0x030a18, 0.3).fillEllipse(0, 51, 202, 61);
        const phase = strip.phase;
        paintCragmuff(g, {
          ...AT_REST,
          angle,
          x: Math.cos(angle) * gone,
          y: Math.sin(angle) * gone,
          time: START + at - step * STEP,
          phase,
          exposed: phase === 3,
          look: strip.variant,
          gilded: !!strip.gilded,
          ...move.cue(t),
        });
      }
    };
    game.step((START + (longest - step) * STEP) * 1000, STEP * 1000);
  }
}
