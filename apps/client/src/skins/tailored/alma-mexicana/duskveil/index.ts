import { DRESS_SLEEVES } from "../../../../champion-redesign/duskveil-dress";
import {
  airLight,
  dot,
  flat,
  group,
  line,
  mirrored,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { fadedOut } from "../../armhole";
import { shoulderCloth } from "../../bodice";
import { drape, sewn, type Drape } from "../../drape";
import { clothFill, fabric } from "../../fabric";
import { fold, headShade } from "../../folds";
import { lit } from "../../glow";
import type {
  Kit,
  TailoredCostume,
  TailoredLayers,
  TailorView,
} from "../../types";
import { sideOf, type Side } from "../garment";
import { at, dahlia, marigold, ROSE, SUN } from "../props/flowers";
import { strawHat, type StrawHat } from "../props/straw-hat";

const INK = "#2a0f38";
const LACE = fabric("cotton", "#fff0e2", { light: "#ffffff", deep: "#bd8ba0" }),
  ROSA = fabric("cotton", "#e8387e", { light: "#ff9fc4", deep: "#86104c" }),
  PLUM = fabric("cotton", "#6b2a72", { light: "#c98ad2", deep: "#2f0f3c" });

// ---------------------------------------------------------------- The gown
const ROUND: Record<Side, Drape> = {
  front: drape([
    [106, 82, 118, 4],
    [121, 74, 126, 5],
    [134, 69, 131, 5.4],
    [150, 62.6, 137.4, 5.4],
    [165, 56.4, 143.6, 5.4],
  ]),
  side: drape([
    [106, 84, 115, 4],
    [121, 78.6, 122, 5],
    [134, 75, 128, 5.4],
    [150, 71, 135.4, 5.4],
    [165, 67.4, 143, 5.4],
  ]),
};
/** One tier: down to `to`, its scalloped lace edge lying on the next. */
const tier = (k: Kit, on: Drape, from: number, to: number) => {
  const count = 11;
  const edge = Array.from({ length: count + 1 }, (_, i) => {
    const { x, y } = on.spot(-1 + (2 * i) / count, to);
    return [x, y] as const;
  });
  const scallops = edge
    .slice(1)
    .map(([x, y], i) => {
      const [px, py] = edge[i];
      return `Q${((x + px) / 2).toFixed(1)} ${((y + py) / 2 + 5.4).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join("");
  const [[x0, y0]] = edge;
  const shape = `${smooth(on.along(from), false)}${smooth(on.down(1, from, to), false).replace("M", "L")}L${edge[count].map((v) => v.toFixed(1)).join(" ")}${edge
    .slice(0, -1)
    .reverse()
    .map(([x, y], i) => {
      const [px, py] = edge[count - i];
      return `Q${((x + px) / 2).toFixed(1)} ${((y + py) / 2 + 5.4).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(
      "",
    )}${smooth(on.down(-1, from, to).reverse(), false).replace("M", "L")}Z`;
  const raised = (d: string, by: number) => group(d, `translate(0 ${-by})`);
  const eyelets = edge
    .slice(1)
    .map(([x, y], i) => {
      const [px, py] = edge[i];
      return dot((x + px) / 2, (y + py) / 2 - 0.2, 1, 1, ROSA.base);
    })
    .join("");
  return k.form(
    shape,
    clothFill(k, `tier${from}`, LACE, [62, from, 138, to]),
    raised(line(`M${x0} ${y0}${scallops}`, ROSA.base, 1.6), 5) +
      eyelets +
      [-0.6, -0.2, 0.24, 0.66]
        .map((u, i) =>
          fold(k, `t${from}${i}`, on.down(u, from, to - 4), 5, LACE, {
            depth: 0.55,
          }),
        )
        .join("") +
      line(on.level(from + 1), LACE.deep, 4, 0.5),
  );
};
const bodiceOf = (k: Kit, on: Drape, dir: RedesignView) => {
  const u = dir === "left" ? -0.4 : 0;
  const shape = `${smooth(on.along(106), false)}${smooth(on.down(1, 106, 140), false).replace("M", "L")}${smooth([...on.along(140)].reverse(), false).replace("M", "L")}${smooth(on.down(-1, 106, 140).reverse(), false).replace("M", "L")}Z`;
  const { x, y } = on.spot(dir === "up" ? 0 : u, 140);
  return (
    k.form(
      shape,
      clothFill(k, "bodice", LACE, [72, 116, 130, 138]),
      // Pin tucks either side of a row of pearl buttons, or down the back.
      [-0.3, -0.18, 0.18, 0.3]
        .map((du) =>
          line(smooth(on.down(u + du, 118, 140), false), LACE.deep, 0.9, 0.7),
        )
        .join("") +
        [124, 130]
          .map((v) => {
            const s = on.spot(u, v);
            return (
              dot(s.x, s.y, 1.8, 1.8, ROSA.deep) +
              dot(s.x - 0.2, s.y - 0.3, 1.3, 1.3, "#ffd6e6")
            );
          })
          .join("") +
        headShade(k, LACE, [110, 126]),
      { outline: smooth(on.down(1, 106, 140), false) },
    ) +
    line(on.level(139), ROSA.deep, 7.4) +
    line(on.level(139), ROSA.base, 5.4) +
    line(on.level(137.6), ROSA.light, 1, 0.8) +
    k.form(
      `M${x} ${y}Q${x - 8} ${y - 8} ${x - 13} ${y - 4}Q${x - 13} ${y + 4} ${x} ${y}Q${x + 13} ${y + 4} ${x + 13} ${y - 4}Q${x + 8} ${y - 8} ${x} ${y}ZM${x - 1} ${y}Q${x - 5} ${y + 6} ${x - 6} ${y + 14}L${x - 1} ${y + 12}ZM${x + 1} ${y}Q${x + 5} ${y + 6} ${x + 6} ${y + 14}L${x + 1} ${y + 12}Z`,
      ROSA.base,
      dot(x, y - 0.6, 2.4, 2.6, ROSA.deep),
    )
  );
};
/** High-necked: a standing collar of lace, a cameo of one marigold at it. */
const collar = (k: Kit, dir: RedesignView) => {
  const [a, b, x] = dir === "left" ? [78, 121, 86] : [77, 123, 100];
  return (
    k.form(
      `M${a} 108Q${x} 118 ${b} 108L${b + 2} 119Q${x} 131 ${a - 2} 119Z`,
      clothFill(k, "collar", LACE, [a, 110, b, 122]),
      line(`M${a - 2} 116Q${x} 127.6 ${b + 2} 116`, ROSA.base, 1.7) +
        flat("M60 100H140V112H60Z", LACE.deep, 0.4),
    ) + (dir === "up" ? "" : at(marigold(k), x, 125, 0.72))
  );
};
const gown = (k: Kit, dir: RedesignView) => {
  const on = ROUND[sideOf(dir)];
  return (
    tier(k, on, 150, 163) +
    tier(k, on, 138, 152) +
    bodiceOf(k, on, dir) +
    collar(k, dir)
  );
};

// ------------------------------------------------------------- The sleeves
type Cut = (typeof DRESS_SLEEVES)[keyof typeof DRESS_SLEEVES];
const sleeve = (
  k: Kit,
  name: string,
  { cloth, edge, ends, cuff, folds, light }: Cut,
) =>
  group(
    k.form(
      cloth,
      clothFill(k, name, LACE, light),
      shoulderCloth(k, LACE) +
        line(folds.split(/(?=M)/)[0], LACE.deep, 1.1, 0.5) +
        line(cuff, ROSA.base, 2.2) +
        headShade(k, LACE, [110, 126]),
      { outline: edge },
    ) + (ends?.map((run) => fadedOut(run, INK)).join("") ?? ""),
    "matrix(1 0 0 .95 0 5.9)",
  );
const sleeves = ({ dir }: TailorView): TailoredLayers =>
  dir === "left"
    ? {
        armR: {
          keep: "M40 149H122V200H40Z",
          over: (k) => sleeve(k, "near", DRESS_SLEEVES.side),
        },
      }
    : {
        armR: {
          keep: "M100 149H180V200H100Z",
          over: (k) => sleeve(k, "r", DRESS_SLEEVES.front),
        },
        armL: {
          keep: "M100 149L20 149L20 200L100 200Z",
          over: (k) => mirrored(sleeve(k, "l", DRESS_SLEEVES.front)),
        },
      };

// ----------------------------------------------------------------- The hat
/** An ostrich plume from its root: a curling spine, soft barbs along it. */
const plume = (k: Kit, name: string, run: readonly Pt[], tone: typeof ROSA) => {
  const [root, mid, tip] = run;
  const dx = tip[0] - root[0],
    dy = tip[1] - root[1],
    long = Math.hypot(dx, dy),
    nx = -dy / long,
    ny = dx / long;
  const point = (t: number, off: number): Pt => {
    const u = 1 - t;
    return [
      u * u * root[0] + 2 * u * t * mid[0] + t * t * tip[0] + nx * off,
      u * u * root[1] + 2 * u * t * mid[1] + t * t * tip[1] + ny * off,
    ];
  };
  const rim = (way: 1 | -1) =>
    Array.from({ length: 7 }, (_, i) =>
      point(0.06 + i * 0.15, way * (3 + 6.4 * Math.sin(0.5 + i * 0.4))),
    );
  const lobes = (points: readonly Pt[]) =>
    points
      .slice(1)
      .map(([x, y], i) => {
        const [px, py] = points[i];
        const mx = (x + px) / 2,
          my = (y + py) / 2,
          c = point(0.13 + i * 0.15, 0);
        return `Q${(mx + (mx - c[0]) * 0.7).toFixed(1)} ${(my + (my - c[1]) * 0.7).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join("");
  const a = rim(1),
    b = rim(-1).reverse();
  const far = point(1.1, 0);
  const d = `M${root.join(" ")}L${a[0].map((v) => v.toFixed(1)).join(" ")}${lobes(a)}Q${far.map((v) => v.toFixed(1)).join(" ")} ${b[0].map((v) => v.toFixed(1)).join(" ")}${b
    .slice(1)
    .map(([x, y]) => `L${x.toFixed(1)} ${y.toFixed(1)}`)
    .join("")}Z`;
  const spine = `M${root.join(" ")}Q${mid.join(" ")} ${tip.join(" ")}`;
  const barbs = Array.from({ length: 6 }, (_, i) => {
    const [x, y] = point(0.12 + i * 0.14, 0),
      [ax, ay] = point(0.24 + i * 0.14, 5.4),
      [bx, by] = point(0.24 + i * 0.14, -5.4);
    return `M${x.toFixed(1)} ${y.toFixed(1)}L${ax.toFixed(1)} ${ay.toFixed(1)}M${x.toFixed(1)} ${y.toFixed(1)}L${bx.toFixed(1)} ${by.toFixed(1)}`;
  }).join("");
  return k.form(
    d,
    clothFill(k, name, tone, [root[0], tip[1], tip[0], root[1]]),
    line(barbs, tone.deep, 1, 0.6) + line(spine, tone.light, 1.5),
  );
};
const HAT: StrawHat = {
  head: "duskveil",
  tipInside: true,
  straw: PLUM,
  y: 61,
  brim: 20,
  crown: 21,
  cut: [0.76, 0.86],
  dome: 5,
  band: { cloth: ROSA, wide: 6 },
  plaited: false,
  worn: (k, on, dir) => {
    const way = dir === "up" ? -1 : 1;
    const x = dir === "left" ? 106 : 100 + way * 20;
    const blooms: readonly (readonly [number, string, number])[] = [
      [-0.56, dahlia(k, ROSE), 0.8],
      [-0.2, marigold(k), 0.98],
      [0.2, marigold(k, SUN), 0.9],
      [0.56, marigold(k), 0.84],
    ];
    return (
      plume(
        k,
        "p1",
        [
          [x, 54],
          [x + way * 6, 24],
          [x + way * 30, 22],
        ],
        ROSA,
      ) +
      plume(
        k,
        "p2",
        [
          [x - way * 6, 54],
          [x - way * 8, 22],
          [x + way * 10, 12],
        ],
        LACE,
      ) +
      blooms.map(([u, art, size]) => sewn(art, on.spot(u, 57), size)).join("")
    );
  },
};
/** The hood from the hat down: its tip is folded up in the crown. */
const UNDER_HAT = "M-40 58H240V260H-40Z";

// ---------------------------------------------------------------- The lamp
/** A basket of glowing marigolds, hung where its lantern hangs. */
const basket = (k: Kit) => {
  const reed = "M-13 22H13Q12 36 7 38H-7Q-12 36 -13 22Z";
  return group(
    airLight(
      0,
      20,
      28,
      k.radial(
        "glow",
        [0, 20, 28],
        [
          [0.3, "#ffb43a", 0.6],
          [1, "#ff8a1f", 0],
        ],
      ),
    ) +
      line("M-12 22Q-12 2 0 0Q12 2 12 22", INK, 4.6) +
      line("M-12 22Q-12 2 0 0Q12 2 12 22", "#c98a4a", 2.4) +
      lit(
        at(marigold(k), -8, 18, 0.9) +
          at(marigold(k, SUN), 8, 17.6, 0.9) +
          at(marigold(k), 0, 13.4, 1),
        "#ffb03a",
      ) +
      k.form(
        reed,
        k.linear(
          "reed",
          [-12, 22, 12, 34],
          [
            [0, "#f2c27a"],
            [0.5, "#c98a4a"],
            [1, "#7e4620"],
          ],
        ),
        line("M-13 27H13M-12 32H12", "#7e4620", 1.1, 0.8) +
          line(
            "M-8 22L-6 38M-3 22L-2 38M3 22L2 38M8 22L6 38",
            "#7e4620",
            1.1,
            0.7,
          ),
      ) +
      line("M-14 22.4H14", INK, 5.4) +
      line("M-14 22.4H14", "#e8b468", 3.2),
    "translate(179 98)",
  );
};

/**
 * Duskveil "Catrina": the elegant lady of the parade, in tiered lace and a
 * plumed hat, her marigolds lighting the way. Her own bright eyes look out:
 * no skull is painted.
 */
export const DUSKVEIL: TailoredCostume = {
  heldOff: true,
  dress: (view) => ({
    ...sleeves(view),
    body: { over: (k) => gown(k, view.dir) },
    tail: { over: basket },
    head: { keep: UNDER_HAT },
    flame: { over: (k) => strawHat(k, view.dir, HAT) },
  }),
};
