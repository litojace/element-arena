/**
 * The roof with the cast on it, one picture at a time: every still and moving
 * shot of episode 3 is drawn here.
 */
import type { CharacterId } from "@arena/shared";
import { FRAME } from "../../engine/camera";
import type { FaceTable } from "../../engine/faces";
import { loadFonts, type FontUrls } from "../../engine/fonts";
import { createLighting } from "../../engine/light";
import type { Looks } from "../../engine/looks";
import { newCanvas } from "../../engine/paint";
import type { Lens, Place } from "../ep2/kitchen/lens";
import type { Lit } from "../ep2/kitchen/surfaces";
import { createRoofActors, type Actor } from "./cast/roof-actors";
import { BOX_SHADOW, boxPicture } from "./cast/the-box";
import { createRoof } from "./roof/roof";
import type { RoofState } from "./roof/pieces";
import { onGround, type Ground } from "./roof/on-ground";
import type { Thing } from "./roof/placed-art";

/** Where it stands, and how it is turned and tipped there. */
export interface StandingBox extends Place {
  seen?: Parameters<typeof boxPicture>[1];
  /** All of its picture turned, in degrees, clockwise: in the air. */
  tilt?: number;
  layer?: number;
  /** In the elevator's cab, on its floor. */
  rides?: boolean;
}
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
  /** Without the rain's rings on the floor: for a check. */
  noRings?: boolean;
}
/** A moment in the rain; any will do. */
const RAIN_FROM = 3.2;

export async function createRoofStage(
  fonts: FontUrls,
  cast: readonly CharacterId[],
  faces?: FaceTable,
  number?: number,
  looks?: Looks,
) {
  await loadFonts(fonts);
  const actors = await createRoofActors(cast, faces, number, looks),
    roof = createRoof(),
    lighting = createLighting();
  const standingBox =
    (at: StandingBox): Thing =>
    (lens) =>
      onGround(lens, boxPicture(actors.box, at.seen ?? {}), {
        ...{ who: "box", at, turn: at.tilt, layer: at.layer, moves: true },
        ...{ floor: at.rides ? at.up : 0, shadow: BOX_SHADOW },
        lifted: at.rides ? 0 : Math.max(0, at.up),
      }).pieces;
  let rained = RAIN_FROM,
    grounds: Ground[] = [];
  return {
    actors,
    /** So many seconds have passed for the cast and the rain. */
    goesOn(seconds: number) {
      actors.goesOn(seconds);
      rained += seconds;
    },
    /** All that was on the floor in the picture drawn last. */
    grounds: () => grounds,
    /** All that stood on the roof in the picture drawn last, alone. */
    standing: () => roof.standing(),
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
        noRings,
      }: Shown,
      since = 0,
    ) {
      const { canvas, c } = newCanvas(FRAME.width, FRAME.height),
        { on, riding, carried } = actors.stand(seen, since),
        standing = [
          on,
          ...things,
          ...(box && !box.rides ? [standingBox(box)] : []),
        ].flatMap((it) => it(lens)),
        aboard = [
          ...riding(lens),
          ...(box?.rides ? standingBox(box)(lens) : []),
        ];
      grounds = [...standing, ...aboard].flatMap((it) => it.ground ?? []);
      roof.draw(c, lighting, lens, state, {
        on: standing,
        riding: aboard,
        carried: [...carried, ...lights],
        ...{ rained: rained + since, noRings },
      });
      before?.(c);
      return { canvas, c };
    },
  };
}
