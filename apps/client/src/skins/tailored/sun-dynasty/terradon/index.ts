import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { line, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { holding } from "../../holding";
import { onStick } from "../../hua-yun/held-out";
import { HIP, sideOf } from "../../hua-yun/middle-jacket";
import type {
  Kit,
  TailoredCostume,
  TailoredLayers,
  TailorView,
} from "../../types";
import { courtArms } from "../arms";
import { headCloth } from "../head-cloth";
import { kilt } from "../kilt";
import { CARNELIAN, GOLD, LAPIS, TURQUOISE } from "../metal";
import { mallet } from "../props/mallet";
import { obelisk } from "../props/obelisk";
import { collared } from "../worn-collar";
import { BLUE, GRANITE, INK, LEATHER, PAW, STRIPED, WOOD } from "./cloth";

const { front, side } = ARM_POSES.terradon;
const bareArms = courtArms({ paw: PAW, front, side });
const HELD = {
  down: {
    top: [42, 133],
    foot: [62, 167],
    paw: [54.6, 154],
    wrist: [61, 140],
    back: 1,
  },
  left: {
    top: [40, 137],
    foot: [63, 168],
    paw: [54.6, 156],
    wrist: [64, 141],
    back: 1,
  },
} as const;
/** A leather guard round the wrist that swings the mallet. */
const GUARD: Record<RedesignView, string> = {
  down: "M54.6 140.6L66.4 145.4",
  left: "M56.6 140.8L68.6 145.6",
  up: "M145.4 140.6L133.6 145.4",
};
const guard = (dir: RedesignView) =>
  `<g stroke-linecap="butt">${[
    [INK, 9.6, 0],
    [LEATHER.base, 6, 0],
    [LEATHER.deep, 1.2, 1.9],
    [LEATHER.light, 1.1, -1.8],
  ]
    .map(
      ([color, wide, down]) =>
        `<path d="${GUARD[dir]}" fill="none" stroke="${color}" stroke-width="${wide}" transform="translate(0 ${down})"/>`,
    )
    .join("")}</g>`;
const guarded = (view: TailorView): TailoredLayers => {
  const bare = bareArms(view),
    held = view.armsDir === "up" ? "armR" : "armL",
    arm = bare[held];
  return {
    ...bare,
    [held]: {
      ...arm,
      over: (k: Kit) => (arm?.over?.(k) ?? "") + guard(view.armsDir),
    },
  };
};
const arms = (view: TailorView) =>
  holding(
    guarded(view),
    onStick(view.armsDir, HELD, PAW, (k, { top, foot }) =>
      slungProp("mallet", mallet(k, { top, foot, ink: INK, wood: WOOD })),
    ),
  );
/** Two leather straps crossed over the chest, a ring where they meet. */
const harness = (dir: RedesignView) => {
  if (dir === "up") return "";
  const on = HIP.on[sideOf(dir)],
    strap = (from: number, to: number, bow: number) => {
      const a = on.spot(from, 112),
        m = on.spot((from + to) / 2, 128 + bow),
        b = on.spot(to, 143);
      return `M${a.x.toFixed(1)} ${a.y.toFixed(1)}Q${m.x.toFixed(1)} ${m.y.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
    },
    runs = strap(-0.86, 0.7, 2) + strap(0.86, -0.7, 2),
    { x, y } = on.spot(0, 129.4);
  return (
    line(runs, INK, 8) +
    line(runs, LEATHER.base, 5.2) +
    line(runs, LEATHER.light, 1, 0.8) +
    `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="${GOLD.base}" stroke="${INK}" stroke-width="1.8"/>` +
    `<circle cx="${(x - 0.8).toFixed(1)}" cy="${(y - 0.9).toFixed(1)}" r="1.3" fill="${GOLD.lit}"/>`
  );
};
const clothes = (dir: RedesignView) => (k: Kit) =>
  harness(dir) +
  kilt(k, dir, {
    belt: LEATHER,
    edge: BLUE,
    apron: { cloth: LEATHER },
  });
/** The stone it carries home, roped upright on its shell. */
const LOAD: Partial<
  Record<RedesignView, { foot: Pt; lean: number; ropes: string }>
> = {
  up: {
    foot: [100, 157],
    lean: 0,
    ropes: "M56 125Q100 133 144 125M55 144Q100 152 145 144",
  },
  left: {
    foot: [148, 156],
    lean: 5,
    ropes: "M120 126Q148 134 168 127M118 145Q148 152 167 143",
  },
};
const load = (dir: RedesignView): TailoredLayers => {
  const at = LOAD[dir];
  return at
    ? {
        wings: {
          over: (k) =>
            slungProp(
              "obelisk",
              obelisk(k, { ...at, tall: 52, stone: GRANITE }) +
                line(at.ropes, INK, 5) +
                line(at.ropes, "#e9cf9a", 2.8) +
                `<path d="${at.ropes}" fill="none" stroke="#9c7440" stroke-width="2.4" stroke-dasharray="1.2 2.6"/>`,
            ),
        },
      }
    : {};
};
/**
 * Terradon "Obelisk Builder": a mason of the great works in a leather harness
 * and kilt, a striped kerchief and a wooden mallet, a small obelisk roped on
 * its shell.
 */
export const TERRADON: TailoredCostume = {
  onShoulders: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...arms(view),
      ...load(dir),
      ...collared(dir, clothes(dir), {
        rows: [LAPIS, TURQUOISE, "#fff3d6"],
        drops: CARNELIAN,
        ink: INK,
      }),
      head: {
        over: (k) =>
          headCloth(k, dir, { cloth: STRIPED, stripe: BLUE, ink: INK }),
      },
    };
  },
};
