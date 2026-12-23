// The story comics' guests (story/comic/cast): each cell one figure, played
// at 60 frames a second to its moment, as the comic's own rig game does.
import Phaser from "phaser";
import {
  GUESTS,
  type GuestId,
} from "../../../apps/client/src/story/comic/cast";
import {
  holdStill,
  type PoseOrder,
} from "../../../apps/client/src/story/comic/comic-actors";

/** Rig units a cell, across and down. */
const CELL = 200;

export type GuestCell = Pick<PoseOrder, "pose" | "at"> &
  Partial<PoseOrder> & { who: GuestId };

/** Rig units a cell: a guest and its move fit in it. */
const CELL = 200;

/** One guest a cell, `cols` across; resolves with its canvas, drawn. */
export async function comicGuests(cells: GuestCell[], cols: number, zoom = 1) {
  const makers = new Map(
    await Promise.all(
      [...new Set(cells.map((c) => c.who))].map(
        async (id) => [id, await GUESTS[id].prepare()] as const,
      ),
    ),
  );
  const rows = Math.ceil(cells.length / cols);
  let ready!: (scene: Phaser.Scene) => void;
  const started = new Promise<Phaser.Scene>((resolve) => (ready = resolve));
  const game = new Phaser.Game({
    type: Phaser.CANVAS,
    width: cols * CELL * zoom,
    height: rows * CELL * zoom,
    backgroundColor: "#6fae8a",
    banner: false,
    audio: { noAudio: true },
    scene: {
      create(this: Phaser.Scene) {
        ready(this);
      },
    },
  });
  const scene = await started;
  game.loop.sleep();
  scene.cameras.main.setZoom(zoom).setOrigin(0, 0).setScroll(0, 0);
  let last = 0;
  cells.forEach((cell, i) => {
    const x = ((i % cols) + 0.5) * CELL,
      y = (Math.floor(i / cols) + 0.7) * CELL;
    // Each figure's ground line.
    scene.add.rectangle(x, y, CELL * 0.9, 1, 0x2d4a3a).setDepth(-1);
    const rig = makers.get(cell.who)!(scene, i * 10);
    last = Math.max(
      last,
      holdStill(
        rig,
        { skin: null, facing: "down", shell: false, ...cell },
        x,
        y,
      ),
    );
  });
  game.step(last, 0);
  return game.canvas;
}
