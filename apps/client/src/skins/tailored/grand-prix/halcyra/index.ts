import { raisedWingSleeves } from "../../raised-wing-sleeves";
import {
  dot,
  flat,
  group,
  line,
  mirrored,
  path,
  smooth,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { sewn, type Drape } from "../../drape";
import { clothFill, fabric } from "../../fabric";
import { fold } from "../../folds";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit, TailoredCostume, TailoredLayers } from "../../types";
import { openHelmet } from "../props/open-helmet";
import { raceSuit, standCollar, SUIT, zipFlap } from "../props/race-suit";
import { softGlow } from "../props/soft-glow";

const INK = "#1d2a63";
const NAVY = fabric("cotton", "#1f4f6e", { light: "#79b6d6", deep: "#0f2c44" }),
  ORANGE = fabric("cotton", "#ff6a3a", { light: "#ffc08a", deep: "#b8361a" });
const STEEL = "#e6ecf5";

/** A strap of the harness along `run`, stitched down both edges. */
const strap = (run: string) =>
  line(run, INK, 7.6) +
  line(run, ORANGE.base, 5.2) +
  `<path d="${run}" fill="none" stroke="${ORANGE.light}" stroke-width="1" stroke-dasharray="2 1.6"/>`;
/** The round lock all its straps click into. */
const lock =
  dot(0, 0, 6.8, 6.8, INK) +
  dot(0, 0, 5.2, 5.2, STEEL) +
  dot(0, 0, 2.6, 2.6, INK) +
  dot(0, 0, 1.4, 1.4, ORANGE.base) +
  line("M-3 -2.6Q-1.6 -4 .4 -4", "#ffffff", 1.2);
const harness = (on: Drape, dir: RedesignView) => {
  const c = frontOf(dir),
    V = 141;
  const slant = (from: number, to: number, v0: number, v1: number) =>
    smooth(
      [0, 0.33, 0.66, 1].map((t) => {
        const { x, y } = on.spot(from + (to - from) * t, v0 + (v1 - v0) * t);
        return [x, y] as const;
      }),
      false,
    );
  // From behind the rest of it lies over the wings.
  if (dir === "up")
    return strap(on.level(V + 3)) + strap(smooth(on.down(0, 134, 164), false));
  const reach = dir === "left" ? 0.42 : 0.6;
  return (
    strap(on.level(V + 3)) +
    strap(slant(Math.max(-0.98, c - reach), c, 110, V)) +
    strap(slant(c + reach, c, 110, V)) +
    strap(smooth(on.down(c, V, 164), false)) +
    sewn(lock, on.spot(c, V))
  );
};
/** Behind, its shoulder straps lie over the roots of the wings. */
const crossing = (k: Kit) =>
  strap("M80 116Q87 127 100 135") +
  strap("M120 116Q113 127 100 135") +
  group(
    path("M-6 -5H6V5H-6Z", STEEL, ' stroke-width="1.7"') +
      line("M-3.4 0H3.4", INK, 1.7),
    "translate(100 134)",
  ) +
  standCollar(k, "up", ORANGE);
const suit = (k: Kit, dir: RedesignView) => {
  const on = SUIT.on[dir === "left" ? "side" : "front"];
  return raceSuit(k, dir, {
    cloth: NAVY,
    collar: ORANGE,
    ink: INK,
    sewnOn: () => zipFlap(on, dir, NAVY, [118, 138]) + harness(on, dir),
  });
};

