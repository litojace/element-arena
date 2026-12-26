import {
  dot,
  flat,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { heldUp } from "../../../free-paw";
import { slungProp } from "../../../modern-designs";
import { sideOf, type Side } from "../../alma-mexicana/garment";
import { STRAW, strawHat } from "../../alma-mexicana/props/straw-hat";
import { CUT, ROUND } from "../../alma-mexicana/sunbara/jacket";
import { bagSleeves, loafShoulders } from "../../bag-sleeves";
import { openShoulders } from "../../bodice";
import type { Drape } from "../../drape";
import { clothFill, fabric } from "../../fabric";
import { fold, headShade, stitches } from "../../folds";
import { strip } from "../../grand-prix/props/panel";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit, TailoredCostume } from "../../types";
import { SHORT_BAGS } from "../../wa-no-kokoro/sunbara/sleeves";
import { leaf, sunflower } from "./sunflower";

const INK = "#4a2e10";
const SHIRT = fabric("cotton", "#fff3d2", {
    light: "#ffffff",
    deep: "#c39c66",
  }),
  GREEN = fabric("cotton", "#5c9a3c", { light: "#b4dc80", deep: "#33601f" }),
  SACK = fabric("hemp", "#d9b47e", { light: "#f7e2b8", deep: "#8f6636" });
const SHADE = [114, 132] as const;

/** The apron: a bib on two straps, a wide skirt, one pocket. */
const apron = (on: Drape, dir: RedesignView) => {
  const c = frontOf(dir) * 1.2;
  const strap = (u: number) => smooth(on.down(u, 106, 134), false);
  if (dir === "up") {
    const cross = "M80 112Q96 128 118 146M120 112Q104 128 82 146";
    return (
      line(cross, INK, 8) +
      line(cross, GREEN.base, 5) +
      line(on.level(146), INK, 7.4) +
      line(on.level(146), GREEN.base, 4.8) +
      line(
        "M100 147Q90 139 87 145Q89 151 100 148Q111 139 113 145Q111 151 100 148M99 149L94 161M101 149L106 161",
        INK,
        5.4,
      ) +
      line(
        "M100 147Q90 139 87 145Q89 151 100 148Q111 139 113 145Q111 151 100 148M99 149L94 161M101 149L106 161",
        GREEN.light,
        2.8,
      )
    );
  }
  const bib: readonly [number, number] = [Math.max(-1, c - 0.36), c + 0.36],
    skirt: readonly [number, number] = [Math.max(-1, c - 0.7), c + 0.7];
  const straps = strap(bib[0] + 0.05) + strap(bib[1] - 0.05);
  const panel = strip(on, bib, [122, 147]) + strip(on, skirt, [144, 163]);
  return (
    line(straps, INK, 8) +
    line(straps, GREEN.base, 5) +
    path(
      panel,
      INK,
      ` stroke="${INK}" stroke-width="4" stroke-linejoin="round"`,
    ) +
    path(panel, GREEN.base, ' stroke="none"') +
    flat(
      strip(on, [skirt[0], skirt[0] + 0.24], [144, 163]),
      GREEN.light,
      0.45,
    ) +
    line(on.level(145, skirt[0], 1), INK, 6) +
    line(on.level(145, skirt[0], 1), GREEN.light, 3.2) +
    stitches(on.level(160.4, ...skirt), GREEN.light, 1.1)
  );
};
const shirt = (k: Kit, dir: RedesignView) => {
  const side: Side = sideOf(dir),
    cut = CUT[side],
    on = ROUND[side];
  const { outline, ends } =
    side === "front"
      ? openShoulders(cut, INK)
      : { outline: cut.replace(/Z$/, ""), ends: "" };
  return (
    k.form(
      cut,
      clothFill(k, "shirt", SHIRT, [48, 128, 152, 152]),
      (side === "front" ? [-0.84, 0.84] : [0.42, 0.74])
        .map((u, i) =>
          fold(k, `s${i}`, on.down(u, 142, 172), 8, SHIRT, { depth: 0.6 }),
        )
        .join("") +
        (dir === "down" ? loafShoulders(k, SHIRT) : "") +
        headShade(k, SHIRT, SHADE) +
        apron(on, dir),
      { outline },
    ) + ends
  );
};
const sleeves = bagSleeves({
  bags: SHORT_BAGS,
  raised: {
    fabric: SHIRT,
    ink: INK,
    ease: [2.6, 4.4, 6],
    cuff: { fabric: GREEN, share: 0.16, line: GREEN.light },
    crush: 0.5,
  },
  raisedWrist: 0.6,
  shade: SHADE,
  openEnd: (mouth: readonly Pt[]) => {
    const d = smooth(mouth, false);
    return (
      line(d, INK, 8) + line(d, GREEN.base, 5.6) + line(d, GREEN.light, 1.1)
    );
  },
});

const seed = (x: number, y: number, turn: number) =>
  group(
    path("M0 -3.4Q2.6 0 0 3.2Q-2.6 0 0 -3.4Z", "#3c2c22", ' stroke-width="1"') +
      line("M0 -2V1.6", "#e8dcc4", 0.9),
    `translate(${x} ${y}) rotate(${turn})`,
  );
/** A small cloth sack, its neck rolled open, full of striped seeds; its foot at (0, 0). */
const sack = (k: Kit) =>
  k.form(
    "M-13 -21Q-18 -8 -15 -1Q0 4 15 -1Q18 -8 13 -21Z",
    clothFill(k, "sack", SACK, [-15, -18, 15, 0]),
    line("M-8 -16Q-10 -8 -8 -2M8 -16Q9 -8 7 -2", SACK.deep, 1.6, 0.7),
  ) +
  dot(0, -22, 15, 5.6, INK) +
  dot(0, -22.2, 13.4, 4.2, SACK.light) +
  dot(0, -22, 11, 3.2, "#5a4028") +
  seed(-6, -23, 70) +
  seed(0, -24.4, 20) +
  seed(6, -23, -60) +
  seed(-1.6, -21.4, 100) +
  seed(3.6, -21, 40);
const HELD = {
  down: "translate(100 159)",
  left: "translate(76 159) scale(.86 1)",
};
const bag = (dir: "down" | "left") => (k: Kit) =>
  heldUp(slungProp("sack", group(sack(k), HELD[dir])));

const FLOWER: Record<RedesignView, string> = {
  down: "translate(118 48)",
  left: "translate(108 48) scale(.94 1)",
  up: "translate(82 48)",
};
const hat = (k: Kit, dir: RedesignView) =>
  strawHat(k, dir, {
    head: "sunbara",
    straw: STRAW,
    y: 62,
    brim: 15,
    crown: 20,
    cut: [0.72, 0.92],
    dome: 5,
    band: { cloth: GREEN, wide: 6 },
    worn: (kit) =>
      dir === "up"
        ? ""
        : group(
            group(leaf, "translate(13 9) rotate(20)") +
              group(leaf, "translate(-12 9) scale(-1 1) rotate(14)") +
              sunflower(kit),
            FLOWER[dir],
          ),
  });

/** Sunbara "Sunflower": it plants one row a day, then sits down to watch it. */
export const SUNFLOWER: TailoredCostume = {
  whole: true,
  heldOff: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      body: {
        keep: CUT[sideOf(dir)],
        over: (k) => shirt(k, dir) + (dir === "up" ? "" : bag(dir)(k)),
      },
      flame: { keep: "", over: (k) => hat(k, dir) },
    };
  },
};
