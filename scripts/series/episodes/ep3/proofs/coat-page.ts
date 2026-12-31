/**
 * In the page: a raincoat of the film on whoever wears it, close: a picture of
 * each pose of coat-poses.ts, or a few seconds of one. For draw-coat.mts and
 * film-coat.mts.
 */
import type { FaceTable } from "../../../engine/faces";
import type { FontUrls } from "../../../engine/fonts";
import { newCanvas } from "../../../engine/paint";
import { withLife } from "../clips/lives";
import { withPaces } from "../clips/paces";
import { NEON_NIGHT } from "../roof/night";
import type { Ground } from "../roof/on-ground";
import { facing } from "../roof/views";
import { createRoofStage } from "../roof-stage";
import { ALL_SHUT } from "../shots/shot";
import { AT, MOVES, POSES, type Told } from "./coat-poses";
import type { Move, Wearer } from "./coat-wearers";

/** All the looks they have. */
const facesOf = (who: Wearer): FaceTable => ({
  [who]: [
    { from: 0, mood: "normal" },
    { from: 0, mood: "hurt" },
    { from: 0, mood: "surprised" },
  ],
});
const LOOK = {
  lens: facing(0, 1.6, { horizon: 260, y: AT.y }),
  state: { ...ALL_SHUT, night: NEON_NIGHT, openSide: true },
};
/** Of the whole picture: around the figure. */
const CROP = { y: 960, high: 900 } as const;

type Stage = Awaited<ReturnType<typeof createRoofStage>>;
/** One for all of them: each holds many large sheets. */
const stageForAll = (fonts: FontUrls, who: Wearer, bare = false) =>
  createRoofStage(fonts, [who], facesOf(who), undefined, bare ? {} : undefined);
/** One pose by itself: it comes to rest there before its first picture. */
function openPose(stage: Stage, told: Told, lens = LOOK.lens) {
  const tails = stage.actors.studio.tails!;
  const living = (t: number) =>
    withPaces(
      (at) =>
        at === t
          ? withLife(
              (then) => [told(then)],
              t,
              (id, side) => tails.ownBends(id, side),
            )
          : [told(at)],
      t,
    );
  let last: number | undefined;
  return (t: number) => {
    const actors = living(t),
      since = t - (last ?? t);
    if (last === undefined) stage.actors.settle(actors);
    last = t;
    const { canvas: whole } = stage.picture({ ...LOOK, lens, actors }, since);
    stage.goesOn(since);
    const { canvas, c } = newCanvas(1080, CROP.high);
    c.drawImage(whole, 0, -CROP.y);
    return canvas.toDataURL("image/jpeg", 0.92);
  };
}
/** `bare`: without coat and hat, to see how the body itself is. */
export async function drawCoats(fonts: FontUrls, who: Wearer, bare = false) {
  const stage = await stageForAll(fonts, who, bare);
  return Object.entries(POSES[who]).map(([name, [pose, at]]) => ({
    name,
    url: openPose(stage, pose(who))(at),
  }));
}
/** Its lowest edge is this near the floor, in heights (clips/check-ground.mts):
 *  soles are drawn a little under the line a figure stands on. */
const NEAR_FLOOR = [-0.06, 0.005] as const;
const offFloor = ({ who, sole, floor }: Ground) =>
  sole - floor < NEAR_FLOOR[0] || sole - floor > NEAR_FLOOR[1]
    ? [`${who}: ${(sole - floor).toFixed(3)} over the floor`]
    : [];
const WIDE = facing(0, 2.1, { horizon: 420, y: AT.y });
export async function openCoat(
  fonts: FontUrls,
  { who, move, bare = false }: { who: Wearer; move: Move; bare?: boolean },
) {
  const stage = await stageForAll(fonts, who, bare),
    { pose, seconds } = MOVES[move],
    draw = openPose(stage, pose(who), WIDE);
  return {
    seconds,
    frame(t: number) {
      const url = draw(t);
      return { url, faults: stage.grounds().flatMap(offFloor) };
    },
  };
}
