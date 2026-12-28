// Its body: a round tin of an old vacuum cleaner in cream and red enamel, with
// a clear bag for a belly, plush feet before and wheels behind.
import {
  vec,
  type View,
} from "../../../../../apps/client/src/boss-redesign/kit/view";
import { over, plain, smooth, type Rgb } from "../../materials";
import type { Part } from "../../scene";
import {
  ball,
  curve,
  flow,
  frontOf,
  hoop,
  limb,
  near,
  posed,
  tube,
  type Field,
} from "../../shapes";
import { coat, INK, nail } from "../baku";
import { insideOfBag, type BagLook } from "./dreams";

const RED_INK: Rgb = [92, 14, 34],
  CREAM_INK: Rgb = [86, 48, 52],
  STEEL_INK: Rgb = [38, 40, 72];
export const red = plain({
    ramp: ["#7a1230", "#c02440", "#ee4a50", "#ff8a78", "#ffd2c0"],
    sheen: 0.5,
    wet: 0.95,
    rim: 0.2,
  }),
  enamel = plain({
    ramp: ["#b08a80", "#e2c4a8", "#fbeacb", "#fffaea", "#ffffff"],
    sheen: 0.4,
    wet: 0.95,
    rim: 0.15,
  }),
  chrome = plain({
    ramp: ["#3c4468", "#7c88ac", "#c0cce0", "#f2f7ff", "#ffffff"],
    sheen: 0.7,
    wet: 1,
    rim: 0.3,
  }),
  rubber = plain({
    ramp: ["#1c1534", "#352a56", "#5c4e84", "#a094c4"],
    sheen: 0.3,
    wet: 0.4,
  });
export { RED_INK, STEEL_INK };

const LOW = 20,
  HIGH = 134,
  WIDE = 98,
  DEEP = 78,
  ROUND = 26;
const tin: Field = (x, y, z) => {
  const k = Math.hypot(x / WIDE, z / DEEP) || 1e-6,
    out = Math.hypot(x, z) * (1 - 1 / k) + ROUND,
    up = Math.abs(y - (LOW + HIGH) / 2) - (HIGH - LOW) / 2 + ROUND;
  return (
    (Math.hypot(Math.max(out, 0), Math.max(up, 0)) +
      Math.min(0, Math.max(out, up)) -
      ROUND) *
    0.85
  );
};
const LID = 108,
  SKIRT = 36;
export const MOUTH = vec(0, 74, 66);
const RING = { x: 63, y: 51 },
  /** The belly's room, which the strips stop at. */
  BELLY = ball(MOUTH, vec(RING.x + 4, RING.y + 4, 60));
/** A chrome strip round it at a height. */
const strip = (y: number): Part => ({
  name: `strip${y}`,
  field: (px, py, pz) => {
    const k = Math.hypot(px / WIDE, pz / DEEP) || 1e-6,
      out = Math.hypot(px, pz) * (1 - 1 / k);
    return Math.max((Math.hypot(out, py - y) - 4) * 0.85, -BELLY(px, py, pz));
  },
  paint: (h) => chrome(h, 0.05),
  ink: STEEL_INK,
});

/** The lamp on its lid: how full the bag is. */
export type Lamp = "off" | "warm" | "hot";
const LAMP = {
  off: plain({ ramp: ["#7a4a1c", "#c98322", "#ffd873", "#fff6cf"], wet: 0.9 }),
  warm: plain({ ramp: ["#c04a08", "#ff8a1c", "#ffc24a", "#fff0a8"], wet: 0.9 }),
  hot: plain({ ramp: ["#a00828", "#e8202c", "#ff4a3a", "#ffb090"], wet: 0.9 }),
};
export const LAMP_AT = frontOf(tin, -73, 126, 1);

const wheel = (s: number): Part[] => {
  const at = vec(98 * s, 34, -30),
    turned = posed(at, { yaw: Math.PI / 2 });
  return [
    {
      name: `tire${s}`,
      field: near(at, 48, turned.field(hoop({ x: 25, y: 25 }, 11))),
      paint: (h) => rubber(h, 0.03),
      ink: INK,
    },
    {
      name: `hub${s}`,
      field: near(at, 32, ball(at, vec(9, 21, 21))),
      paint: (h) => red(h),
      ink: RED_INK,
    },
    {
      name: `cap${s}`,
      field: near(at, 24, ball(vec(at.x + 7 * s, at.y, at.z), vec(6, 9, 9))),
      paint: (h) => chrome(h, 0.05),
      ink: STEEL_INK,
    },
  ];
};
const foot = (s: number): Part[] => [
  {
    name: `foot${s}`,
    field: near(
      vec(50 * s, 20, 44),
      52,
      flow([
        [limb(vec(48 * s, 38, 30), vec(50 * s, 18, 46), 25, 26), 0.1],
        [ball(vec(51 * s, 13, 52), vec(31, 13, 29)), 6],
      ]),
    ),
    paint: (h) => coat(h, 0.03),
    ink: INK,
  },
  ...[-1, 0, 1].map((i): Part => {
    const at = vec(51 * s + i * 17, 9, 78 - Math.abs(i) * 6);
    return {
      name: `nail${s},${i}`,
      field: near(at, 12, ball(at, vec(7.8, 7.2, 5))),
      paint: (h) => nail(h, 0.1),
      ink: INK,
    };
  }),
];
/** Its cord for a tail, the plug up like a cat's. */
const CORD = tube(
    curve(
      [
        { x: -58, y: 40, z: -66, r: 6.5 },
        { x: -104, y: 14, z: -74, r: 6.5 },
        { x: -146, y: 12, z: -56, r: 6.5 },
        { x: -160, y: 44, z: -46, r: 6.5 },
        { x: -146, y: 74, z: -44, r: 6.5 },
      ],
      9,
    ),
  ).field,
  PLUG = posed(vec(-139, 92, -44), { roll: -0.32 });
