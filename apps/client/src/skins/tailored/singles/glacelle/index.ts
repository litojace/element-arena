import {
  group,
  line,
  ribbon,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT } from "../../alma-mexicana/garment";
import type { Drape } from "../../drape";
import { clothFill, fabric } from "../../fabric";
import { onFins } from "../../fins";
import { fold } from "../../folds";
import { standCollar } from "../../grand-prix/props/race-suit";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit, TailoredCostume } from "../../types";
import { pearl, scallop } from "./shell";

const INK = "#06061a",
  MAGENTA = "#ff5fd8";
const MIDNIGHT = fabric("silk", "#2c3796", {
    light: "#8ea6ff",
    deep: "#121650",
  }),
  VEIL = fabric("silk", "#1d6f9a", { light: "#7de8ee", deep: "#143a6e" });

/** The hem's waves, as kelp has them: `up` above the hem, all the way round. */
const wave = (on: Drape, v: number, deep: number, count = 7) =>
  smooth(
    Array.from({ length: count * 4 + 1 }, (_, i): Pt => {
      const { x, y } = on.spot(
        -1 + i / (count * 2),
        v + deep * Math.sin((i * Math.PI) / 2),
      );
      return [x, y];
    }),
    false,
  );
const dress = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: SHIRT,
    cloth: MIDNIGHT,
    ink: INK,
    folds: [
      [-0.7, 126, 7],
      [-0.25, 138, 5],
      [0.25, 138, 5],
      [0.7, 126, 7],
    ],
    sewnOn: (_, on) => {
      const c = frontOf(dir);
      // A sash of sea silk under the bust, a wave of it above the hem.
      return (
        line(wave(on, 149.6, 1.8), VEIL.deep, 5.4) +
        line(wave(on, 149, 1.8), VEIL.base, 3.6) +
        line(wave(on, 148.2, 1.8), VEIL.light, 1.2, 0.9) +
        line(on.level(156.6), INK, 7) +
        line(on.level(155.8), MAGENTA, 4) +
        line(on.level(154.8), "#ffc4f0", 1.2, 0.9) +
        (dir === "up"
          ? ""
          : [-0.34, 0.34]
              .map((u) =>
                line(
                  smooth(on.down(c + u, 112, 146), false),
                  MIDNIGHT.light,
                  1.1,
                  0.5,
                ),
              )
              .join(""))
      );
    },
  }) + standCollar(k, dir, VEIL, false);

/** A fin's sleeve: a band round its root, and three ribbons that hang from it as kelp. */
const RIBBONS: readonly {
  at: readonly (readonly [number, number, number])[];
  cloth: typeof VEIL;
}[] = [
  {
    at: [
      [147, 141, 3.6],
      [149, 151, 5],
      [146.6, 161, 4.6],
      [149, 170, 3.2],
      [148, 176, 0.8],
    ],
    cloth: VEIL,
  },
  {
    at: [
      [131, 142, 4],
      [129.6, 152, 5.4],
      [132.4, 162, 4.8],
      [130, 171, 3.2],
      [131, 177, 0.8],
    ],
    cloth: VEIL,
  },
  {
    at: [
      [139, 142, 4.4],
      [141, 153, 6],
      [138, 164, 5.2],
      [140.4, 174, 3.4],
      [139.4, 180, 0.8],
    ],
    cloth: MIDNIGHT,
  },
];
const sleeve = (k: Kit) =>
  RIBBONS.map(({ at, cloth }, i) => {
    const middle = smooth(
      at.map(([x, y, half]): Pt => [x + half * 0.9, y]),
      false,
    );
    const xs = at.map(([x]) => x);
    return k.form(
      ribbon(at),
      clothFill(k, `ribbon${i}`, cloth, [
        Math.min(...xs) - 5,
        150,
        Math.max(...xs) + 5,
        154,
      ]),
      line(middle, MAGENTA, 2.4) +
        line(
          smooth(
            at.slice(0, 4).map(([x, y, half]): Pt => [x - half * 0.35, y]),
            false,
          ),
          cloth.light,
          1.2,
          0.7,
        ),
    );
  }).join("") +
  k.form(
    "M114 112Q126 106.6 136 110Q148 114.6 154.6 123Q157.4 134 151.4 146.4Q138 149.6 126 146Q118 134 114 112Z",
    clothFill(k, "sleeve", MIDNIGHT, [118, 112, 150, 146]),
    fold(
      k,
      "sleevef",
      [
        [120, 122],
        [134, 124],
        [150, 130],
      ],
      6,
      MIDNIGHT,
      { depth: 0.5 },
    ) +
      line("M154.4 121Q157.4 134 151 147", INK, 7.6) +
      line("M154 121Q156.8 134 150.4 147", MAGENTA, 4.4) +
      line("M152.4 122Q155 134 149 146", "#ffc4f0", 1.2, 0.9),
    {
      outline:
        "M114 112Q126 106.6 136 110Q148 114.6 154.6 123Q157.4 134 151.4 146.4Q138 149.6 126 146",
    },
  );

const throat = (k: Kit, dir: RedesignView) => {
  if (dir === "up") return "";
  const { x, y } = SHIRT.on[dir === "left" ? "side" : "front"].spot(
    frontOf(dir),
    118.4,
  );
  return group(pearl(k), `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
};
/** The scallop in its hair, on its left; from behind it is on that same side. */
const SHELL: Record<RedesignView, string> = {
  down: "translate(121 65) rotate(24)",
  left: "translate(108 64) rotate(10)",
  up: "translate(79 65) rotate(-24)",
};

/** Glacelle "Deep Glow": it dances where the sun has never been, by the light of one pearl. */
export const DEEP_GLOW: TailoredCostume = {
  whole: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...onFins(view, sleeve),
      body: { over: (k) => dress(k, dir) + throat(k, dir) },
      flame: { over: (k) => group(scallop(k), SHELL[dir]) },
    };
  },
};
