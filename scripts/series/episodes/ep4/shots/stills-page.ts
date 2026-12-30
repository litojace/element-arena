/** In the page: the still of a shot. For draw-stills.mts. */
import { FRAME } from "../../../engine/camera";
import { loadFonts, type FontUrls } from "../../../engine/fonts";
import { newCanvas } from "../../../engine/paint";
import { createStudio } from "../../../engine/studio";
import { nameCard } from "../../ep3/scenery/name-card";
import { facesOf } from "../../ep3/shots/shot";
import type { Hour } from "../lake/hours";
import { createLake, type Lake } from "../lake/lake";
import { createLakeStage } from "../lake-stage";
import { createLakeProps } from "../props/lake-props";
import { LAKE_SHOTS, NAME_SHOT } from "./all";
import { hourIn, isPainted, keyOf, numberIn, type PaintedShot } from "./shot";

/** Painted once for all the shots a page draws. */
const lakes = new Map<Hour, Lake>();
function lakeAt(hour: Hour) {
  const lake = lakes.get(hour) ?? createLake(hour);
  lakes.set(hour, lake);
  return lake;
}
const jpeg = (canvas: HTMLCanvasElement) =>
  canvas.toDataURL("image/jpeg", 0.93);
export const stagedShots = () => [NAME_SHOT, ...LAKE_SHOTS.map(keyOf)].sort();
async function drawName(fonts: FontUrls) {
  await loadFonts(fonts);
  const card = nameCard(4),
    { canvas, c } = newCanvas(FRAME.width, FRAME.height);
  (await card.opens())(c, card.seconds * 0.8);
  return jpeg(canvas);
}
async function drawPainted(fonts: FontUrls, shot: PaintedShot) {
  await loadFonts(fonts);
  const { canvas, c } = newCanvas(FRAME.width, FRAME.height),
    studio = await createStudio([]);
  shot.paints({
    ...{ c, hour: hourIn(shot) },
    box: await studio.box(numberIn(shot)),
  });
  return jpeg(canvas);
}
export async function drawStill(
  fonts: FontUrls,
  key: string,
  { plain = false } = {},
) {
  if (key === NAME_SHOT) return drawName(fonts);
  const shot = LAKE_SHOTS.find((it) => keyOf(it) === key);
  if (!shot)
    throw new Error(`Shot ${key} is not staged: ${stagedShots().join(", ")}`);
  if (isPainted(shot)) return drawPainted(fonts, shot);
  const { who, ...rest } = shot.staged(await createLakeProps({ plain })),
    stage = await createLakeStage(
      fonts,
      who.map(({ id }) => id),
      {
        lake: lakeAt(hourIn(shot)),
        number: numberIn(shot),
        ...{ faces: facesOf(who), plain },
      },
    );
  stage.actors.settle(who);
  return jpeg(stage.picture({ ...rest, lens: shot.lens, actors: who }).canvas);
}