const plug: Part[] = [
  ...[-1, 1].map((s): Part => ({
    name: `prong${s}`,
    field: near(
      vec(-134, 112, -44),
      30,
      PLUG.field(limb(vec(8 * s, 12, 0), vec(8 * s, 31, 0), 4, 4)),
    ),
    paint: (h) => chrome(h, 0.05),
    ink: STEEL_INK,
  })),
  {
    name: "plug",
    field: near(
      vec(-139, 92, -44),
      34,
      PLUG.field(
        flow([
          [limb(vec(-7, 10, 0), vec(7, 10, 0), 11, 11), 0.1],
          [limb(vec(0, -10, 0), vec(0, 6, 0), 9, 13), 6],
        ]),
      ),
    ),
    paint: (h) => enamel(h, 0.04),
    ink: CREAM_INK,
  },
];

/** All of it but the bag, in its own space: standing, its belly at us. */
export const machine = (lamp: Lamp): Part[] => [
  {
    name: "tin",
    field: tin,
    paint: (h) =>
      h.p.y > LID || h.p.y < SKIRT ? red(h, 0.02) : enamel(h, 0.06),
    ink: CREAM_INK,
  },
  strip(LID),
  strip(SKIRT),
  {
    name: "ring",
    field: near(MOUTH, 84, posed(MOUTH, {}).field(hoop(RING, 8))),
    paint: (h) => chrome(h, 0.04),
    ink: STEEL_INK,
  },
  {
    name: "socket",
    field: near(LAMP_AT, 24, ball(LAMP_AT, vec(15, 14, 7))),
    paint: (h) => chrome(h),
    ink: STEEL_INK,
  },
  {
    name: "lamp",
    field: near(
      LAMP_AT,
      28,
      ball(vec(LAMP_AT.x, LAMP_AT.y, LAMP_AT.z + 5), vec(10.5, 10, 9)),
    ),
    paint: (h) => LAMP[lamp](h, lamp === "off" ? 0 : 0.1),
    ink: RED_INK,
  },
  ...foot(1),
  ...foot(-1),
  ...wheel(1),
  ...wheel(-1),
  {
    name: "cord",
    field: near(vec(-112, 40, -58), 70, CORD),
    paint: (h) => red(h),
    ink: RED_INK,
    fold: 6,
  },
  ...plug,
];

/** The clear bag, `full` times its resting size, seen in `view`. */
export function bag(view: View, full: number, look: BagLook): Part {
  const size = vec(60 * full, 49 * full, 40 + 26 * (full - 1)),
    // Fuller, it swells up and out, never down through the floor.
    at = vec(0, MOUTH.y + 34 * (full - 1), MOUTH.z - 6 + 14 * (full - 1)),
    inside = insideOfBag(look),
    middle = view.at(at);
  return {
    name: "bag",
    field: near(at, size.x, ball(at, size)),
    paint: (h) => {
      const p = view.at(h.p),
        x = (p.x - middle.x) / size.y,
        y = (p.y - middle.y) / size.y,
        dark = 0.74 + 0.26 * smooth(1, 0.55, h.edge),
        c = inside(x, y).map((v) => v * dark) as Rgb,
        // Light runs round the inside of a clear skin.
        rim = over(c, [214, 226, 255], 0.55 * smooth(0.72, 0.95, h.edge));
      return over(
        over(rim, [255, 255, 255], 0.16 * h.glint ** 8),
        [255, 255, 255],
        0.95 * smooth(0.972, 0.984, h.glint),
      );
    },
    ink: INK,
  };
}
const HOLLOW = plain({ ramp: ["#170f4a", "#2c2280", "#5648c0", "#8f86f0"] }),
  TORN = plain({
    ramp: ["#4a4cb0", "#7f8ae6", "#b9c6ff", "#ecf1ff", "#ffffff"],
    sheen: 0.5,
    wet: 0.9,
    rim: 0.3,
  });
/** All of it once the bag has burst: hollow, the torn skin a ruffle round it. */
export function burst(): Part[] {
  const deep = ball(vec(0, MOUTH.y, MOUTH.z), vec(60, 48, 46)),
    hollowed =
      (solid: Field): Field =>
      (x, y, z) =>
        Math.max(solid(x, y, z), -deep(x, y, z)),
    [whole, ...rest] = machine("off"),
    ruffle: Field = (x, y, z) => {
      const u = x / RING.x,
        v = (y - MOUTH.y) / RING.y,
        wave = Math.sin(Math.atan2(v, u) * 9),
        out = (Math.hypot(u, v) - 1.05 - 0.11 * wave) * RING.y,
        up = z - MOUTH.z - 13 - 6 * wave;
      return (Math.hypot(out, up * 0.75) - 9.5) * 0.6;
    };
  return [
    {
      ...whole,
      field: hollowed(tin),
      paint: (h) =>
        deep(h.p.x, h.p.y, h.p.z) < 1.5 ? HOLLOW(h, -0.05) : whole.paint(h),
    },
    // Nothing of its legs or its strips shows inside.
    ...rest.map((part) =>
      part.name === "ring" ? part : { ...part, field: hollowed(part.field) },
    ),
    {
      name: "ruffle",
      field: near(MOUTH, 88, ruffle),
      paint: (h) => TORN(h, 0.02),
      ink: INK,
      fold: 5,
    },
  ];
}
