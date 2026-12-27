import { alongSpine, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { Spine } from "../../../../champion-redesign/plush/materials";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { softGlow } from "../../grand-prix/props/soft-glow";
import type { TailoredLayer } from "../../types";

/** The crook's own bend (plush/duskveil.ts), a little wider than its wood. */
const BEND: Spine = [
  [152, 146, 4.6],
  [154, 137, 4.6],
  [157, 120, 4.6],
  [162.4, 102, 4.6],
  [171, 93, 4.6],
  [177.2, 92.8, 4.8],
  [179.6, 104, 4.8],
];
const ROOT: Record<"front" | "side", Spine> = {
  front: [
    [133, 161.6, 4.6],
    [146.4, 155, 4.6],
  ],
  side: [
    [115, 157.6, 4.6],
    [139, 157.4, 4.6],
  ],
};
const outline = (spine: Spine) => {
  const spots = alongSpine(spine, 18);
  const side = (way: 1 | -1) =>
    spots.map(({ x, y, half, dx, dy }): Pt => [
      x - dy * half * way,
      y + dx * half * way,
    ]);
  return `${smooth(side(1), false)}${smooth(side(-1).reverse(), false).replace("M", "L")}Z`;
};
/**
 * The lamp's ring, roof, glass and foot, without the light in the air. It runs
 * the same way round as the crook: the other way, the two would cut each other
 * out where they cross.
 */
const LAMP =
  "M174 95.5V100.8L169.2 108.4V110H171.4L170.2 124.9H168.2V130.4H189.8V124.9H187.8L186.6 110H188.8V108.4L184 100.8V95.5Z";
const WOOD_AND_IRON = {
  front: outline([...ROOT.front, ...BEND]) + LAMP,
  side: outline([...ROOT.side, ...BEND]) + LAMP,
};
/** Its own lantern, turned low: the flame on its hood is the brighter one. */
export const lampTurnedLow = (dir: RedesignView): TailoredLayer => ({
  keep: WOOD_AND_IRON[dir === "left" ? "side" : "front"],
  under: (k) => softGlow(k, "lamp", "#ffd98a", [179, 117, 17], 0.5),
});
