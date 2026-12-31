import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";

/** A monarch butterfly's colors. */
export const ORANGE = "#ff8a1e",
  AMBER = "#ffc04a",
  RUST = "#c94a0a",
  NIGHT = "#23151c",
  SPOT = "#fff6e4";
const UPPER = "M1 0Q4 -10 14 -12Q18 -9 14 -3Q9 2 1 2Z",
  LOWER = "M1 1Q9 1 12 6Q11 12 6 12Q2 8 1 1Z";
/** One, seen from above, its wings open, some 34 across. */
export const monarch = (size = 1) => {
  const half =
    path(LOWER, ORANGE, ` stroke="${NIGHT}" stroke-width="2.4"`) +
    line("M2 3Q7 6 7.6 11M2 2Q8 4 11 7", NIGHT, 1) +
    path(UPPER, ORANGE, ` stroke="${NIGHT}" stroke-width="2.6"`) +
    flat("M12 -11.4Q17 -9 13.6 -4Q12 -8 9 -9.6Z", NIGHT) +
    line("M2 1Q8 -4 12 -8M2 1.6Q8 0 13 -4", NIGHT, 1.1) +
    dot(13, -8.6, 0.9, 0.9, SPOT) +
    dot(11, -10.4, 0.7, 0.7, SPOT);
  return group(
    half +
      group(half, "scale(-1 1)") +
      line("M0 -5V8", NIGHT, 3) +
      line("M0 -5Q-2 -9 -4.6 -10M0 -5Q2 -9 4.6 -10", NIGHT, 1.1),
    `scale(${size})`,
  );
};
