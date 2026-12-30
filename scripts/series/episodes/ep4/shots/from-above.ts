/** Shot 32: straight down on the lid, small, and the wide dark shape under it.
 *  Nobody in the picture, so it is painted in the picture's own pixels. */
import { css } from "../../../../../apps/client/src/lobby-dens/paint-kit";
import { FRAME } from "../../../engine/camera";
import { newCanvas } from "../../../engine/paint";
import { SPARED } from "../../ep3/cast/roof-actors";
import { boxPicture } from "../../ep3/cast/the-box";
import { drawShapeFromAbove } from "../cast/ink-under-ice";
import { paintGround } from "../lake/ground";
import type { PaintedShot } from "./shot";

/** Pixels a champion's height. */
const UNIT = 330;
/** The dark middle, where the ice is black. */
const OVER = { x: 21.4, y: 0.4 } as const;
/** To the right and a little up: all of it is on its way there. */
const WAY = -14;
const BOX = { x: 700, y: 800, turn: 24 } as const;
/** A hand behind: its head's middle, on the same way. */
const BEHIND = 105;
const WATER = ["#477fa8", "#285680"] as const;

const wayBack = (far: number) => {
  const a = (WAY * Math.PI) / 180;
  return { x: BOX.x - Math.cos(a) * far, y: BOX.y - Math.sin(a) * far };
};
function drawScratches(c: CanvasRenderingContext2D) {
  c.save();
  c.translate(BOX.x, BOX.y);
  c.rotate((WAY * Math.PI) / 180);
  for (const [y, long] of [
    [-84, 420],
    [70, 520],
    [92, 300],
  ] as const) {
    const g = c.createLinearGradient(-long, 0, 0, 0);
    g.addColorStop(0, "rgba(220,240,255,0)");
    g.addColorStop(1, "rgba(220,240,255,.5)");
    c.strokeStyle = g;
    c.lineWidth = 2.4;
    c.beginPath();
    c.moveTo(-long, y);
    c.lineTo(-20, y);
    c.stroke();
  }
  c.restore();
}
/** All that is drawn on `c` so far, by this light. */
function darkened(c: CanvasRenderingContext2D, light: readonly number[]) {
  c.save();
  c.globalCompositeOperation = "multiply";
  c.fillStyle = css([light[0] * 255, light[1] * 255, light[2] * 255]);
  c.fillRect(0, 0, FRAME.width, FRAME.height);
  c.restore();
}

export const FROM_ABOVE: PaintedShot = {
  shot: 32,
  paints({ c, box, hour }) {
    const water = c.createLinearGradient(0, 0, FRAME.width, FRAME.height);
    water.addColorStop(0, WATER[0]);
    water.addColorStop(1, WATER[1]);
    c.fillStyle = water;
    c.fillRect(0, 0, FRAME.width, FRAME.height);
    drawShapeFromAbove(c, [0.75, 0.8, 1], {
      ...{ ...wayBack(BEHIND), r: 150, turn: WAY },
    });
    const half = [FRAME.width / UNIT / 2, FRAME.height / UNIT / 2],
      ice = paintGround({
        across: [OVER.x - half[0], OVER.x + half[0]],
        deep: [OVER.y - half[1], OVER.y + half[1]],
        dense: UNIT / 100,
      });
    c.drawImage(ice, 0, 0, FRAME.width, FRAME.height);
    drawScratches(c);
    darkened(
      c,
      hour.light.map((it) => Math.min(1, it * 1.5)),
    );
    const shade = c.createRadialGradient(
      BOX.x - 8,
      BOX.y + 14,
      40,
      BOX.x - 8,
      BOX.y + 14,
      160,
    );
    shade.addColorStop(0, "rgba(4,8,22,.75)");
    shade.addColorStop(1, "rgba(4,8,22,0)");
    c.fillStyle = shade;
    c.fillRect(0, 0, FRAME.width, FRAME.height);
    drawLid();

    function drawLid() {
      const art = boxPicture(box, {
          view: { above: 90, turn: BOX.turn, far: 900 },
        }),
        on = newCanvas(art.canvas.width, art.canvas.height),
        k = UNIT / 100;
      on.c.drawImage(art.canvas, 0, 0);
      const { share, by } = SPARED;
      on.c.globalCompositeOperation = "multiply";
      on.c.fillStyle = css(
        [0, 1, 2].map(
          (i) => 255 * Math.min(1, hour.light[i] * (1 - share) + by[i] * share),
        ) as [number, number, number],
      );
      on.c.fillRect(0, 0, on.canvas.width, on.canvas.height);
      on.c.globalCompositeOperation = "destination-in";
      on.c.drawImage(art.canvas, 0, 0);
      const middle = middleOf(art.canvas);
      c.drawImage(
        on.canvas,
        BOX.x - middle.x * art.w * k,
        BOX.y - middle.y * art.h * k,
        art.w * k,
        art.h * k,
      );
    }
  },
};
/** The middle of what is drawn there, as shares of its sides. */
function middleOf(canvas: HTMLCanvasElement) {
  const { width, height } = canvas,
    { data } = canvas.getContext("2d")!.getImageData(0, 0, width, height);
  let [x0, x1, y0, y1] = [width, 0, height, 0];
  for (let y = 0; y < height; y += 4)
    for (let x = 0; x < width; x += 4)
      if (data[(y * width + x) * 4 + 3] > 128) {
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
      }
  return { x: (x0 + x1) / 2 / width, y: (y0 + y1) / 2 / height };
}
