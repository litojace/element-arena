import { group, mirrored } from "../../../../champion-redesign/kit";
import { fromBehindToo } from "../../pair";
import type { Kit, TailoredLayer, TailorView } from "../../types";
import { cloud, peak, pine, type Peak } from "./landscape";

/**
 * Its shell is the mountain, whole again: peaks of porcelain with a river of
 * gold down the middle one. Pines take root on it at Stage II; at Stage III
 * the great peaks stand up behind it with the clouds round them. Side on, the
 * range goes on under the body: pulled in (Shell Up), it stands there alone.
 */
const RANGE: Record<"round" | "left", readonly Peak[]> = {
  round: [
    { x: 100, y: 166, tall: 94, half: 46, river: true },
    { x: 70, y: 166, tall: 56, half: 28 },
    { x: 130, y: 166, tall: 56, half: 28 },
  ],
  left: [
    { x: 105, y: 164, tall: 48, half: 22 },
    { x: 126, y: 164, tall: 66, half: 26 },
    { x: 146, y: 164, tall: 56, half: 24, river: true },
  ],
};
/** What stands beside the near range: from Stage II, and great at III. */
const SIDES: Record<"round" | "left", Record<2 | 3, readonly Peak[]>> = {
  round: {
    2: [{ x: 150, y: 162, tall: 82, half: 33 }],
    3: [
      { x: 162, y: 160, tall: 150, half: 38, river: true },
      { x: 140, y: 162, tall: 84, half: 28 },
    ],
  },
  left: {
    2: [{ x: 160, y: 162, tall: 84, half: 26 }],
    3: [
      { x: 164, y: 160, tall: 142, half: 34, river: true },
      { x: 144, y: 162, tall: 90, half: 28 },
    ],
  },
};
const range = (k: Kit, name: string, peaks: readonly Peak[]) =>
  peaks.map((one, i) => peak(k, `${name}${i}`, one)).join("");
/** One side of it, on the viewer's right. */
const side = (
  k: Kit,
  name: string,
  cut: "round" | "left",
  stage: number,
  planted = true,
) => {
  if (stage < 2) return "";
  const tree = (id: string, x: number, y: number, size: number) =>
    planted
      ? group(pine(k, `${name}${id}`), `translate(${x} ${y}) scale(${size})`)
      : "";
  const profile = cut === "left";
  return stage === 2
    ? range(k, `${name}s`, SIDES[cut][2]) +
        tree("p", profile ? 176 : 168, profile ? 112 : 108, 0.8) +
        cloud(k, `${name}d`, 160, 160, 24, -1)
    : range(k, `${name}s`, SIDES[cut][3]) +
        tree("p", 182, 108, 0.86) +
        cloud(k, `${name}c`, profile ? 178 : 176, 70, 17) +
        cloud(k, `${name}d`, profile ? 176 : 174, 158, 26, -1);
};
export const shell = ({ dir, stage }: TailorView): TailoredLayer => ({
  keep: "",
  over: (k) => {
    if (dir === "left")
      return (
        side(k, "n", "left", stage) +
        range(k, "r", RANGE.left) +
        cloud(k, "foot2", 100, 164, 18, -1) +
        cloud(k, "foot", 136, 163, 24)
      );
    return fromBehindToo(
      dir,
      side(k, "r", "round", stage) +
        // The pine it holds is on this side.
        mirrored(side(k, "l", "round", stage, false)) +
        range(k, "m", RANGE.round) +
        cloud(k, "foot", 78, 164, 22) +
        cloud(k, "foot2", 124, 165, 20, -1),
    );
  },
});
