import {
  dot,
  flat,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import type { Drape } from "../../drape";
import { fabric } from "../../fabric";
import { seam } from "../../folds";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import { seatOf, trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { downAt, garment, SHIRT } from "../garment";
import { ASIDE, stickInPaw } from "../held";
import { headKerchief } from "../props/paliacate";
import { faja, fajaFall } from "../sash";

const INK = "#2c1048";
const BLUE = fabric("cotton", "#3f74d8", { light: "#a9ceff", deep: "#1d2f7c" }),
  CREAM = fabric("cotton", "#f6e8cb", { light: "#ffffff", deep: "#ad8f86" }),
  RED = fabric("cotton", "#dc2f45", { light: "#ff9a8c", deep: "#7c0f27" });
const PAPERS = ["#ff4f8b", "#ffc93a", "#23b5a8", "#ff7a2f", "#8f5bea"];

const stripes = (on: Drape) =>
  [-0.86, -0.64, -0.42, -0.2, 0.2, 0.42, 0.64, 0.86]
    .map((u) => downAt(on, u, 106, 164))
    .join("");
const buttons = (on: Drape, u: number) =>
  seam(on.down(u, 110, 164), BLUE, 1.3) +
  [126, 134, 142]
    .map((v) => {
      const { x, y } = on.spot(u + 0.02, v);
      return (
        dot(x, y, 2.2, 2.2, BLUE.deep) +
        dot(x, y - 0.1, 1.6, 1.6, "#fff3d2") +
        dot(x - 0.4, y - 0.5, 0.5, 0.5, "#ffffff")
      );
    })
    .join("");
/** A turned-down collar in the shirt's own cloth. */
const collar = (k: Kit, dir: RedesignView) => {
  if (dir === "up")
    return path("M76 111Q100 120 124 111L126 118Q100 128 74 118Z", BLUE.base);
  const x = dir === "left" ? 83 : 100;
  return k.form(
    `M${x} 122L${x - 13} 128Q${x - 20} 120 ${x - 21} 111H${x + 21}Q${x + 20} 120 ${x + 13} 128Z`,
    BLUE.light,
    flat(`M${x - 30} 100H${x + 30}V117H${x - 30}Z`, BLUE.deep, 0.5) +
      line(`M${x} 122V112`, BLUE.deep, 1.4),
  );
};
/** The strap of what it carries on the back. */
const STRAP: Record<RedesignView, readonly Pt[]> = {
  down: [
    [77, 118],
    [98, 132],
    [128, 148],
  ],
  left: [
    [92, 114],
    [108, 130],
    [130, 142],
  ],
  up: [
    [123, 118],
    [102, 132],
    [72, 148],
  ],
};
const strap = (dir: RedesignView) => {
  const d = smooth(STRAP[dir], false);
  return (
    line(d, INK, 5.4) + line(d, "#a8703c", 3.4) + line(d, "#e6b27a", 1, 0.8)
  );
};
const FAJA = { v: 147, stripe: "#ffd98a" };
const OVER_TAIL = fajaFall(RED, INK, FAJA.stripe, (k) =>
  faja(k, SHIRT.on.front, "up", RED, FAJA),
);
/** A castillo's wheel: a hoop of reed, crossed spokes, a paper tube at each end. */
const wheel = (r: number) =>
  dot(0, 0, r + 1.6, r + 1.6, INK) +
  dot(0, 0, r - 2, r - 2, "#4a2c6e") +
  `<circle r="${r - 0.4}" fill="none" stroke="#e3b264" stroke-width="2.6"/><circle r="${r * 0.5}" fill="none" stroke="#e3b264" stroke-width="1.8"/>` +
  Array.from({ length: 6 }, (_, i) =>
    group(
      line(`M0 0V${-r}`, "#e3b264", 1.8) +
        path(
          `M-3.4 ${-r - 4}H3.4V${-r + 5}H-3.4Z`,
          PAPERS[i % PAPERS.length],
          ` stroke="${INK}" stroke-width="1.5"`,
        ) +
        line(`M-3 ${-r - 1.6}H3`, "#ffffff", 1.2),
      `rotate(${i * 60})`,
    ),
  ).join("") +
  dot(0, 0, 4.4, 4.4, INK) +
  dot(0, 0, 3.2, 3.2, "#ffc93a") +
  dot(-0.8, -0.9, 1, 1, "#ffffff");
const carried = (dir: RedesignView) =>
  slungProp(
    "wheel",
    dir === "up"
      ? group(wheel(17), "translate(100 137)")
      : group(wheel(17), "translate(136 134) rotate(8) scale(.5 1)"),
  );
/** A cohete: a paper tube on a long reed, its fuse curling out. */
/** Its own paw under this skin's tint. */
const PAW = {
  fur: { lit: "#e8d3dd", mid: "#dca6dd", deep: "#cd69dd", ink: INK },
};
/** In profile its reed is a little shorter: the star stays in the picture. */
const REED = {
  ...ASIDE,
  left: { ...ASIDE.left, top: [10.6, 88.3] },
} satisfies typeof ASIDE;
const rocket = stickInPaw(
  "rocket",
  PAW,
  (k, long) => {
    const top = -long;
    const reed = `M0 0V${top}`;
    return (
      line(reed, INK, 4.6) +
      line(reed, "#d9a752", 2.6) +
      line(reed, "#fff0bd", 0.8) +
      line(
        `M-4 ${top + 6}Q-9 ${top + 10} -7 ${top + 15}Q-5 ${top + 19} -9 ${top + 22}`,
        "#f6e8cb",
        1.6,
      ) +
      k.form(
        `M-6 ${top + 6}H6V${top - 20}H-6Z`,
        k.linear(
          "tube",
          [-6, 0, 6, 0],
          [
            [0, "#ff9a8c"],
            [0.5, "#e2344a"],
            [1, "#8f142c"],
          ],
        ),
        line(`M-7 ${top + 3}H7M-7 ${top - 17}H7`, "#ffc93a", 3) +
          line(
            `M-7 ${top - 3}L7 ${top - 9}M-7 ${top - 9}L7 ${top - 15}`,
            "#fff3d2",
            2,
          ),
      ) +
      path(
        `M-8 ${top - 19}L0 ${top - 36}L8 ${top - 19}Q0 ${top - 16} -8 ${top - 19}Z`,
        "#ffc93a",
        ' stroke-width="1.8"',
      ) +
      line(`M-3.4 ${top - 21}L-.4 ${top - 30}`, "#fff6c4", 1.6)
    );
  },
  REED,
);
const { front, side } = ARM_POSES.voltkit;
const sleeves = sleevesPawOut(
  {
    fabric: BLUE,
    ink: INK,
    ease: [2.4, 2.8, 3.2],
    // Turned up at the wrist, as for work.
    cuff: { fabric: CREAM, share: 0.16, line: BLUE.deep },
  },
  { front, side, long: 0.68 },
);

/**
 * Voltkit "Cohetero": the maker of fiesta fireworks, a rocket on its reed in
 * one paw and a wheel for the castillo on the back.
 */
export const VOLTKIT: TailoredCostume = {
  overTail: OVER_TAIL,
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, CREAM),
      ...holding(sleeves(view), rocket(view)),
      body: {
        ...(dir === "left" && { under: () => carried(dir) }),
        over: (k) =>
          seatOf(k, dir, CREAM) +
          garment(k, dir, {
            cut: SHIRT,
            cloth: BLUE,
            ink: INK,
            sewnOn: (kit, on) =>
              line(stripes(on), "#fdf6e4", 1.6, 0.85) +
              (dir === "up" ? "" : buttons(on, dir === "left" ? -0.5 : 0)) +
              faja(kit, on, dir, RED, FAJA),
          }) +
          collar(k, dir) +
          strap(dir) +
          (dir === "up" ? carried(dir) : ""),
      },
      head: {
        over: (k) =>
          headKerchief(k, dir, {
            head: "voltkit",
            cloth: RED,
            print: "#fff3e6",
            y: 67,
          }),
      },
    };
  },
};
