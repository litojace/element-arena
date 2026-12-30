/** The lake with the cast on it, one picture at a time: every still and moving
 *  shot of episode 4 is drawn here. */
import type { CharacterId } from "@arena/shared";
import { FRAME } from "../../engine/camera";
import type { FaceTable } from "../../engine/faces";
import { loadFonts, type FontUrls } from "../../engine/fonts";
import { createLighting } from "../../engine/light";
import { newCanvas } from "../../engine/paint";
import { lands, type Lens, type Place } from "../ep2/kitchen/lens";
import { CM, type Lit } from "../ep2/kitchen/surfaces";
import { createRoofActors, type Actor } from "../ep3/cast/roof-actors";
import { standingBox, type StandingBox } from "../ep3/cast/standing-box";
import { BOX_SHADOW } from "../ep3/cast/the-box";
import { shadowUnder, type Thing } from "../ep3/roof/placed-art";
import { lakeLooks } from "./cast/film-looks";
import { paintRewrittenBox, type Rewriting } from "../../props/box-rewritten";
import { hazed } from "./lake/fog";
import type { Lake, OnTheLake } from "./lake/lake";

export interface LakeShown extends Omit<OnTheLake, "on" | "carried"> {
  lens: Lens;
  actors: readonly Actor[];
  things?: readonly Thing[];
  /** Where the box stands, if nobody has a paw on it. */
  box?: StandingBox;
  /** How far its number has gone down by one. (Of a stage that `rewrites`.) */
  rewriting?: Rewriting;
  /** How much of that box the fog has taken, 0 to 1. */
  boxInFog?: number;
  lights?: readonly Lit[];
  /** All goes dark but round that light, `k` from 0 to 1. */
  onlyLight?: { at: Place; k: number };
}
function drawOnlyLight(
  c: CanvasRenderingContext2D,
  lens: Lens,
  { at, k }: NonNullable<LakeShown["onlyLight"]>,
) {
  if (k <= 0) return;
  const { x, y } = lands(lens, at),
    dark = c.createRadialGradient(x, y, 30, x, y, 260);
  dark.addColorStop(0, "rgba(4,7,22,0)");
  dark.addColorStop(1, `rgba(4,7,22,${k})`);
  c.fillStyle = dark;
  c.fillRect(0, 0, FRAME.width, FRAME.height);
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
    rewrites = false,
    plain = false,
  }: {
    lake: Lake;
    number: number;
    faces?: FaceTable;
    /** Its number goes down by one while we look. */
    rewrites?: boolean;
    /** In their fur alone, to see what the clothes hide. */
    plain?: boolean;
  },
) {
  await loadFonts(fonts);
  const looks = plain ? {} : lakeLooks(),
    actors = await createRoofActors(cast, faces, number, looks, lake.hour.rim),
    lighting = createLighting();
  actors.studio.figures.bareNecks(plain);
  const rewritten = rewrites
    ? await paintRewrittenBox(number, number - 1)
    : undefined;
  const boxNow = (rewriting?: Rewriting) => {
    if (!rewriting) return actors.box;
    if (!rewritten)
      throw new Error(`Lake stage: this one doesn't rewrite its ${number}`);
    return rewritten(rewriting);
  };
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
        rewriting,
        boxInFog = 0,
        lights = [],
        onlyLight,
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
          ...(box
            ? [inFog(standingBox(boxNow(rewriting), box), boxInFog)]
            : []),
        ].flatMap((it) => it(lens)),
        carried: [...carried, ...lights],
      });
      if (onlyLight) drawOnlyLight(c, lens, onlyLight);
      return { canvas, c };
    },
  };
}
