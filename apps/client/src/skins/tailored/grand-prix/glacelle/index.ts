import { flat, line, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT } from "../../alma-mexicana/garment";
import type { Drape } from "../../drape";
import { clothFill, fabric } from "../../fabric";
import { onFins } from "../../fins";
import { fold } from "../../folds";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit, TailoredCostume } from "../../types";
import { openHelmet } from "../props/open-helmet";
import { standCollar } from "../props/race-suit";
import { softGlow } from "../props/soft-glow";

const INK = "#1f5480";
const ICE = fabric("silk", "#7fc8ff", { light: "#e2f6ff", deep: "#3d83c4" }),
  DEEP = fabric("cotton", "#2f6cb4", { light: "#9ad0ff", deep: "#1b4478" });
const HEM = 151;

/** The seams between the baffles of down, each puffed and lit from above. */
const baffles = (on: Drape) =>
  [120, 129.4, 138.8, 148.2]
    .map(
      (v) =>
        line(on.level(v + 1.6), ICE.light, 2.6, 0.75) +
        line(on.level(v - 1.6), ICE.deep, 2.6, 0.32) +
        line(on.level(v), ICE.deep, 1.4),
    )
    .join("");
/** White arrows of the course, one under the other, all the way round. */
const chevrons = (on: Drape, dir: RedesignView) => {
  const c = frontOf(dir);
  const run = (v: number) => {
    const at = (u: number, dv: number): Pt => {
      const { x, y } = on.spot(Math.max(-1, Math.min(1, u)), v + dv);
      return [x, y];
    };
    const pts = [at(-1, -7), at(c, 5), at(1, -7)];
    return `M${pts.map((p) => p.map((n) => n.toFixed(1)).join(" ")).join("L")}`;
  };
  return [128, 139]
    .map(
      (v) =>
        `<path d="${run(v)}" fill="none" stroke="${DEEP.base}" stroke-width="7.4"/><path d="${run(v)}" fill="none" stroke="#ffffff" stroke-width="4.8"/>`,
    )
    .join("");
};
const jacket = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: SHIRT,
    cloth: ICE,
    ink: INK,
    sewnOn: (_, on) =>
      baffles(on) +
      chevrons(on, dir) +
      // Gathered at the hem on a dark band.
      flat(on.band(HEM, 164), DEEP.base) +
      line(on.level(HEM), INK, 1.5) +
      line(on.level(HEM + 3), DEEP.light, 1.1, 0.7),
  }) + standCollar(k, dir, DEEP, false);

/** A short puffed sleeve round the root of a fin, on the viewer's right. */
const SLEEVE = {
  shape:
    "M112 110Q125 105 132 109.4Q139.6 115 140.6 126Q140.6 138 131 149Q124 147 121 138.6Q115 124 112 110Z",
  outline:
    "M112 110Q125 105 132 109.4Q139.6 115 140.6 126Q140.6 138 131 149Q124 147 121 138.6",
  cuff: "M133 110.4Q139.6 116 140 126Q140 137.4 131.4 148",
  seam: "M124 108Q131.6 116 132 128Q131 138 126.4 145.6",
};
const sleeve = (k: Kit) =>
  k.form(
    SLEEVE.shape,
    clothFill(k, "sleeve", ICE, [118, 108, 142, 148]),
    fold(
      k,
      "sleevef",
      [
        [113, 122],
        [121, 123],
        [129, 126],
      ],
      5,
      ICE,
      { depth: 0.5 },
    ) +
      line(SLEEVE.seam, ICE.deep, 1.4) +
      line(
        "M126.6 109Q134 117 134.2 128Q133 138.6 128.6 146",
        ICE.light,
        2,
        0.8,
      ) +
      line(SLEEVE.cuff, INK, 7.4) +
      line(SLEEVE.cuff, "#ffffff", 4.8),
    { outline: SLEEVE.outline },
  );

/** One wide pane that mirrors the sky over a snowy ridge, pushed up. */
const PANE: Record<"down" | "left", { shape: string; strap: string }> = {
  down: {
    shape:
      "M66 56Q67 47 78 44.6Q100 40.6 122 44.6Q133 47 134 56Q134 64.4 124 65.4Q112 66 105 63.4Q100 61.6 95 63.4Q88 66 76 65.4Q66 64.4 66 56Z",
    strap: "M48 74Q56 60 69 55M152 74Q144 60 131 55",
  },
  left: {
    shape:
      "M61 58Q60 49 67.6 44.4Q78 40 88 43.4Q95.4 47 94.4 56Q92.6 64 83 64.6Q72 66.6 66 65.6Q61.6 64.4 61 58Z",
    strap: "M91 54Q124 56 152 82",
  },
};
/** Its strap round the shell, which cuts it at both sides. */
const strap = (dir: RedesignView) => {
  const d = dir === "up" ? "M50 72Q100 92 150 72" : PANE[dir].strap;
  return line(d, INK, 9) + line(d, DEEP.base, 6.6) + line(d, "#ffffff", 1.6);
};
const goggle = (k: Kit, dir: RedesignView) => {
  if (dir === "up") return "";
  const { shape } = PANE[dir],
    [x0, x1] = dir === "left" ? [62, 94] : [67, 133];
  const mid = (x0 + x1) / 2;
  return (
    softGlow(
      k,
      "pane",
      "#c8f4ff",
      [mid, 54, dir === "left" ? 30 : 46],
      1,
      0.58,
    ) +
    line(shape, INK, 5.4) +
    line(shape, "#ffffff", 2.4) +
    k.cut(
      flat(
        "M40 30H160V80H40Z",
        k.linear(
          "pane",
          [mid, 42, mid, 66],
          [
            [0, "#4a7dff"],
            [0.45, "#7fe0ff"],
            [0.72, "#ffd0a0"],
            [1, "#ff9a6b"],
          ],
        ),
      ) +
        // The ridge it looks at.
        flat(
          `M${x0} 70V60L${mid - 10} 55L${mid - 3} 60L${mid + 6} 53.6L${x1 + 2} 62V70Z`,
          "#ffffff",
          0.85,
        ) +
        flat(
          `M${x0 + 9} 40L${x0 + 16} 40L${x0 + 7} 70H${x0}Z`,
          "#ffffff",
          0.55,
        ),
      shape,
    ) +
    `<path d="${shape}" fill="none" stroke="${INK}" stroke-width="1.2"/>`
  );
};
const helmet = (k: Kit, dir: RedesignView) =>
  openHelmet(k, dir, {
    shell: { lit: "#ffffff", base: "#eef6ff", deep: "#9dbfe2" },
    ink: INK,
    rim: DEEP.base,
    painted: () => strap(dir),
  }) + goggle(k, dir);

/**
 * Glacelle "Ice Track": first down the frozen stage, in a down jacket and one
 * wide goggle that mirrors the mountains.
 */
export const GLACELLE: TailoredCostume = {
  headdress: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...onFins(view, sleeve),
      body: { over: (k) => jacket(k, dir) },
      head: { over: (k) => helmet(k, dir) },
      flame: { keep: "" },
    };
  },
};
