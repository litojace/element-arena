import { dot, line, path } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT } from "../../alma-mexicana/garment";
import { hungFromPaw } from "../../alma-mexicana/held";
import { sewn, type Drape } from "../../drape";
import { fabric } from "../../fabric";
import { holding } from "../../holding";
import { standCollar } from "../../nova-vanguard/kit/collar";
import { HELD_OUT, sleevesPawOut } from "../../paw-out";
import { onFront } from "../../starlight-idol/props/lapels";
import { frontOf } from "../../stars-stripes/props/open-vest";
import { seat } from "../../stars-stripes/props/seat";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { FURS } from "../props/furs";
import { BRASS, INK, TWEED } from "./cloth";
import { gearRing } from "./gear-ring";
import { pocketWatch } from "./pocket-watch";

const SHIRTING = fabric("cotton", "#fff4de", {
    light: "#ffffff",
    deep: "#b8a07c",
  }),
  TROUSERS = fabric("cotton", "#6a4a34", { light: "#b8906c", deep: "#38241a" });
const { front, side } = ARM_POSES.mossloth;
/** The forearm held level, so that the watch hangs clear of the ground. */
const LEVEL: typeof HELD_OUT = {
  front: {
    spine: [
      [112, 119.6, 6.2],
      [121, 124.6, 7],
      [129, 128.6, 6.4],
      [137, 129.6, 5.4],
    ],
    wrist: 1,
  },
  side: {
    spine: [
      [88, 120, 6.2],
      [80, 125, 6.8],
      [72, 128.6, 6.4],
      [65, 129.6, 5.2],
    ],
    wrist: 1,
  },
};
const sleeves = sleevesPawOut(
  {
    fabric: SHIRTING,
    ink: INK,
    ease: [3.2, 4, 3.6],
    crush: 0.5,
    cuff: { fabric: SHIRTING, share: 0.16, line: BRASS.base },
  },
  { front, side, long: 0.64, out: LEVEL },
);
const held = hungFromPaw(
  "pocket-watch",
  { fur: FURS.mossloth, claws: "#fff3dc" },
  pocketWatch,
  {
    down: { at: [54, 138], wrist: [63, 130] },
    left: { at: [56, 138], wrist: [65, 130] },
    up: { at: [146, 138], wrist: [137, 130] },
  },
);
/** A windowpane check, one pale line in the olive wool. */
const check = (on: Drape) => {
  const down = [-0.78, -0.5, -0.22, 0.22, 0.5, 0.78]
    .map((u) =>
      on
        .down(u, 108, 160)
        .map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`)
        .join(""),
    )
    .join("");
  return (
    line(down, TWEED.light, 1.1, 0.5) +
    [120, 130, 140, 150]
      .map((v) => line(on.level(v), TWEED.light, 1.1, 0.5))
      .join("")
  );
};
const button =
  dot(0, 0, 3, 3, INK) +
  dot(0, 0, 2.1, 2.1, BRASS.base) +
  dot(-0.6, -0.7, 0.7, 0.7, "#ffffff");
const waistcoat = (k: Kit, dir: RedesignView) =>
  seat(k, dir, TROUSERS) +
  garment(k, dir, {
    cut: SHIRT,
    cloth: TWEED,
    ink: INK,
    woven: (_, on) => check(on),
    sewnOn: (_, on) => {
      if (dir === "up") return line(on.level(146), TWEED.deep, 2.4);
      const c = frontOf(dir),
        l = onFront(on, dir, -1),
        r = onFront(on, dir, 1);
      const chain = `M${l([0.04, 138])}Q${l([0.3, 152])} ${l([0.56, 143])}`;
      return (
        // The shirt in the V of its neck, a brown tie down it.
        path(
          `M${l([0.4, 104])}L${l([0, 129])}L${r([0.4, 104])}Z`,
          SHIRTING.base,
          ` stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"`,
        ) +
        path(
          `M${l([0.09, 112])}L${l([0.1, 122])}L${l([0, 127])}L${r([0.1, 122])}L${r([0.09, 112])}Z`,
          TROUSERS.base,
          ` stroke="${INK}" stroke-width="1.4"`,
        ) +
        [135, 143, 151].map((v) => sewn(button, on.spot(c, v))).join("") +
        line(chain, INK, 3.4) +
        line(chain, BRASS.light, 1.7)
      );
    },
  }) +
  standCollar(k, dir, {
    cloth: SHIRTING,
    lining: SHIRTING.deep,
    tall: 8,
  });

/**
 * Mossloth "Chrono Keeper": never late, never in a hurry, in an olive tweed
 * waistcoat, a brass gear floating over its head and time itself in its paw.
 */
export const MOSSLOTH: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, TROUSERS),
      ...holding(sleeves(view), held(view)),
      body: { over: (k) => waistcoat(k, dir) },
      flame: { keep: "", over: (k) => gearRing(k, dir) },
    };
  },
};
