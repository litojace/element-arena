import { clothFront, edgeOn } from "../../props/edge-on";
import {
  group,
  line,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { seam } from "../../folds";
import {
  capPlaces,
  closeCap,
  type CloseCap,
} from "../../stars-stripes/props/close-cap";
import type { Kit } from "../../types";
import { lightSeam } from "../kit/light";
import { CHANNEL, CLOUD, DROP, RAIN, SUN } from "./cloth";
import { CLOUDLET, cloudlet } from "./cloud";

/** A soft rain hat, its brim turned up in front and long behind. */
const HAT: CloseCap = {
  head: "mossloth",
  cloth: RAIN,
  brow: 65,
  nape: 74,
  top: 42,
  past: 2,
  full: 0.64,
  worn: (_, { rib, round }, dir) =>
    (dir === "left" ? [-0.4, 0.3] : [-0.5, 0, 0.5])
      .map((u) => seam(rib(u), RAIN, 1.5))
      .join("") + lightSeam(round.level(59), DROP, CHANNEL, 1.8),
};
/** How far its brim hangs past the edge, from the viewer's left. */
const FALLS: Record<RedesignView, readonly [out: number, down: number][]> = {
  down: [
    [-13, 9],
    [-7, 3],
    [0, -1],
    [7, 3],
    [13, 9],
  ],
  left: [
    [-12, -3],
    [-5, 2],
    [0, 6],
    [6, 11],
    [15, 15],
  ],
  up: [
    [-13, 9],
    [-7, 13],
    [0, 15],
    [7, 13],
    [13, 9],
  ],
};
const brim = (k: Kit, dir: RedesignView) => {
  const { edge } = capPlaces(dir, HAT),
    last = edge.length - 1;
  const at = (i: number): Pt => {
    const t = (i / 4) * last,
      a = Math.min(last - 1, Math.floor(t));
    return [
      edge[a][0] + (edge[a + 1][0] - edge[a][0]) * (t - a),
      edge[a][1] + (edge[a + 1][1] - edge[a][1]) * (t - a),
    ];
  };
  const inner = [0, 1, 2, 3, 4].map((i): Pt => {
    const [x, y] = at(i);
    return [x, y - 5];
  });
  const outer = inner.map(([x, y], i): Pt => {
    const [out, down] = FALLS[dir][i];
    return [x + out, y + 5 + down];
  });
  const edgeLine = smooth(outer, false);
  return k.form(
    `${smooth(inner, false)}${smooth([...outer].reverse(), false).replace("M", "L")}Z`,
    clothFill(k, "brim", RAIN, [50, 60, 150, 84]),
    line(smooth(inner, false), RAIN.deep, 4, 0.6) +
      line(edgeLine, SUN, 5) +
      line(edgeLine, "#fff4c4", 1.2),
  );
};
export const rainHat = (k: Kit, dir: RedesignView) =>
  closeCap(k, dir, HAT) +
  brim(k, dir) +
  (dir === "left"
    ? edgeOn(clothFront(capPlaces(dir, HAT).round, 54), {
        shape: CLOUDLET,
        wall: CLOUD.deep,
        face: cloudlet(k, "badge"),
        deep: 2.8,
        wide: 0.5,
      })
    : group(
        cloudlet(k, "badge"),
        dir === "down"
          ? "translate(100 55) scale(.92)"
          : "translate(100 58) scale(.8)",
      ));
