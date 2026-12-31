import { dot, flat, line } from "../../../champion-redesign/kit";
import type { HeldTouch } from "../../../champion-redesign/registry";

// What a costume of Pyranda's adds to the chestnut it hugs. The chestnut has
// its middle at (x, y), its shine on the upper left and its pale foot from
// y + 1 down. From the front the paws leave x - 5 to x + 5 in sight: a touch
// lies on the brown there, and leaves enough of it to read as the chestnut.

/** Two drops of rain on the shell. */
export const rainDrops: HeldTouch = (x, y) =>
  (
    [
      [2, -3.8, 1.7],
      [-2.2, 0.8, 1.4],
    ] as const
  )
    .map(
      ([dx, dy, r]) =>
        dot(x + dx, y + dy + 0.4, r + 0.5, r + 0.7, "#2f6f9e") +
        dot(x + dx, y + dy, r, r + 0.3, "#bdeaff") +
        dot(x + dx - r * 0.3, y + dy - r * 0.4, r * 0.4, r * 0.4, "#ffffff"),
    )
    .join("");

/** The new moon, mirrored in its gloss. */
export const crescentShine: HeldTouch = (x, y) =>
  flat(
    `M${x + 1.2} ${y - 6.8}Q${x + 5.4} ${y - 5} ${x + 4.4} ${y - 1.4}Q${x + 2.4} ${y + 0.8} ${x - 0.6} ${y - 1}Q${x + 3.2} ${y - 2.4} ${x + 1.2} ${y - 6.8}Z`,
    "#fff0c2",
  );

/** A four-pointed star where the light catches it. */
export const starShine: HeldTouch = (x, y) => {
  const cx = x + 1.4,
    cy = y - 2.4;
  return flat(
    `M${cx} ${cy - 4.4}Q${cx + 0.7} ${cy - 0.7} ${cx + 4} ${cy}Q${cx + 0.7} ${cy + 0.7} ${cx} ${cy + 4}Q${cx - 0.7} ${cy + 0.7} ${cx - 4} ${cy}Q${cx - 0.7} ${cy - 0.7} ${cx} ${cy - 4.4}Z`,
    "#f2f5ff",
  );
};

/** A comet painted on it, as pilots paint their planes. */
export const paintedComet: HeldTouch = (x, y) =>
  line(
    `M${x} ${y - 2.8}Q${x - 3} ${y - 1.6} ${x - 5.4} ${y + 1.4}M${x + 1.4} ${y - 0.8}Q${x - 0.8} ${y + 0.4} ${x - 2.4} ${y + 2.8}`,
    "#ffc23c",
    1.5,
  ) +
  dot(x + 2, y - 3, 2.9, 2.9, "#ffc23c") +
  dot(x + 1.8, y - 3.2, 1.5, 1.6, "#fff8c8");
