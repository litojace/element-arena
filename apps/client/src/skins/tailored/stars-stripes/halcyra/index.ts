import { raisedWingSleeves, UNDERSIDE } from "../../raised-wing-sleeves";
import {
  dot,
  flat,
  group,
  line,
  mirrored,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import {
  goggle,
  type Cup,
} from "../../../../champion-redesign/plush/voltkit-goggles";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT } from "../../alma-mexicana/garment";
import { sewn } from "../../drape";
import { clothFill, fabric } from "../../fabric";
import { fold, seam } from "../../folds";
import type { Kit, TailoredCostume, TailoredLayers } from "../../types";
import { closeCap, type CapPlaces, type CloseCap } from "../props/close-cap";
import { fur } from "../props/fur";
import { frontOf } from "../props/open-vest";
import { star } from "../props/star";

const INK = "#110509";
const LEATHER = fabric("hemp", "#8a5228", {
    light: "#e0a268",
    deep: "#432211",
  }),
  SILK = fabric("silk", "#fffaf0", { light: "#ffffff", deep: "#b3a4b4" });
const FLEECE = { ink: INK, base: "#fff3dc", shade: "#d3b58e" },
  BRASS = "#f0b63a",
  STEEL = "#e8edf4";

// -------------------------------------------------------------- The jacket
const jacket = (k: Kit, dir: RedesignView) => {
  const c = frontOf(dir);
  return garment(k, dir, {
    cut: SHIRT,
    cloth: LEATHER,
    ink: INK,
    sewnOn: (_, on) => {
      const zip = smooth(on.down(c + 0.1, 116, 160), false);
      return (
        (dir === "up"
          ? line(on.level(128), LEATHER.deep, 1.6) +
            seam(on.down(0, 128, 160), LEATHER, 1.4)
          : line(zip, INK, 4.6) +
            `<path d="${zip}" fill="none" stroke="${STEEL}" stroke-width="2.6" stroke-dasharray="1.2 1.4"/>` +
            // Wings of brass over a star.
            (dir === "left"
              ? ""
              : sewn(
                  path(
                    "M-2 1Q-7 -4 -12 -3Q-10 2.4 -2 3.4ZM2 1Q7 -4 12 -3Q10 2.4 2 3.4Z",
                    BRASS,
                    ' stroke-width="1.5"',
                  ) + path(star(4.4), "#fff0a8", ' stroke-width="1.4"'),
                  on.spot(0.36, 131),
                  0.62,
                ))) +
        line(on.level(155.6), LEATHER.deep, 8.4) +
        line(on.level(155.6), "#a8683a", 6) +
        `<path d="${on.level(155.6)}" fill="none" stroke="${LEATHER.deep}" stroke-width="6" stroke-dasharray="1 2.8"/>`
      );
    },
  });
};
const COLLAR: Record<RedesignView, string> = {
  down: "M70 115Q100 128 130 115",
  left: "M73 116Q100 128 127 113",
  up: "M72 118Q100 128 128 118",
};
// --------------------------------------------------------------- The scarf
/** One end of it hanging straight down, fringed. */
const scarfEnd = (
  k: Kit,
  name: string,
  x: number,
  from: number,
  to: number,
  wide: number,
) =>
  line(
    [-0.8, -0.4, 0, 0.4, 0.8]
      .map((s) => `M${(x + s * wide).toFixed(1)} ${to - 1}V${to + 5}`)
      .join(""),
    INK,
    3.6,
  ) +
  line(
    [-0.8, -0.4, 0, 0.4, 0.8]
      .map((s) => `M${(x + s * wide).toFixed(1)} ${to - 1}V${to + 5}`)
      .join(""),
    SILK.base,
    1.8,
  ) +
  k.form(
    `M${x - wide * 0.72} ${from}Q${x - wide} ${(from + to) / 2} ${x - wide} ${to}Q${x} ${to + 2} ${x + wide} ${to}Q${x + wide} ${(from + to) / 2} ${x + wide * 0.72} ${from}Z`,
    clothFill(k, name, SILK, [x - wide, from, x + wide, to]),
    fold(
      k,
      `${name}f`,
      [
        [x + wide * 0.2, from],
        [x + wide * 0.3, (from + to) / 2],
        [x + wide * 0.3, to + 3],
      ],
      4,
      SILK,
      { depth: 0.8 },
    ),
  );
