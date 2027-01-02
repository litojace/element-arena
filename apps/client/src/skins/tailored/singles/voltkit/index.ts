import { roundShape } from "../../props/edge-on";
import { lensesAside, type LensAside } from "../../props/lenses-aside";
import {
  dot,
  flat,
  group,
  line,
  path,
  smooth,
} from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT, sideOf } from "../../alma-mexicana/garment";
import { sewn, type Drape } from "../../drape";
import { fabric } from "../../fabric";
import { strip } from "../../grand-prix/props/panel";
import { standCollar } from "../../grand-prix/props/race-suit";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import { onPalm } from "../../stars-stripes/props/on-palm";
import { openVest } from "../../stars-stripes/props/open-vest";
import { seat } from "../../stars-stripes/props/seat";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { pawFur } from "../props/paw-fur";
import { joystick } from "./joystick";

const INK = "#1a0b3d",
  MAGENTA = "#ff4fd8",
  CYAN = "#2ff3ff";
const SATIN = fabric("silk", "#2b1f66", { light: "#8d7cf0", deep: "#130a38" }),
  RIB = fabric("cotton", "#1c1348", { light: "#6a5cc0", deep: "#0e0728" }),
  TEE = fabric("cotton", "#fff2fb", { light: "#ffffff", deep: "#c79fdc" }),
  DENIM = fabric("cotton", "#86a6ee", { light: "#d3e2ff", deep: "#4560ae" });

const { front, side } = ARM_POSES.voltkit;
const sleeves = sleevesPawOut(
  {
    fabric: SATIN,
    ink: INK,
    ease: [3, 4.4, 3.4],
    cuff: { fabric: RIB, share: 0.2, line: MAGENTA },
  },
  { front, side, long: 0.68 },
);

/** The hem's ribbed band, a magenta and a cyan line round it. */
const HEM = 149;
const hemBand = (on: Drape, u0: number, u1: number) =>
  flat(on.band(HEM, 164, u0, u1), RIB.base) +
  line(on.level(HEM + 2.4, u0, u1), MAGENTA, 2.6) +
  line(on.level(HEM + 6, u0, u1), CYAN, 2) +
  line(on.level(HEM, u0, u1), INK, 1.4);
/** The lining turned out along both fronts: an old screen's grid, magenta on night. */
const lining = (on: Drape, u0: number, u1: number) => {
  const wide = 0.24;
  const facing = (from: number) => {
    const rows = [116, 122, 128, 134, 140, 146]
      .map((v) => on.level(v, from, from + wide))
      .join("");
    const run = (u: number) => smooth(on.down(u, 108, HEM), false);
    return (
      flat(strip(on, [from, from + wide], [106, HEM]), "#4b1a86") +
      line(rows + run(from + wide / 2), CYAN, 1, 0.95) +
      line(run(from) + run(from + wide), MAGENTA, 1.3)
    );
  };
  return (
    (u1 < 0.98 ? facing(u1 - wide + 0.02) : "") +
    (u0 > -0.98 ? facing(u0 - 0.02) : "")
  );
};
/** One extra life, sewn on the back: a heart of square pixels. */
const HEART = [
  " ## ## ",
  "#######",
  "#######",
  " ##### ",
  "  ###  ",
  "   #   ",
];
const pixelHeart =
  [
    [INK, 4.6],
    [MAGENTA, 3],
  ]
    .map(([color, size]) =>
      flat(
        HEART.flatMap((row, y) =>
          [...row].map((dot, x) => {
            const [cx, cy] = [(x - 3) * 3, (y - 2.5) * 3],
              half = +size! / 2;
            return dot === "#"
              ? `M${cx - half} ${cy - half}h${size}v${size}h${-size!}Z`
              : "";
          }),
        ).join(""),
        `${color}`,
      ),
    )
    .join("") + flat("M-7.5 -4.5h3v3h-3Z", "#ffd0f4");
const bomber = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)];
  return (
    seat(k, dir, DENIM) +
    garment(k, dir, { cut: SHIRT, cloth: TEE, ink: INK }) +
    openVest(k, dir, on, {
      cloth: SATIN,
      hem: 158,
      gap: [0.16, 0.24],
      sewnOn: (_, u0, u1) =>
        lining(on, u0, u1) +
        hemBand(on, u0, u1) +
        (dir === "up" ? sewn(pixelHeart, on.spot(0, 132)) : ""),
    }) +
    standCollar(k, dir, RIB, false)
  );
};

/** Round pink shades, pushed up: thin rims, a bridge, and an arm back to the ear. */
const lens = (k: Kit, name: string) =>
  dot(0, 0, 11.4, 10.8, INK) +
  dot(
    0,
    0,
    9.6,
    9,
    k.linear(
      name,
      [0, -9, 0, 9],
      [
        [0, "#d11fa6"],
        [1, "#ffb0ee"],
      ],
    ),
  ) +
  flat("M-6.4 1.6L.6 -7H4.4L-4.6 4.6Z", "#ffffff", 0.75);
/** From the side they lean back with the brow. */
const SHADES_ASIDE = {
  far: { at: [65, 62], turn: 30, wide: 0.32 },
  near: { at: [75, 60.6], turn: 22, wide: 0.56 },
} satisfies Record<string, LensAside>;
const shades = (k: Kit, dir: RedesignView) => {
  if (dir === "up") return "";
  if (dir === "left")
    return (
      line("M82 58Q104 52.6 122 61", INK, 4.4) +
      line("M82 57.4Q104 52.2 121 60.4", MAGENTA, 1.6) +
      lensesAside(SHADES_ASIDE, {
        shape: roundShape(9.6),
        wall: INK,
        face: lens(k, "near"),
        deep: 1.8,
      })
    );
  return (
    path("M93 57.6Q100 53.4 107 57.6", "none", ' stroke-width="3.6"') +
    group(lens(k, "l"), "translate(83.6 60)") +
    group(lens(k, "r"), "translate(116.4 60)")
  );
};

const held = onPalm(
  "joystick",
  { fur: pawFur("#ffd6ff", "#7a2bd6", INK) },
  (k) => group(joystick(k), "scale(.78)"),
  {
    down: { palm: [57, 146], wrist: [70, 132] },
    left: { palm: [64.2, 144], wrist: [73.4, 132] },
  },
);

/** Voltkit "Neon Arcade": the last coin of 1986, and every high score its own. */
export const NEON_ARCADE: TailoredCostume = {
  overTail: { hem: [158, 163.4], longer: 5 },
  whole: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, DENIM),
      ...holding(sleeves(view), held(view)),
      body: { over: (k) => bomber(k, dir) },
      flame: { keep: "", over: (k) => shades(k, dir) },
    };
  },
};
