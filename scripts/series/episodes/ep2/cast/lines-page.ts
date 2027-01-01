/** In the page: one of the cast in each of its lines, in the kitchen. For
 *  draw-lines.mts. */
import type { FaceTable } from "../../../engine/faces";
import { isStoryMood } from "../../../../../apps/client/src/art/story-faces";
import { loadFonts, type FontUrls } from "../../../engine/fonts";
import { newCanvas } from "../../../engine/paint";
import { FRAME } from "../../../engine/camera";
import { createLighting } from "../../../engine/light";
import { BENCH, END_EYE } from "../kitchen-map";
import { ALL_LIT, drawGlows, roomLight } from "../kitchen/evening";
import type { Lens, Place } from "../kitchen/lens";
import { paintKitchen } from "../kitchen/room";
import { createSurfaces } from "../kitchen/surfaces";
import { tailFaults } from "../../../engine/tail-faults";
import { createActors, type Actor } from "./actors";
import { CINDRAKE_WITH_THE_BOX } from "./cindrake-box-poses";
import { CINDRAKE_LINES } from "./cindrake-poses";
import type { LinePose, LineSet } from "./line-pose";
import { MOSSLOTH_LINES } from "./mossloth-poses";
import { PYRANDA_LINES } from "./pyranda-poses";
import { VOLTKIT_LINES } from "./voltkit-poses";

const ON_BENCH = { x: 1.15, y: 1, up: BENCH.tall } as const;
const ON_FLOOR = { x: 1.15, y: 2.2, up: 0 } as const;
/** Where its feet are in the picture: room over it for a tall flame, or for a
 *  box on its head. */
const FEET = { x: 540, y: 1415 } as const;
const FROM_FRONT = { y: 11, up: 1.9, focal: 6400 } as const;
/** From the front, on whoever stands at `at`. */
function facingTheWall({ x, y, up }: Place): Lens {
  const { focal } = FROM_FRONT,
    eye = { x, y: FROM_FRONT.y, up: FROM_FRONT.up },
    below = ((eye.up - up) * focal) / (eye.y - y);
  return {
    ...{ eye, looks: "wall", focal },
    middle: { x: FEET.x, y: FEET.y - below },
  };
}
/** Along the bench from the door, as camera B sees whoever stands at `at`. */
function alongTheBench({ x, y, up }: Place): Lens {
  const focal = 7200,
    away = END_EYE.x - x;
  return {
    ...{ eye: END_EYE, looks: "oven", focal },
    middle: {
      x: FEET.x - ((END_EYE.y - y) * focal) / away,
      y: FEET.y - ((END_EYE.up - up) * focal) / away,
    },
  };
}
export const SETS = {
  lines: { who: "cindrake", poses: CINDRAKE_LINES },
  box: { who: "cindrake", poses: CINDRAKE_WITH_THE_BOX },
  mossloth: { who: "mossloth", poses: MOSSLOTH_LINES },
  pyranda: { who: "pyranda", poses: PYRANDA_LINES },
  voltkit: { who: "voltkit", poses: VOLTKIT_LINES },
} as const satisfies Record<string, LineSet>;
/** Every face a set shows: what its rig must load. */
const facesIn = ({ who, poses }: LineSet): FaceTable => ({
  [who]: poses.map(({ pose: { mood = "normal", gaze } }: LinePose, from) => ({
    ...{ from, gaze },
    mood: isStoryMood(mood) ? mood : "normal",
  })),
});

export async function drawLines(
  fonts: FontUrls,
  which: keyof typeof SETS,
  /** Without what hangs round a neck: is every arm's root right under it? */
  bareNecks = false,
) {
  await loadFonts(fonts);
  if (!(which in SETS))
    throw new Error(
      `No set of poses "${which}": one of ${Object.keys(SETS).join(", ")}`,
    );
  const set: LineSet = SETS[which],
    { who } = set,
    standsAt = who === "cindrake" ? ON_BENCH : ON_FLOOR,
    actors = await createActors([who], facesIn(set)),
    kitchen = await paintKitchen(),
    surfaces = createSurfaces(),
    lighting = createLighting();
  actors.studio.figures.bareNecks(bareNecks);
  const faults: string[] = [];
  const drawn = set.poses.map(({ shot, line, pose, from, at = standsAt }) => {
    const lens = from === "B" ? alongTheBench(at) : facingTheWall(at),
      actor: Actor = { id: who, at, ...pose },
      { canvas, c } = newCanvas(FRAME.width, FRAME.height);
    actors.settle([actor]);
    const { tails } = actors.studio;
    tails!.drawn.length = 0;
    const cast = actors.stand([actor], 0, lens);
    for (const it of tails!.drawn)
      faults.push(
        ...tailFaults(it.rest, it.chain, it.ground, [], it.lit).map(
          (fault) => `shot ${shot}: a tail is ${fault}`,
        ),
      );
    faults.push(
      ...[...actors.lostHolds([actor]), ...actors.scarvesWrong([actor])].map(
        (fault) => `shot ${shot}: ${fault}`,
      ),
    );
    surfaces.lay(
      c,
      lens,
      kitchen.surfaces(lens, {
        ovenOpen: from === "B" ? 0 : 1,
        evening: ALL_LIT,
        cast,
      }),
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
