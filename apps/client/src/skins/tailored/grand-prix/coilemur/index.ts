import { dot, flat, line, path } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT, sideOf } from "../../alma-mexicana/garment";
import { hungFromPaw } from "../../alma-mexicana/held";
import { clothFill, fabric } from "../../fabric";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import { seat } from "../../stars-stripes/props/seat";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { zipFlap } from "../props/race-suit";
import { capBill } from "../../stars-stripes/props/cap-bill";
import { bandOf, fullCap, placesOf, type FullCap } from "../props/full-cap";
import { LOW_ARM } from "../props/low-arm";
import { softGlow } from "../props/soft-glow";

const INK = "#2c2a42";
const ORANGE = fabric("silk", "#ff8a1f", { light: "#ffd08a", deep: "#c04a12" }),
  NAVY = fabric("cotton", "#2c3a62", { light: "#8a9fd8", deep: "#141c3a" }),
  WHITE = fabric("cotton", "#fffaf0", { light: "#ffffff", deep: "#b7b2c6" });
const PAW = {
  fur: { lit: "#f5eee5", mid: "#adafc6", deep: "#8b8ca4", ink: INK },
};

const { front, side } = ARM_POSES.coilemur;
/** Pushed up above the coils it wears on its arms. */
const sleeves = sleevesPawOut(
  {
    fabric: NAVY,
    ink: INK,
    ease: [3, 4.2, 4],
    cuff: { fabric: ORANGE, share: 0.24, line: ORANGE.light },
  },
  {
    front,
    side,
    long: 0.4,
    out: LOW_ARM,
  },
);
/** A windbreaker, a size too big: a yoke in navy, a white line under it, a gathered hem. */
const jacket = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)];
  const ribs = Array.from({ length: 13 }, (_, i) => -0.92 + i * 0.153)
    .map((u) => {
      const a = on.spot(u, 152),
        b = on.spot(u, 159);
      return `M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
    })
    .join("");
  return (
    seat(k, dir, NAVY) +
    garment(k, dir, {
      cut: SHIRT,
      cloth: ORANGE,
      ink: INK,
      sewnOn: () =>
        flat(on.band(100, 126), NAVY.base) +
        line(on.level(127.4), WHITE.base, 3.4) +
        zipFlap(on, dir, ORANGE, [128, 152]) +
        flat(on.band(151.6, 164), NAVY.base) +
        line(ribs, NAVY.light, 1, 0.6) +
        line(on.level(151.6), INK, 1.6),
    }) +
    collar(k, dir)
  );
};
/** Its high collar, open in front on a white lining. */
const collar = (k: Kit, dir: RedesignView) => {
  if (dir === "up")
    return k.form(
      "M73 108Q100 118 127 108L130 119Q100 132 70 119Z",
      clothFill(k, "collar", ORANGE, [74, 110, 126, 126]),
      flat("M60 100H140V112H60Z", ORANGE.deep, 0.5),
    );
  const x = dir === "left" ? 84 : 100;
  const wing = (way: 1 | -1, reach: number) =>
    k.form(
      `M${x + way * 3} 127L${x + way * 7} 112L${x + way * reach} 107L${x + way * (reach + 3)} 117Q${x + way * reach * 0.7} 128 ${x + way * 3} 127Z`,
      clothFill(k, way < 0 ? "collarl" : "collarr", ORANGE, [
        x - 24,
        110,
        x + 28,
        126,
      ]),
      flat("M60 100H140V112H60Z", ORANGE.deep, 0.5),
    );
  return (
    flat(`M${x - 13} 104H${x + 15}L${x} 129Z`, WHITE.deep) +
    flat(`M${x - 9} 108H${x + 11}L${x} 127Z`, WHITE.base) +
    wing(-1, dir === "left" ? 9 : 25) +
    wing(1, dir === "left" ? 40 : 25)
  );
};

/** A racing wheel held by the top of its rim, at (0, 0): three spokes round a horn button. */
const WHEEL = { y: 17.4, r: 16.4 };
const wheel = (k: Kit) => {
  const { y, r } = WHEEL;
  const ring = (color: string, wide: number, round = r) =>
    `<circle cy="${y}" r="${round}" fill="none" stroke="${color}" stroke-width="${wide}"/>`;
  const spokes = `M0 ${y}L${-r} ${y - 1.6}M0 ${y}L${r} ${y - 1.6}M0 ${y}V${y + r}`;
  return (
    line(spokes, INK, 7) +
    line(
      spokes,
      k.linear(
        "spokes",
        [-10, 8, 10, 28],
        [
          [0, "#ffffff"],
          [0.6, "#c3cad8"],
          [1, "#8d97ad"],
        ],
      ),
      3.8,
    ) +
    ring(INK, 8) +
    ring(NAVY.base, 5) +
    line(
      `M${-r - 0.8} ${y - 1}A${r + 0.8} ${r + 0.8} 0 0 1 -6 ${y - r + 0.6}`,
      NAVY.light,
      1.4,
      0.95,
    ) +
    // Which way is straight on.
    line(
      `M-3 ${y - r + 0.3}Q0 ${y - r - 0.4} 3 ${y - r + 0.3}`,
      ORANGE.base,
      5,
    ) +
    softGlow(k, "horn", "#ffb84a", [0, y, 12.4], 1) +
    dot(0, y, 6.8, 6.8, INK) +
    dot(0, y, 5.2, 5.2, ORANGE.base) +
    dot(-1.2, y - 1.4, 1.3, 1.1, "#ffffff")
  );
};
const carried = hungFromPaw("wheel", PAW, wheel, {
  down: { at: [56, 140], wrist: [60.6, 129] },
  left: { at: [58.5, 139.3], wrist: [62.6, 129] },
  up: { at: [144, 140], wrist: [139.4, 129] },
});

/** Its cap, worn back to front: the bill over the nape, the strap on the brow. */
const CAP: FullCap = {
  head: "coilemur",
  cloth: ORANGE,
  brow: 66,
  nape: 72,
  top: 44,
  past: 1.4,
  out: 2,
  broad: 0.8,
  worn: (on) => line(bandOf(on, 0), NAVY.base, 7),
};
const cap = (k: Kit, dir: RedesignView) => {
  const places = placesOf(dir, CAP),
    { middle } = places,
    { top } = CAP;
  return (
    capBill(k, dir, places, { cloth: NAVY, long: 19, backwards: true }) +
    fullCap(k, dir, CAP) +
    (dir === "down"
      ? // The gap over the strap, a tuft of its own fur in it.
        path(
          `M${middle - 11} 60.6Q${middle - 10} 49.6 ${middle} 49.6Q${middle + 10} 49.6 ${middle + 11} 60.6Q${middle} 58.4 ${middle - 11} 60.6Z`,
          PAW.fur.lit,
          ' stroke-width="1.9"',
        ) + line(`M${middle - 3} 57V53M${middle + 3} 57V53`, PAW.fur.mid, 1.6)
      : "") +
    dot(middle, top, 4, 2.8, INK) +
    dot(middle, top - 0.2, 2.6, 1.6, NAVY.light)
  );
};

/** Coilemur "Drift Spark": sideways through every bend, its own wheel in hand. */
export const COILEMUR: TailoredCostume = {
  overTail: { hem: [157, 162], longer: 4 },
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, NAVY),
      ...holding(sleeves(view), carried(view)),
      body: { over: (k) => jacket(k, dir) },
      head: { over: (k) => cap(k, dir) },
    };
  },
};
