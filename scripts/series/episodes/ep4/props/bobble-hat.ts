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

/** How far its wool draws in with no head in it. */
const DRAWN_IN = 0.74;
/** One rig unit of it in cm. */
const UNIT = (100 / RIG_TALL) * DRAWN_IN;
/** How large it is drawn on Pyranda's head, against how it lies: a head from
 *  the side is narrower than one from the front. */
export const HAT_WORN = {
  side: 0.545 / DRAWN_IN,
  front: 1 / DRAWN_IN,
} as const;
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
const sized = ({ canvas, x, y, w, h }: Picture, big: number): Picture => ({
  ...{ canvas, x: x * big, y: y * big, w: w * big, h: h * big },
});
/** `at` is where its cuff's foot is; it is `big` times as large as it lies
 *  (on its way to a head or off one, HAT_WORN). */
export const hatLies =
  (hat: Picture) =>
  (at: Place, { turn = 0, layer = 3, big = 1 } = {}): Thing =>
  (lens) => [
    upright(lens, sized(hat, big), {
      ...{ at, turn, layer },
      spared: SPARED,
    }),
  ];
