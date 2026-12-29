import { line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { SpinePoint } from "../../../../champion-redesign/kit";
import { garment, SHIRT } from "../../alma-mexicana/garment";
import { stickInPaw } from "../../alma-mexicana/held";
import { standingRound } from "../../alma-mexicana/props/round-crown";
import { holding } from "../../holding";
import { standCollar } from "../../nova-vanguard/kit/collar";
import type { TiltedRing } from "../../props/tilted-ring";
import { headband } from "../../starlight-idol/props/headband";
import { belt } from "../../stars-stripes/props/belt";
import { seat } from "../../stars-stripes/props/seat";
import { flapOverTail } from "../../over-tail/flap";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { FURS } from "../props/furs";
import { FAR_OUT } from "../props/sticks";
import { FLANKS, panel, sleevesHolding } from "../props/suit";
import { COPPER, GRAPHITE, INK, RED } from "./cloth";
import { magnet } from "./magnet";

const across = ({ x, y, half, dx, dy }: SpinePoint) => {
  const w = half + 4;
  return `M${(x - dy * w).toFixed(1)} ${(y + dx * w).toFixed(1)}L${(x + dy * w).toFixed(1)} ${(y - dx * w).toFixed(1)}`;
};
/** Copper wound round each sleeve in three turns. */
const sleeves = sleevesHolding("coilemur", {
  fabric: GRAPHITE,
  ink: INK,
  ease: [1.8, 2.2, 2.6],
  crush: 0.2,
  cuff: { fabric: RED, share: 0.14, line: RED.light },
  worn: (spots) =>
    [4, 5, 6]
      .map((i) => {
        const turn = across(spots[i]);
        return line(turn, COPPER.deep, 4) + line(turn, COPPER.base, 2.4);
      })
      .join(""),
});
const held = stickInPaw("hand-magnet", { fur: FURS.coilemur }, magnet, {
  ...FAR_OUT,
  // Lower still: its glow goes under the tongue.
  left: { ...FAR_OUT.left, foot: [74, 147], top: [5, 117] },
});
const buckle =
  path(
    "M-6.4 -5H6.4V5H-6.4Z",
    COPPER.base,
    ` stroke="${INK}" stroke-width="1.7"`,
  ) + line("M-3.6 -2.4V2.4M0 -2.4V2.4M3.6 -2.4V2.4", COPPER.deep, 1.5);
const BELT = { v: 148, wide: 6, leather: COPPER, ink: INK, buckle };
/** A pointed panel under the belt, red like its flanks, wound with copper. */
const OVER_TAIL = flapOverTail({
  top: 149,
  out: [82, 152.6],
  foot: 162.4,
  wide: [16, 18.8],
  cut: "point",
  cloth: GRAPHITE,
  worn: (_, on, edge) =>
    line(edge, RED.deep, 8.4) +
    line(edge, RED.base, 6.2) +
    line(edge, RED.light, 1.1, 0.7) +
    [158, 161.4]
      .map(
        (v) =>
          line(on.level(v, -0.5, 0.5), COPPER.deep, 2.9) +
          line(on.level(v, -0.5, 0.5), COPPER.base, 1.7),
      )
      .join(""),
  belt: { art: () => belt(SHIRT.on.front, "up", BELT), at: [150.2, 157.6] },
});
const suit = (k: Kit, dir: RedesignView) =>
  seat(k, dir, GRAPHITE) +
  garment(k, dir, {
    cut: SHIRT,
    cloth: GRAPHITE,
    ink: INK,
    folds: [],
    backSeam: true,
    sewnOn: (_, on) =>
      FLANKS[dir]
        .map((side) => {
          const cut = panel(on, side, [112, 164]);
          return (
            line(cut, GRAPHITE.deep, 2.4) +
            path(cut, RED.base, ' stroke="none"')
          );
        })
        .join("") + belt(on, dir, BELT),
  }) +
  standCollar(k, dir, {
    cloth: GRAPHITE,
    lining: RED.deep,
    edge: COPPER.base,
    gap: 4,
  });
const BAND: TiltedRing = {
  head: "coilemur",
  brow: 66,
  nape: 73,
  tall: 5,
  thick: 0.6,
};
/** A little coil of copper on its post, a steel ball on top. */
const coil = (k: Kit) =>
  line("M0 2V-13", INK, 5.4) +
  line("M0 2V-13", "#c9cede", 3) +
  [-1.6, -5, -8.4]
    .map((y) => {
      const turn = `M-4.4 ${y + 1}Q0 ${y + 3} 4.4 ${y - 1}`;
      return line(turn, INK, 4.6) + line(turn, COPPER.base, 2.8);
    })
    .join("") +
  k.form(
    "M-4.4 -15.4A4.4 4.4 0 1 1 4.4 -15.4A4.4 4.4 0 1 1 -4.4 -15.4Z",
    k.radial(
      "ball",
      [-1.4, -17, 6],
      [
        [0, "#ffffff"],
        [0.6, "#c9cede"],
        [1, "#7a8098"],
      ],
    ),
    "",
  );
const coils = (k: Kit, dir: RedesignView) =>
  standingRound(
    dir,
    BAND,
    dir === "left"
      ? [{ art: coil(k), u: -0.36 }]
      : [
          { art: coil(k), u: -0.36 },
          { art: coil(k), u: 0.36 },
        ],
    34,
  ) +
  headband(k, dir, BAND, GRAPHITE, (run) => line(run(0.55), COPPER.base, 2));

/**
 * Coilemur "Magnetail": the squad's engineer, in graphite rubber wound with
 * copper, two small coils on its headband and a hand magnet, its tips alight.
 */
export const COILEMUR: TailoredCostume = {
  overTail: OVER_TAIL,
  bareWrists: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, GRAPHITE),
      ...holding(sleeves(view), held(view)),
      body: { over: (k) => suit(k, dir) },
      flame: { keep: "", over: (k) => coils(k, dir) },
    };
  },
};
