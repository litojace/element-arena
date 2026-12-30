/** The lake with the cast on it, one picture at a time: every still and moving
 *  shot of episode 4 is drawn here. */
import type { CharacterId } from "@arena/shared";
import { FRAME } from "../../engine/camera";
import type { FaceTable } from "../../engine/faces";
import { loadFonts, type FontUrls } from "../../engine/fonts";
import { createLighting } from "../../engine/light";
import { newCanvas } from "../../engine/paint";
import type { Lens } from "../ep2/kitchen/lens";
import { CM, type Lit } from "../ep2/kitchen/surfaces";
import { createRoofActors, type Actor } from "../ep3/cast/roof-actors";
import { standingBox, type StandingBox } from "../ep3/cast/standing-box";
import { BOX_SHADOW } from "../ep3/cast/the-box";
import { shadowUnder, type Thing } from "../ep3/roof/placed-art";
import { lakeLooks } from "./cast/film-looks";
import { hazed } from "./lake/fog";
import type { Lake, OnTheLake } from "./lake/lake";

export interface LakeShown extends Omit<OnTheLake, "on" | "carried"> {
  lens: Lens;
  actors: readonly Actor[];
  things?: readonly Thing[];
  /** Where the box stands, if nobody has a paw on it. */
  box?: StandingBox;
  /** How much of that box the fog has taken, 0 to 1. */
  boxInFog?: number;
  lights?: readonly Lit[];
}
/** Under a box that somebody holds over the ice, or has a paw on. */
const underItsBox =
  ({ at, box }: Actor): Thing =>
  (lens) =>
    box && !box.onHead && "x" in box
      ? [
          shadowUnder(
            lens,
            { x: at.x + box.x / CM, y: at.y, up: at.up + box.up / CM },
            BOX_SHADOW,
          ),
        ]
      : [];

export async function createLakeStage(
  fonts: FontUrls,
  cast: readonly CharacterId[],
  {
    lake,
    number,
    faces,
    plain = false,
  }: {
    lake: Lake;
    number: number;
    faces?: FaceTable;
    /** In their fur alone, to see what the clothes hide. */
    plain?: boolean;
  },
) {
  await loadFonts(fonts);
  const looks = plain ? {} : lakeLooks(),
    actors = await createRoofActors(cast, faces, number, looks, lake.hour.rim),
    lighting = createLighting();
  actors.studio.figures.bareNecks(plain);
  const inFog =
    (thing: Thing, k: number): Thing =>
    (lens) =>
      thing(lens).flatMap((it) => hazed(it, lake.hour.fog, k));
  return {
    actors,
    /** `since` seconds after the cast last settled or went on. */
    picture(
      {
        lens,
        actors: seen,
        things = [],
        box,
        boxInFog = 0,
        lights = [],
        ...shown
      }: LakeShown,
      since = 0,
    ) {
      const { canvas, c } = newCanvas(FRAME.width, FRAME.height),
        { on, carried } = actors.stand(seen, since);
      lake.draw(c, lighting, lens, {
        ...shown,
        on: [
          ...seen.map(underItsBox),
          on,
          ...things,
          ...(box ? [inFog(standingBox(actors.box, box), boxInFog)] : []),
        ].flatMap((it) => it(lens)),
        carried: [...carried, ...lights],
      });
      return { canvas, c };
    },
  };
}
