/** The water tank of episode 3: a drum of staves in four hoops on four legs, a
 *  tin cone over it, a ladder down its front. */
import { along, ball, lathe, rod, type Spot } from "../engine/mesh";
import type { Look, Mark, Piece, Thing } from "../engine/thing";
import { chance, SET, setInk, span } from "./roof-set";

const { radius: R, legs, drum, top } = SET.tank,
  STAVES = 42,
  SHEETS = 18;
const wood = (flat: string): Look => ({
  ...{ flat, shade: "#4a2e3c", light: "#bb8468" },
  ...{ shadeAt: 0.12, lightAt: 0.72, soft: 0.3 },
});
const WOODS = ["#a26c52", "#96604d", "#8a5648", "#9c674f"].map(wood),
  SEAM: Look = { flat: "#4a2632", shade: "#33182a", shadeAt: 0.12, soft: 0.3 },
  HOOP: Look = {
    ...{ flat: "#7f7d9a", shade: "#4c4a66", light: "#c4c2da" },
    ...{ shadeAt: 0.1, lightAt: 0.66, soft: 0.2 },
  },
  TIN: Look = {
    ...{ flat: "#a08fb0", shade: "#564e72", light: "#cdbbd0" },
    ...{ shadeAt: 0.3, lightAt: 0.84, soft: 0.3 },
  },
  LEG: Look = {
    ...{ flat: "#6b6986", shade: "#46445e", light: "#918faa" },
    ...{ shadeAt: 0.1, lightAt: 0.6, soft: 0.1 },
  },
  LADDER: Look = { flat: "#4d4a66", shade: "#35324a", shadeAt: 0, soft: 0.2 };
const hoops = [0.14, 0.38, 0.63, 0.87].map((k) => drum - (drum - legs) * k);
const round = (y: number, r: number): Spot[] =>
  Array.from({ length: 96 }, (_, i): Spot => {
    const a = (i / 96) * 2 * Math.PI;
    return [r * Math.sin(a), y, r * Math.cos(a)];
  });
const body: Piece[] = [
  {
    ...{ name: "drum", look: WOODS[0] },
    mesh: lathe(
      [
        [0, legs],
        [R, legs],
        [R, drum],
        [0, drum],
      ],
      1,
      96,
    ),
    paints: ([x, , z]) => {
      const k = (Math.atan2(x, z) / (2 * Math.PI) + 1) * STAVES,
        off = (k % 1) * ((2 * Math.PI * R) / STAVES);
      return off < 0.9
        ? SEAM
        : WOODS[Math.floor(chance(Math.floor(k) % STAVES) * WOODS.length)];
    },
  },
  ...hoops.map((y, i): Piece => ({
    ...{ name: `hoop ${i}`, look: HOOP, thin: true },
    mesh: rod(round(y, R + 0.4), 1.7, { ring: true, round: 8 }),
  })),
  ...hoops.map((y, i): Piece => {
    const a = 0.2 + 0.42 * (i / 3);
    return {
      ...{ name: `bolt ${i}`, look: HOOP },
      mesh: ball(
        [2.6, 2.6, 2],
        [(R + 1.6) * Math.sin(a), y, (R + 1.6) * Math.cos(a)],
        10,
      ),
    };
  }),
  {
    ...{ name: "cone", look: TIN },
    mesh: lathe(
      [
        [0, drum - 0.5],
        [R + 9, drum - 0.5],
        [R + 9, drum + 1],
        [7, top],
        [0, top],
      ],
      1,
      96,
    ),
  },
  {
    ...{ name: "vent", look: { ...TIN, flat: "#9a93b2" } },
    mesh: lathe([
      [0, top - 1],
      [9, top - 1],
      [9.6, top + 1],
      [9, top + 7],
      [7, top + 8],
      [0, top + 8],
    ]),
  },
];
/** How far out from the middle a leg stands, across and toward us. */
const LEG_AT = R * 0.62;
const standsOn: Piece[] = [
  ...[-1, 1].flatMap((x) =>
    [-1, 1].flatMap((z): Piece[] => {
      const [a, b] = [x * LEG_AT, z * LEG_AT];
      return [
        {
          name: `leg ${x} ${z}`,
          look: LEG,
          mesh: span([a - 5, a + 5], [1, legs], [b - 5, b + 5]),
        },
        {
          name: `plate ${x} ${z}`,
          look: LEG,
          mesh: span([a - 9, a + 9], [0, 3.6], [b - 9, b + 9]),
        },
      ];
    }),
  ),
  ...[-1, 1].flatMap((z) =>
    [-1, 1].map((way): Piece => ({
      ...{ name: `brace ${z} ${way}`, look: LEG, thin: true },
      mesh: rod(
        [
          [-way * LEG_AT, legs - 8, z * LEG_AT],
          [way * LEG_AT, 5, z * LEG_AT],
        ],
        1.5,
      ),
    })),
  ),
];
/** On the drum's right front, turned with it. */
const LADDER_AT = Math.asin(0.5);
const rung = (side: number, y: number): Spot => {
  const [s, c] = [Math.sin(LADDER_AT), Math.cos(LADDER_AT)],
    far = R + 8;
  return [far * s + side * 8 * c, y, far * c - side * 8 * s];
};
const ladder: Piece[] = [
  ...[-1, 1].map((side): Piece => ({
    ...{ name: `rail ${side}`, body: "ladder", look: LADDER, thin: true },
    mesh: rod([rung(side, 0), rung(side, drum - 2)], 1.3, { round: 8 }),
  })),
  ...Array.from({ length: 13 }, (_, i): Piece => ({
    ...{ name: `rung ${i}`, body: "ladder", look: LADDER, thin: true },
    mesh: rod([rung(-1, 10 + i * 12.4), rung(1, 10 + i * 12.4)], 1, {
      round: 8,
    }),
  })),
];
const seams = Array.from({ length: SHEETS }, (_, i): Mark => {
  const a = (i / SHEETS) * 2 * Math.PI;
  return {
    ...{ on: "cone", color: "#2c1c36", wide: 0.8, much: 0.55 },
    line: along(8, (k): Spot => {
      const r = 7 + (R + 2) * (1 - k),
        y = drum + 1 + (top - drum - 1) * k;
      return [r * Math.sin(a), y, r * Math.cos(a)];
    }),
  };
});
export const waterTank: Thing = {
  ...{ ...setInk, pieces: [...body, ...standsOn, ...ladder], marks: seams },
  weight: [0, 100, 0],
  grips: { top: [0, top + 8, 0], "ladder's foot": rung(0, 0) },
};
