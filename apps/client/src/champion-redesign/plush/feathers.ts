import { group, line, path } from "../kit";

/** What the birds are made of. */
/** One soft feather standing on (x, y), turned from upright. */
export const feather = (
  [x, y]: readonly [number, number],
  [half, length]: readonly [number, number],
  turn: number,
  fill: string,
  vane: string,
) =>
  group(
    path(
      `M${-half * 0.5} 4Q${-half * 1.25} ${-length * 0.5} ${-half * 0.3} ${-length * 0.92}Q0 ${-length * 1.04} ${half * 0.3} ${-length * 0.92}Q${half * 1.25} ${-length * 0.5} ${half * 0.5} 4Z`,
      fill,
    ) + line(`M0 0V${(-length * 0.74).toFixed(1)}`, vane, 1.8, 0.6),
    `translate(${x} ${y}) rotate(${turn})`,
  );
/** Three round toes; `tone` gives their color, shaded (.22) or lit (.08). */
export const talons = (tone: (mix: number) => string, x: number) =>
  [-6.6, 6.6, 0]
    .map((dx) =>
      path(
        `M${x + dx - 3.6} 170Q${x + dx - 4.6} 177.6 ${x + dx} 177.6Q${x + dx + 4.6} 177.6 ${x + dx + 3.6} 170Q${x + dx} 164 ${x + dx - 3.6} 170Z`,
        tone(dx ? 0.22 : 0.08),
        ' stroke-width="1.8"',
      ),
    )
    .join("");