const wrap = (k: Kit, dir: RedesignView) => {
  const shape = {
    down: "M74 108Q100 119 126 108L127 117Q100 129 73 117Z",
    left: "M76 108Q100 119 123 107L124 115Q100 128 75 117Z",
    up: "M76 113Q100 122 124 113L124 120Q100 129 76 120Z",
  }[dir];
  return k.form(
    shape,
    clothFill(k, "wrap", SILK, [74, 110, 126, 124]),
    line("M78 115Q100 124 122 114", SILK.deep, 1.3, 0.8) +
      flat("M60 100H140V112H60Z", SILK.deep, 0.45),
  );
};
/** Thrown back over the shoulder: both ends lie down the back. */
const scarfBack = (k: Kit, dir: RedesignView) =>
  dir === "up"
    ? scarfEnd(k, "ea", 92, 119, 146, 6) + scarfEnd(k, "eb", 107, 119, 152, 6)
    : dir === "left"
      ? scarfEnd(k, "ea", 123, 114, 145, 5)
      : "";

// --------------------------------------------------------------- The wings
/** Leather down to the bend of the wing, the feathers free of its fleece. */
const SLEEVE = {
  open: {
    shape:
      "M112 110Q131 108.6 142 121Q149 130 151.4 140Q143 146.6 134 143Q127 146.6 119 142Q118 124 112 110Z",
    outline: "M124 110.6Q135 113 142 121Q149 130 151.4 140",
    hem: "M150.6 140.4Q143 146.4 134 143.2Q127 146.6 119.6 142.4",
  },
  /** From behind the leather goes on to the middle of the back. */
  behind: {
    shape:
      "M99 118Q116 112.4 130 114Q137 116 142 121Q149 130 151.4 140Q143 146.6 134 143Q127 146.6 119 142Q110 146 99 144Z",
    outline: "M130 114Q137 116 142 121Q149 130 151.4 140",
    hem: "M150.6 140.4Q143 146.4 134 143.2Q127 146.6 119 142.4Q112 145.6 108 144.4",
  },
  side: {
    shape:
      "M95 122Q98 113 109 113.4Q121 115 129 125.6Q136 134 139.6 141Q130 149.4 117 146.4Q104 145.4 98 139Q93 130 95 122Z",
    outline: "M129 125.6Q136 134 139.6 141",
    hem: "M138.8 141.4Q130 149 117 146.4Q104 145.2 98.4 139.6",
  },
} as const;
const sleeve = (k: Kit, name: string, view: keyof typeof SLEEVE) => {
  const { shape, outline, hem } = SLEEVE[view];
  return (
    k.form(
      shape,
      clothFill(k, name, LEATHER, [100, 112, 148, 142]),
      fold(
        k,
        `${name}f`,
        [
          [122, 116],
          [130, 128],
          [131, 146],
        ],
        6,
        LEATHER,
        { depth: 0.7 },
      ),
      { outline },
    ) + fur(hem, 6, FLEECE)
  );
};
const wings = (dir: RedesignView): TailoredLayers =>
  dir === "left"
    ? { armR: { over: (k) => sleeve(k, "near", "side") } }
    : dir === "down"
      ? {
          armR: { over: (k) => sleeve(k, "r", "open") },
          armL: { over: (k) => mirrored(sleeve(k, "l", "open")) },
        }
      : {
          wings: {
            over: (k) =>
              sleeve(k, "r", "behind") +
              mirrored(sleeve(k, "l", "behind")) +
              // Nearest from behind: it lies over the wings' roots.
              fur(COLLAR.up, 9, FLEECE) +
              scarfBack(k, "up") +
              wrap(k, "up"),
          },
        };

