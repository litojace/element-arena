import type { BodyPaint } from "../../../pets/pet-bodies";
import { deep, f, lit, stroke } from "../../kit";
import type { LookDraw, SkinLook } from "../look";
import { onDome, overDome } from "./dome";

/** Which way each tile of the maze turns. */
const TURNS = [
  "0110100",
  "1011001",
  "0100110",
  "1101011",
  "0010100",
  "1011010",
];
const TILE = 9.4;
/** The folds of a brain coral: quarter turns that always meet. */
const MAZE = TURNS.map((row, j) =>
  [...row]
    .map((turned, i) => {
      const [x, y, h] = [17 + i * TILE, 24 + j * TILE, TILE / 2];
      const arc = (ax: number, ay: number, bx: number, by: number, s: 0 | 1) =>
        `M${f(x + ax)} ${f(y + ay)}A${h} ${h} 0 0 ${s} ${f(x + bx)} ${f(y + by)}`;
      return turned === "1"
        ? arc(h, 0, 0, h, 1) + arc(TILE, h, h, TILE, 0)
        : arc(h, 0, TILE, h, 0) + arc(0, h, h, TILE, 1);
    })
    .join(""),
).join("");
/** A sea fan, branching from its foot at (0, 0). */
const FAN =
  "M0 2V-8M0 -2C-8 -6 -13 -11 -15 -18M0 -2C8 -6 13 -11 15 -18M0 -8C-4 -13 -6 -18 -6 -25M0 -8C4 -13 6 -18 6 -25M-9 -8.4C-9 -14 -11 -19 -12 -23M9 -8.4C9 -14 11 -19 12 -23M-4.4 -15Q-1 -19 0 -26M4.4 -15Q3 -19 0 -21M-12.4 -13Q-17 -14 -19 -13M12.4 -13Q17 -14 19 -13";
const fan = (p: BodyPaint) =>
  stroke(FAN, p.line, 5.4) +
  stroke(FAN, p.c.accent, 2.7) +
  stroke(
    "M-1 -1V-7M-1 -9C-4.6 -14 -6.4 -18 -6.6 -23",
    lit(p.c.accent, 0.7),
    1,
    0.9,
  );

/** Coral: a brain coral's maze over the shell, a sea fan on its crest. */
const draw: LookDraw = (p, view) => ({
  body: {
    shell: {
      dome: deep(p.c.accent),
      smooth: true,
      on: overDome(
        view,
        stroke(MAZE, lit(p.c.accent, 0.42), 5.6) +
          stroke(MAZE, lit(p.c.body, 0.5), 1.8, 0.85),
      ),
      rim: lit(p.c.trim, 0.2),
    },
  },
  behind: { body: onDome(view, fan(p), 50, 31, { size: 0.76 }) },
});
export const coral: SkinLook = { draw };
