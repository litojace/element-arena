import {
  dot,
  flat,
  group,
  line,
  path,
  smooth,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT } from "../../alma-mexicana/garment";
import { drape, sewn, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { frontOf } from "../../stars-stripes/props/open-vest";
import { seat } from "../../stars-stripes/props/seat";
import type { Kit } from "../../types";
import { domeOf } from "../props/dome";
import { BRONZE } from "../props/metal";
import { neckRing } from "../props/neck-ring";
import { weightBelt } from "../props/weight-belt";
import { DARK, FLOAT, INK, KELP } from "./cloth";

/** One of the kelp's own floats, an amber bead full of air. */
export const float = (x: number, y: number, r = 4) =>
  dot(x, y, r + 1.5, r + 1.5, INK) +
  dot(x, y, r, r, FLOAT.mid) +
  dot(x + r * 0.2, y + r * 0.3, r * 0.6, r * 0.6, FLOAT.deep, 0.35) +
  dot(x - r * 0.34, y - r * 0.36, r * 0.36, r * 0.36, "#ffffff");
/** Broad blades plaited over and under: strips across, broken by strips down. */
const plaited = (on: Drape, from: number, to: number, tall: number) => {
  let across = "",
    over = "";
  const step = 0.22;
  for (let v = from, row = 0; v < to; v += tall, row++) {
    across += on.level(v);
    for (let u = -0.99 + (row % 2 ? step / 2 : 0); u < 1; u += step)
      over += on.band(v, v + tall, u, Math.min(1, u + step * 0.42));
  }
  return (
    flat(over, KELP.light, 0.34) +
    line(across, KELP.deep, 1.4, 0.6) +
    line(
      Array.from({ length: 9 }, (_, i) =>
        smooth(on.down(-0.88 + i * 0.22, from, to), false),
      ).join(""),
      KELP.deep,
      1.1,
      0.45,
    )
  );
};
/** A blade of kelp hanging from (0, 0), frilled at both edges. */
const blade = (long: number) =>
  path(
    `M-3 0Q-6.4 ${long * 0.2} -4 ${long * 0.34}Q-7 ${long * 0.52} -3.6 ${long * 0.7}Q-4 ${long * 0.9} 0 ${long}Q4 ${long * 0.9} 3.6 ${long * 0.7}Q7 ${long * 0.52} 4 ${long * 0.34}Q6.4 ${long * 0.2} 3 0Z`,
    DARK.base,
    ' stroke-width="1.8"',
  ) + line(`M0 2V${long - 4}`, DARK.light, 1.2, 0.8);
/** Blades hung from the belt all round. */
const fringe = (on: Drape) =>
  [-0.78, -0.46, -0.15, 0.15, 0.46, 0.78]
    .map((u, i) => {
      const { x, y } = on.spot(u, 151);
      return group(blade(i % 2 ? 15 : 17), `translate(${x} ${y})`);
    })
    .join("");
export const tunic = (k: Kit, dir: RedesignView) => {
  const hem = drape([
    [140, 69.6, 130.4, 6],
    [170, 64, 136, 5],
  ]);
  return (
    seat(k, dir, DARK) +
    garment(k, dir, {
      cut: SHIRT,
      cloth: KELP,
      ink: INK,
      woven: (_, on) => plaited(on, 110, 160, 7),
    }) +
    fringe(hem) +
    weightBelt(dir === "left" ? SHIRT.on.side : SHIRT.on.front, dir, {
      web: DARK,
      metal: BRONZE,
      ink: INK,
      v: 149,
    }) +
    (dir === "up"
      ? ""
      : sewn(
          float(-4, 0, 3.4) + float(4, 1.4, 3),
          SHIRT.on[dir === "left" ? "side" : "front"].spot(
            frontOf(dir) + 0.4,
            133,
          ),
        )) +
    neckRing(k, dir, BRONZE, INK)
  );
};
const TOP = 42;
/** A curl of kelp on its cap, where its own sprout grows. */
const curl =
  line("M0 6Q-3 -6 4 -13Q12 -20 17 -13Q19 -7 12 -7", INK, 7.6) +
  line("M0 6Q-3 -6 4 -13Q12 -20 17 -13Q19 -7 12 -7", DARK.base, 4.4) +
  line("M-.6 4Q-3 -6 4 -13Q11 -19 15.6 -13.4", DARK.light, 1.3, 0.9) +
  float(-5, -4, 3.6) +
  float(-1, -12, 3);
export const kelpCap = (k: Kit, dir: RedesignView) => {
  const { edge, middle, half, shape, rib, rim } = domeOf(dir, {
    head: "pangrove",
    brow: 64,
    nape: 67,
    top: TOP,
    past: 0.6,
    round: 3,
  });
  const [ax] = edge[0],
    [bx] = edge[edge.length - 1],
    band = rim(1);
  const round = drape([
    [TOP + 2, middle - half * 0.5, middle + half * 0.5, 2],
    [TOP + 9, ax + 3, bx - 3, 3],
    [66, ax, bx, 4],
  ]);
  return (
    group(
      curl,
      `translate(100 ${TOP + 1})${dir === "up" ? " scale(-1 1)" : ""}`,
    ) +
    `<g data-hat="worn">${
      k.form(
        shape,
        clothFill(k, "cap", KELP, [ax, TOP, bx, 68]),
        plaited(round, 45, 69, 6) + line(rib(0), KELP.deep, 1.2, 0.6),
      ) +
      line(band, INK, 8) +
      line(band, DARK.base, 5) +
      `<path d="${band}" fill="none" stroke="${DARK.light}" stroke-width="1.3" stroke-dasharray="3 3"/>`
    }</g>`
  );
};
