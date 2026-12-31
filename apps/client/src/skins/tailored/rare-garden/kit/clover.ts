import { dot, group, line, path } from "../../../../champion-redesign/kit";

/** A clover's flower: a white ball of small petals, blushing at its foot. */
export const cloverFlower = (ink: string) =>
  dot(0, 0, 8.4, 8, ink) +
  dot(0, 0, 7, 6.6, "#fff7f2") +
  dot(0, 2.6, 5.6, 3.6, "#ffc4d4") +
  line(
    "M-4.6 -1Q-4 -4 -2.4 -4.6M0 -5.8V-2.4M4.6 -1Q4 -4 2.4 -4.6M-3 2.6Q-2.4 0 -1.4 -.4M3 2.6Q2.4 0 1.4 -.4",
    "#e59ab4",
    1.2,
    0.9,
  );
/** A clover's leaf: `count` hearts round one point, each with its pale mark. */
export const cloverLeaf = (ink: string, green: string, count = 3) =>
  Array.from({ length: count }, (_, i) =>
    group(
      path(
        "M0 0Q-7.4 -3 -6.4 -8.4Q-4.4 -12.4 0 -9.4Q4.4 -12.4 6.4 -8.4Q7.4 -3 0 0Z",
        green,
        ` stroke="${ink}" stroke-width="1.7" stroke-linejoin="round"`,
      ) + line("M-4 -5.6Q0 -8 4 -5.6", "#d9f7b8", 1.3, 0.9),
      `rotate(${(360 / count) * i})`,
    ),
  ).join("");
