import {
  dot,
  flat,
  group,
  line,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";

/**
 * A Beijing swallow kite (shayan): silk on split bamboo, two long wings whose
 * tips turn up, a round-eyed head and a tail like open scissors.
 */
const SILK = { lit: "#ffffff", base: "#fff3dc", deep: "#d9b98a" },
  BLUE = "#2456b8",
  RED = "#e0402f",
  GREEN = "#2f9d6a";
const WING =
    "M4 -9Q22 -17 40 -14Q50 -13 52 -23Q58 -14 55 -4Q50 5 38 3Q22 0 6 7Z",
  TAIL = "M1 12Q9 20 12 34Q14 41 19 44Q8 46 3 36Q0 28 0 14Z";
/** A half and its mirror image: every pair of numbers is a point. */
const both = (d: string) =>
  d +
  d.replace(
    /(-?[\d.]+) (-?[\d.]+)/g,
    (_, x: string, y: string) => `${-Number(x)} ${y}`,
  );
export const swallowKite = (
  k: Kit,
  {
    at: [x, y],
    turn = 0,
    size = 1,
    wide = 1,
  }: { at: Pt; turn?: number; size?: number; wide?: number },
) =>
  group(
    k.form(both(TAIL), BLUE, line(both("M6 22Q10 32 12 40"), SILK.base, 1.7)) +
      k.form(
        both(WING),
        k.linear(
          "kitewing",
          [0, -16, 0, 6],
          [
            [0, SILK.lit],
            [0.6, SILK.base],
            [1, SILK.deep],
          ],
        ),
        flat(both("M40 -30L62 -30L62 10L46 10Q50 -6 40 -14Z"), BLUE) +
          line(both("M10 -3Q26 -8 44 -5"), RED, 2.4) +
          [18, 32]
            .flatMap((dx) => [dx, -dx])
            .map((dx) =>
              group(
                dot(0, 0, 3.6, 3.6, GREEN) + dot(0, 0, 1.8, 1.8, "#ffd257"),
                `translate(${dx} -7)`,
              ),
            )
            .join(""),
      ) +
      k.form(
        "M-7.6 -9Q-9 4 0 17Q9 4 7.6 -9Q0 -13 -7.6 -9Z",
        BLUE,
        flat("M-4.6 -5Q-5 4 0 12Q5 4 4.6 -5Q0 -8 -4.6 -5Z", SILK.base) +
          line("M-2.6 0Q0 2 2.6 0M-1.8 4.4Q0 6 1.8 4.4", RED, 1.5),
      ) +
      k.form(
        "M-8.4 -15A8.4 8 0 1 1 8.4 -15Q8 -8 0 -7.4Q-8 -8 -8.4 -15Z",
        BLUE,
        dot(-3.8, -15.6, 3, 3.2, "#ffffff") +
          dot(3.8, -15.6, 3, 3.2, "#ffffff") +
          dot(-3.4, -15.4, 1.5, 1.6, "#111320") +
          dot(3.4, -15.4, 1.5, 1.6, "#111320"),
      ) +
      path("M-2 -11.6L0 -8.6L2 -11.6Z", "#ffb43c", ' stroke-width="1.1"'),
    `translate(${x} ${y}) rotate(${turn}) scale(${(size * wide).toFixed(2)} ${size})`,
  );
