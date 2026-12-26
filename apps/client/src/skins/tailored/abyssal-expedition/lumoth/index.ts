import {
  dot,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fold } from "../../folds";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import { closeCap, type CloseCap } from "../../stars-stripes/props/close-cap";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { diveSuit } from "../props/dive-suit";
import { BRASS } from "../props/metal";
import { neckRing } from "../props/neck-ring";
import { weightBelt } from "../props/weight-belt";
import { INK, LINING, OILCLOTH, SUIT } from "./cloth";
import { heldJar } from "./jar";

const { front, side } = ARM_POSES.lumoth;
const sleeves = sleevesPawOut(
  {
    fabric: SUIT,
    ink: INK,
    ease: [2.6, 3.4, 3.4],
    cuff: { fabric: LINING, share: 0.18, line: LINING.light },
  },
  { front, side, long: 0.56 },
);
/** A short oilcloth cape, scalloped like a shell at its hem. */
const CAPE = {
  front: drape([
    [108, 76, 124, 4],
    [122, 68, 132, 5],
    [138, 63, 137, 3],
  ]),
  side: drape([
    [108, 78, 120, 4],
    [122, 71, 128, 5],
    [138, 67, 132, 3],
  ]),
};
const SCALLOPS = 6;
const cape = (k: Kit, dir: RedesignView) => {
  const on = dir === "left" ? CAPE.side : CAPE.front;
  const at = (u: number, v: number) => {
    const { x, y } = on.spot(u, v);
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  };
  const hem = Array.from({ length: SCALLOPS }, (_, i) => {
    const from = on.spot(1 - (2 * i) / SCALLOPS, 136),
      to = on.spot(1 - (2 * (i + 1)) / SCALLOPS, 136);
    const n = (v: number) => v.toFixed(1);
    return `Q${n((from.x + to.x) / 2)} ${n((from.y + to.y) / 2 + 7)} ${n(to.x)} ${n(to.y)}`;
  }).join("");
  const right: Pt[] = on.down(1, 108, 136),
    left: Pt[] = on.down(-1, 108, 136);
  const edge = `M${at(1, 136)}${hem}`;
  return k.form(
    `${smooth(left.reverse(), false)}L${at(1, 108)}${smooth(right, false).replace(/^M[^A-Z]+/, "")}${hem}Z`,
    clothFill(k, "cape", OILCLOTH, [66, 112, 136, 140]),
    Array.from({ length: SCALLOPS - 1 }, (_, i) =>
      fold(
        k,
        `cape${i}`,
        on.down(-1 + (2 * (i + 1)) / SCALLOPS, 114, 138),
        5,
        OILCLOTH,
        {
          depth: 0.6,
        },
      ),
    ).join("") +
      line(edge, OILCLOTH.deep, 6.4) +
      line(edge, LINING.base, 4),
  );
};
/** A small buttoned cap between its antennae. */
const CAP: CloseCap = {
  head: "lumoth",
  cloth: OILCLOTH,
  brow: 65,
  nape: 71,
  top: 49,
  past: 1.2,
  full: 0.55,
  worn: (_, { edge, rib }) => {
    const band = smooth(
      edge.map(([x, y]): Pt => [x, y - 3]),
      false,
    );
    return (
      [-0.4, 0, 0.4]
        .map((u) => line(smooth(rib(u), false), OILCLOTH.deep, 1.5, 0.7))
        .join("") +
      line(band, OILCLOTH.deep, 6) +
      line(band, LINING.base, 3.8)
    );
  },
};
const cap = (k: Kit, dir: RedesignView) =>
  closeCap(k, dir, CAP) +
  dot(dir === "left" ? 99 : 100, 49, 4.4, 3.8, INK) +
  dot(dir === "left" ? 99 : 100, 49, 3, 2.5, BRASS.base) +
  (dir === "up"
    ? ""
    : path(
        dir === "left"
          ? "M72 58Q74 54 78 55V63Q74 63 72 58Z"
          : "M95 56H105V63.6Q100 66 95 63.6Z",
        BRASS.base,
        ' stroke-width="1.7"',
      ));
const clothes = (k: Kit, dir: RedesignView) =>
  diveSuit(k, dir, {
    cloth: SUIT,
    ink: INK,
    tape: LINING.base,
    sewnOn: (_, on) =>
      weightBelt(on, dir, { web: LINING, metal: BRASS, ink: INK, v: 151 }),
  });
/** Over the arms' roots, round the neck ring. */
const caped = (k: Kit, dir: RedesignView) =>
  cape(k, dir) + neckRing(k, dir, BRASS, INK);

/**
 * Lumoth "Abyssal Lantern": the one who goes ahead with the light, a netted
 * jar of living plankton, in a short cape of oiled cloth.
 */
export const LUMOTH: TailoredCostume = {
  onShoulders: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, SUIT),
      ...holding(sleeves(view), heldJar(view)),
      body: {
        over: (k) => clothes(k, dir) + (dir === "up" ? caped(k, dir) : ""),
      },
      ...(dir !== "up" && { shoulder: { over: (k: Kit) => caped(k, dir) } }),
      flame: { keep: "", over: (k) => cap(k, dir) },
    };
  },
};
