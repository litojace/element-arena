import { flat, line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { collarBand } from "../../collar-band";
import { drape, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fading, fold, headShade, seam } from "../../folds";
import type { Kit } from "../../types";
import { waves } from "../patterns";
import { FOAM, INDIGO, RED, SHADE, WHITE } from "./cloth";

/**
 * A drummer's happi: a straight coat to the hip that hangs open over a belly
 * wound in bleached cotton, a red band down both fronts and waves round the hem.
 */
type Side = "front" | "side";
const CUT: Record<Side, string> = {
  front:
    "M84 106Q77 112 74 121Q70.4 134 69.4 148L67 163.4Q83 169.4 100 169.4Q117 169.4 133 163.4L130.6 148Q129.6 134 126 121Q123 112 116 106Z",
  side: "M86 106Q78 112 75.6 121.6Q72 134 71.4 148L69.6 163.4Q85 169.4 101 169.4Q118 169.4 133 163.4L130.4 148Q129.6 133 123.4 120.6Q120 112 113 106Z",
};
const ROUND: Record<Side, Drape> = {
  front: drape([
    [108, 80, 120, 4],
    [121, 74, 126, 5],
    [148, 69.4, 130.6, 6],
    [166, 66.8, 133.2, 6],
  ]),
  side: drape([
    [108, 83, 117, 4],
    [121, 75.6, 123.4, 5],
    [148, 71.4, 130.4, 6],
    [166, 69.4, 133, 6],
  ]),
};
/** How far round each front reaches, at the neck and at the hem. */
const OPEN: Record<
  "down" | "left",
  readonly [left: readonly [number, number], right: readonly [number, number]]
> = {
  down: [
    [-0.36, -0.42],
    [0.36, 0.42],
  ],
  left: [
    [-0.94, -0.98],
    [-0.12, -0.2],
  ],
};
const edge = (on: Drape, [top, foot]: readonly [number, number]) =>
  [0, 0.3, 0.65, 1].map((t): Pt => {
    const { x, y } = on.spot(top + (foot - top) * t, 109 + 59 * t);
    return [x, y];
  });
/** The cotton wound round the belly, turn on turn. */
const wound = (on: Drape) =>
  flat(on.band(110, 170), WHITE.base) +
  [124, 130, 136, 142, 148, 154]
    .map((v, i) =>
      line(on.level(v, -0.8, 0.6), WHITE.deep, 1.2, i % 2 ? 0.55 : 0.8),
    )
    .join("");
const fronts = (k: Kit, dir: "down" | "left", on: Drape) => {
  const [left, right] = OPEN[dir].map((way) => edge(on, way));
  const opening = `${smooth(left, false)}${smooth([...right].reverse(), false).replace("M", "L")}Z`;
  const band = (name: string, run: readonly Pt[]) =>
    collarBand(k, name, run, {
      cloth: RED,
      on: INDIGO,
      wide: 6.4,
      worked: (lineAt) => line(lineAt(0.3) + lineAt(-0.3), FOAM, 0.9, 0.9),
    });
  return (
    k.form(opening, WHITE.base, wound(on) + headShade(k, WHITE, SHADE), {
      outline: "",
    }) +
    band("bandL", left) +
    band("bandR", right)
  );
};
export const happi = (k: Kit, dir: RedesignView) => {
  const side: Side = dir === "left" ? "side" : "front",
    on = ROUND[side],
    fall = (u: number, name: string, wide: number) =>
      fold(k, name, on.down(u, 126, 170), wide, INDIGO, { depth: 0.6 });
  return k.form(
    CUT[side],
    clothFill(k, "happi", INDIGO, [70, 120, 130, 150]),
    waves(
      on,
      // They climb higher up the back, where no front opens.
      dir === "up"
        ? { from: 137, rows: 6, tall: 7, count: 8 }
        : { from: 150, rows: 3, tall: 7, count: 8 },
      { ground: "#3350ad", foam: FOAM },
    ) +
      fall(dir === "left" ? 0.4 : 0.72, "h0", 6) +
      (dir === "left" ? "" : fall(-0.72, "h1", -5)) +
      (dir === "up"
        ? seam(on.down(0, 108, 122), INDIGO, 1.1)
        : fronts(k, dir, on)) +
      fading(k, "happifar", on.down(1, 108, 170), 12, INDIGO.deep, 0.6, true) +
      headShade(k, INDIGO, SHADE),
  );
};
