/**
 * The company's sign: one plank on two chains from the rafter, hung crooked,
 * its words painted by hand. It hangs down from (0, 0), between its hooks,
 * so it can swing.
 */
import { K, thinInk } from "../../../apps/client/src/lobby-dens/kit";
import { newCanvas, paintProp, put, type Picture } from "../engine/paint";
import { RAFTER } from "./furniture";

const DENSE = 8;
/** Where it hangs, and how far off level. */
export const SIGN = {
  x: 474,
  hook: RAFTER.foot,
  crooked: 0.085,
  /** Its lower edge, from its hook: what shakes loose falls from there. */
  edge: { x: -74, y: 60, wide: 148 },
} as const;
const HALF = 74,
  TOP = 22,
  FOOT = 56;

const chain = (x: number) =>
  [0, 6.4, 12.8, 19.2]
    .map(
      (y, i) =>
        `<ellipse cx="${x}" cy="${y}" rx="${i % 2 ? 1.6 : 2.9}" ry="4.2" fill="none" ${K} stroke-width="4.6"/><ellipse cx="${x}" cy="${y}" rx="${i % 2 ? 1.6 : 2.9}" ry="4.2" fill="none" stroke="#b9b2a4" stroke-width="2.2"/>`,
    )
    .join("");
/** Its lower edge, seen from below: how thick the plank is. */
const THICK = 5;
const art = `${chain(-52)}${chain(52)}
<path d="M${-HALF - 3} ${FOOT + 1}L-30 ${FOOT - 1}L30 ${FOOT + 2}L${HALF + 1} ${FOOT}L${HALF - 2} ${FOOT + THICK - 1}L30 ${FOOT + THICK + 1.4}L-30 ${FOOT + THICK - 1.4}L${-HALF} ${FOOT + THICK}Z" fill="#6f4826" ${K} stroke-width="3.4" stroke-linejoin="round"/>
<path d="M${-HALF} ${TOP + 2}L${-HALF + 8} ${TOP - 1}L40 ${TOP + 1}L${HALF - 3} ${TOP - 2}L${HALF + 3} ${TOP + 12}L${HALF - 4} ${TOP + 20}L${HALF + 1} ${FOOT}L30 ${FOOT + 2}L-30 ${FOOT - 1}L${-HALF - 3} ${FOOT + 1}L${-HALF + 3} ${TOP + 18}Z" fill="#b98552" ${K} stroke-width="4" stroke-linejoin="round"/>
<path d="M${-HALF + 8} ${TOP + 7}c40 3 90-3 134 1M${-HALF + 10} ${FOOT - 8}c50-4 80 3 128 0" fill="none" ${K} stroke-width="1.8" stroke-opacity=".4" stroke-linecap="round"/>
<circle cx="-52" cy="${TOP + 5}" r="2.6" fill="#8d8778" ${K} stroke-width="2"/><circle cx="52" cy="${TOP + 5}" r="2.6" fill="#8d8778" ${K} stroke-width="2"/>`;

export async function paintSign(): Promise<Picture> {
  const board = await paintProp("sign", thinInk(art), DENSE);
  const { canvas, c } = newCanvas(board.canvas.width, board.canvas.height);
  c.scale(canvas.width / board.w, canvas.height / board.h);
  c.translate(-board.x, -board.y);
  put(c, board);
  c.font = "19px Anton";
  c.textAlign = "center";
  c.letterSpacing = "0.8px";
  // Painted, not printed: a dark edge first, cream over it.
  c.lineJoin = "round";
  c.lineWidth = 3;
  c.strokeStyle = "#3a2214";
  c.strokeText("FAST DELIVERY", 0, 47);
  c.fillStyle = "#fff3dc";
  c.fillText("FAST DELIVERY", 0, 47);
  return { ...board, canvas };
}
