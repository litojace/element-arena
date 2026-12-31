import { dot, flat, group, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT, sideOf } from "../../alma-mexicana/garment";
import { vihuela, type Vihuela } from "../../alma-mexicana/props/vihuela";
import {
  STRAW,
  strawHat,
  type StrawHat,
} from "../../alma-mexicana/props/straw-hat";
import { sewn, type Drape } from "../../drape";
import { fabric } from "../../fabric";
import { frontOf } from "../../stars-stripes/props/open-vest";
import { seat } from "../../stars-stripes/props/seat";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { lapels } from "../props/lapels";
import { played } from "../props/played";
import { softGlow } from "../props/soft-glow";

const INK = "#492012";
const TEAL = fabric("cotton", "#1fa7a0", { light: "#9ff0dc", deep: "#0c5a62" }),
  CREAM = fabric("cotton", "#fff1d6", { light: "#ffffff", deep: "#bf9a7e" });
const RIBBON = fabric("silk", "#d8413a", { light: "#ffa694", deep: "#7f1d24" });
const LEAF = "#8fe0b4",
  LEAF_DEEP = "#0f7a78";
/** Its own paw under this skin's tint. */
const PAW = {
  fur: { lit: "#f6ded6", mid: "#e6a591", deep: "#b4634b", ink: INK },
  claws: "#fff3d8",
};
/** A small guitar, before the belly, its neck up to the wearer's left. */
const PLACE: Record<RedesignView, Omit<Vihuela, "ink">> = {
  down: { at: [106, 144.4], points: -24.6, size: 1.2 },
  left: { at: [84.4, 146.4], points: 201, size: 1.12, seen: 0.74 },
  up: { at: [93, 144.4], points: 205, size: 1.2 },
};
const playing = played({
  name: "ukulele",
  cut: {
    fabric: TEAL,
    ink: INK,
    ease: [3, 3.4, 3.6],
    cuff: { fabric: CREAM, share: 0.16, line: LEAF },
  },
  paw: PAW,
  art: (k, dir) => vihuela(k, { ...PLACE[dir], ink: INK }),
});

/** A leaf of monstera, its edge cut in fingers. */
const monstera =
  flat(
    "M0 8Q-3 6 -8.6 5.4L-4.6 3.4Q-9.6 1.6 -9.4 -1.6L-4 0Q-8 -5 -5.6 -8L-2.2 -2.6Q-2 -8 0 -9.6Q2 -8 2.2 -2.6L5.6 -8Q8 -5 4 0L9.4 -1.6Q9.6 1.6 4.6 3.4L8.6 5.4Q3 6 0 8Z",
    LEAF,
  ) + line("M0 8V-7M0 3L-5 2.4M0 3L5 2.4", LEAF_DEEP, 0.9);
/** Scattered so that no two in a row point the same way. */
const PRINT: readonly (readonly [u: number, v: number, turn: number])[] = [
  [-0.84, 124, 20],
  [-0.4, 118, -40],
  [0.2, 122, 30],
  [0.74, 120, -24],
  [-0.62, 139, 160],
  [-0.12, 135, -10],
  [0.42, 138, 130],
  [0.9, 137, 10],
  [-0.86, 153, -30],
  [-0.32, 152, 60],
  [0.16, 154, -150],
  [0.66, 153, 24],
];
const print = (on: Drape) =>
  PRINT.map(([u, v, turn]) =>
    sewn(group(monstera, `rotate(${turn}) scale(.86)`), on.spot(u, v)),
  ).join("");
const shirt = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)],
    c = frontOf(dir);
  return (
    garment(k, dir, {
      cut: SHIRT,
      cloth: TEAL,
      ink: INK,
      woven: () => print(on),
      sewnOn: () =>
        dir === "up"
          ? ""
          : [126, 135, 144, 152]
              .map((v) => {
                const { x, y } = on.spot(c + 0.04, v);
                return dot(x, y, 1.7, 1.7, INK) + dot(x, y, 1, 1, CREAM.base);
              })
              .join(""),
    }) +
    lapels(k, dir, on, TEAL, [
      [0.12, 105],
      [0.04, 122],
      [0.44, 126],
      [0.6, 115],
      [0.5, 105],
    ])
  );
};

