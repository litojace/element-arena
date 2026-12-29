import type { Pt } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { sewn } from "../../drape";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { frontOf } from "../../stars-stripes/props/open-vest";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { dial } from "../props/dial";
import { diveSuit } from "../props/dive-suit";
import { fleece } from "../props/fleece";
import { hose } from "../props/hose";
import { STEEL } from "../props/metal";
import { weightBelt } from "../props/weight-belt";
import { DRYSUIT, FLEECE, INK, LURE } from "./cloth";
import { hood } from "./hood";

const LONG = 0.68;
const { front, side, far } = ARM_POSES.auralynx;
const sleeves = pairOfSleeves(
  {
    fabric: DRYSUIT,
    ink: INK,
    ease: [3, 4, 4],
    cuff: { fabric: FLEECE, share: 0.2, line: FLEECE.deep },
  },
  {
    front: endingAt(front, LONG),
    near: endingAt(side, LONG),
    far: endingAt(far, LONG),
  },
);
const COLLAR: Record<RedesignView, readonly Pt[]> = {
  down: [72, 82, 92, 101, 110, 119, 128].map((x): Pt => [
    x,
    113 + 6.4 * (1 - ((x - 100) / 30) ** 2),
  ]),
  left: [74, 83, 92, 101, 110, 119, 125].map((x): Pt => [
    x,
    113 + 6.4 * (1 - ((x - 99) / 28) ** 2),
  ]),
  up: [72, 82, 92, 101, 110, 119, 128].map((x): Pt => [
    x,
    112 + 5.6 * (1 - ((x - 100) / 30) ** 2),
  ]),
};
const HOSE: Record<"down" | "left", string> = {
  down: "M107 139Q121 141 121 150",
  left: "M92 139Q103 140 104 150",
};
const suit = (k: Kit, dir: RedesignView) =>
  diveSuit(k, dir, {
    cloth: DRYSUIT,
    ink: INK,
    tape: LURE,
    sewnOn: (kit, on) =>
      weightBelt(on, dir, { web: FLEECE, metal: STEEL, ink: INK, v: 152 }) +
      (dir === "up"
        ? ""
        : hose(HOSE[dir], STEEL, INK, 3.4) +
          sewn(
            dial(kit, {
              r: 9.4,
              metal: STEEL,
              glass: LURE,
              lit: "#effffb",
              ink: INK,
            }),
            on.spot(frontOf(dir), 134),
          )),
  }) + fleece(COLLAR[dir], FLEECE, INK, 6);

/**
 * Auralynx "Cryo Naut": the diver who goes under the ice, in a drysuit with
 * fleece at the hood and neck and a gauge for the cold on its chest.
 */
export const AURALYNX: TailoredCostume = {
  overTail: { hem: [158, 163], longer: 4, rides: 3 },
  bareWrists: true,
  headdress: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, DRYSUIT),
      ...sleeves(view),
      body: { over: (k) => suit(k, dir) },
      flame: { keep: "" },
      head: { over: (k) => hood(k, dir) },
    };
  },
};
