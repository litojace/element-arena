/** Their house from low down by the road on the morning after: the sky, the
 *  forest's edge, the great oak with its window. It is only ever seen soft,
 *  in water, or upside down. In frame pixels. */
import { cumulus } from "../../../apps/client/src/lobby-dens/scenery";
import {
  clamp01,
  css,
  fbm,
  grain,
  mix,
  rng,
} from "../../../apps/client/src/story/comic/scenery/paint/brush";
import { VALE } from "../../../apps/client/src/story/comic/scenery/paint/palette";
import { pineTree } from "../../../apps/client/src/story/comic/scenery/paint/vale-props";
import { skyDome } from "../../../apps/client/src/story/comic/scenery/paint/vale-sky";
import { newCanvas, type Picture } from "../engine/paint";
import { paintHouseFront } from "../props/house-front";

/** Where the house and the trees stand. */
export const FOOT = 1130;
const PAPER = { x: -70, y: -70, w: 1220, h: 1330 } as const;
/** The house, from its own units (props/house-front.ts). */
const HOUSE = { x: 150, foot: 1500, small: 0.62 } as const;

/** [x, y, half as wide, seed]: one stands over the trees, in the puddle. */
const CLOUDS = [
  [800, 560, 74, 937],
  [1010, 330, 60, 974],
] as const;

function paintMeadow(c: CanvasRenderingContext2D) {
  const top = FOOT - 34;
  c.beginPath();
  c.rect(PAPER.x, top, PAPER.w, PAPER.y + PAPER.h - top);
  grain(
    c,
    { x: PAPER.x, y: top, w: PAPER.w, h: PAPER.y + PAPER.h - top },
    2,
    (x, y): [number, number, number] =>
      mix(
        mix(VALE.grassLit, VALE.grassGreen, clamp01((y - top) / 90)),
        VALE.grassDeep,
        clamp01((fbm(x / 40, y / 7, 5, 3) - 0.42) * 1.6) * 0.7,
      ),
  );
}
export async function paintMorningView(): Promise<Picture> {
  const drawHouse = await paintHouseFront();
  const { canvas, c } = newCanvas(PAPER.w, PAPER.h);
  c.translate(-PAPER.x, -PAPER.y);
  c.save();
  c.translate(PAPER.x, PAPER.y);
  c.scale(0.6, 2.25);
  skyDome(c);
  c.restore();
  for (const [x, y, size, seed] of CLOUDS)
    cumulus(c, x, y, size, seed, {
      lit: VALE.cloudLit,
      shade: VALE.cloudShade,
      belly: VALE.cloudBelly,
    });
  const luck = rng(19);
  for (const { count, y, tall, far } of [
    { count: 26, y: FOOT - 30, tall: 150, far: 0.55 },
    { count: 13, y: FOOT - 12, tall: 260, far: 0.28 },
  ])
    for (let i = 0; i < count; i++)
      pineTree(
        c,
        PAPER.x + ((i + luck()) / count) * PAPER.w,
        y,
        tall * (0.75 + luck() * 0.5),
        500 + i,
        far,
      );
  paintMeadow(c);
  for (const [x, tall] of [
    [1050, 520],
    [905, 410],
  ])
    pineTree(c, x, FOOT + 16, tall, x, 0.06);
  c.save();
  c.translate(HOUSE.x, FOOT - HOUSE.foot * HOUSE.small);
  c.scale(HOUSE.small, HOUSE.small);
  drawHouse(c);
  c.restore();
  // The morning is still thin near the ground.
  const mist = c.createLinearGradient(0, FOOT - 330, 0, FOOT + 20);
  mist.addColorStop(0, css(VALE.sunGlow, 0));
  mist.addColorStop(1, css(VALE.sunGlow, 0.34));
  c.fillStyle = mist;
  c.fillRect(PAPER.x, FOOT - 330, PAPER.w, 360);
  return { canvas, ...PAPER };
}