// ----------------------------------------------------------------- The cap
const lens = (k: Kit, name: string, x: number, y: number, wide = 1) =>
  group(
    dot(0, 0, 10.6, 9.4, INK) +
      dot(0, 0, 8.8, 7.6, BRASS) +
      dot(0, 0, 6.8, 5.8, INK) +
      dot(
        0,
        0,
        5.8,
        4.8,
        k.linear(
          name,
          [-5, -5, 5, 5],
          [
            [0, "#e8fcff"],
            [0.5, "#7fd3ee"],
            [1, "#2f7fae"],
          ],
        ),
      ) +
      line("M-3.4 1.4L.6 -3M-.6 2.4L2.6 -1", "#ffffff", 1.2, 0.95),
    `translate(${x} ${y}) scale(${wide} 1)`,
  );
/** Goggles pushed up on it, their strap going round. */
const goggles = (k: Kit, { round }: CapPlaces, dir: RedesignView) => {
  const V = 59;
  const strap =
    line(round.level(V), INK, 7) + line(round.level(V), "#3b2a30", 4.6);
  // From the side the lenses stand off the cap, past its edge (`cupsAside`).
  return dir !== "down"
    ? strap
    : strap +
        lens(k, "lensl", 88.6, V + 2) +
        lens(k, "lensr", 111.4, V + 2) +
        line("M97 61H103", INK, 4.6) +
        line("M97 61H103", BRASS, 2);
};
const CUPS = {
  far: { at: [62.6, 61], size: [5.2, 8.6], out: [-4.4, -3.4], lean: 36 },
  near: { at: [74.6, 59.8], size: [7.2, 9.4], out: [-5, -3.6], lean: 32 },
} satisfies Record<string, Cup>;
const cupsAside = (k: Kit) => {
  const colors = { dark: INK, glow: "#7fd3ee", accent: "#2f7fae" };
  return (
    goggle(k, colors, "far", CUPS.far, BRASS) +
    goggle(k, colors, "near", CUPS.near, BRASS)
  );
};
const CAP: CloseCap = {
  head: "halcyra",
  cloth: LEATHER,
  brow: 67,
  nape: 81,
  top: 50,
  past: 1.6,
  worn: (_, { rib, edge }, dir) =>
    (dir === "left" ? [-0.1] : [-0.42, 0.42])
      .map((u) => seam(rib(u), LEATHER, 1.6))
      .join("") + line(smooth(edge, false), LEATHER.light, 4.6, 0.8),
};
/** The flap over the ear, its strap hanging loose with the buckle on. */
const flap = (k: Kit, name: string, at: Pt, wide: number) =>
  group(
    line("M0 14V25", INK, 5) +
      line("M0 14V25", "#a8683a", 2.8) +
      path("M-3.2 23H3.2V28.6H-3.2Z", BRASS, ' stroke-width="1.6"') +
      k.form(
        "M-9 -6H9Q11 6 7 14Q0 19 -7 14Q-11 6 -9 -6Z",
        clothFill(k, name, LEATHER, [-8, -6, 9, 16]),
        `<path d="M-6.6 -4Q-8 6 -5 11.6Q0 15 5 11.6Q8 6 6.6 -4" fill="none" stroke="${LEATHER.light}" stroke-width="1.1" stroke-dasharray="2 1.6"/>`,
      ),
    `translate(${at.join(" ")}) scale(${wide} 1)`,
  );
const flyingCap = (k: Kit, dir: RedesignView) =>
  (dir === "left"
    ? flap(k, "flap", [119, 83], 1)
    : flap(k, "flapl", [60, 79], 0.62) + flap(k, "flapr", [140, 79], 0.62)) +
  closeCap(k, dir, {
    ...CAP,
    worn: (kit, on, view) => CAP.worn!(kit, on, view) + goggles(kit, on, view),
  }) +
  (dir === "left" ? cupsAside(k) : "");

/**
 * Halcyra "Barnstormer": a stunt flyer of the twenties, in sheepskin and a
 * leather cap, its long silk scarf thrown back.
 */
export const HALCYRA: TailoredCostume = {
  headdress: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...raisedWingSleeves(view, wings(dir), UNDERSIDE.furred),
      body: {
        over: (k) =>
          jacket(k, dir) +
          fur(COLLAR[dir], 9, FLEECE) +
          (dir === "left" ? scarfBack(k, dir) : "") +
          wrap(k, dir),
      },
      head: { over: (k) => flyingCap(k, dir) },
    };
  },
};
