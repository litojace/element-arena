/**
 * The roof with the cast on it, one picture at a time: every still and moving
 * shot of episode 3 is drawn here.
 */
import type { CharacterId } from "@arena/shared";
import { FRAME } from "../../engine/camera";
import type { FaceTable } from "../../engine/faces";
import { loadFonts, type FontUrls } from "../../engine/fonts";
import { createLighting } from "../../engine/light";
import { newCanvas } from "../../engine/paint";
import type { Lens } from "../ep2/kitchen/lens";
import type { Lit } from "../ep2/kitchen/surfaces";
import { createRoofActors, type Actor } from "./cast/roof-actors";
import { standingBox, type StandingBox } from "./cast/standing-box";
import { drawRain } from "./roof/rain";
import { createRoof } from "./roof/roof";
import type { RoofState } from "./roof/pieces";
import type { Thing } from "./roof/placed-art";

export interface Shown {
  lens: Lens;
  state: RoofState;
  actors: readonly Actor[];
  things?: readonly Thing[];
  /** Where the box stands, if nobody has it. */
  box?: StandingBox;
  /** Light that comes from things. */
  lights?: readonly Lit[];
  /** What stands between us and the roof with its rain: a room we are in. */
  before?: (c: CanvasRenderingContext2D) => void;
}
/** A moment in the rain; any will do. */
const RAIN_FROM = 3.2;

export async function createRoofStage(
  fonts: FontUrls,
  cast: readonly CharacterId[],
  faces?: FaceTable,
  number?: number,
) {
  await loadFonts(fonts);
  const actors = await createRoofActors(cast, faces, number),
    roof = createRoof(),
    lighting = createLighting();
  let rained = RAIN_FROM;
  return {
    actors,
    /** So many seconds have passed for the cast and the rain. */
    goesOn(seconds: number) {
      actors.goesOn(seconds);
      rained += seconds;
    },
    /** `since` seconds after it last settled or went on. */
    picture(
      {
        lens,
        state,
        actors: seen,
        things = [],
        lights = [],
        box,
        before,
      }: Shown,
      since = 0,
    ) {
      const { canvas, c } = newCanvas(FRAME.width, FRAME.height),
        { on, riding, carried } = actors.stand(seen, since);
      roof.draw(c, lighting, lens, state, {
        on: [
          on,
          ...things,
          ...(box && !box.rides ? [standingBox(actors.box, box)] : []),
        ].flatMap((it) => it(lens)),
        riding: [
          ...riding(lens),
          ...(box?.rides ? standingBox(actors.box, box)(lens) : []),
        ],
        carried: [...carried, ...lights],
      });
      drawRain(c, lens, rained + since, state.night.rain);
      before?.(c);
      return { canvas, c };
    },
  };
}
