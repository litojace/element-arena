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
    [4, -26, 10],
    [3, -38, 8.6],
    [2, -45, 5.2],
  ],
  turns: 6,
};
/** Where the badge comes from: up out of the dark at our right, from under the
 *  tank. */
const COMES = { x: 760, y: 520, turns: 1.4 } as const;
export interface Clink {
  /** 1 out of the picture, 0 on the tip. */
  away: number;
  /** How far the tail swings, in degrees, and the badge on it. */
  swings: number;
  rocks: number;
}
const AT_REST: Clink = { away: 0, swings: 0, rocks: 0 };
/** The tail swings about its foot, under the picture. */
const FOOT = { x: 430, y: 2300 } as const;
export const badgeOnTip =
  (badge: Picture, clink = AT_REST) =>
  (c: CanvasRenderingContext2D) => {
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
    const { away, swings, rocks } = clink,
      radians = Math.PI / 180;
    c.save();
    c.translate(FOOT.x, FOOT.y);
    c.rotate(swings * radians);
    c.translate(-FOOT.x, -FOOT.y);
    c.save();
    c.translate(500, 1560);
    c.scale(TAIL_SIZE, TAIL_SIZE);
    drawCoil(c, TAIL);
    c.restore();
    c.save();
    c.translate(560 + COMES.x * away, 700 + COMES.y * away);
    c.rotate(0.12 + rocks * radians + COMES.turns * away);
    c.scale(BADGE_SIZE, BADGE_SIZE);
    c.shadowColor = "rgba(30, 14, 40, 0.55)";
    c.shadowBlur = 34;
    c.shadowOffsetX = 14;
    c.shadowOffsetY = 26;
    put(c, badge);
    c.restore();
    c.restore();
  };
