// In the harness page: a boss's face, close up, turned every way and in every
// state, drawn by the battle's own rig. One grid; faces.ts lays them out.
import Phaser from "phaser";
import { canvas2d } from "../../../apps/client/src/app/canvas2d";
import type { RaidBossId } from "../../../packages/shared/src/raid-roster";
import { queueBossPage } from "../../../apps/client/src/boss-vector-prewarm";
import { paintVectorTwin } from "../../../apps/client/src/boss-vector-twins-rig";
import { BOSSES_2_0 } from "../../../apps/client/src/boss-redesign/in-use";
import type { PagePicture } from "../../../apps/client/src/boss-redesign/kit/page";
import {
  useBossRedesign,
  type BossDesigns,
} from "../../../apps/client/src/boss-redesign/registry";
import { actorOf } from "./actors";
import { withFreshFaces } from "./fresh-faces";
import { AT_REST as TWIN_AT_REST } from "./twins-moves";

export interface FaceCell {
  /** Degrees: 0 the camera, 90 screen right, 270 screen left. */
  turn: number;
  /** What its rig is told: a pose, an attack, a chapter. */
  cue: object;
  /** Seconds on the battle's clock. */
  time?: number;
}
export interface Faces {
  boss: RaidBossId;
  twin?: 0 | 1;
  cells: FaceCell[];
  columns: number;
  width: number;
  height: number;
  zoom: number;
  /** What of the battle is in a cell's middle, from the boss's floor spot. */
  middle: { x: number; y: number };
  background: string;
  page: PagePicture;
  /** Paint its faces now, from the drawings as they are. */
  fresh: boolean;
}
const SETTLE = 10,
  STEP = 1 / 30,
  /** Further between two bosses than any is wide: a cell shows one only. */
  APART = 6000;

async function wear({ boss, page, fresh }: Faces) {
  const design = BOSSES_2_0[boss as keyof BossDesigns],
    picture = fresh ? await withFreshFaces(page, design.pieces("raid")) : page;
  useBossRedesign(
    boss as keyof BossDesigns,
    {
      ...design,
      picture,
      pictures: { raid: picture },
    } as never,
  );
}
/** Draws them all and gives the grid as a PNG's data address. */
export async function drawFaces(o: Faces): Promise<string> {
  await wear(o);
  const actor = actorOf(o.boss);
  let scene!: Phaser.Scene, paint: (() => void) | undefined;
  const game = new Phaser.Game({
    type: Phaser.WEBGL,
    width: o.width,
    height: o.height,
    backgroundColor: o.background,
    banner: false,
    audio: { noAudio: true },
    render: { antialias: true, preserveDrawingBuffer: true },
  });
  await new Promise<void>((ready) =>
    game.events.once("ready", () =>
      game.scene.add(
        "faces",
        {
          preload(this: Phaser.Scene) {
            queueBossPage(this, o.boss);
          },
          create(this: Phaser.Scene) {
            scene = this;
            ready();
          },
          update: () => paint?.(),
        },
        true,
      ),
    ),
  );
  game.loop.sleep();
  const places = o.cells.map((_, i) =>
      scene.add
        .graphics()
        .setPosition(
          i * APART + o.width / 2 - o.middle.x * o.zoom,
          o.height / 2 - o.middle.y * o.zoom,
        )
        .setScale(o.zoom),
    ),
    draw = (g: Phaser.GameObjects.Graphics, cell: FaceCell, late: number) => {
      const stance = {
        x: 0,
        y: 0,
        angle: ((90 - cell.turn) * Math.PI) / 180,
        time: (cell.time ?? 0.6) - late,
        phase: 1 as const,
        gilded: false,
        ascendant: false,
      };
      g.clear();
      if (o.twin === undefined) actor.show(g, stance, cell.cue);
      else
        paintVectorTwin(g, {
          ...TWIN_AT_REST,
          ...stance,
          twin: o.twin,
          clock: stance.time,
          ...cell.cue,
        });
    };
  for (let n = SETTLE; n >= 0; n--) {
    game.loop.frame++;
    paint = () => places.forEach((g, i) => draw(g, o.cells[i], n * STEP));
    game.step((1 + (SETTLE - n) * STEP) * 1000, STEP * 1000);
  }
  paint = undefined;
  const grid = document.createElement("canvas");
  grid.width = o.columns * o.width;
  grid.height = Math.ceil(o.cells.length / o.columns) * o.height;
  const ctx = canvas2d(grid, "a boss's faces");
  for (const i of o.cells.keys()) {
    scene.cameras.main.setScroll(i * APART, 0);
    game.step(2000 + i, 0);
    ctx.drawImage(
      game.canvas,
      (i % o.columns) * o.width,
      Math.floor(i / o.columns) * o.height,
    );
  }
  game.destroy(true);
  return grid.toDataURL();
}
