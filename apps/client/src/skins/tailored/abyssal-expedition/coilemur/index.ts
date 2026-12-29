import { line, path, smooth, type Pt } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT } from "../../alma-mexicana/garment";
import { sewn, type Drape } from "../../drape";
import { holding } from "../../holding";
import { inked } from "../../neon-campus/props/inked";
import { sleevesPawOut } from "../../paw-out";
import {
  capPlaces,
  closeCap,
  type CloseCap,
} from "../../stars-stripes/props/close-cap";
import { frontOf } from "../../stars-stripes/props/open-vest";
import { seat } from "../../stars-stripes/props/seat";
import { flapOverTail } from "../../over-tail/flap";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { zip } from "../props/dive-suit";
import { hose } from "../props/hose";
import { STEEL } from "../props/metal";
import { neckRing } from "../props/neck-ring";
import { weightBelt } from "../props/weight-belt";
import { heldCable } from "./cable";
import { INK, NEOPRENE, WEBBING, YELLOW } from "./cloth";

const { front, side } = ARM_POSES.coilemur;
/** Ending above the coils it wears on its arms. */
const sleeves = sleevesPawOut(
  {
    fabric: NEOPRENE,
    ink: INK,
    ease: [2.4, 2.8, 3],
    cuff: { fabric: YELLOW, share: 0.24, line: YELLOW.light },
  },
  { front, side, long: 0.42 },
);
/** A clip on a webbing loop, for tools that must not float away. */
const clip =
  line("M0 -6V-1", INK, 4) +
  line("M0 -6V-1", YELLOW.base, 2) +
  inked(path("M-3.4 -1H3.4V6Q0 9 -3.4 6Z", STEEL.base), INK, 1.8) +
  line("M-1.6 .6V5", STEEL.light, 1.2);
/** Two yellow bands round the vest and one over each shoulder. */
const bands = (on: Drape, dir: RedesignView) => {
  const strip = (d: string) =>
    line(d, WEBBING.deep, 7) +
    line(d, YELLOW.base, 5) +
    line(d, YELLOW.light, 1, 0.8);
  return (
    (dir === "left" ? [-0.82, 0.62] : [-0.6, 0.6])
      .map((u) => strip(smooth(on.down(u, 108, 136), false)))
      .join("") + strip(on.level(140))
  );
};
const HOSE: Record<"down" | "left", string> = {
  down: "M116 121Q128 132 119 149",
  left: "M77 121Q69 134 76 149",
};
const BELT = { web: NEOPRENE, metal: STEEL, ink: INK, v: 152 };
/** Its tail flap: neoprene, two yellow bands across it like the vest's. */
const OVER_TAIL = flapOverTail({
  top: 152,
  out: [82, 155],
  foot: 165.4,
  wide: [17.4, 18.6],
  cut: "round",
  cloth: NEOPRENE,
  worn: (_, on, edge) =>
    line(on.level(162.6), YELLOW.base, 3.2) +
    line(on.level(161.8), YELLOW.light, 0.9, 0.8) +
    line(edge, WEBBING.deep, 5.6) +
    line(edge, WEBBING.base, 3.8),
  belt: {
    art: () => weightBelt(SHIRT.on.front, "up", BELT),
    at: [153.6, 160.4],
  },
});
const vest = (k: Kit, dir: RedesignView) =>
  seat(k, dir, NEOPRENE) +
  garment(k, dir, {
    cut: SHIRT,
    cloth: WEBBING,
    ink: INK,
    woven: (_, on) => bands(on, dir),
    sewnOn: (_, on) =>
      zip(on, dir, STEEL.light, WEBBING.deep) +
      (dir === "up" ? "" : sewn(clip, on.spot(frontOf(dir) - 0.36, 145))) +
      weightBelt(on, dir, BELT),
  }) +
  (dir === "up" ? "" : hose(HOSE[dir], NEOPRENE, INK)) +
  neckRing(k, dir, STEEL, INK);
/** A hard hat with three ridges and a short brim all round. */
const HAT: CloseCap = {
  head: "coilemur",
  cloth: YELLOW,
  brow: 65,
  nape: 71,
  top: 47,
  past: 1.8,
  full: 0.62,
  worn: (_, { rib }, dir) =>
    (dir === "left" ? [-0.3, 0.1, 0.5] : [-0.34, 0, 0.34])
      .map((u) => {
        const d = smooth(rib(u), false);
        return (
          line(d, YELLOW.deep, 6) +
          line(d, YELLOW.base, 3.8) +
          line(d, YELLOW.light, 1.3)
        );
      })
      .join(""),
};
const hardHat = (k: Kit, dir: RedesignView) => {
  const { edge } = capPlaces(dir, HAT);
  const brim = smooth(
    edge.map(([x, y], i): Pt => [
      x + (i === 0 ? -3 : i === edge.length - 1 ? 3 : 0),
      y,
    ]),
    false,
  );
  return (
    closeCap(k, dir, HAT) +
    line(brim, INK, 8.4) +
    line(brim, YELLOW.base, 5) +
    line(brim, YELLOW.light, 1.2, 0.9)
  );
};

/**
 * Coilemur "Cable Runner": it lays the cable along the sea floor, in a webbing
 * vest and a yellow hard hat, a coil in its paw and the live plug lit.
 */
export const COILEMUR: TailoredCostume = {
  overTail: OVER_TAIL,
  earThrough: false,
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, NEOPRENE),
      ...holding(sleeves(view), heldCable(view)),
      body: { over: (k) => vest(k, dir) },
      flame: { keep: "", over: (k) => hardHat(k, dir) },
    };
  },
};
