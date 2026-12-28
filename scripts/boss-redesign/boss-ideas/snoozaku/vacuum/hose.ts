// Its trunk is the hose: soft, ribbed from end to end, a wide nozzle on it.
import {
  vec,
  type Vec,
} from "../../../../../apps/client/src/boss-redesign/kit/view";
import { blend, smooth } from "../../materials";
import type { Part } from "../../scene";
import {
  box,
  curve,
  flow,
  limb,
  near,
  posed,
  tube,
  type Field,
} from "../../shapes";
import { coat, INK } from "../baku";
import { chrome, enamel, red, RED_INK, rubber, STEEL_INK } from "./machine";

export interface Hose {
  path: (Vec & { r: number })[];
  /** How its nozzle is turned at the end of it. */
  roll?: number;
  tip?: number;
  yaw?: number;
}
/** Units from one rib to the next. */
const RIB = 12.5;
export function hose({ path, roll = 0, tip = 0, yaw = 0 }: Hose): Part[] {
  const line = curve(path, 10),
    run = tube(line),
    end = path[path.length - 1],
    long = line.reduce((d, p, i) => {
      const q = line[Math.max(0, i - 1)];
      return d + Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z);
    }, 0),
    ribs = Math.round(long / RIB) * Math.PI * 2,
    /** -1 in a crease, 1 on a rib; none on the bridge of its nose or in the cuff. */
    wave = (p: Vec) => {
      const { way } = run.place(p);
      return (
        Math.sin(way * ribs) * smooth(0.02, 0.12, way) * smooth(0.99, 0.95, way)
      );
    },
    middle = path[Math.floor(path.length / 2)],
    reach = Math.max(
      ...line.map((p) =>
        Math.hypot(p.x - middle.x, p.y - middle.y, p.z - middle.z),
      ),
    ),
    nozzle = posed(end, { roll, tip, yaw }),
    part = (name: string, r: number, field: Field): Part => ({
      name,
      field: near(end, r, nozzle.field(field)),
      paint: (h) => red(h, 0.03),
      ink: RED_INK,
    });
  const sleeve = limb(vec(0, 2, 0), vec(0, -8, 0), end.r + 4, end.r + 4),
    /** Cut flat on top, where the hose goes in. */
    cuff: Field = (x, y, z) => Math.max(sleeve(x, y, z), y - 8);
  return [
    {
      name: "hose",
      field: near(middle, reach + 24, (x, y, z) => {
        const d = run.field(x, y, z);
        return d > 6 ? d - 2.5 : (d - 2.2 * wave(vec(x, y, z))) * 0.8;
      }),
      // Fur on its nose, enamel cream from there on: the thing seen first.
      paint: (h) => {
        const crease = 0.24 * smooth(-0.1, -1, wave(h.p));
        return blend(
          coat(h, 0.05 - crease),
          enamel(h, 0.04 - crease),
          smooth(0.13, 0.24, run.place(h.p).way),
        );
      },
      ink: INK,
      fold: 9,
      feel: 1,
    },
    {
      ...part("cuff", 34, cuff),
      paint: (h) => chrome(h, 0.04),
      ink: STEEL_INK,
    },
    part(
      "nozzle",
      62,
      flow([
        [(x, y, z) => box(vec(46, 10, 20), 9)(x, y + 26, z), 0.1],
        [limb(vec(0, -10, 0), vec(0, -22, 0), 15, 20), 9],
      ]),
    ),
    {
      ...part("lip", 62, (x, y, z) => box(vec(44, 4, 18), 3.5)(x, y + 37, z)),
      paint: (h) => rubber(h),
      ink: INK,
    },
  ];
}
