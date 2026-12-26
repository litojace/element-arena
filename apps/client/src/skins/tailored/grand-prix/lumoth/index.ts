import {
  dot,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT, sideOf } from "../../alma-mexicana/garment";
import { fabric } from "../../fabric";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { ringEdges } from "../../props/tilted-ring";
import { openVest } from "../../stars-stripes/props/open-vest";
import { seat } from "../../stars-stripes/props/seat";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { quilting } from "../props/panel";
import { standCollar } from "../props/race-suit";
import { softGlow } from "../props/soft-glow";

const INK = "#1d5a49";
const NAVY = fabric("cotton", "#26345a", { light: "#7f96cf", deep: "#0f1734" }),
  MINT = fabric("cotton", "#6fec8c", { light: "#dcffd2", deep: "#219a62" });
const WHITE = fabric("cotton", "#fbfff8", {
  light: "#ffffff",
  deep: "#9db4c6",
});
const STEEL = { lit: "#ffffff", mid: "#cbd8e6", deep: "#6f82a0" };

const LONG = 0.66;
const { front, side, far } = ARM_POSES.lumoth;
const sleeves = pairOfSleeves(
  {
    fabric: WHITE,
    ink: INK,
    ease: [2.4, 2.8, 2.8],
    cuff: { fabric: MINT, share: 0.24, line: NAVY.base },
  },
  {
    front: endingAt(front, LONG),
    near: endingAt(side, LONG),
    far: endingAt(far, LONG),
  },
);
const HEM = 152;
const clothes = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)],
    quilt = quilting(on, [104, 160], 6, 15);
  return (
    seat(k, dir, NAVY) +
    garment(k, dir, { cut: SHIRT, cloth: WHITE, ink: INK }) +
    openVest(k, dir, on, {
      cloth: NAVY,
      hem: HEM,
      gap: [0.1, 0.2],
      edge: MINT.base,
      sewnOn: () =>
        group(line(quilt, NAVY.light, 1.3, 0.5), "translate(-.7 1)") +
        line(quilt, NAVY.deep, 1.5),
    }) +
    standCollar(k, dir, NAVY, false)
  );
};

/** One rally lamp, seen from ahead round (0, 0), and from the side. */
const lens = (k: Kit) =>
  [
    [0, "#ffffff"],
    [0.45, "#d6ffd0"],
    [1, "#5fe07e"],
  ] as const;
const BEAM = "#d8ffd2";
const ahead = (k: Kit, name: string) =>
  softGlow(k, name, BEAM, [0, 0, 19]) +
  dot(0, 0, 11.4, 10.6, INK) +
  dot(0, 0, 9.6, 8.8, STEEL.mid) +
  line("M-7.4 -4Q-3 -8.6 3 -7.8", STEEL.lit, 1.6) +
  dot(0, 0, 7.6, 6.9, k.radial(name, [-1.5, -1.5, 8.5], lens(k))) +
  line("M0 -6.6V6.6M-7 0H7", "#3fae6a", 0.9, 0.6) +
  dot(-2.6, -2.4, 1.7, 1.5, "#ffffff");
const aside = (k: Kit) =>
  softGlow(k, "lens", BEAM, [-4, 0, 18]) +
  k.form(
    "M-3 -9.6Q10 -9 11 0Q10 9 -3 9.6Z",
    k.linear(
      "cup",
      [0, -9, 0, 9],
      [
        [0, STEEL.lit],
        [0.5, STEEL.mid],
        [1, STEEL.deep],
      ],
    ),
    "",
  ) +
  dot(-3, 0, 4.6, 10.6, INK) +
  dot(-3.2, 0, 2.9, 8.8, k.radial("lens", [-4, -2, 9], lens(k)));
const lamps = (k: Kit, dir: RedesignView) => {
  const edges = ringEdges(
      { head: "lumoth", brow: 68, nape: 76, tall: 7.4, thick: 0.9 },
      dir,
    ),
    at = (t: number) =>
      edges(t).map(([x, y]): Pt => [100 + (x - 100) * 0.97, y]);
  const band =
    path(
      `${smooth(at(0), false)}${smooth([...at(1)].reverse(), false).replace("M", "L")}Z`,
      NAVY.base,
    ) + line(smooth(at(0.5).slice(1, -1), false), MINT.base, 1.8);
  if (dir === "up") return band;
  if (dir === "left") {
    const foot = "M72 63.4L83 64.4L80 58H73Z";
    return (
      band +
      path(foot, STEEL.deep) +
      group(aside(k), "translate(72 55) rotate(6)")
    );
  }
  return (
    band +
    path("M90 59H110V64Q100 61.6 90 64Z", STEEL.deep) +
    group(ahead(k, "lensl"), "translate(85 57.4)") +
    group(ahead(k, "lensr"), "translate(115 57.4)")
  );
};

/** Lumoth "Night Rally": it reads the road for the night stages, two lamps on its brow. */
export const LUMOTH: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, NAVY),
      ...sleeves(view),
      body: { over: (k) => clothes(k, dir) },
      flame: { keep: "", over: (k) => lamps(k, dir) },
    };
  },
};
