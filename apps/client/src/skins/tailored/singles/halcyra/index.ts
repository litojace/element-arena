import { raisedWingSleeves } from "../../raised-wing-sleeves";
import {
  flat,
  group,
  line,
  mirrored,
  path,
  smooth,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT } from "../../alma-mexicana/garment";
import type { Drape } from "../../drape";
import { fabric } from "../../fabric";
import { strip } from "../../grand-prix/props/panel";
import { standCollar } from "../../grand-prix/props/race-suit";
import { pleated } from "../../pleats";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit, TailoredCostume, TailoredLayers } from "../../types";
import { onSkull } from "../props/on-skull";
import { crane } from "./crane";

const INK = "#3a3440";
const PAPER = fabric("cotton", "#fbf6ec", {
    light: "#ffffff",
    deep: "#b9ab9c",
  }),
  CRIMSON = fabric("cotton", "#d92a35", { light: "#ff8d84", deep: "#8a1422" });

const WAIST = 143;
/** Below the belt the paper is pleated, every other face crimson. */
const skirt = (on: Drape) => {
  const folds = pleated(on, 9, 2.2),
    top = folds.points(WAIST),
    foot = folds.points(163);
  const at = (p: readonly number[]) => p.map((v) => v.toFixed(1)).join(" ");
  const faces = top
    .slice(0, -1)
    .map((p, i) =>
      i % 2
        ? `M${at(p)}L${at(top[i + 1]!)}L${at(foot[i + 1]!)}L${at(foot[i]!)}Z`
        : "",
    )
    .join("");
  return (
    flat(faces, CRIMSON.base) + folds.relief(WAIST, 163, PAPER.deep, "#ffffff")
  );
};
/** Two fronts folded across each other, their edges turned to the red side. */
const lapels = (on: Drape, dir: RedesignView) => {
  if (dir === "up")
    // One long crease down the back, and two that run to it.
    return line(
      `${smooth(on.down(0, 112, WAIST), false)}M${on.spot(-0.8, 116).x} 118L100 134L${on.spot(0.8, 116).x} 118`,
      PAPER.deep,
      1.5,
    );
  const c = frontOf(dir),
    left = on.spot(Math.max(-0.96, c - 0.52), 108),
    right = on.spot(c + 0.52, 108),
    { x, y } = on.spot(c + 0.06, WAIST);
  return (
    path(
      `M${left.x} ${left.y}L${x} ${y}L${x - 7} ${y}L${left.x - 6} ${left.y + 9}Z`,
      CRIMSON.base,
      ' stroke-width="1.6"',
    ) +
    path(
      `M${right.x} ${right.y}L${x - 9} ${y}L${x + 1} ${y}L${right.x + 7} ${right.y + 9}Z`,
      CRIMSON.base,
      ' stroke-width="1.6"',
    ) +
    line(
      `M${right.x + 1} ${right.y + 3}L${x - 5} ${y - 1}`,
      CRIMSON.light,
      1.2,
      0.8,
    )
  );
};
const coat = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: SHIRT,
    cloth: PAPER,
    ink: INK,
    folds: [],
    sewnOn: (_, on) => {
      const c = frontOf(dir);
      return (
        lapels(on, dir) +
        skirt(on) +
        line(on.level(WAIST), INK, 8) +
        line(on.level(WAIST), CRIMSON.base, 5.4) +
        line(on.level(WAIST - 1.4), CRIMSON.light, 1.1, 0.8) +
        (dir === "up"
          ? ""
          : flat(
              strip(on, [c - 0.12, c + 0.12], [WAIST - 2.7, WAIST + 2.7]),
              PAPER.base,
            ))
      );
    },
  }) + standCollar(k, dir, CRIMSON, false);

/**
 * A sleeve on the root of each wing, folded from one sheet: a face that takes
 * the light, one that turns from it, and a red point at each corner.
 */
const FOLDED = {
  open: {
    edge: "M112 109L129 108.6L146 122L150 138L137 133L129 143L118 136Z",
    shade: "M129 108.6L146 122L150 138L137 133Z",
    creases: "M112 109L137 133M129 108.6L129 143",
    points: "M150 138L137 133L144.4 128ZM129 143L118 136L126 130Z",
  },
  behind: {
    edge: "M99 117L128 112L146 122L150 138L137 134L128 144L114 136L99 141Z",
    shade: "M128 112L146 122L150 138L137 134Z",
    creases: "M99 117L137 134M128 112L128 144M99 117L114 136",
    points: "M150 138L137 134L144.4 128ZM128 144L114 136L124 130Z",
  },
  side: {
    edge: "M95 121L103 112L120 114L134 129L137 139L123 136L114 145L103 138L94 135Z",
    shade: "M120 114L134 129L137 139L123 136Z",
    creases: "M103 112L123 136M120 114L114 145M95 121L103 138",
    points: "M137 139L123 136L130 129ZM114 145L103 138L112 131Z",
  },
} as const;
const sleeve = (k: Kit, name: string, seen: keyof typeof FOLDED) => {
  const { edge, shade, creases, points } = FOLDED[seen];
  return k.form(
    edge,
    k.linear(
      name,
      [100, 110, 146, 140],
      [
        [0, PAPER.light],
        [0.5, PAPER.base],
        [1, "#d8ccbc"],
      ],
    ),
    flat(shade, PAPER.deep, 0.4) +
      flat(points, CRIMSON.base) +
      line(creases, PAPER.deep, 1.4),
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
              sleeve(k, "r", "behind") + mirrored(sleeve(k, "l", "behind")),
          },
        };

/** A folded band round the brow; the crane sits on it in front. */
const BAND = {
  head: "halcyra",
  brow: 68,
  nape: 78,
  tall: 6,
  thick: 0.6,
} as const;
const CRANE = {
  down: "translate(100 66)",
  left: "translate(75 65) scale(.92)",
};
const headband = (k: Kit, dir: RedesignView) => {
  const edges = onSkull(BAND, dir),
    foot = [...edges(1)].reverse();
  return (
    path(
      `${smooth(edges(0), false)}${smooth(foot, false).replace("M", "L")}Z`,
      PAPER.base,
      ` stroke="${INK}" stroke-width="1.8"`,
    ) +
    line(smooth(edges(0.4).slice(1, -1), false), CRIMSON.base, 2) +
    (dir === "up" ? "" : group(crane(k), CRANE[dir]))
  );
};

/** Halcyra "Paper Crane": a thousand folds, and one of them came to sit on its brow. */
export const PAPER_CRANE: TailoredCostume = {
  whole: true,
  takesOff: ["flame"],
  dress: (view) => {
    const { dir } = view;
    return {
      ...raisedWingSleeves(view, wings(dir)),
      body: { over: (k) => coat(k, dir) },
      head: { over: (k) => headband(k, dir) },
    };
  },
};
