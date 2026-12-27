import { dot, line, path, type Pt } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { sewn, type Drape } from "../../drape";
import { clothFill, fabric } from "../../fabric";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { bandOf, fullCap, placesOf, type FullCap } from "../props/full-cap";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { raceSuit, SUIT, zipFlap } from "../props/race-suit";
import { steady } from "../props/soft-glow";
import { BOULDER, tire } from "./tire";

const INK = "#432a1a";
const BLACK = fabric("cotton", "#3a3a48", {
    light: "#8d8fae",
    deep: "#1b1a26",
  }),
  LIME = fabric("cotton", "#d8ff3a", { light: "#f8ffc0", deep: "#8cb01c" });

/** One jagged stripe all the way round. */
const zigzag = (on: Drape) => {
  const teeth = 14;
  const run = Array.from({ length: teeth + 1 }, (_, i): Pt => {
    const { x, y } = on.spot(-1 + (2 * i) / teeth, i % 2 ? 142.4 : 134.6);
    return [x, y];
  });
  const d = `M${run.map((p) => p.map((n) => n.toFixed(1)).join(" ")).join("L")}`;
  const drawn = (color: string, wide: number, seen = 1) =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${wide}" stroke-linejoin="round" opacity="${seen}"/>`;
  // Its paint shines, softly and steadily, on the black.
  return (
    steady(
      [17, 15, 13, 11, 9].map((wide) => drawn(LIME.base, wide, 0.11)).join(""),
    ) +
    drawn(BLACK.deep, 6.6) +
    drawn(LIME.base, 4.2) +
    drawn("#fbffd8", 1.3, 0.9)
  );
};
const overall = (k: Kit, dir: RedesignView) => {
  const on = SUIT.on[dir === "left" ? "side" : "front"];
  return raceSuit(k, dir, {
    cloth: BLACK,
    collar: LIME,
    ink: INK,
    sewnOn: () => zipFlap(on, dir, BLACK) + zigzag(on),
  });
};
const { front, side } = ARM_POSES.wombolder;
const LONG = 0.56;
const sleeves = pairOfSleeves(
  {
    fabric: BLACK,
    ink: INK,
    ease: [3, 3, 3],
    cuff: { fabric: LIME, share: 0.16, line: LIME.deep },
  },
  { front: endingAt(front, LONG), near: endingAt(side, LONG) },
);
/** Its bandana, tied close round the skull, the knot and two ends behind. */
const BANDANA: FullCap = {
  head: "wombolder",
  cloth: LIME,
  brow: 67,
  nape: 78,
  top: 50,
  past: 1.4,
  out: 1,
  broad: 0.84,
  worn: (on) =>
    [-0.8, -0.4, 0, 0.4, 0.8]
      .map((u) => sewn(dot(0, 0, 1.9, 1.9, BLACK.base), on.round.spot(u, 58.6)))
      .join("") +
    line(bandOf(on, 0), INK, 9.4) +
    line(bandOf(on, 0), BLACK.base, 7),
};
const knot = (k: Kit, x: number, y: number) => {
  const tail = (name: string, way: 1 | -1, long: number) =>
    k.form(
      `M${x} ${y}Q${x + way * 9} ${y + 5} ${x + way * 13} ${y + long}Q${x + way * 7} ${y + long + 1} ${x + way * 2} ${y + long - 4}Q${x + way * 1.4} ${y + 8} ${x} ${y}Z`,
      clothFill(k, name, LIME, [x - 12, y, x + 12, y + long]),
      "",
    );
  return (
    tail("taila", -1, 17) +
    tail("tailb", 1, 19) +
    path(
      `M${x - 5.4} ${y - 3}Q${x} ${y - 6.4} ${x + 5.4} ${y - 3}Q${x + 6.4} ${y + 3} ${x + 3} ${y + 5}Q${x} ${y + 6} ${x - 3} ${y + 5}Q${x - 6.4} ${y + 3} ${x - 5.4} ${y - 3}Z`,
      LIME.base,
    )
  );
};
const bandana = (k: Kit, dir: RedesignView) => {
  const cap = fullCap(k, dir, BANDANA);
  if (dir === "down") return cap;
  const { edge } = placesOf(dir, BANDANA);
  const [x, y] = edge[dir === "up" ? (edge.length - 1) / 2 : edge.length - 1];
  // In profile it is on the nape, past the head's own edge.
  return dir === "up" ? cap + knot(k, x, y) : knot(k, x - 1, y) + cap;
};

/**
 * Wombolder "Monster Wheel": the boulder it carries now sits in the one tire
 * big enough for it.
 */
export const WOMBOLDER: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, BLACK),
      ...sleeves(view),
      body: { over: (k) => overall(k, dir) },
      wings: { keep: BOULDER[dir], over: (k) => tire(k, dir, INK) },
      head: { over: (k) => bandana(k, dir) },
      flame: { keep: "" },
    };
  },
};
