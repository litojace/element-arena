import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { flat, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import type { Drape } from "../../drape";
import { holding } from "../../holding";
import { onHoop } from "../../hua-yun/hooked-paw";
import { LONG } from "../../hua-yun/middle-jacket";
import { sash } from "../../hua-yun/sash";
import { HELD_OUT, sleevesPawOut } from "../../paw-out";
import type { SleevedArm } from "../../pair-of-sleeves";
import type { Kit, TailoredCostume, TailorView } from "../../types";
import { GOLD, LAPIS } from "../metal";
import { waterJar } from "../props/water-jar";
import { tunic } from "../tunic";
import { collared } from "../worn-collar";
import { CLAY, INK, PAW, SAND, STRIPE, TEAL } from "./cloth";
import { turban } from "./turban";

const { front, side } = ARM_POSES.coilemur;
/** The held-out arm, slim at the wrist: that hand hangs from the sleeve. */
const slim = ({ spine, wrist }: SleevedArm): SleevedArm => {
  const [x, y] = spine.at(-1)!;
  return { spine: [...spine.slice(0, -1), [x, y, 1.4]], wrist };
};
const sleeves = sleevesPawOut(
  {
    fabric: SAND,
    ink: INK,
    ease: [2.8, 4.2, 5.6],
    cuff: { fabric: TEAL, share: 0.2, line: GOLD.lit },
    // The stripes go on round the sleeve.
    worn: (spots) =>
      [2, 4, 6]
        .map((i) => {
          const { x, y, dx, dy, half } = spots[i];
          return line(
            `M${(x - dy * half).toFixed(1)} ${(y + dx * half).toFixed(1)}L${(x + dy * half).toFixed(1)} ${(y - dx * half).toFixed(1)}`,
            STRIPE,
            2.4,
          );
        })
        .join(""),
    bow: 3,
  },
  {
    front,
    side,
    long: 0.62,
    out: { front: slim(HELD_OUT.front), side: slim(HELD_OUT.side) },
  },
);
const HELD = {
  down: { hoop: [59.6, 141.7], wrist: [69.7, 133.3] },
  left: { hoop: [59.4, 142.4], wrist: [70.3, 133.4] },
} as const;
const arms = (view: TailorView) =>
  holding(
    sleeves(view),
    onHoop(view.armsDir, HELD, { fur: PAW }, (k, at) =>
      slungProp("water-jar", waterJar(k, at, INK, CLAY)),
    ),
  );
/** Woven in stripes from the neck to the feet. */
const stripes = (on: Drape) =>
  [-0.92, -0.62, -0.32, -0.02, 0.28, 0.58, 0.88]
    .map((u) => {
      const run = on.down(u, 110, 172, 8),
        d = `M${run.map((q) => q.map((v) => v.toFixed(1)).join(" ")).join("L")}`;
      return line(d, STRIPE, 4.4) + line(d, "#ffd08a", 0.9, 0.9);
    })
    .join("");
const robe = (dir: RedesignView) => (k: Kit) => {
  let cloth: Drape | undefined;
  const worn = tunic(k, dir, {
    cloth: SAND,
    ink: INK,
    cut: LONG,
    foot: 166,
    worn: (_, on) => {
      cloth = on;
      return (
        stripes(on) +
        flat(on.band(161, 176), TEAL.base) +
        line(on.level(161), TEAL.deep, 2.6) +
        line(on.level(160.8), GOLD.lit, 1.4)
      );
    },
  });
  return (
    worn +
    sash(k, cloth!, dir, {
      cloth: TEAL,
      from: 135.6,
      to: 144.4,
      tip: "#ffd08a",
    })
  );
};
/**
 * Coilemur "Dune Caravaneer": the guide of a desert caravan in a striped robe
 * and a wound cotton turban, a jar of cool water in its paw.
 */
export const COILEMUR: TailoredCostume = {
  overTail: { hem: [169, 171.5] },
  onShoulders: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...arms(view),
      ...collared(dir, robe(dir), {
        rows: [TEAL.base, "#fff3d6", LAPIS],
        drops: "#ff9a4a",
        ink: INK,
      }),
      head: { over: turban(dir) },
    };
  },
};
