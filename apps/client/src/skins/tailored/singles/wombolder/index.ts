import {
  dot,
  flat,
  group,
  line,
  smooth,
} from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT } from "../../alma-mexicana/garment";
import { neckKerchief } from "../../alma-mexicana/props/paliacate";
import { strawHat } from "../../alma-mexicana/props/straw-hat";
import type { Drape } from "../../drape";
import { clothFill, fabric } from "../../fabric";
import { stitches } from "../../folds";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import { onPalm } from "../../stars-stripes/props/on-palm";
import { frontOf } from "../../stars-stripes/props/open-vest";
import { seatOf, trousersOf } from "../../trousers";
import type { Kit, TailoredCostume, TailoredLayers } from "../../types";
import { pawFur } from "../props/paw-fur";
import { pan } from "./pan";

const INK = "#2e2012";
const SHIRT_CLOTH = fabric("cotton", "#f2e6cc", {
    light: "#fffaf0",
    deep: "#ae946e",
  }),
  DENIM = fabric("cotton", "#5f7488", { light: "#aebfce", deep: "#354352" }),
  STRAP = fabric("cotton", "#8a4526", { light: "#d18a5c", deep: "#4c2212" }),
  FELT = fabric("cotton", "#a5703e", { light: "#e2b27c", deep: "#5f3a1c" }),
  SCARF = fabric("cotton", "#d9402f", { light: "#ff9a80", deep: "#871d18" });

const { front, side } = ARM_POSES.wombolder;
/** Rolled up past the elbow, the roll as wide as the arm. */
const sleeves = sleevesPawOut(
  {
    fabric: SHIRT_CLOTH,
    ink: INK,
    ease: [3, 3.8, 4.2],
    cuff: { fabric: SHIRT_CLOTH, share: 0.34, line: SHIRT_CLOTH.deep },
  },
  { front, side, long: 0.42 },
);
/** Its own belt and pouch come off with its fur, below the shirt. */
const OWN_BELT_OFF = "M50 90H150V150H50Z";
/** Trousers up over the shirt's foot: their waist, two buttons a brace. */
const WAIST = 145;
const trousersTop = (on: Drape) =>
  flat(on.band(WAIST, 170), DENIM.base) +
  line(on.level(WAIST + 5), DENIM.deep, 1.3, 0.8) +
  line(on.level(WAIST), INK, 1.8) +
  line(on.level(WAIST + 1.8), DENIM.light, 1.2, 0.8);
const braces = (on: Drape, dir: RedesignView) => {
  const c = frontOf(dir);
  const at: readonly (readonly [number, number])[] =
    dir === "up"
      ? [
          [-0.52, -0.08],
          [0.52, 0.08],
        ]
      : dir === "left"
        ? [
            [c - 0.26, c - 0.24],
            [0.32, 0.12],
          ]
        : [
            [-0.5, -0.42],
            [0.5, 0.42],
          ];
  const d = at
    .map(([top, foot]) => {
      const points = [0, 0.33, 0.66, 1].map((t) => {
        const { x, y } = on.spot(top + (foot - top) * t, 108 + 40 * t);
        return [x, y] as const;
      });
      return smooth(points, false);
    })
    .join("");
  return (
    line(d, INK, 7.6) +
    line(d, STRAP.base, 5) +
    stitches(d, STRAP.light, 0.9) +
    at
      .map(([, foot]) => {
        const { x, y } = on.spot(foot, WAIST + 3.4);
        return dot(x, y, 3, 3, INK) + dot(x, y, 2, 2, "#f0c35a");
      })
      .join("")
  );
};
const clothes = (k: Kit, dir: RedesignView) =>
  seatOf(k, dir, DENIM) +
  garment(k, dir, {
    cut: SHIRT,
    cloth: SHIRT_CLOTH,
    ink: INK,
    sewnOn: (_, on) => {
      const c = frontOf(dir);
      return (
        (dir === "up"
          ? ""
          : line(smooth(on.down(c, 122, WAIST), false), SHIRT_CLOTH.deep, 1.5) +
            [131, 139]
              .map((v) => {
                const { x, y } = on.spot(c + 0.07, v);
                return dot(x, y, 1.6, 1.6, STRAP.base);
              })
              .join("")) +
        trousersTop(on) +
        braces(on, dir)
      );
    },
  }) +
  neckKerchief(k, dir, SCARF);
