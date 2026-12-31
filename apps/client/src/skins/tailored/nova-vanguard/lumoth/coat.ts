import {
  dot,
  flat,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment } from "../../alma-mexicana/garment";
import { drape, sewn, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fold, seam } from "../../folds";
import type { Kit } from "../../types";
import { standCollar } from "../kit/collar";
import { cutTo, FRONT } from "../kit/cuts";
import { corpsStar, lightSeam } from "../kit/light";
import { BRASS, CHANNEL, CREAM, INK, LAMP, TEAL } from "./cloth";

/** It widens like a bell from the waist. */
const BELL = cutTo({ hem: 161, wide: [41, 40], sag: 7 });
/** The cape on its shoulders, down to the elbows. */
const CAPE: Record<"front" | "side", Drape> = {
  front: drape([
    [108, 78, 122, 6],
    [119, 70, 130, 9],
    [133, 65, 135, 10],
  ]),
  side: drape([
    [108, 80, 120, 6],
    [119, 74, 126, 9],
    [133, 70, 131, 10],
  ]),
};
/** An edge in round scallops, hanging from a level of the cloth. */
const scalloped = (on: Drape, v: number, count: number, deep: number) => {
  const p = ([x, y]: Pt) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  const at = (u: number, down: number): Pt => {
    const { x, y } = on.spot(u, v);
    return [x, y + down];
  };
  let d = `M${p(at(-1, 0))}`;
  for (let i = 0; i < count; i++) {
    const a = -1 + (2 * i) / count,
      b = -1 + (2 * (i + 1)) / count;
    d += `Q${p(at((a + b) / 2, deep * 2))} ${p(at(b, 0))}`;
  }
  return d;
};
const cape = (k: Kit, dir: RedesignView) => {
  const on = CAPE[dir === "left" ? "side" : "front"],
    edge = scalloped(on, 129, dir === "left" ? 6 : 7, 3.4),
    top = smooth(on.along(108).reverse(), false).replace("M", "L");
  return k.form(
    `${edge}${top}Z`,
    clothFill(k, "cape", CREAM, [68, 114, 132, 134]),
    [-0.6, -0.1, 0.45]
      .map((u, i) =>
        fold(k, `cape${i}`, on.down(u, 116, 137), 5, CREAM, { depth: 0.6 }),
      )
      .join("") +
      line(edge, TEAL.deep, 6.4) +
      line(edge, TEAL.base, 4.6) +
      flat("M40 90H160V116H40Z", CREAM.deep, 0.5),
  );
};
const button = (on: Drape, u: number, v: number) =>
  sewn(
    dot(0, 0, 2.8, 2.8, INK) +
      dot(0, 0, 1.9, 1.9, BRASS.mid) +
      dot(-0.6, -0.7, 0.8, 0.7, BRASS.lit),
    on.spot(u, v),
  );
/** Wings of lamplight worked round the hem, one to a scallop. */
const hemWork = (on: Drape) =>
  [-0.8, -0.53, -0.27, 0, 0.27, 0.53, 0.8]
    .map((u) =>
      sewn(
        flat(
          "M0 1Q-5 -5 -5.4 -.6Q-4.6 2.6 0 1Q5 -5 5.4 -.6Q4.6 2.6 0 1Z",
          LAMP,
        ) + dot(0, 0.4, 0.9, 1.7, CREAM.base),
        on.spot(u, 153),
        0.92,
      ),
    )
    .join("");
export const keepersCoat = (k: Kit, dir: RedesignView) => {
  const c = FRONT[dir],
    x = dir === "left" ? 82 : 100;
  return (
    garment(k, dir, {
      cut: BELL,
      cloth: TEAL,
      ink: INK,
      folds: [
        [-0.78, 138, 7],
        [-0.42, 142, 6],
        [0.42, 142, 6],
        [0.78, 138, 7],
      ],
      sewnOn: (_, on) =>
        lightSeam(on.level(159.4), LAMP, CHANNEL, 2) +
        hemWork(on) +
        (dir === "up"
          ? seam(on.down(0, 130, 166), TEAL, 1.4)
          : seam(on.down(c, 130, 166), TEAL, 1.6) +
            button(on, c + 0.07, 139) +
            button(on, c + 0.07, 146)),
    }) +
    cape(k, dir) +
    standCollar(k, dir, {
      cloth: TEAL,
      lining: CREAM.base,
      edge: BRASS.mid,
      tall: 10,
      gap: 5,
    }) +
    (dir === "up"
      ? ""
      : // The clasp: the corps star in brass.
        path(
          `M${x - 7} 125Q${x} 120 ${x + 7} 125Q${x + 8} 132 ${x} 134Q${x - 8} 132 ${x - 7} 125Z`,
          BRASS.mid,
          ' stroke-width="1.8"',
        ) +
        `<g transform="translate(${x} 127.4)">${corpsStar(4.6, LAMP, TEAL.base)}</g>`)
  );
};
