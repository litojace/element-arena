import {
  dot,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import {
  FAR_REACH,
  NEAR_REACH,
  REACH,
} from "../../../../champion-redesign/plush/shadopus";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT, sideOf } from "../../alma-mexicana/garment";
import { fabric } from "../../fabric";
import { stitches } from "../../folds";
import { softGlow } from "../../grand-prix/props/soft-glow";
import { endingAt, type SleevedArm } from "../../pair-of-sleeves";
import { otherArm, sleeved, type SleeveCut } from "../../sleeve";
import { closeCap, type CloseCap } from "../../stars-stripes/props/close-cap";
import { openVest } from "../../stars-stripes/props/open-vest";
import type { Kit, TailoredCostume, TailoredLayers } from "../../types";
import { caped, capeOn } from "../props/cape";

const INK = "#060a1e";
const OILSKIN = fabric("silk", "#23566a", {
    light: "#8fd4de",
    deep: "#0f2c3c",
  }),
  KNIT = fabric("cotton", "#7f93c4", { light: "#cfdbfa", deep: "#46588c" });
const EDGE = "#9fe6e4",
  CORK = "#e0a45e";

/** Short in the sleeve: past the cuff its arms are bare, suckers and all. */
const SLEEVE: SleeveCut = {
  fabric: KNIT,
  ink: INK,
  ease: [2.4, 3, 2.4],
  cuff: { fabric: KNIT, share: 0.22, line: KNIT.deep },
};
const LONG = 0.36;
const onArm = (spine: SleevedArm["spine"]) =>
  endingAt({ spine, wrist: LONG }, LONG);
const FRONT = onArm(REACH);
const sleeves = (dir: RedesignView): TailoredLayers =>
  dir === "left"
    ? {
        armR: sleeved("near", onArm(NEAR_REACH), SLEEVE, "across"),
        armL: sleeved("far", onArm(FAR_REACH), SLEEVE, "under"),
      }
    : {
        armR: sleeved("r", FRONT, SLEEVE, "under"),
        armL: sleeved("l", otherArm(FRONT), SLEEVE, "under"),
      };

/** A small landing net rolled on the hip, two cork floats in its rim; it hangs from (0, 0). */
const net = () => {
  const bag = "M-9 2Q-12 12 -6 18Q0 21 6 18Q12 12 9 2Z";
  return (
    path(bag, "#2c4a72", ` stroke="${INK}" stroke-width="2"`) +
    line(
      "M-8.6 6L4 18.6M-9 12L-1 19.4M-3 3L8 14M3 3L9.4 9M8.6 6L-4 18.6M9 12L1 19.4M3 3L-8 14M-3 3L-9.4 9",
      "#b8d8ea",
      1.1,
    ) +
    line("M-10 1.6H10", INK, 6) +
    line("M-10 1.4H10", "#c9b48a", 3) +
    dot(-6.6, 1.4, 4, 3.6, INK) +
    dot(-6.6, 1.2, 2.7, 2.4, CORK) +
    dot(6.6, 1.4, 4, 3.6, INK) +
    dot(6.6, 1.2, 2.7, 2.4, CORK)
  );
};
const NET: Record<RedesignView, string> = {
  down: "translate(78 146) scale(.9)",
  left: "translate(94 146)",
  up: "translate(122 146) scale(.9)",
};
const jersey = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)];
  return (
    garment(k, dir, {
      cut: SHIRT,
      cloth: KNIT,
      ink: INK,
      folds: [],
      sewnOn: () =>
        [126, 134, 142, 150]
          .map((v) => line(on.level(v), KNIT.deep, 1.5, 0.7))
          .join("") +
        line(on.level(147), INK, 6.4) +
        line(on.level(147), "#c9b48a", 3.8),
    }) + group(net(), NET[dir])
  );
};
const CAPE_HEM = 141;
const cape = (k: Kit, dir: RedesignView) =>
  openVest(k, dir, capeOn(dir), {
    cloth: OILSKIN,
    hem: CAPE_HEM,
    gap: [0.06, 0.34],
    edge: EDGE,
    sewnOn: (_, u0, u1) =>
      stitches(capeOn(dir).level(CAPE_HEM - 6, u0, u1), EDGE, 1),
  }) +
  (dir === "up"
    ? ""
    : group(
        dot(0, 0, 4.6, 4.6, INK) +
          dot(0, 0, 3.2, 3.2, CORK) +
          dot(-1, -1, 1, 1, "#ffe2b4"),
        `translate(${dir === "left" ? 84 : 100} 121)`,
      ));

/** The hood of the same oilskin, close on the head and low at the nape. */
const HOOD: CloseCap = {
  head: "shadopus",
  cloth: OILSKIN,
  brow: 66,
  nape: 92,
  top: 33,
  past: 2,
  full: 0.5,
  worn: (_, on) => {
    const edge = smooth(
      on.edge.map(([x, y]): Pt => [x, y - 2]),
      false,
    );
    return (
      line(smooth(on.rib(0), false), OILSKIN.deep, 2, 0.8) +
      line(edge, INK, 8.4) +
      line(edge, EDGE, 5.4) +
      line(edge, "#ffffff", 1.1, 0.7)
    );
  },
};
/** The lure, bent forward over the brow from the top of the hood. */
const LURE = {
  down: { stalk: "M100 35Q99 12 115 12Q122 13 122 18", at: [122, 22] },
  left: { stalk: "M97 35Q95 10 78 11Q70 13 70 18", at: [70, 22] },
  up: { stalk: "M100 35Q101 12 85 12Q78 13 78 18", at: [78, 22] },
} as const;
const lure = (k: Kit, dir: RedesignView) => {
  const {
    stalk,
    at: [x, y],
  } = LURE[dir];
  return (
    softGlow(k, "lure", "#8dfff0", [x, y, 22], 1) +
    line(stalk, INK, 6.4) +
    line(stalk, "#4c7fae", 3.2) +
    dot(x, y, 7.4, 7.4, INK) +
    dot(
      x,
      y,
      6,
      6,
      k.radial(
        "lure",
        [x - 1.6, y - 2, 8],
        [
          [0, "#ffffff"],
          [0.5, "#a6fff0"],
          [1, "#38cdb8"],
        ],
      ),
    )
  );
};

/** Shadopus "Anglerlight": it fishes at night, and the fish come to look at the lamp. */
export const ANGLERLIGHT: TailoredCostume = {
  whole: true,
  headdress: true,
  onShoulders: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(dir),
      ...caped(
        dir,
        (k) => jersey(k, dir),
        (k) => cape(k, dir),
      ),
      flame: { keep: "", over: (k) => closeCap(k, dir, HOOD) + lure(k, dir) },
    };
  },
};
