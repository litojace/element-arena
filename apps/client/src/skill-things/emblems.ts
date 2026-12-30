/**
 * A champion on a tile is a sign, never its drawing: one plain silhouette of
 * the animal it is (owner, 29 Dec: "tượng trưng tướng thôi cho tinh tế").
 * Each is built of round forms joined into one outline round (0, 0).
 */
import { lin } from "./paint";

/** A round form, `turn` degrees over. */
export const egg = (
  x: number,
  y: number,
  rx: number,
  ry: number,
  turn = 0,
): string => {
  const lean = (turn * Math.PI) / 180,
    [ax, ay] = [Math.cos(lean) * rx, Math.sin(lean) * rx].map((v) =>
      Number(v.toFixed(2)),
    );
  return `M${x - ax!} ${y - ay!}A${rx} ${ry} ${turn} 0 1 ${x + ax!} ${y + ay!}A${rx} ${ry} ${turn} 0 1 ${x - ax!} ${y - ay!}Z`;
};
/** The same form on both sides. */
export const pair = (x: number, y: number, rx: number, ry: number, turn = 0) =>
  egg(x, y, rx, ry, turn) + egg(-x, y, rx, ry, -turn);

/** Several forms as one silhouette: the outline first, then all of them. Every
 * form runs clockwise, or two of them would cut a hole where they cross. */
export function sign(forms: string, fill: string, edge: string, on = "") {
  return (
    `<path d="${forms}" fill="${edge}" stroke="${edge}" stroke-width="2.600" stroke-linejoin="round"/>` +
    `<path d="${forms}" fill="${fill}"/>` +
    on
  );
}

/** Astrabun: a rabbit in full leap to the right, ears and legs trailing. */
export const LEAPING_RABBIT =
  egg(-1.5, 3, 11.5, 6.6, -20) +
  egg(-9, 6, 6.6, 5.4, -20) +
  egg(-16.5, 11, 7.4, 2.4, -28) +
  egg(-13, 13.5, 7, 2.3, -44) +
  egg(12.5, 3.2, 7.4, 2.1, -8) +
  egg(11.5, 6.6, 6.8, 2, 16) +
  egg(10, -5.4, 6.6, 5.6, -8) +
  egg(15, -3.8, 2.8, 2.4) +
  egg(1.6, -13.6, 8.6, 2.5, 48) +
  egg(-1.4, -9.6, 8.6, 2.4, 24) +
  egg(-15.5, 0.5, 3, 2.8);
/** Astrabun sitting, as the moon has always shown its rabbit. */
export const SITTING_RABBIT =
  egg(-1, 8, 10, 8.5) +
  egg(3, -3.5, 6.8, 6) +
  egg(-1.5, -14, 2.3, 8, -10) +
  egg(5.5, -14, 2.3, 8, 12) +
  egg(-10.5, 11, 3, 2.8) +
  egg(6, 14.4, 5, 2.2);

/** Voltkit: a flying squirrel gliding, seen from above, its head up (-y). The
 * skin runs in one curve from wrist to ankle, the bushy tail streams behind. */
const GLIDING_SQUIRREL =
  "M0 -14C7 -14 10 -11 23 -11.500Q27 -11 25.500 -8C20 -1 18.500 6 19.500 13Q19.500 17 16 16C11 13 6 13 0 13C-6 13 -11 13 -16 16Q-19.500 17 -19.500 13C-18.500 6 -20 -1 -25.500 -8Q-27 -11 -23 -11.500C-10 -11 -7 -14 0 -14Z" +
  "M3 11C3 17 9.500 22 9 30C8.500 37 3 41 -4 44C-3 39 -8 36 -8 29C-8 22 -3 18 -3 11Z" +
  egg(0, -20, 7.4, 7.6) +
  pair(6, -26, 3, 3.3, 20);
export const glider = () =>
  sign(
    GLIDING_SQUIRREL,
    lin(["#fffbe8", "#fff0b0@45", "#ffd873"], [0, 0, 0.6, 1]),
    "#8a3f06",
  );
