/** In the page: Cindrake in each of its lines, or with the box, on the bench. For
 *  draw-lines.mts. */
import type { FaceTable } from "../../../engine/faces";
import { isStoryMood } from "../../../../../apps/client/src/art/story-faces";
import { newCanvas } from "../../../engine/paint";
import { FRAME } from "../../../engine/camera";
import { createLighting } from "../../../engine/light";
import { BENCH } from "../kitchen-map";
import { ALL_LIT, drawGlows, roomLight } from "../kitchen/evening";
import type { Lens, Place } from "../kitchen/lens";
import { paintKitchen } from "../kitchen/room";
import { createSurfaces } from "../kitchen/surfaces";
import { tailFaults } from "../../../engine/tail-faults";
import { createActors, type Actor } from "./actors";
import { CINDRAKE_WITH_THE_BOX } from "./cindrake-box-poses";
import { CINDRAKE_LINES, type LinePose } from "./cindrake-poses";

const AT = { x: 1.15, y: 1, up: BENCH.tall } as const;
const LENS: Lens = {
  ...{ eye: { x: 1.15, y: 11, up: 1.9 }, looks: "wall", focal: 6400 },
  middle: { x: 540, y: 330 },
};
/** Along the bench from the door, on whoever stands at `at`. */
const alongTheBench = ({ x, y }: Place): Lens => ({
  ...{ eye: { x: x + 9.9, y: y - 0.1, up: 1.9 }, looks: "oven", focal: 6400 },
  middle: LENS.middle,
});
export const SETS = {
  lines: CINDRAKE_LINES,
  box: CINDRAKE_WITH_THE_BOX,
} as const satisfies Record<string, readonly LinePose[]>;
/** Every face a set shows: what its rig must load. */
const facesIn = (set: readonly LinePose[]): FaceTable => ({
  cindrake: set.map(({ pose: { mood = "normal", gaze } }, from) => ({
    ...{ from, gaze },
    mood: isStoryMood(mood) ? mood : "normal",
  })),
});

export async function drawLines(which: keyof typeof SETS) {
  const set: readonly LinePose[] = SETS[which],
    actors = await createActors(["cindrake"], facesIn(set)),
    kitchen = await paintKitchen(),
    surfaces = createSurfaces(),
    lighting = createLighting();
  const faults: string[] = [];
  const drawn = set.map(({ shot, line, pose, from, at = AT }) => {
    const lens = from === "B" ? alongTheBench(at) : LENS,
      actor: Actor = { id: "cindrake", at, ...pose },
      { canvas, c } = newCanvas(FRAME.width, FRAME.height);
    actors.settle([actor]);
    const { tails } = actors.studio;
    tails!.drawn.length = 0;
    const cast = actors.stand([actor]);
    for (const it of tails!.drawn)
      faults.push(
        ...tailFaults(it.rest, it.chain, it.ground, [], it.lit).map(
          (fault) => `shot ${shot}: a tail is ${fault}`,
        ),
      );
    surfaces.lay(
      c,
      lens,
      kitchen.surfaces(lens, { ovenOpen: true, evening: ALL_LIT, cast }),
      roomLight(
        ALL_LIT,
        cast.flatMap(({ lights }) => lights),
      ),
    );
    drawGlows(c, lighting, lens, ALL_LIT);
    return { shot, line, url: canvas.toDataURL("image/jpeg", 0.94) };
  });
  return { drawn, faults };
}