// ------------------------------------------------------------------ The lei
const FLOWERS = [
  { petal: "#ff6fae", tip: "#ffc4dc", eye: "#fff3a8" },
  { petal: "#fff6f0", tip: "#ffffff", eye: "#ffb347" },
  { petal: "#ffb347", tip: "#ffe3a0", eye: "#c2412a" },
];
/** A frangipani: five round petals, warm at the heart. */
const flower = ({ petal, tip, eye }: (typeof FLOWERS)[number]) => {
  const petals = [0, 72, 144, 216, 288];
  const round = (r: number, off: number) =>
    petals
      .map((a) => {
        const t = ((a - 90) * Math.PI) / 180,
          x = Math.cos(t) * off,
          y = Math.sin(t) * off;
        return `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
      })
      .join("");
  return (
    flat(round(4, 3.6), INK) +
    flat(round(2.8, 3.6), petal) +
    flat(round(1.3, 4.6), tip) +
    dot(0, 0, 2, 2, eye)
  );
};
const LEI: Record<RedesignView, (t: number) => readonly [number, number]> = {
  down: (t) => [70 + 60 * t, 111 + 19 * Math.sin(Math.PI * t)],
  left: (t) => [74 + 51 * t, 112 + 13 * Math.sin(Math.PI * (t * 0.86 + 0.1))],
  up: (t) => [71 + 58 * t, 114 + 9 * Math.sin(Math.PI * t)],
};
/** The one that shines, at the breast. */
const SHINING: Record<RedesignView, number> = { down: 4, left: 2, up: 4 };
const lei = (k: Kit, dir: RedesignView) => {
  const count = 8;
  return Array.from({ length: count }, (_, i) => {
    const [x, y] = LEI[dir](i / (count - 1));
    const bloom = flower(FLOWERS[i % FLOWERS.length]);
    return group(
      i === SHINING[dir]
        ? softGlow(k, { r: 17, color: "#fff4b0" }, bloom)
        : bloom,
      `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${i * 31}) scale(.92)`,
    );
  }).join("");
};

// ------------------------------------------------------------ The straw hat
/** A boater: flat on top, a red ribbon round it. */
const HAT: StrawHat = {
  head: "pangrove",
  straw: STRAW,
  y: 60,
  brim: 13,
  crown: 17,
  cut: [0.94, 0.98],
  dome: 1.6,
  band: { cloth: RIBBON, wide: 5.6 },
};
/** The hat, a flower of the lei in its ribbon on the left. */
const boater = (k: Kit, dir: RedesignView) =>
  strawHat(k, dir, {
    ...HAT,
    worn: (_, on) =>
      dir === "up"
        ? ""
        : sewn(
            group(flower(FLOWERS[0]), "scale(1.35)"),
            on.spot(dir === "left" ? 0 : 0.56, 55),
          ),
  });

/**
 * Pangrove "Island Serenader": songs for the sunset, in an aloha shirt, a lei
 * and a straw hat, the ukulele never out of its paws.
 */
export const PANGROVE: TailoredCostume = {
  onShoulders: true,
  dress: (view) => {
    const { dir } = view,
      { arms, body } = playing(view),
      worn = body((k) => seat(k, dir, CREAM) + shirt(k, dir));
    return {
      ...trousersOf(dir, CREAM, true),
      ...arms,
      flame: { keep: "", over: (k) => boater(k, dir) },
      // Round the neck, over the sleeves as well.
      ...(dir === "left"
        ? { body: worn, shoulder: { over: (k) => lei(k, dir) } }
        : { body: { ...worn, over: (k: Kit) => worn.over!(k) + lei(k, dir) } }),
    };
  },
};
