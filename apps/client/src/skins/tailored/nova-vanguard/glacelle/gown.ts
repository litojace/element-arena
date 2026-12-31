import {
  dot,
  flat,
  group,
  line,
  mirrored,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment } from "../../alma-mexicana/garment";
import { drape, sewn, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import type { Kit } from "../../types";
import { shard } from "../kit/crystal";
import { cutTo, FRONT } from "../kit/cuts";
import { corpsStar, lightSeam } from "../kit/light";
import { CHANNEL, GLASS, ICE, INK, SILVER, THREAD, YARN } from "./cloth";

const GOWN = cutTo({ hem: 158, wide: [37, 36], sag: 6 });
const PLEATS = [-0.86, -0.64, -0.42, -0.2, 0.02, 0.24, 0.46, 0.68, 0.88];
export const iceGown = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: GOWN,
    cloth: ICE,
    ink: INK,
    folds: PLEATS.map((u) => [u, 138, 4.4] as const),
    sewnOn: (_, on) =>
      PLEATS.map((u) =>
        line(smooth(on.down(u - 0.07, 140, 160), false), ICE.light, 1.1, 0.7),
      ).join("") +
      lightSeam(on.level(156), THREAD, CHANNEL, 1.8) +
      PLEATS.map((u) =>
        sewn(dot(0, 0, 1.5, 1.5, "#ffffff"), on.spot(u, 151)),
      ).join(""),
  });

/** The shawl round its shoulders, to a point in front and behind. */
const ROUND: Record<"front" | "side", Drape> = {
  front: drape([
    [108, 78, 122, 6],
    [119, 70, 130, 9],
    [136, 64, 136, 14],
  ]),
  side: drape([
    [108, 80, 120, 6],
    [119, 74, 126, 9],
    [136, 70, 131, 13],
  ]),
};
const FOOT = 131;
/** Threads crossing over and under, a bead of ice where each pair meets. */
const lattice = (on: Drape) => {
  const lean = (way: 1 | -1) =>
    Array.from({ length: 11 }, (_, i) => {
      const u = -1.5 + i * 0.3;
      const spots = [104, 114, 124, 136].map((v, j): Pt => {
        const { x, y } = on.spot(
          Math.max(-1.1, Math.min(1.1, way * (u + j * 0.2))),
          v,
        );
        return [x, y];
      });
      return smooth(spots, false);
    }).join("");
  const both = lean(1) + lean(-1);
  return line(both, YARN.deep, 3.4, 0.85) + line(both, "#ffffff", 1.8);
};
/** Icicles for tassels, longest in the middle. */
const tassels = (k: Kit, on: Drape) =>
  [-0.84, -0.56, -0.28, 0, 0.28, 0.56, 0.84]
    .map((u) => {
      const { x, y } = on.spot(u, FOOT);
      return group(
        shard(k, 2.6, 10 - Math.abs(u) * 4, GLASS, 1.5),
        `translate(${x.toFixed(1)} ${(y - 0.4).toFixed(1)}) scale(1 -1)`,
      );
    })
    .join("");
export const shawl = (k: Kit, dir: RedesignView) => {
  const on = ROUND[dir === "left" ? "side" : "front"],
    { x, y } = on.spot(FRONT[dir], 118);
  return (
    tassels(k, on) +
    k.form(
      on.band(107, FOOT),
      clothFill(k, "shawl", { ...YARN, base: "#a9cdf0" }, [68, 110, 132, 134]),
      lattice(on) +
        line(on.level(FOOT - 1.4), YARN.deep, 5.4) +
        line(on.level(FOOT - 1.4), YARN.base, 3.8) +
        flat("M40 90H160V115H40Z", ICE.deep, 0.3),
    ) +
    (dir === "up"
      ? ""
      : group(
          path(
            "M0 -8.4L8.4 0L0 8.4L-8.4 0Z",
            SILVER.mid,
            ' stroke-width="1.9"',
          ) + corpsStar(4.8, THREAD, CHANNEL),
          `translate(${x.toFixed(1)} ${(y + 1).toFixed(1)}) scale(${dir === "left" ? 0.8 : 1} 1)`,
        ))
  );
};

/** The shawl's end over the root of a fin, on the viewer's right. */
const CAP = {
  shape:
    "M112 110Q124 105.6 131 109Q137 114 138.4 126Q138.6 138 130 149.6Q124 147.6 121 138.6Q115 124 112 110Z",
  outline:
    "M112 110Q124 105.6 131 109Q137 114 138.4 126Q138.6 138 130 149.6Q124 147.6 121 138.6",
  hem: "M131.4 109.6Q137 114 138 126Q138 138 130.4 148.4",
  threads:
    "M112 118L138 108M114 126L140 114M117 134L141 122M120 141L141 131M124 147L140 140M118 107L140 128M112 111L137 137M113 121L132 146",
};
export const PAST_CAP = "M127 60L260 60L260 210L127 210Z";
export const finCap = (k: Kit) =>
  k.form(
    CAP.shape,
    clothFill(k, "fincap", { ...YARN, base: "#a9cdf0" }, [118, 108, 140, 148]),
    line(CAP.threads, YARN.deep, 3.2, 0.85) +
      line(CAP.threads, "#ffffff", 1.7) +
      line(CAP.hem, YARN.deep, 5.6) +
      line(CAP.hem, YARN.base, 3.8),
    { outline: CAP.outline },
  );
export const otherFinCap = (k: Kit) => mirrored(finCap(k));
