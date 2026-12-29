import {
  group,
  line,
  mirroredPath,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, GOWN } from "../../alma-mexicana/garment";
import { sewn, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { onFins } from "../../fins";
import { fold } from "../../folds";
import { pleated } from "../../pleats";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type {
  Kit,
  TailoredCostume,
  TailoredLayers,
  TailorView,
} from "../../types";
import { inked } from "../props/inked";
import { BLUE, GOLD, INK } from "./cloth";
import { heldBook, NOTES } from "./songbook";

/** The gold stole: round the neck, both its ends hanging straight down. */
const END = 152;
const stole = (k: Kit, on: Drape, dir: RedesignView) => {
  const cloth = clothFill(k, "stole", GOLD, [76, 108, 126, END]);
  if (dir === "up")
    return inked(
      path("M72 104H128L124 118Q100 134 76 118Z", cloth) +
        line("M77 113Q100 127 123 113", GOLD.deep, 1.3),
      INK,
    );
  const c = frontOf(dir);
  const half = (way: 1 | -1) => {
    const far = dir === "left" && way < 0 ? 0.66 : 1,
      u = (inner: number) => c + way * inner * far;
    const inner: Pt[] = [
        [on.spot(u(0.3), 106).x, 106],
        ...on.down(u(0.13), 124, END, 4),
      ],
      outer: Pt[] = [
        [on.spot(u(0.74), 106).x, 106],
        ...on.down(u(0.44), 124, END, 4),
      ];
    const { x, y } = on.spot(u(0.285), END);
    return (
      path(
        `${smooth(inner, false)}L${x} ${y + 5}L${outer[4].join(" ")}${smooth([...outer].reverse(), false).replace("M", "L")}Z`,
        cloth,
      ) +
      line(
        smooth(
          on.down(u(0.37), 124, END - 1).map(([px, py]): Pt => [px, py]),
          false,
        ),
        GOLD.deep,
        1,
        0.7,
      ) +
      sewn(group(NOTES(BLUE.deep), "scale(.92)"), on.spot(u(0.285), END - 8))
    );
  };
  return inked(half(-1) + half(1), INK);
};
const robe = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: GOWN,
    cloth: BLUE,
    ink: INK,
    folds: [
      [-0.72, 122, 6],
      [0.7, 122, 6],
    ],
    sewnOn: (kit, on) =>
      pleated(on, 9).relief(126, 172, BLUE.deep, BLUE.light) +
      line(on.level(161.4), GOLD.base, 2) +
      stole(kit, on, dir),
  });
/** A wide bell of the same cloth round the root of a fin, the fin free of it. */
const BELL = {
  shape:
    "M112 109Q126 104.6 134 110Q141 118 141.6 130Q141 144 131 153Q123.6 150 120.4 140Q115 124 112 109Z",
  outline:
    "M112 109Q126 104.6 134 110Q141 118 141.6 130Q141 144 131 153Q123.6 150 120.4 140",
  mouth: "M134.4 111Q140.6 119 140.8 130Q140 143 131.4 151.6",
};
const PAST_BELL = "M127 60L260 60L260 210L127 210Z";
const bell = (k: Kit) =>
  k.form(
    BELL.shape,
    clothFill(k, "bell", BLUE, [116, 108, 142, 150]),
    fold(
      k,
      "bellf",
      [
        [114, 122],
        [125, 123],
        [138, 127],
      ],
      5,
      BLUE,
      { depth: 0.7 },
    ) +
      line(BELL.mouth, GOLD.deep, 5) +
      line(BELL.mouth, GOLD.base, 3),
    { outline: BELL.outline },
  );
const sleeves = (view: TailorView): TailoredLayers => {
  const { dir } = view,
    { armL, armR } = onFins(view, bell);
  if (dir === "left") return { armL, armR };
  return {
    armR: {
      keep: PAST_BELL,
      ...(dir === "up" && { under: heldBook(dir) }),
      over: armR!.over,
    },
    armL: {
      keep: mirroredPath(PAST_BELL),
      over: (k) => armL!.over!(k) + (dir === "down" ? heldBook(dir)(k) : ""),
    },
  };
};

/**
 * Glacelle "Choir Soloist": a pleated robe in the choir's blue, notes sewn on
 * its gold stole, the songbook open in its fin.
 */
export const GLACELLE: TailoredCostume = {
  ownCrest: true,
  dress: (view) => ({
    ...sleeves(view),
    body: {
      ...(view.dir === "left" && { under: heldBook(view.dir) }),
      over: (k) => robe(k, view.dir),
    },
  }),
};
