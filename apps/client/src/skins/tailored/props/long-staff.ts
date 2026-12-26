import { line, type Pt } from "../../../champion-redesign/kit";

/** The long staff (côn): one straight pole of polished wood, its grip bound. */
const WOOD = { ink: "#4b2a14", base: "#b9783a", lit: "#eec07c" },
  BINDING = { base: "#d8302c", deep: "#8d1420" };
const at = ([ax, ay]: Pt, [bx, by]: Pt, t: number) =>
  `${(ax + (bx - ax) * t).toFixed(1)} ${(ay + (by - ay) * t).toFixed(1)}`;

/** `grip`: where the paw closes on it, as a part of the way from the foot. */
export function longStaff(foot: Pt, tip: Pt, grip: number) {
  const run = (a: number, b: number) =>
    `M${at(foot, tip, a)}L${at(foot, tip, b)}`;
  const long = Math.hypot(tip[0] - foot[0], tip[1] - foot[1]),
    // Straight across the staff.
    [ax, ay] = [
      ((foot[1] - tip[1]) / long) * 2.2,
      ((tip[0] - foot[0]) / long) * 2.2,
    ].map((n) => +n.toFixed(1));
  const turns = Array.from({ length: 5 }, (_, i) => grip - 0.09 + i * 0.045);
  return (
    line(run(0, 1), WOOD.ink, 7.6) +
    line(run(0, 1), WOOD.base, 4.4) +
    line(run(0.01, 0.99), WOOD.lit, 1.2, 0.9) +
    // A brass cap at each end.
    line(run(0, 0.045), "#f2c14a", 4.6) +
    line(run(0.955, 1), "#f2c14a", 4.6) +
    line(run(grip - 0.12, grip + 0.12), WOOD.ink, 8.4) +
    line(run(grip - 0.12, grip + 0.12), BINDING.base, 5.4) +
    line(
      turns
        .map((t) => `M${at(foot, tip, t)}m${-ax} ${-ay}l${2 * ax} ${2 * ay}`)
        .join(""),
      BINDING.deep,
      1.1,
    )
  );
}
