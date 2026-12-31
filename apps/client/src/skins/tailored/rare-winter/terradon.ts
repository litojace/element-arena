import { path } from "../../../champion-redesign/kit";
import { ARM_POSES } from "../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../champion-redesign/registry";
import { sideOf } from "../alma-mexicana/garment";
import type { Drape } from "../drape";
import { fabric } from "../fabric";
import { fold } from "../folds";
import { cutTo } from "../nova-vanguard/kit/cuts";
import { endingAt, pairOfSleeves } from "../pair-of-sleeves";
import type { Kit, TailoredCostume } from "../types";
import { RED } from "./kit/cloth";
import { pile } from "./kit/fluff";
import { knitRoll } from "./kit/knit";
import { puffed } from "./kit/puffed";
import {
  roundNeck,
  scarfEnd,
  scarfLoop,
  underChin,
  type Yarn,
} from "./kit/scarf";

const INK = "#3a4a5a";
const FLEECE = fabric("cotton", "#eef4fc", {
    light: "#ffffff",
    deep: "#7fa6d8",
  }),
  RIB = fabric("cotton", "#93bdea", { light: "#e2f2ff", deep: "#4a78b4" });
const RIBBED = [1.5, 3] as const;
const BALL = cutTo({ hem: 155, wide: [31, 30.4], sag: 6 });
const { front, side, far } = ARM_POSES.terradon;
const LONG = 0.62;
const sleeves = pairOfSleeves(
  {
    fabric: FLEECE,
    ink: INK,
    ease: [3.4, 5, 3],
    cuff: { fabric: RIB, share: 0.24, line: RIB.deep },
    worn: (spots) =>
      pile(
        spots
          .slice(1, -2)
          .flatMap(({ x, y, half }, i) =>
            i % 2
              ? [[x, y] as const]
              : [[x - half * 0.5, y] as const, [x + half * 0.5, y] as const],
          ),
        FLEECE,
      ),
  },
  {
    front: endingAt(front, LONG),
    near: endingAt(side, LONG),
    far: endingAt(far, LONG),
  },
);
const curls = (on: Drape) =>
  [124, 130.4, 136.8, 143.2, 149.6].flatMap((v, row) =>
    Array.from({ length: 7 }, (_, i) => {
      const { x, y } = on.spot(-0.84 + i * 0.28 + (row % 2) * 0.14, v);
      return [x, y] as const;
    }),
  );
/** As round as a snowball, drawn in at the hem by a knitted band. */
const pullover = (k: Kit, dir: RedesignView) =>
  puffed(k, dir, {
    cut: BALL,
    cloth: FLEECE,
    ink: INK,
    seams: [115, 155],
    swell: 6.6,
    sleeved: true,
    worn: (kit, on) =>
      [-0.66, 0.6]
        .map((u, i) =>
          fold(kit, `b${i}`, on.down(u, 126, 158), 13, FLEECE, { depth: 0.45 }),
        )
        .join("") + pile(curls(on), FLEECE),
  }) +
  knitRoll(BALL.on[sideOf(dir)].level(154.4), RIB, INK, 7.4, RIBBED) +
  // Its collar shows under the scarf.
  knitRoll(roundNeck(dir, 6.4, -1.4), RIB, INK, 6.4, RIBBED);

/**
 * Its belly below the hem. The rest of its own body comes off with the mossy
 * stones on its shoulders, which would lie over the scarf; the scarf stays on
 * the body, as its shoulder layer rides on the near arm.
 */
const BELLY = {
  down: "M70 146H130V159Q100 176.2 70 159Z",
  left: "M74 146H126V159Q100 176.2 74 159Z",
};
const belly = (dir: "down" | "left") => path(BELLY[dir], "#f1f5fb");

const YARN: Yarn = { cloth: RED, ink: INK, ribs: 3, fringe: 5 };
const ends = (k: Kit, dir: RedesignView) =>
  dir === "down"
    ? scarfEnd(
        k,
        "enda",
        { at: [108, 121], long: 23, wide: 13, lean: -1 },
        YARN,
      ) +
      scarfEnd(k, "endb", { at: [117, 119], long: 16, wide: 12, lean: 3 }, YARN)
    : dir === "left"
      ? scarfEnd(k, "enda", { at: [84, 121], long: 23, wide: 12 }, YARN)
      : "";
const loop = (dir: RedesignView) =>
  scarfLoop(dir, YARN, 11, { low: 1.4, past: 1, rib: [2, 3.6] });

/** Terradon "Snowball": a fleece pullover as round as one, and a thick red scarf. */
export const TERRADON: TailoredCostume = {
  ownCrest: true,
  dress: (view) => {
    const { dir } = view;
    if (dir === "up")
      return {
        ...sleeves(view),
        body: { over: (k) => pullover(k, dir) + loop(dir) },
      };
    const side = dir === "left";
    return {
      ...sleeves(view),
      body: {
        keep: "",
        over: (k) =>
          belly(dir) +
          pullover(k, dir) +
          ends(k, dir) +
          (side ? "" : loop(dir)),
      },
      shoulder: { keep: "" },
      // Side on, the near sleeve would cover the loop: it goes under the chin.
      ...(side && { head: { under: () => underChin(loop(dir)) } }),
    };
  },
};
