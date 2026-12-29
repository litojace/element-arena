/**
 * A champion on a tile is a sign, never its drawing: one plain silhouette of
 * the animal it is (owner, 29 Dec: "tượng trưng tướng thôi cho tinh tế").
 * Each is built of round forms joined into one outline round (0, 0).
 */
import { lin, stroke } from "./paint";

/** A round form, `turn` degrees over. */
const egg = (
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
const pair = (x: number, y: number, rx: number, ry: number, turn = 0) =>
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

/** The skin between its paws, stretched square by the air. */
const MEMBRANE =
  "M6 -8Q15 -8 27 -13Q24 -2 19 11Q10 5 0 9Q-10 5 -19 11Q-24 -2 -27 -13Q-15 -8 -6 -8Z";
/** Its flat, bushy tail, streaming behind. */
const TAIL = "M3 6Q3 13 6.5 17Q8 24 1 27Q-6 24 -3.5 17Q-5 13 -2.5 6Z";
/** Voltkit: a flying squirrel on the air, its four paws spread. */
export const glider = () =>
  sign(
    TAIL +
      MEMBRANE +
      pair(26.5, -13, 2.6, 2) +
      pair(18.8, 11, 2.2, 2.4) +
      egg(0, 0, 5.6, 11) +
      pair(4.6, -18, 2.3, 2.8, 24) +
      egg(0, -13, 5.8, 5.4),
    lin(["#fffdf0", "#fff0b0@45", "#ffcf5c"], [0, 0, 0, 1]),
    "#8a3f06",
    // The edge of the skin against the body, and its eyes.
    stroke(
      "M7 -5Q14 -4 20 -8M7 3Q12 1 16 4M-7 -5Q-14 -4 -20 -8M-7 3Q-12 1 -16 4",
      "#e09a2c",
      1.1,
    ) +
      `<g fill="#4a230a"><circle cx="-2.400" cy="-13.500" r="1.100"/><circle cx="2.400" cy="-13.500" r="1.100"/></g>`,
  );
