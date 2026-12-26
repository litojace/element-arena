import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { downAt, garment, SHIRT } from "../../alma-mexicana/garment";
import { sewn, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import type { Kit } from "../../types";
import { seat } from "../props/seat";
import { AQUA, CREAM, INK, PINK, SHIRT_CLOTH, SHORTS } from "./cloth";

/** A breaking wave, curling to the left. */
const wave =
  flat(
    "M-11 6Q-10 -4 -2 -6.6Q6 -8.4 7.4 -2Q4 -4.6 1.6 -2Q-.4 1.4 3.4 6Z",
    AQUA,
  ) +
  line("M-11 6Q-10 -4 -2 -6.6Q6 -8.4 7.4 -2Q4 -4.6 1.6 -2", CREAM, 1.7) +
  line("M-7 5Q-6 -1 -1.6 -3", CREAM, 1.2, 0.8);
const hibiscus = (color: string) =>
  Array.from({ length: 5 }, (_, i) =>
    group(
      flat("M0 0Q-5.4 -4 -3.4 -8Q0 -10.4 3.4 -8Q5.4 -4 0 0Z", color),
      `rotate(${i * 72})`,
    ),
  ).join("") +
  line("M0 0L3.4 -4.6", CREAM, 1.4) +
  dot(3.6, -5, 1.3, 1.3, "#ffd23c") +
  dot(0, 0, 1.6, 1.6, "#a81c56");
const print = (on: Drape, dir: RedesignView) => {
  const waves =
      dir === "left"
        ? [
            [0.04, 126],
            [0.62, 131],
            [-0.2, 149],
            [0.42, 151],
          ]
        : [
            [-0.66, 126],
            [0.6, 131],
            [-0.36, 151],
            [0.7, 151],
          ],
    blooms =
      dir === "left"
        ? [
            [0.24, 139, PINK],
            [0.8, 144, CREAM],
            [-0.84, 140, CREAM],
          ]
        : [
            [-0.62, 139, PINK],
            [0.34, 144, CREAM],
            [0.8, 141, PINK],
          ];
  return (
    waves.map(([u, v]) => sewn(wave, on.spot(u, v), 0.94)).join("") +
    (blooms as [number, number, string][])
      .map(([u, v, color]) => sewn(hibiscus(color), on.spot(u, v), 0.86))
      .join("")
  );
};
/** Open at the neck, a camp collar lying flat on it. */
const collar = (k: Kit, dir: RedesignView) => {
  if (dir === "up")
    return k.form(
      "M75 110Q100 121 125 110L128 119Q100 131 72 119Z",
      clothFill(k, "collar", SHIRT_CLOTH, [74, 112, 126, 126]),
      "",
    );
  const x = dir === "left" ? 83 : 100;
  const half = (way: 1 | -1) =>
    k.form(
      `M${x + way * 9} 111L${x + way * 1.4} 128L${x + way * 14} 130.4L${x + way * 24} 117L${x + way * 22} 110Z`,
      clothFill(k, way < 0 ? "collarl" : "collarr", SHIRT_CLOTH, [
        x - 20,
        112,
        x + 22,
        128,
      ]),
      line(
        `M${x + way * 2.8} 127L${x + way * 13.4} 128.8L${x + way * 22.6} 116.6`,
        CREAM,
        1.3,
        0.8,
      ),
      { extra: ' stroke-width="1.9"' },
    );
  return (dir === "left" ? "" : half(-1)) + half(1);
};
/** Shells on a cord, one big one in the middle. */
const necklace = (dir: RedesignView) => {
  if (dir === "up") return "";
  const x = dir === "left" ? 83 : 100;
  const bead = (dx: number, y: number) =>
    dot(x + dx, y, 2.9, 2.6, INK) + dot(x + dx, y, 1.9, 1.7, "#fff3d8");
  return (
    line(`M${x - 13} 113Q${x} 130 ${x + 13} 113`, INK, 2.2) +
    bead(-9.4, 117) +
    bead(9.4, 117) +
    bead(-5.4, 120.4) +
    bead(5.4, 120.4) +
    path(
      `M${x - 2} 128Q${x - 7} 125 ${x - 5.4} 121Q${x} 117.6 ${x + 5.4} 121Q${x + 7} 125 ${x + 2} 128Z`,
      "#ffd9ea",
      ' stroke-width="1.7"',
    ) +
    line(
      `M${x} 126.4V121M${x - 1.6} 126L${x - 3.4} 121.8M${x + 1.6} 126L${x + 3.4} 121.8`,
      "#d8619a",
      1,
    )
  );
};
export const beachShirt = (k: Kit, dir: RedesignView) =>
  seat(k, dir, SHORTS, 156) +
  garment(k, dir, {
    cut: SHIRT,
    cloth: SHIRT_CLOTH,
    ink: INK,
    woven: (_, on) => print(on, dir),
    sewnOn: (_, on) => {
      const u = dir === "left" ? -0.52 : 0;
      return (
        line(on.level(154.6), CREAM, 2) +
        (dir === "up"
          ? ""
          : line(downAt(on, u, 120, 164), SHIRT_CLOTH.deep, 1.5) +
            [134, 143, 152]
              .map((v) => {
                const { x, y } = on.spot(u + 0.05, v);
                return dot(x, y, 2.3, 2.3, INK) + dot(x, y, 1.5, 1.5, CREAM);
              })
              .join(""))
      );
    },
  }) +
  collar(k, dir) +
  necklace(dir);
