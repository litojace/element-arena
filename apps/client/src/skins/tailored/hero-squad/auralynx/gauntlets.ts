import {
  alongSpine,
  group,
  line,
  type SpinePoint,
} from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { Spine } from "../../../../champion-redesign/plush/materials";
import { fabric } from "../../fabric";
import { shard, type Glassy } from "../../nova-vanguard/kit/crystal";
import { RAISED, type SleevedArm } from "../../pair-of-sleeves";
import { otherArm } from "../../sleeve";
import { softGlow } from "../../starlight-idol/props/soft-glow";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { sleevesOf } from "../props/suit";
import { INK, NAVY } from "./cloth";

export const GLASS: Glassy = {
  lit: "#ffffff",
  mid: "#a9e2ff",
  deep: "#7f7bd6",
};
const CRYSTAL = fabric("silk", "#a9e2ff", {
  light: "#ffffff",
  deep: "#6d6fce",
});
/** The facets cut in it, from the wrist up. */
const facets = ({ x, y, half, dx, dy }: SpinePoint) => {
  const at = (out: number, up: number) =>
    `${(x - dy * half * out - dx * up).toFixed(1)} ${(y + dx * half * out - dy * up).toFixed(1)}`;
  return (
    line(
      `M${at(-1, 9)}L${at(-0.3, 4)}L${at(0.4, 9)}L${at(1, 5)}M${at(-0.3, 4)}L${at(-0.5, -4)}M${at(0.4, 9)}L${at(0.2, 15)}`,
      CRYSTAL.deep,
      1.3,
      0.85,
    ) + line(`M${at(-0.7, 3)}L${at(-0.4, 0)}`, "#ffffff", 1.5)
  );
};
const sleeves = sleevesOf(
  "auralynx",
  {
    fabric: NAVY,
    ink: INK,
    ease: [2.6, 3, 4.4],
    crush: 0.3,
    cuff: { fabric: CRYSTAL, share: 0.4, line: "#ffffff", worn: facets },
  },
  0.76,
);
/** How far down the forearm each stands, its size, and how it leans out. */
type Crystal = readonly [
  down: number,
  wide: number,
  tall: number,
  turn: number,
];
const CRYSTALS: readonly Crystal[] = [
  [10, 3.6, 17, 82],
  [5, 5, 24, 50],
  [-3, 3.6, 16, 24],
];
interface Growth {
  arm: SleevedArm;
  way: 1 | -1;
  alight?: boolean;
  crystals?: readonly Crystal[];
}
/** Crystals grown out of the back of a forearm, away from the body. */
const grown =
  ({ arm, way, alight = false, crystals = CRYSTALS }: Growth) =>
  (k: Kit) => {
    const [{ x, y, half }] = alongSpine(arm.spine as Spine, 1, [0.5, 0.5]);
    const art = crystals
      .map(([down, wide, tall, turn]) =>
        group(
          shard(k, wide, tall, GLASS, 1.8),
          `translate(${x + way * half * 0.5} ${y + down}) rotate(${way * turn})`,
        ),
      )
      .join("");
    return alight
      ? softGlow(k, { at: [x + way * 14, y - 3], r: 21, color: "#c8f4ff" }, art)
      : art;
  };
/** Both arms, crystal to the elbow; only the striking one is alight. */
export const arms = (view: TailorView): TailoredLayers => {
  const { dir, arms: pose } = view,
    worn = sleeves(view),
    { front, side } = ARM_POSES.auralynx,
    up = pose === "raised";
  if (dir === "left") {
    const near = up ? RAISED.near : side;
    // The third would stand on the sleeve, seen from here.
    const crystals = CRYSTALS.slice(0, 2);
    return {
      ...worn,
      armR: {
        ...worn.armR,
        under: grown({ arm: near, way: 1, alight: true, crystals }),
      },
    };
  }
  const one = up ? RAISED.front : front;
  return {
    armR: { ...worn.armR, under: grown({ arm: one, way: 1, alight: true }) },
    armL: { ...worn.armL, under: grown({ arm: otherArm(one), way: -1 }) },
  };
};
