/** Pyranda's bobble hat where nobody wears it: the same picture as on its head,
 *  from the front, with the shade it throws on what it lies on. */
import {
  rigAssets,
  rigKey,
} from "../../../../../apps/client/src/animation/assets";
import type { Picture } from "../../../engine/paint";
import { RIG_TALL } from "../../../engine/studio";
import type { Place } from "../../ep2/kitchen/lens";
import { SPARED } from "../../ep3/cast/roof-actors";
import { upright, type Thing } from "../../ep3/roof/placed-art";
import { lakeLooks } from "../cast/film-looks";

/** One rig unit in cm, and how far its wool draws in with no head in it. */
const UNIT = (100 / RIG_TALL) * 0.8;
/** Its cuff's lower edge, from its picture's foot, as a share of it. */
const CUFF_FOOT = 0.06;

/** In cm about the middle of its cuff's foot. */
export async function paintBobbleHat(): Promise<Picture> {
  const look = lakeLooks().pyranda;
  if (!look) throw new Error("Bobble hat: Pyranda has no costume");
  const name = rigKey("pyranda", "down", "flame"),
    worn = rigAssets("pyranda", look, ["down"]).find(({ key }) =>
      key.startsWith(name),
    );
  if (!worn) throw new Error(`Bobble hat: no picture ${name}`);
  const image = new Image();
  image.src = worn.url;
  await image.decode();
  const w = worn.width * UNIT,
    h = worn.height * UNIT,
    canvas = document.createElement("canvas"),
    dense = 9;
  [canvas.width, canvas.height] = [w * dense, h * dense].map(Math.round);
  canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
  return { canvas, x: -w / 2, y: -h * (1 - CUFF_FOOT), w, h };
}
/** `at` is where its cuff's foot is. */
export const hatLies =
  (hat: Picture) =>
  (at: Place, { turn = 0, layer = 3 } = {}): Thing =>
  (lens) => [upright(lens, hat, { ...{ at, turn, layer }, spared: SPARED })];
