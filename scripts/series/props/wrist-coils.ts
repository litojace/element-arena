/** The two turns of copper Coilemur wears on each wrist, for an arm the film
 *  bends: as the game draws them (`cuff` in plush/coilemur.ts). */
import { mixHex } from "../../../apps/client/src/champion-markings";
import { coilemurPolished } from "../../../apps/client/src/champion-redesign/plush/coilemur";

const { accent, dark } = coilemurPolished.palette!;
/** Half as long as a turn is, how far each is off the middle, how far it bows. */
const TURN = { half: 7.4, off: 2.6, bows: 2 } as const;

/** Round an arm that points straight down, its middle at (0, 0), in the body's
 *  own art units. */
export function drawWristCoils(c: CanvasRenderingContext2D) {
  const { half, off, bows } = TURN;
  const turn = (y: number, color: string, wide: number, strong = 1) => {
    c.globalAlpha = strong;
    c.strokeStyle = color;
    c.lineWidth = wide;
    c.beginPath();
    c.moveTo(-half, y);
    c.quadraticCurveTo(0, y + bows, half, y);
    c.stroke();
  };
  c.save();
  c.lineCap = "round";
  // (Lines thinner by the champions' own share, as the game's are.)
  for (const [color, wide] of [
    [dark, 7],
    [accent, 4],
  ] as const)
    for (const y of [-off, off]) turn(y, color, wide);
  turn(-off - 0.6, mixHex(accent, "#ffe9c4", 0.5), 1.4, 0.9);
  c.restore();
}
