/** The ink arm from its side, where it lies on the cupboards' top and goes
 *  round the edge: what is seen of it along the bench, where its painting on
 *  the top (ink-trails.ts) is a mere line. Straight on, it is edge-on. */
import { CABINETS, SHELF } from "../kitchen-map";
import { INK_LOOK } from "./ink-look";
import type { Pen } from "./materials";
import { CM, facingDoor, painted, type Surface } from "./surfaces";

/** How thick the arm is, in cm, and so far down before the edge its side is
 *  seen; and how far beside the arm's middle, in units. */
const THICK = 5,
  HANGS = 26,
  ASIDE = 0.03;

function paintSide(c: Pen, edge: number) {
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(edge - THICK, 0);
  c.bezierCurveTo(
    ...([edge + 0.5 * THICK, 0, edge + THICK, 0.6 * THICK] as const),
    ...([edge + 0.8 * THICK, 2.2 * THICK] as const),
  );
  c.quadraticCurveTo(
    ...([edge + 0.6 * THICK, 0.7 * (THICK + HANGS)] as const),
    ...([edge, THICK + HANGS] as const),
  );
  c.lineTo(edge, THICK);
  c.lineTo(0, THICK);
  c.fillStyle = INK_LOOK.body;
  c.fill();
  // (Wet along its top, as the rest of it.)
  c.beginPath();
  c.moveTo(0.35 * edge, 0.3 * THICK);
  c.lineTo(edge - THICK, 0.3 * THICK);
  c.quadraticCurveTo(
    ...([edge + 0.4 * THICK, 0.4 * THICK] as const),
    ...([edge + 0.45 * THICK, 2 * THICK] as const),
  );
  c.lineWidth = 0.6;
  c.lineCap = "round";
  c.strokeStyle = INK_LOOK.gloss;
  c.stroke();
}

/** Beside the arm at `x`, on the top from `wallY` to `edgeY`. */
export function inkShoulder(x: number, wallY: number, edgeY: number): Surface {
  const long = (edgeY - wallY) * CM,
    up = CABINETS.tall + SHELF.tall;
  return {
    art: painted(long + THICK, THICK + HANGS, 12, (c) => paintSide(c, long)),
    corners: facingDoor(
      x + ASIDE,
      // (Its picture goes from the wall to the edge.)
      [edgeY + THICK / CM, wallY],
      [up - HANGS / CM, up + THICK / CM],
    ),
  };
}
