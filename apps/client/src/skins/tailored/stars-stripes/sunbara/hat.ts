import {
  dot,
  flat,
  group,
  line,
  smooth,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { strawHat, type StrawHat } from "../../alma-mexicana/props/straw-hat";
import { sewn, type Drape } from "../../drape";
import type { Kit } from "../../types";
import { star } from "../props/star";
import { GOLD, INK, NAVY, RED, WHITE } from "./cloth";

/** A top hat in red and white stripes, a band of stars round it. */
const Y = 60,
  TALL = 29,
  BAND = 10;
const stripes = (on: Drape) => {
  const count = 11,
    step = 2 / count;
  return Array.from({ length: count }, (_, i) =>
    i % 2
      ? flat(
          on.band(
            Y - TALL + 1,
            Y - BAND - 1,
            -1 + i * step,
            -1 + (i + 1) * step,
          ),
          RED.base,
        )
      : "",
  ).join("");
};
/** Star-shaped sunglasses, pushed up onto the band. */
const shades = (seen: number) => {
  const lens = (x: number) =>
    group(
      flat(star(11.6, 0.56), INK) +
        flat(star(9.8, 0.56), RED.base) +
        flat(star(6.4, 0.56), "#1c1530") +
        line("M-3 -1.4L-.6 -3.6", "#ffffff", 1.4, 0.9),
      `translate(${x} 0)`,
    );
  return seen === 1
    ? line("M-4 -1.6Q0 -4 4 -1.6", INK, 4.6) +
        line("M-4 -1.6Q0 -4 4 -1.6", RED.base, 2.4) +
        lens(-10.4) +
        lens(10.4)
    : lens(0);
};
/** A little sparkler stuck in the band, burning upward. */
const sparkler = () => {
  const rays = Array.from({ length: 8 }, (_, i) => {
    const a = (Math.PI * i) / 4 + 0.2,
      far = i % 2 ? 7 : 10.4;
    return `M${(Math.cos(a) * 3).toFixed(1)} ${(Math.sin(a) * 3 - 26).toFixed(1)}L${(Math.cos(a) * far).toFixed(1)} ${(Math.sin(a) * far - 26).toFixed(1)}`;
  }).join("");
  return (
    line("M0 0V-24", INK, 3.6) +
    line("M0 0V-24", "#c9d2e0", 1.6) +
    dot(0, -26, 9, 9, "#fff0a0", 0.35) +
    line(rays, "#ffb52e", 2.6) +
    line(rays, "#fff7c8", 1.1) +
    dot(0, -26, 3.2, 3.2, "#ffffff")
  );
};
const HAT: StrawHat = {
  head: "sunbara",
  straw: WHITE,
  y: Y,
  brim: 11,
  crown: TALL,
  cut: [1.1, 0.98],
  dome: 4,
  plaited: false,
  band: { cloth: NAVY, wide: BAND },
  worn: (_, on, dir) =>
    stripes(on) +
    line(
      smooth(on.down(-0.62, Y - TALL + 3, Y - BAND - 2), false),
      "#ffffff",
      2,
      0.6,
    ) +
    line(on.level(Y - BAND - 0.4), GOLD, 1.6) +
    [-0.84, -0.5, -0.17, 0.17, 0.5, 0.84]
      .map((u) =>
        sewn(flat(star(3.5), "#ffffff"), on.spot(u, Y - BAND / 2 - 0.4)),
      )
      .join("") +
    (dir === "up"
      ? ""
      : sewn(
          shades(dir === "left" ? 0 : 1),
          on.spot(dir === "left" ? -0.6 : 0, Y - BAND - 1),
          0.94,
        )),
};
export const topHat = (k: Kit, dir: RedesignView) => {
  const x = dir === "up" ? 78 : 122;
  return (
    group(sparkler(), `translate(${x} 48) rotate(${dir === "up" ? -16 : 16})`) +
    strawHat(k, dir, HAT)
  );
};
