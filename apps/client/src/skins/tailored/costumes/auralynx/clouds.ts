import {
  group,
  line,
  type SpinePoint,
} from "../../../../champion-redesign/kit";
import { sewn, type Drape } from "../../drape";
import { CLOUD } from "./cloth";

/**
 * Small clouds (vân mây) embroidered blue on blue: two curls that meet, a tail
 * drawn out behind them, as on the hems of old gowns. Seen near by; at battle
 * size they sink into the cloth.
 */
const cloud = () =>
  line(
    "M-7.4 2.2Q-3 3 0 2.2Q3.4 3 5.4 1.2Q7 -1 5 -2.2Q3 -2.8 2.8 -1Q3.2 .2 4.2 -.4M2.4 -2.2Q1.4 -4.6 -1 -4Q-3.2 -3 -2.4 -1Q-1.2 .4 -.2 -.8Q0 -1.8 -.9 -1.8M-3 -1.6Q-5 -2.2 -5.4 -.4",
    CLOUD,
    0.95,
    0.8,
  );
/** Round the hem: where (-1 to 1), how far down, and how big. */
const HEM: readonly (readonly [round: number, down: number, size: number])[] = [
  [-0.58, 155.6, 0.92],
  [-0.24, 156.4, 0.78],
  [0.08, 155.4, 0.92],
  [0.42, 156.2, 0.84],
];
export const hemClouds = (on: Drape) =>
  HEM.map(([u, v, size]) => sewn(cloud(), on.spot(u, v), size)).join("");

/** How far down the arm's eleven places the cuff's cloud lies. */
const BY_CUFF = 7;
/** One on each sleeve, just above the cuff. */
export const cuffCloud = (spots: readonly SpinePoint[]) => {
  const { x, y, dx, dy } = spots[BY_CUFF],
    turn = (Math.atan2(dy, dx) * 180) / Math.PI - 90;
  return group(
    cloud(),
    `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(1)}) scale(.9)`,
  );
};
