/** In the page: Cindrake in each of its lines, alone and on the bench. For
 *  draw-lines.mts. */
import type { FaceTable } from "../../../engine/faces";
import { isStoryMood } from "../../../../../apps/client/src/art/story-faces";
import { newCanvas } from "../../../engine/paint";
import { FRAME } from "../../../engine/camera";
import { createLighting } from "../../../engine/light";
import { BENCH } from "../kitchen-map";
import { ALL_LIT, drawGlows, roomLight } from "../kitchen/evening";
import type { Lens } from "../kitchen/lens";
import { paintKitchen } from "../kitchen/room";
import { createSurfaces } from "../kitchen/surfaces";
import { createActors, type Actor } from "./actors";
import { CINDRAKE_LINES } from "./cindrake-poses";

const AT = { x: 1.15, y: 1, up: BENCH.tall } as const;
const LENS: Lens = {
  ...{ eye: { x: 1.15, y: 11, up: 1.9 }, looks: "wall", focal: 6400 },
  middle: { x: 540, y: 330 },
};
/** Every face its lines show: what its rig must load. */
const FACES: FaceTable = {
  cindrake: CINDRAKE_LINES.map(({ pose: { mood = "normal", gaze } }, from) => ({
    ...{ from, gaze },
    mood: isStoryMood(mood) ? mood : "normal",
  })),
};

export async function drawLines() {
  const actors = await createActors(["cindrake"], FACES),
    kitchen = await paintKitchen(),
    surfaces = createSurfaces(),
    lighting = createLighting();
  return CINDRAKE_LINES.map(({ shot, line, pose }) => {
    const actor: Actor = { id: "cindrake", at: AT, ...pose },
      { canvas, c } = newCanvas(FRAME.width, FRAME.height);
    actors.settle([actor]);
    const cast = actors.stand([actor]);
    surfaces.lay(
      c,
      LENS,
      kitchen.surfaces(LENS, { ovenOpen: true, evening: ALL_LIT, cast }),
      roomLight(
        ALL_LIT,
        cast.flatMap(({ lights }) => lights),
      ),
    );
    drawGlows(c, lighting, LENS, ALL_LIT);
    return { shot, line, url: canvas.toDataURL("image/jpeg", 0.94) };
  });
}