/** A short sleeve round the root of each wing, its end a broad orange band. */
const SLEEVE = {
  open: {
    shape:
      "M112 110Q129 108.6 139 118Q146 125 148.6 133.6Q141 141 132 138Q125 142 119 138Q117 122 112 110Z",
    outline:
      "M124 110.6Q133 112.4 139 118Q146 125 148.6 133.6Q141 141 132 138Q125 142 119 138L117.6 130",
    band: "M147 132Q140.6 137.6 132.4 134.6Q125.6 138.6 118 135",
  },
  /** From behind it goes on to the middle of the back. */
  behind: {
    shape:
      "M99 118Q116 112.4 128 113.4Q135 115 139.6 119Q146 125 148.6 133.6Q141 141 132 138Q125 142 118 138Q109 141 99 139Z",
    outline:
      "M128 113.4Q135 115 139.6 119Q146 125 148.6 133.6Q141 141 132 138Q125 142 118 138Q109 141 99 139",
    band: "M147 132Q140.6 137.6 132.4 134.6Q125.6 138.6 117.4 134.6Q108 137.6 97 135.4",
  },
  side: {
    shape:
      "M95 122Q98 113 109 113.4Q121 115 128 124Q133 130 135.6 135.6Q127 144 115 141Q104 140.6 97.4 135Q93 129 95 122Z",
    outline:
      "M128 124Q133 130 135.6 135.6Q127 144 115 141Q104 140.6 97.4 135Q95 132 94.4 128",
    band: "M134 134.4Q126 140.4 115 137.6Q104.4 137 97.6 131.6",
  },
} as const;
/** Its open side: what it has no line on at rest. */
const UNDERSIDE_OF_BAND = "M117.6 130Q115.8 118 112 110";
const sleeve = (k: Kit, name: string, seen: keyof typeof SLEEVE) => {
  const { shape, outline, band } = SLEEVE[seen];
  return k.form(
    shape,
    clothFill(k, name, NAVY, [100, 112, 146, 138]),
    fold(
      k,
      `${name}f`,
      [
        [120, 114],
        [127, 122],
        [129, 134],
      ],
      5,
      NAVY,
      { depth: 0.6 },
    ) +
      line(band, INK, 9.6) +
      line(band, ORANGE.base, 7.4) +
      line(band, STEEL, 2),
    { outline: outline },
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
              crossing(k),
          },
        };

/** One pale-gold feather, its quill at the lower end, round (0, 0). */
const PLUME = {
  /** Slim and bent, round at the tip, its barbs split on both edges. */
  vane: "M-2.4 12.6Q-7.4 9.6 -7.4 4L-4.6 4.4L-7.8 0Q-8 -8 -3.6 -14.6Q.4 -20.6 6.4 -21.4Q10.6 -21 10 -15.4Q9.4 -9.6 6.6 -4.6L3.8 -5L5.4 -1.6Q3.4 5 1.6 9.4Q.4 12.4 -2.4 12.6Z",
  shaft: "M-4.4 21.4Q-3 6 1 -5Q3.4 -12 7 -17.6",
  /** The far half of the vane, a little in the shade. */
  shade:
    "M-2.4 12.6Q-1.6 2 1 -5Q3.4 -12 7 -17.6L10.6 -20V-15Q9.4 -9.6 6.6 -4.6L5.4 -1.6Q3.4 5 1.6 9.4Q.4 12.4 -2.4 12.6Z",
  /** The soft down at its foot. */
  down: "M-3 14Q-8.6 14.6 -8.2 10Q-5.6 11 -2.8 9.6Q.6 10.6 3.4 9Q4.2 13.8 -3 14Z",
};
const feather = (k: Kit) =>
  softGlow(k, "feather", "#ffe9a6", [0, -2, 21], 0.8) +
  line(PLUME.shaft, INK, 4.6) +
  path(PLUME.down, "#fffdf2", ` stroke="${INK}" stroke-width="1.8"`) +
  path(
    PLUME.vane,
    k.linear(
      "vane",
      [-4, 13, 7, -20],
      [
        [0, "#fff6cf"],
        [0.6, "#ffe69a"],
        [1, "#f6c659"],
      ],
    ),
    ' stroke="none"',
  ) +
  flat(PLUME.shade, "#e2a63c", 0.38) +
  path(PLUME.vane, "none", ` stroke="${INK}" stroke-width="2"`) +
  line(
    "M-6 -2.6L-1.6 1.4M-5.4 -8L.2 -3.6M-2.4 -13.6L2.4 -9.4",
    "#fffbe6",
    1.2,
    0.9,
  ) +
  line(PLUME.shaft, "#fffdf2", 1.7);
/** Swept back over the shell: from the brow, along the side, and behind. */
const FEATHER: Record<RedesignView, string> = {
  down: "translate(99 51.4) rotate(50) scale(.66)",
  left: "translate(122.4 74) rotate(48) scale(.74)",
  up: "translate(100 73) rotate(-14) scale(1.16)",
};
const helmet = (k: Kit, dir: RedesignView) =>
  openHelmet(k, dir, {
    shell: { lit: "#5fa6cc", base: NAVY.base, deep: NAVY.deep },
    ink: INK,
    rim: ORANGE.base,
    painted: () => group(feather(k), FEATHER[dir]),
  });

/**
 * Halcyra "Air Race Ace": round the pylons on its own wings, strapped into a
 * bright harness.
 */
export const HALCYRA: TailoredCostume = {
  headdress: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...raisedWingSleeves(view, wings(dir), UNDERSIDE_OF_BAND),
      body: { over: (k) => suit(k, dir) },
      head: { over: (k) => helmet(k, dir) },
    };
  },
};
