import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT, sideOf } from "../../alma-mexicana/garment";
import { hungFromPaw } from "../../alma-mexicana/held";
import { neckKerchief } from "../../alma-mexicana/props/paliacate";
import { sewn } from "../../drape";
import { fabric } from "../../fabric";
import { seam } from "../../folds";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { belt } from "../props/belt";
import { openVest } from "../props/open-vest";
import { seat } from "../props/seat";
import { westernHat, type WesternHat } from "../props/western-hat";

const INK = "#321711";
const TAN = fabric("cotton", "#ecd3a4", { light: "#fff6dc", deep: "#a87a56" }),
  LEATHER = fabric("hemp", "#8a4d24", { light: "#d99a58", deep: "#47200f" }),
  FELT = fabric("cotton", "#a5672f", { light: "#e3ab66", deep: "#5c3015" }),
  STRAP = fabric("cotton", "#4a2414", { light: "#a86a40", deep: "#2a120a" }),
  JEANS = fabric("cotton", "#46618f", { light: "#9dbbe6", deep: "#223456" }),
  RED = fabric("cotton", "#d8323c", { light: "#ff9a86", deep: "#7c1420" });
const BRASS = { lit: "#fff0a8", mid: "#f0b63a", deep: "#94591a" },
  SILVER = { lit: "#ffffff", mid: "#cfd8e2", deep: "#7f8ba0" };
/** Its own paw under this skin's tint. */
const PAW = {
  fur: { lit: "#bac0ca", mid: "#bf877e", deep: "#c3624b", ink: INK },
};
const { front, side } = ARM_POSES.terradon;
const sleeves = sleevesPawOut(
  {
    fabric: TAN,
    ink: INK,
    ease: [2.4, 2.8, 3.2],
    cuff: { fabric: LEATHER, share: 0.16, line: LEATHER.light },
    crush: 0.7,
  },
  {
    front,
    side,
    long: 0.72,
    out: {
      front: {
        spine: [
          [114, 119.6, 8.4],
          [123, 122.2, 9],
          [129, 126.7, 8.2],
          [132, 131.2, 7.2],
        ],
        wrist: 0.92,
      },
      side: {
        spine: [
          [89, 121, 8.4],
          [81.5, 124, 8.4],
          [75.5, 127.8, 7.8],
          [72.5, 131.5, 6.8],
        ],
        wrist: 0.92,
      },
    },
  },
);
/** One old key: a ring of a head, a long shank and two teeth. */
const key = ({ lit, mid, deep }: typeof BRASS, teeth: 1 | -1) => {
  const shape = `M0 7V21M0 20.4H${teeth * 4.4}M0 16.4H${teeth * 3.6}`;
  return (
    line(shape, INK, 5) +
    line(shape, mid, 2.6) +
    line("M-.5 8V20", lit, 0.8) +
    path(
      "M0 0a4.6 4.6 0 1 0 .01 0ZM0 2.7a1.9 1.9 0 1 1 -.01 0Z",
      mid,
      ' fill-rule="evenodd" stroke-width="1.8"',
    ) +
    line("M-2.6 6.4Q-1.4 8.2 1 8", deep, 1)
  );
};
/** The jail's keys on their iron ring. */
const keys = () =>
  dot(0, 9, 10.6, 10.6, "none") +
  `<circle cy="8.4" r="8.6" fill="none" stroke="${INK}" stroke-width="5"/>` +
  `<circle cy="8.4" r="8.6" fill="none" stroke="${SILVER.deep}" stroke-width="2.8"/>` +
  `<path d="M-8 6A8.6 8.6 0 0 1 -2 .3" fill="none" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round"/>` +
  group(key(SILVER, -1), "translate(-5.6 13) rotate(16)") +
  group(key(BRASS, 1), "translate(6 12.4) rotate(-15)") +
  group(key(BRASS, 1), "translate(.4 15)");
/** The ring hangs from the fingers, its round seen under them. */
const carried = hungFromPaw(
  "keys",
  PAW,
  () => group(keys(), "translate(0 3)"),
  {
    down: { at: [59.9, 142.4], wrist: [67.9, 130.4] },
    left: { at: [62.4, 142.7], wrist: [73.4, 130.7] },
    up: { at: [140.1, 142.4], wrist: [132.1, 130.4] },
  },
);

