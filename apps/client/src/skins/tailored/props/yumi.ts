import { line, smooth, type Pt } from "../../../champion-redesign/kit";

/**
 * A yumi: the tall bow of kyūdō, laminated bamboo under lacquer. It is held a
 * third of the way up, so its upper limb is twice as long as the lower one,
 * and both tips turn away from the string.
 */
const WOOD = {
    ink: "#3b1c12",
    base: "#c98a45",
    lit: "#ffdca0",
    rattan: "#8d2f22",
  },
  GRIP = { base: "#5b3aa0", lit: "#b79af0" };
/** Where it is held, as a part of the way from the foot. */
export const YUMI_GRIP = 0.35;
/** How far each place stands off the straight line of the string. */
const CURVE: readonly (readonly [t: number, off: number])[] = [
  [0, 1],
  [0.05, 0.6],
  [0.2, 7.4],
  [YUMI_GRIP, 9],
  [0.55, 10.6],
  [0.78, 7.6],
  [0.95, 0.6],
  [1, 1],
];
/** `way`: the side the bow bends to, 1 the right of the line from foot to tip. */
export function yumi(foot: Pt, tip: Pt, way: 1 | -1) {
  const [dx, dy] = [tip[0] - foot[0], tip[1] - foot[1]],
    long = Math.hypot(dx, dy),
    // Straight off the string.
    [ox, oy] = [(-dy / long) * way, (dx / long) * way];
  const at = (t: number, off: number): Pt => [
    +(foot[0] + dx * t + ox * off).toFixed(1),
    +(foot[1] + dy * t + oy * off).toFixed(1),
  ];
  const limb = smooth(
      CURVE.map(([t, off]) => at(t, off)),
      false,
    ),
    lit = smooth(
      CURVE.slice(1, -1).map(([t, off]) => at(t, off + 1.1)),
      false,
    );
  const across = (t: number, off: number, wide: number) =>
    `M${at(t, off - wide).join(" ")}L${at(t, off + wide).join(" ")}`;
  const wound = [
      [0.13, 4.4],
      [0.24, 8],
      [0.27, 8.4],
      [0.46, 10.1],
      [0.49, 10.3],
      [0.7, 9.3],
      [0.87, 4],
    ] as const,
    grip = [0.3, YUMI_GRIP, 0.4].map((t, i) => at(t, [8.6, 9, 9.5][i]));
  const string = `M${at(0.03, 0.2).join(" ")}L${at(0.97, 0.2).join(" ")}`;
  return {
    /** Where the wing closes on it. */
    grip: at(YUMI_GRIP, 9),
    art:
      line(string, WOOD.ink, 2.2) +
      line(string, "#fffaf0", 1) +
      line(limb, WOOD.ink, 6.4) +
      line(limb, WOOD.base, 3.8) +
      line(lit, WOOD.lit, 1, 0.9) +
      line(
        wound.map(([t, off]) => across(t, off, 1.8)).join(""),
        WOOD.rattan,
        2.2,
      ) +
      line(smooth(grip, false), WOOD.ink, 7.6) +
      line(smooth(grip, false), GRIP.base, 5) +
      line(
        [0.31, 0.33, 0.35, 0.37, 0.39].map((t) => across(t, 9, 2.2)).join(""),
        GRIP.lit,
        0.9,
        0.8,
      ),
  };
}
