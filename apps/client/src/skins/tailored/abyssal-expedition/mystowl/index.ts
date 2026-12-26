import { dot, flat, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT } from "../../alma-mexicana/garment";
import { skirt } from "../../alma-mexicana/skirt";
import { sewn, type Drape } from "../../drape";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit, TailoredCostume } from "../../types";
import { wingCaps } from "../../wing-caps";
import { dial } from "../props/dial";
import { hose } from "../props/hose";
import { BRASS } from "../props/metal";
import { neckRing } from "../props/neck-ring";
import { weightBelt } from "../props/weight-belt";
import { INK, PING, ROPE, WOOL } from "./cloth";
import { headphones } from "./headphones";

/** What the sonar sees: rings, the beam sweeping, two echoes. */
const SWEEP =
  `<circle r="3.4" fill="none" stroke="#8a4708" stroke-width="1"/><circle r="6.2" fill="none" stroke="#8a4708" stroke-width="1"/>` +
  flat("M0 0L1.4 -7.2Q5.4 -6.4 7 -2.4Z", "#fff6c8", 0.95) +
  dot(-3.6, -2.4, 1.3, 1.3, "#fff6c8") +
  dot(2.2, 4, 1.1, 1.1, "#fff6c8");
/** Cobalt duffle toggles: a peg through a rope loop. */
const toggle =
  line("M-7 0H7", INK, 3.6) +
  line("M-7 0H7", ROPE.base, 1.7) +
  path("M-1.9 -3.8H1.9V3.8H-1.9Z", ROPE.base, ' stroke-width="1.6"');
const HOSE: Record<"down" | "left", string> = {
  down: "M116 121Q126 130 111 139",
  left: "M76 121Q69 130 78 138",
};
const front = (k: Kit, on: Drape, dir: RedesignView) => {
  if (dir === "up") return "";
  const c = frontOf(dir);
  return (
    hose(HOSE[dir], BRASS, INK, 3.4) +
    sewn(toggle, on.spot(c, 160)) +
    sewn(
      dial(k, {
        r: 11,
        metal: BRASS,
        glass: PING,
        lit: "#ffe08a",
        ink: INK,
        face: SWEEP,
      }),
      on.spot(c, 137),
    )
  );
};
const coat = (k: Kit, dir: RedesignView) =>
  skirt(k, dir, {
    cloth: WOOL,
    waist: 146,
    hem: 166,
    flare: 4,
    sewnOn: (_, on) => line(on.level(163), ROPE.base, 1.8),
  }) +
  garment(k, dir, {
    cut: SHIRT,
    cloth: WOOL,
    ink: INK,
    backSeam: true,
    sewnOn: (kit, on) =>
      weightBelt(on, dir, { web: ROPE, metal: BRASS, ink: INK, v: 152 }) +
      front(kit, on, dir),
  }) +
  neckRing(k, dir, BRASS, INK);
const SLEEVES = {
  cloth: WOOL,
  ink: INK,
  shade: [110, 126],
  edged: (hem: string) => line(hem, WOOL.deep, 5.4) + line(hem, ROPE.base, 3.2),
} as const;

/**
 * Mystowl "Sonar Owl": the crew's ears, in cobalt duffle wool, with big padded
 * headphones and the sonar's round dial on its chest.
 */
export const MYSTOWL: TailoredCostume = {
  heldOff: true,
  headdress: true,
  dress: ({ dir }) => ({
    wings: { over: wingCaps(dir, SLEEVES) },
    body: { over: (k) => coat(k, dir) },
    flame: { keep: "" },
    head: { over: (k) => headphones(k, dir) },
  }),
};