/** Wet from the river to the knee: darker, its edge uneven, a drop or two. */
const wading = (dir: RedesignView): TailoredLayers => {
  const dry = trousersOf(dir, DENIM),
    [l, r] = dir === "left" ? [88, 112] : [83, 117];
  const wet = (x: number) =>
    flat(
      `M${x - 14} 159.4Q${x - 9} 156.4 ${x - 4} 159Q${x + 1} 161.4 ${x + 6} 158Q${x + 10} 156 ${x + 13.8} 158.6Q${x + 14.6} 165 ${x + 13.8} 170.2Q${x} 173.6 ${x - 13.8} 170.2Q${x - 14.6} 165 ${x - 14} 159.4Z`,
      DENIM.deep,
      0.82,
    ) +
    line(`M${x - 8} 163.4Q${x - 6} 165.4 ${x - 7} 168`, "#cfe8f4", 1.3, 0.85);
  return {
    legL: { over: (k) => (dry.legL?.over?.(k) ?? "") + wet(l!) },
    legR: { over: (k) => (dry.legR?.over?.(k) ?? "") + wet(r!) },
  };
};
/** An old felt hat, sat on more than once: its crown dented, its brim creased. */
const hat = (k: Kit, dir: RedesignView) =>
  strawHat(k, dir, {
    head: "wombolder",
    straw: FELT,
    y: 63,
    brim: 13,
    crown: 21,
    cut: [0.66, 0.9],
    dome: 4,
    band: { cloth: STRAP, wide: 5.4 },
    plaited: false,
    worn: (kit, on) => {
      const { x, y } = on.spot(0, 46),
        rim = on.spot(0, 63);
      return (
        line(
          `M${x - 8} ${y - 5}Q${x - 2} ${y + 3} ${x + 1} ${y + 6}M${x + 13} ${y - 1}Q${x + 9} ${y + 3} ${x + 10} ${y + 8}`,
          FELT.deep,
          2,
          0.8,
        ) +
        line(
          `M${x - 6} ${y - 6}Q${x} ${y + 1} ${x + 3} ${y + 4}`,
          FELT.light,
          1.2,
          0.8,
        ) +
        // Its brim, folded up once too often over one brow: not seen from behind.
        (dir === "up"
          ? ""
          : kit.form(
              `M${rim.x - 37} ${rim.y - 3}Q${rim.x - 29} ${rim.y - 13} ${rim.x - 15} ${rim.y - 5}Q${rim.x - 11} ${rim.y + 1} ${rim.x - 12} ${rim.y + 6}Q${rim.x - 26} ${rim.y + 5} ${rim.x - 37} ${rim.y - 3}Z`,
              clothFill(kit, "fold", FELT, [
                rim.x - 36,
                rim.y - 8,
                rim.x - 12,
                rim.y + 4,
              ]),
              line(
                `M${rim.x - 30} ${rim.y - 7}Q${rim.x - 23} ${rim.y - 4} ${rim.x - 20} ${rim.y + 2}`,
                FELT.deep,
                1.6,
                0.8,
              ),
            ))
      );
    },
  });

const held = onPalm(
  "pan",
  { fur: pawFur("#f0dcc0", "#9a7a5a", INK) },
  (k) => group(pan(k), "scale(.86)"),
  {
    down: { palm: [55, 146.6], wrist: [70, 132] },
    left: { palm: [61, 144.4], wrist: [73.4, 132] },
  },
);

/** Wombolder "Gold Rush": a river, a pan, and all the time in the world. */
export const GOLD_RUSH: TailoredCostume = {
  whole: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...wading(dir),
      ...holding(sleeves(view), held(view)),
      body: { keep: OWN_BELT_OFF, over: (k) => clothes(k, dir) },
      flame: { keep: "", over: (k) => hat(k, dir) },
    };
  },
};
