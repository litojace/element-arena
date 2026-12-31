import { dot, line, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { heldUp } from "../../../free-paw";
import { slungProp } from "../../../modern-designs";
import { pyrandaSweat } from "../../../pyranda-sweat";
import type { Drape } from "../../drape";
import { foldedSleeves } from "../../folded-sleeves";
import { LONG } from "../../hua-yun/middle-jacket";
import { clothFill, fabric } from "../../fabric";
import type { Kit, TailoredCostume } from "../../types";
import { browBeads } from "../brow-beads";
import { headCloth } from "../head-cloth";
import { CARNELIAN, facets, GILT, GOLD, TURQUOISE } from "../metal";
import { pomegranate } from "../props/pomegranate";
import { tunic } from "../tunic";
import { collared } from "../worn-collar";
import { FRUIT, INK, SCARF, SPICES, TEAL } from "./cloth";

/** Straight sleeves down to the wrists, for paws folded round the fruit. */
const sleeves = foldedSleeves({
  cut: {
    fabric: TEAL,
    ink: INK,
    ease: [2.6, 3.6, 3.8],
    cuff: { fabric: GILT, share: 0.18 },
  },
  wrist: 0.66,
  span: [70, 120, 131, 148],
  shade: [112, 134],
});
const FRUIT_AT = { down: [100, 148], left: [73, 146] } as const;
const fruit = (dir: "down" | "left") => (k: Kit) =>
  heldUp(
    slungProp("pomegranate", pomegranate(k, FRUIT_AT[dir], INK, FRUIT, 0.98)),
  );
/** Little bags of spice tied on the belt, one color each. */
const POUCHES: Record<RedesignView, readonly number[]> = {
  down: [-0.66, 0.44, 0.76],
  left: [-0.3, 0.12, 0.54],
  up: [-0.6, 0.1, 0.56],
};
const pouch = (k: Kit, i: number, on: Drape, u: number) => {
  const { x, y } = on.spot(u, 153),
    color = SPICES[i],
    { lit, deep } = facets(color),
    n = (v: number) => v.toFixed(1);
  return (
    k.form(
      `M${n(x - 2.4)} ${n(y - 4.4)}H${n(x + 2.4)}Q${n(x + 7)} ${n(y + 1)} ${n(x + 5.6)} ${n(y + 6)}Q${n(x)} ${n(y + 8.6)} ${n(x - 5.6)} ${n(y + 6)}Q${n(x - 7)} ${n(y + 1)} ${n(x - 2.4)} ${n(y - 4.4)}Z`,
      clothFill(k, `pouch${i}`, fabric("cotton", color, { light: lit, deep }), [
        x - 6,
        y - 4,
        x + 6,
        y + 7,
      ]),
      line(
        `M${n(x - 1)} ${n(y - 3)}Q${n(x - 3)} ${n(y + 1)} ${n(x - 2.6)} ${n(y + 5)}M${n(x + 1.4)} ${n(y - 3)}Q${n(x + 2.6)} ${n(y + 1)} ${n(x + 2)} ${n(y + 5)}`,
        deep,
        1,
        0.7,
      ),
    ) +
    line(`M${n(x - 3)} ${n(y - 4.4)}H${n(x + 3)}`, INK, 4.4) +
    line(`M${n(x - 3)} ${n(y - 4.4)}H${n(x + 3)}`, GOLD.base, 2.4)
  );
};
const robe = (dir: RedesignView) => (k: Kit) => {
  let cloth: Drape | undefined;
  const worn = tunic(k, dir, {
    cloth: TEAL,
    ink: INK,
    cut: LONG,
    foot: 166,
    worn: (_, on) => {
      cloth = on;
      return (
        line(on.level(163.6), GOLD.deep, 4.4) +
        line(on.level(163.2), GOLD.base, 3.2) +
        line(on.level(162.4), GOLD.lit, 0.9) +
        line(on.level(158.6), CARNELIAN, 1.6)
      );
    },
  });
  return (
    worn +
    line(cloth!.level(147), INK, 6) +
    line(cloth!.level(147), "#8a4a22", 3.8) +
    line(cloth!.level(146), "#d99052", 1) +
    POUCHES[dir].map((u, i) => pouch(k, i, cloth!, u)).join("")
  );
};
/** A gold coin hung on the scarf's edge. */
const coin = ([x, y]: Pt) =>
  dot(x, y + 5.4, 3.7, 3.7, INK) +
  dot(x, y + 5.4, 2.6, 2.6, GOLD.base) +
  dot(x - 0.6, y + 4.7, 1.2, 1.1, GOLD.lit);
/**
 * Its bead of worry, once more where its head has it: the scarf would cut that
 * one. No coin hangs under it.
 */
const WORRY_AT: Record<"down" | "left", Pt> = {
  down: [135, 76],
  left: [119, 78],
};
const underWorry = (dir: RedesignView, [x]: Pt) =>
  dir !== "up" && Math.abs(x - WORRY_AT[dir][0]) < 6.5;
const worry = (dir: "down" | "left") =>
  pyrandaSweat(
    ...WORRY_AT[dir],
    {
      light: "#b7b7c8",
      mid: "#dba315",
      dark: INK,
      glow: "none",
      accent: "#ffffff",
    },
    "pyranda-sun-dynasty",
  );
/**
 * Pyranda "Spice Healer": the palace's healer in a teal robe, spices in little
 * bags at the belt, a coin-fringed scarf and a split pomegranate in its paws.
 */
export const PYRANDA: TailoredCostume = {
  overTail: { hem: [168, 171] },
  heldOff: true,
  onShoulders: true,
  dress: (view) => {
    const { dir } = view,
      worn = sleeves(view);
    return {
      ...worn,
      ...(dir !== "up" && {
        armR: {
          ...worn.armR,
          under: (k: Kit) => fruit(dir)(k) + (worn.armR?.under?.(k) ?? ""),
        },
      }),
      ...collared(
        dir,
        robe(dir),
        {
          rows: [CARNELIAN, "#fff3d6", TURQUOISE],
          drops: "#ffb52e",
          ink: INK,
        },
        true,
      ),
      head: {
        over: (k) =>
          browBeads(dir, 2, (at) => (underWorry(dir, at) ? "" : coin(at))) +
          headCloth(k, dir, {
            cloth: SCARF,
            band: GILT,
            ink: INK,
            lift: 2,
          }),
        leftSide: () => (dir === "up" ? "" : worry(dir)),
      },
    };
  },
};
