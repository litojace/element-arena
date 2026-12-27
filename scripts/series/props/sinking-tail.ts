/**
 * Pyranda's tail when the heart goes out of it: it sinks to the ground, and
 * the flame at its tip shrinks to a spark. Drawn with the game's own tail
 * shapes and colors (champion-redesign/plush/pyranda.ts), where the rig's
 * own would be: hide that one.
 */
import { CHAMPION_OUTLINE } from "../../../apps/client/src/art-outline";
import { mixHex } from "../../../apps/client/src/champion-markings";
import {
  alongSpine,
  bars,
  ribbon,
  ribbonEdge,
} from "../../../apps/client/src/champion-redesign/kit";
import { pyrandaPolished } from "../../../apps/client/src/champion-redesign/plush/pyranda";
import type { Placed } from "../engine/stage";
import { ART_IN_RIG, type Studio } from "../engine/studio";
import { mix } from "../engine/time";

const { light, mid, dark, glow } = pyrandaPolished.palette!;
const COAT = mixHex(mid, light, 0.36),
  WARM = mixHex(mid, glow, 0.1),
  DEEP = mixHex(mid, dark, 0.3);

type Point = readonly [x: number, y: number, half: number];
/** From its root to its tip, in art units about the root: as the rig holds
 *  it, and flat on the ground. */
const HELD: readonly Point[] = [
  [0, -3, 8],
  [22, 2.5, 13.5],
  [43, -4, 19],
  [57, -24, 19],
  [59, -44, 14],
  [62, -60, 5],
];
const SUNK: readonly Point[] = [
  [0, -3, 8],
  [20, 3, 13],
  [40, 5, 16.5],
  [58, 6, 16],
  [73, 7, 11],
  [85, 6, 5],
];
/** The flame about its foot, as `ember` in champion-redesign/pyranda.ts. */
const FLAME = new Path2D(
  "M0 6Q-10 3 -8 -6Q-7 -11 -3 -13Q-3 -9 0 -9Q-2 -17 4 -22Q4 -15 8 -9Q12 2 0 6Z",
);
const HEART = new Path2D("M.6 3Q-5 0 -3 -5Q0 -4 2 -10Q7 -1 .6 3Z");
const SPARK = 0.42;

/** Behind whoever stands at `p`, `sinks` of the way down. */
export function drawSinkingTail(
  c: CanvasRenderingContext2D,
  studio: Studio,
  p: Placed,
  sinks: number,
) {
  const spine = HELD.map(
    (held, i) =>
      held.map((v, axis) => mix(v, SUNK[i][axis], sinks)) as unknown as Point,
  );
  const s = studio.sizeOf(p),
    root = studio.figures.joint(p.id, "tail"),
    [tipX, tipY] = spine[spine.length - 1];
  c.save();
  c.translate(p.x + root.x * s, p.y + root.y * s);
  c.rotate(root.turn);
  c.scale(s * ART_IN_RIG, s * ART_IN_RIG);
  c.lineCap = c.lineJoin = "round";
  const body = new Path2D(ribbon(spine));
  const coat = c.createRadialGradient(
    tipX - 2,
    tipY + 4,
    0,
    tipX - 2,
    tipY + 4,
    94,
  );
  // The light goes out of the fur with the flame.
  coat.addColorStop(0, mixHex("#fff6c9", COAT, sinks * 0.7));
  coat.addColorStop(0.16, mixHex(glow, COAT, sinks * 0.8));
  coat.addColorStop(0.4, mixHex(COAT, WARM, sinks * 0.5));
  coat.addColorStop(0.7, WARM);
  coat.addColorStop(1, DEEP);
  c.fillStyle = coat;
  c.fill(body);
  c.save();
  c.clip(body);
  c.strokeStyle = DEEP;
  c.globalAlpha = 0.3;
  c.lineWidth = 8;
  c.stroke(new Path2D(bars(alongSpine(spine, 3, [0.34, 0.72]), 0.5)));
  c.restore();
  c.strokeStyle = dark;
  c.lineWidth = CHAMPION_OUTLINE;
  c.stroke(new Path2D(ribbonEdge(spine, [0, 0])));
  const size = mix(1, SPARK, sinks);
  c.translate(tipX, tipY);
  c.rotate(-root.turn);
  c.scale(size, size);
  c.fillStyle = glow;
  c.lineWidth = 1.7 / size ** 0.5;
  c.fill(FLAME);
  c.stroke(FLAME);
  c.fillStyle = "#fffbe6";
  c.fill(HEART);
  c.restore();
}