/** A star of our own: six points, a ball on each, a ring round a paw print. */
const badge = (() => {
  const points = Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return [Math.cos(a) * 9.4, Math.sin(a) * 9.4] as const;
  });
  const six = Array.from({ length: 12 }, (_, i) => {
    const a = (Math.PI / 6) * i - Math.PI / 2,
      r = i % 2 ? 5.4 : 9;
    return `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
  });
  return (
    points.map(([x, y]) => dot(x, y, 2.7, 2.7, INK)).join("") +
    path(`M${six.join("L")}Z`, BRASS.mid, ' stroke-width="2.2"') +
    points.map(([x, y]) => dot(x, y, 1.5, 1.5, BRASS.lit)).join("") +
    dot(0, 0, 4.4, 4.4, BRASS.deep) +
    dot(0, 0, 3.5, 3.5, BRASS.lit) +
    dot(0, 0.9, 1.6, 1.3, LEATHER.deep) +
    dot(-1.8, -0.7, 0.7, 0.8, LEATHER.deep) +
    dot(0, -1.6, 0.7, 0.8, LEATHER.deep) +
    dot(1.8, -0.7, 0.7, 0.8, LEATHER.deep)
  );
})();
const buckle =
  path("M-6.4 -4.6H6.4V4.6H-6.4Z", BRASS.mid, ' stroke-width="1.8"') +
  path("M-3.6 -2.2H3.6V2.2H-3.6Z", STRAP.deep, ' stroke="none"') +
  line("M-3.6 0H3", BRASS.lit, 1.4);
const clothes = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)];
  return (
    seat(k, dir, JEANS) +
    garment(k, dir, {
      cut: SHIRT,
      cloth: TAN,
      ink: INK,
      sewnOn: () =>
        (dir === "up"
          ? ""
          : seam(on.down(dir === "left" ? -0.5 : 0, 124, 144), TAN, 1.4) +
            [131, 138]
              .map((v) =>
                sewn(
                  dot(0, 0, 2, 2, TAN.deep) + dot(0, -0.2, 1.4, 1.4, "#ffffff"),
                  on.spot(dir === "left" ? -0.5 : 0, v),
                ),
              )
              .join("")) +
        belt(on, dir, {
          v: 148,
          wide: 6,
          leather: STRAP,
          ink: INK,
          below: { fill: JEANS.base, to: 166 },
          buckle,
        }),
    }) +
    openVest(k, dir, on, {
      cloth: LEATHER,
      hem: 143,
      gap: [0.2, 0.34],
      edge: LEATHER.deep,
      // A pocket on the far front, saddle-stitched.
      sewnOn: (_, u0, u1) =>
        dir !== "up" && u1 === 1
          ? sewn(
              flat("M-6 -4H6V5L0 8L-6 5Z", LEATHER.deep, 0.55) +
                line("M-6 -1.4H6", LEATHER.light, 1.2) +
                dot(0, 0.8, 1.2, 1.2, BRASS.mid),
              on.spot((u0 + u1) / 2 - 0.08, 134),
            )
          : "",
    }) +
    (dir === "up"
      ? ""
      : sewn(badge, on.spot(dir === "left" ? -0.86 : -0.56, 132), 1.06)) +
    neckKerchief(k, dir, RED)
  );
};
const HAT: WesternHat = {
  head: "terradon",
  felt: FELT,
  y: 64,
  brim: 17,
  crown: 26,
  band: { cloth: STRAP, wide: 6 },
  // Silver conchos round the band, and its own sprig of green tucked in it.
  worn: (_, on, dir) => {
    const v = dir === "left" ? 56.6 : 60;
    const sprig = dir === "left" ? 0.42 : dir === "up" ? -0.62 : 0.62;
    const leaf = (d: string) => path(d, "#6fbf4a", ' stroke-width="1.8"');
    return (
      sewn(
        leaf("M0 2Q-9 -3 -7 -13Q2 -10 0 2Z") +
          leaf("M0 2Q0 -10 10 -13Q11 -2 0 2Z") +
          line("M0 1Q-3 -5 -5 -9M0 1Q4 -5 8 -10", "#d3f59a", 1.1),
        on.spot(sprig, v - 3),
        0.95,
      ) +
      [-0.78, -0.4, 0, 0.4, 0.78]
        .map((u) =>
          sewn(
            dot(0, 0, 3.6, 3.6, INK) +
              dot(0, 0, 2.5, 2.5, SILVER.mid) +
              dot(-0.7, -0.8, 0.9, 0.9, SILVER.lit),
            on.spot(u, v),
          ),
        )
        .join("")
    );
  },
};

/**
 * Terradon "Sheriff": the marshal of a frontier town, a star of its own on the
 * vest and the jail's keys in its paw. It carries no gun.
 */
export const TERRADON: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, JEANS),
      ...holding(sleeves(view), carried(view)),
      body: { over: (k) => clothes(k, dir) },
      flame: { keep: "", over: (k) => westernHat(k, dir, HAT) },
    };
  },
};
