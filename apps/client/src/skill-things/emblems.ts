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

/** Voltkit: a flying squirrel gliding, seen from above, its head up (-y): a
 * round head clear of the body, the skin drawn in between four paws, a bushy
 * tail streaming from a narrow root. */
const GLIDING_SQUIRREL =
  egg(0, -21, 10, 8.8) +
  pair(8, -28.5, 3.8, 4) +
  "M0 -12C9 -11 17 -11 26 -15C29 -13 29 -10.500 26 -8C20 -2 19 7 24 17C23.500 21 21 22.500 18 21C12 17.500 6 17 0 17C-6 17 -12 17.500 -18 21C-21 22.500 -23.500 21 -24 17C-19 7 -20 -2 -26 -8C-29 -10.500 -29 -13 -26 -15C-17 -11 -9 -11 0 -12Z" +
  pair(27, -12, 2.9, 2.8) +
  pair(21.5, 20, 2.9, 2.8) +
  "M2.600 15C2.400 20 10 24 10.500 32C11 41 3 47 -6 49C-4 45 -10.500 41 -10.500 33C-10.500 25 -2.800 20 -2.600 15Z";
export const glider = () =>
  sign(
    GLIDING_SQUIRREL,
    lin(["#fffbe8", "#fff0b0@45", "#ffd873"], [0, 0, 0.6, 1]),
    "#8a3f06",
  );
