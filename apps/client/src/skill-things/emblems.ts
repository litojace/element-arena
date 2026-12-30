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

/** Voltkit: a flying squirrel gliding, seen from behind, its head up (-y) and
 * sunk between the front paws, the skin a soft kite between four round paws, a
 * broad tail in line behind. */
const SQUIRREL_HEAD = egg(0, -17, 13.4, 11.4) + pair(9.6, -26.6, 4.4, 5, 24);
/** Its tail: broad from the root on, its tip curled to one side. */
const SQUIRREL_TAIL =
  "M7 13C12.500 20 15.500 28 13.500 37C11.500 46 4 52 -6 52C-3.500 49.500 -2.500 47.500 -3 45.500C-11 42 -14.500 34 -13 26C-12 20.500 -9.500 16.500 -7 13Z";
const GLIDING_SQUIRREL =
  SQUIRREL_HEAD +
  "M0 -14C9 -13 17 -13 25 -15.500C28.500 -13 28.500 -9 25.500 -6.500C21 0 20 6 22.500 12.500C22.500 17 19.500 19.500 16 18.300C11 17 5 17 0 17C-5 17 -11 17 -16 18.300C-19.500 19.500 -22.500 17 -22.500 12.500C-20 6 -21 0 -25.500 -6.500C-28.500 -9 -28.500 -13 -25 -15.500C-17 -13 -9 -13 0 -14Z" +
  pair(26, -11.5, 4.6, 4.2) +
  pair(19.8, 16, 4.4, 4.2) +
  SQUIRREL_TAIL;
export const glider = () =>
  sign(
    GLIDING_SQUIRREL,
    lin(["#fff3c2", "#ffe08a@45", "#ffcb5c"], [0, 0, 0.6, 1]),
    "#8a3f06",
    // Its back runs from the head to the tail, a tone over the skin.
    `<path d="${SQUIRREL_HEAD}${egg(0, 0, 9.5, 17)}${SQUIRREL_TAIL}" fill="#fff8dc"/>` +
      `<path d="M-6.500 -5.500Q0 -2.500 6.500 -5.500M-5.500 16.500Q0 14 5.500 16.500" fill="none" stroke="#e8a840" stroke-width="1.500" stroke-linecap="round"/>`,
  );
