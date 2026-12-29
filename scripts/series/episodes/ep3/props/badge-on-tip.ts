/** Shot 56: the staff badge on the tip of the tail, filling the picture; the
 *  morning behind it is out of focus. In frame pixels. */
import { FRAME } from "../../../engine/camera";
import { put, type Picture } from "../../../engine/paint";
import { drawCoil, type CoilTail } from "./coil-tail";

/** Pixels one of the tail's art units, and one of the badge's cm. */
const TAIL_SIZE = 23,
  BADGE_SIZE = 29,
  SOFT = 16;
/** Up into the picture from below, its tip bowed over. */
const TAIL: CoilTail = {
  spine: [
    [-4, 34, 10],
    [2, 14, 10],
    [4, -10, 10],
    [4, -28, 10],
    [2, -44, 9.6],
  ],
  turns: 6,
};
export const badgeOnTip = (badge: Picture) => (c: CanvasRenderingContext2D) => {
  const { width, height } = FRAME;
  c.save();
  c.filter = `blur(${SOFT}px)`;
  // (A little larger, so that no soft edge comes into the picture.)
  c.drawImage(
    c.canvas,
    -SOFT * 2,
    -SOFT * 2,
    width + SOFT * 4,
    height + SOFT * 4,
  );
  c.restore();
  c.save();
  c.translate(500, 1560);
  c.scale(TAIL_SIZE, TAIL_SIZE);
  drawCoil(c, TAIL);
  c.restore();
  c.save();
  c.translate(560, 700);
  c.rotate(0.12);
  c.scale(BADGE_SIZE, BADGE_SIZE);
  c.shadowColor = "rgba(30, 14, 40, 0.55)";
  c.shadowBlur = 34;
  c.shadowOffsetX = 14;
  c.shadowOffsetY = 26;
  put(c, badge);
  c.restore();
};
