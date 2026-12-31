import { line, path, smooth, type Pt } from "../../../champion-redesign/kit";
import { sideOf } from "../alma-mexicana/garment";
import { sewn, type Drape } from "../drape";
import { fabric } from "../fabric";
import { cutTo } from "../nova-vanguard/kit/cuts";
import type { Kit, TailoredCostume, TailorView } from "../types";
import { PINK, SNOW } from "./kit/cloth";
import { earmuffs } from "./kit/earmuffs";
import { puffed } from "./kit/puffed";
import { roundNeck } from "./kit/scarf";

const INK = "#2a3a6a";
const DOWN = fabric("cotton", "#e4efff", { light: "#ffffff", deep: "#86a4dc" }),
  CORD = fabric("cotton", "#7fa4e8", { light: "#d4e4ff", deep: "#40609f" });
const JACKET = cutTo({ hem: 153, wide: [32, 31.4] });
/** Rows of quilting, each lobe the end of a feather, its shaft sewn down it. */
const feathers = (on: Drape) => {
  const rows = [121, 129, 137, 145, 152];
  const lobes = (by: number) =>
    rows
      .map((v, row) => {
        const wide = 0.4,
          from = -1.2 + (row % 2) * (wide / 2);
        return Array.from({ length: 7 }, (_, i) => {
          const u = from + i * wide;
          const at = (du: number, dv: number) => {
            const { x, y } = on.spot(
              Math.max(-1, Math.min(1, u + du)),
              v + dv + by,
            );
            return `${x.toFixed(1)} ${y.toFixed(1)}`;
          };
          return `M${at(-wide / 2, -5)}Q${at(-wide * 0.42, 2.4)} ${at(0, 3)}Q${at(wide * 0.42, 2.4)} ${at(wide / 2, -5)}`;
        }).join("");
      })
      .join("");
  const shafts = rows
    .map((v, row) =>
      Array.from({ length: 7 }, (_, i) => {
        const u = -1.2 + (row % 2) * 0.2 + i * 0.4;
        if (Math.abs(u) > 0.96) return "";
        const a = on.spot(u, v - 4),
          b = on.spot(u, v + 1);
        return `M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
      }).join(""),
    )
    .join("");
  return (
    line(lobes(1.2), DOWN.deep, 3, 0.35) +
    line(lobes(0), DOWN.deep, 1.5, 0.9) +
    line(lobes(-1.8), DOWN.light, 1.4, 0.9) +
    line(shafts, DOWN.deep, 1, 0.6)
  );
};
/**
 * Its left front wraps over its right, down to a tie on its right hip: so from
 * its right side the tie shows, and from its left only the edge going round.
 */
type Seen = "down" | "left" | "right";
const WRAP: Record<Seen, readonly (readonly [u: number, v: number])[]> = {
  down: [
    [0.46, 109],
    [0.1, 120],
    [-0.24, 132],
    [-0.5, 143],
    [-0.54, 158],
  ],
  left: [
    [-0.1, 109],
    [-0.4, 118],
    [-0.72, 127],
    [-1, 136],
  ],
  // Drawn facing left, and mirrored.
  right: [
    [-0.9, 109],
    [-0.62, 120],
    [-0.34, 132],
    [-0.2, 143],
    [-0.18, 158],
  ],
};
const tie =
  path(
    "M-1 1Q-7 6 -6 13L-2.6 12Q-2 6 1 2Z",
    CORD.base,
    ` stroke="${INK}" stroke-width="1.6"`,
  ) +
  path(
    "M0 1Q5 6 4.6 11L8 11Q7.6 4 2 0Z",
    CORD.base,
    ` stroke="${INK}" stroke-width="1.6"`,
  ) +
  `<circle r="3" fill="${CORD.base}" stroke="${INK}" stroke-width="1.6"/>`;
const jacket = (k: Kit, { dir, facing }: TailorView) => {
  const seen =
    dir === "left" ? (facing === "right" ? "right" : "left") : "down";
  const on = JACKET.on[sideOf(dir)],
    collar = roundNeck(dir, 1);
  const wrap =
    dir === "up"
      ? ""
      : smooth(
          WRAP[seen].map(([u, v]): Pt => {
            const { x, y } = on.spot(u, v);
            return [x, y];
          }),
          false,
        );
  return (
    puffed(k, dir, {
      cut: JACKET,
      cloth: DOWN,
      ink: INK,
      seams: [114, 124, 133.4, 143, 153],
      swell: 1.4,
      worn: () =>
        feathers(on) +
        (wrap && line(wrap, INK, 6.4) + line(wrap, CORD.base, 3.4)) +
        line(on.level(152), CORD.base, 5) +
        line(on.level(150.6), CORD.light, 1.1, 0.8),
    }) +
    (dir === "up" || seen === "left"
      ? ""
      : sewn(tie, on.spot(WRAP[seen][3][0], WRAP[seen][3][1] - 1))) +
    line(collar, INK, 11.4) +
    line(collar, SNOW.base, 7.6) +
    `<g transform="translate(0 2)">${line(collar, SNOW.deep, 2.8, 0.55)}</g>` +
    line(collar, SNOW.light, 1.8, 0.9)
  );
};

/**
 * Halcyra "Winter Plume": a wrap-over down jacket quilted like feathers, its
 * wings free, and pink earmuffs under the crest.
 */
export const HALCYRA: TailoredCostume = {
  ownRight: true,
  dress: (view) => ({
    body: { over: (k) => jacket(k, view) },
    head: {
      over: (k) =>
        earmuffs(k, view.dir, {
          head: "halcyra",
          at: 74,
          top: 53,
          r: 8.6,
          back: 12,
          band: { cloth: PINK, wide: 4.4 },
          pad: { cloth: PINK, made: "knitted" },
          ink: INK,
        }),
    },
  }),
};
