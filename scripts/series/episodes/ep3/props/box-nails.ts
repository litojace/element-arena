/** Nails of the box's lid that something of iron calls: each comes up out of the
 *  lid's near edge and leans to where it is called. For a box on a head. */
import { BOX } from "../../../props/box-size";
import type { DrawsOn } from "../cast/roof-actors";
import { onTheCrown, spotOnCrowned, type BoxOnHead } from "../cast/the-box";

/** Along the lid from its middle, in the box's own units, and so far in from
 *  its near edge. */
const AT = [-41, -14, 13, 40] as const,
  IN = 5;
/** All of it that comes out, how far it then leans, in radians, and its head. */
const LONG = 9,
  LEANS = 0.5,
  HEAD = { wide: 3.1, high: 1.35 } as const;
const COLORS = { ink: "#3b2415", iron: "#9aa0ad", shine: "#dfe4ee" } as const;
export const NAILS = AT.length;

/** With the pen where it comes out of the wood. */
function drawNail(c: CanvasRenderingContext2D, out: number) {
  const up = -LONG * out;
  c.rotate(LEANS * out);
  c.lineCap = "butt";
  for (const [color, wide] of [
    [COLORS.ink, 3.2],
    [COLORS.iron, 1.9],
    [COLORS.shine, 0.6],
  ] as const) {
    c.strokeStyle = color;
    c.lineWidth = wide;
    c.beginPath();
    c.moveTo(0, 0.6);
    c.lineTo(0, up);
    c.stroke();
  }
  c.beginPath();
  c.ellipse(0, up, HEAD.wide, HEAD.high, 0, 0, 7);
  c.fillStyle = COLORS.iron;
  c.fill();
  c.strokeStyle = COLORS.ink;
  c.lineWidth = 0.9;
  c.stroke();
}
/** `outs`: how far each is out, 0 to 1, from the left. */
export const nailsOut =
  (held: BoxOnHead, outs: readonly number[]): DrawsOn =>
  ({ c, studio, p }) =>
    onTheCrown(c, studio, p, held, () => {
      const at = spotOnCrowned(studio.figures.facing(p.id), held);
      AT.forEach((x, i) => {
        const out = outs[i] ?? 0;
        if (out <= 0) return;
        const [right, down] = at([x, BOX.tall + BOX.lid, IN - BOX.deep / 2]);
        c.save();
        c.translate(right, down);
        drawNail(c, out);
        c.restore();
      });
    });
