/** Coilemur's skills, each as its fight draws it (skill-fx/coilemur). */
import { CHARACTERS } from "@arena/shared";
import { boltTones, currentLine, drawCurrent } from "../fx-bits/current";
import {
  COPPER,
  RED,
  RUBBER,
  STEEL,
  type Metal,
} from "../skill-fx/coilemur/hardware";
import {
  NEGATIVE,
  POSITIVE,
  cableEnd,
  drawClip,
  type Clip,
} from "../skill-fx/coilemur/jumper-clip";
import { scrap } from "../ultimate-fx/electromagnet";
import { fought, hex } from "./fight-pen";
import type { Thing } from "./kit";
import {
  at,
  contact,
  far,
  glow,
  lin,
  path,
  rad,
  sky,
  spark,
  stroke,
  within,
} from "./paint";

const COLOR = CHARACTERS.coilemur.color;
const TONES = { ...boltTones(COLOR), lit: 0xffffff };
const COPPER_EDGE = "#4d1f0c",
  GOLD_EDGE = "#8a3f06",
  MAGNET_EDGE = "#4a1230",
  RUBBER_EDGE = "#15102c",
  /** What the effect outlines its scrap with. */
  SCRAP_INK = "#1f1a33";

/** Its night at the scrapyard: violet, warm where the current is. */
const yard = (light = "#a58bff", x = 14, y = 4, strength = 0.65) =>
  sky(["#4a3a8c", "#2c2160", "#150f36"], light, x, y, strength);
const hill = (y: number, top: string, foot: string) =>
  far(`M-2 ${y + 4}Q16 ${y - 4} 34 ${y + 1}T66 ${y - 1}V66H-2Z`, top, foot);
/** A pylon far off, its foot at (x, y). */
const pylon = (x: number, y: number, size: number, color: string) =>
  at(
    x,
    y,
    0,
    size,
    stroke(
      "M-6 0L-1.500 -30H1.500L6 0M-9 -22H9M-7 -15H7M-5 -7L4 -15",
      color,
      1.6,
    ),
  );

type Spot = readonly [x: number, y: number];
/** A place on the curve from `a` to `d`, drawn toward `b` and then `c`. */
const curve =
  (a: Spot, b: Spot, c: Spot, d: Spot) =>
  (u: number): Spot => {
    const v = 1 - u,
      on = (i: 0 | 1) =>
        v ** 3 * a[i] +
        3 * v * v * u * b[i] +
        3 * v * u * u * c[i] +
        u ** 3 * d[i];
    return [on(0), on(1)];
  };

interface Spring {
  way: (along: number) => Spot;
  turns: number;
  /** Half across, at its foot and at its tip. */
  half: readonly [number, number];
  wire: number;
  metal: Metal;
  edge: string;
}
/** Points along half a turn of its wire. */
const FINE = 14;
/** A coil spring round a line, as the fight winds it (hardware.ts): the far
 * side of every turn, then the near one. */
function spring({ way, turns, half, wire, metal, edge }: Spring) {
  const halves = turns * 2,
    n = halves * FINE,
    spots = Array.from({ length: n + 1 }, (_, i): Spot => {
      const u = i / n,
        [x, y] = way(u),
        [ax, ay] = way(Math.max(0, u - 0.01)),
        [bx, by] = way(Math.min(1, u + 0.01)),
        long = Math.hypot(bx - ax, by - ay) || 1,
        [dx, dy] = [(bx - ax) / long, (by - ay) / long],
        wide = half[0] + (half[1] - half[0]) * u,
        turn = (i / FINE) * Math.PI,
        across = Math.cos(turn) * wide,
        lean = Math.sin(turn) * wide * 0.42;
      return [x - dy * across + dx * lean, y + dx * across + dy * lean];
    }),
    arc = (h: number, trim = 0) =>
      `M${spots
        .slice(h * FINE + trim, (h + 1) * FINE + 1 - trim)
        .map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`)
        .join("L")}`,
    side = (near: 0 | 1) =>
      Array.from({ length: turns }, (_, i) => i * 2 + 1 - near)
        .map(
          (h) =>
            stroke(arc(h), edge, wire + 1.7) +
            stroke(arc(h), hex(near ? metal.body : metal.shade), wire) +
            (near ? stroke(arc(h, 3), hex(metal.lit), wire * 0.36) : ""),
        )
        .join("");
  return side(0) + side(1);
}

/** A cable along `d`, lit from above. */
const cable = (d: string, wide: number, metal: Metal, edge: string) =>
  stroke(d, edge, wide + 2) +
  stroke(d, hex(metal.body), wide) +
  stroke(
    d,
    hex(metal.lit),
    wide * 0.3,
    `transform="translate(${-wide * 0.08} ${-wide * 0.2})"`,
  );

/** A horseshoe magnet's middle line, its poles up. */
const SHOE = "M15.500 14V36A16.500 16.500 0 0 0 48.500 36V14";
/** Its bar in three tones, shade to light: moved by, how wide, red, blue. */
const SHADES = [
  ["0 0", 12.6, "#b02742", "#2c50ae"],
  ["-1.300 -.6", 9.6, hex(RED), "#3b6fd8"],
  ["-3 -1.400", 3, "#ff9a86", "#8fb4ff"],
] as const;
/** The magnet, both poles red or one of them blue. */
const magnet = (blue: boolean) =>
  stroke(SHOE, MAGNET_EDGE, 15) +
  stroke(SHOE, hex(STEEL), 12.6) +
  SHADES.map(([shift, wide, one, other]) =>
    [
      ["M0 18.500H32V64H0Z", one],
      ["M32 18.500H64V64H32Z", blue ? other : one],
    ]
      .map(([where, tone]) =>
        within(
          where!,
          stroke(SHOE, tone!, wide, `transform="translate(${shift})"`),
        ),
      )
      .join(""),
  ).join("") +
  stroke("M9 18.500H22M42 18.500H55", MAGNET_EDGE, 1.2);

const clipAt = (side: number, tones: Metal): Clip => ({
  x: side * 23,
  y: -14,
  angle: -Math.PI / 2 - side * 0.16,
  open: 0.55,
  tones,
  size: 1.7,
});
const CLIPS = [clipAt(-1, POSITIVE), clipAt(1, NEGATIVE)];
/** Where the coil is fixed to them, on the tile. */
const [LEFT, RIGHT] = CLIPS.map(cableEnd).map(({ x, y }): Spot => [
  32 + x / 2,
  32 + y / 2,
]);
/** The live wire: in from the edge, round in a loop, and its cut end. */
const WIRE_END =
    "M21.375 43C24.750 44.500 29 44.500 33 43C41 40 45 33 46.500 24",
  WIRE = `M-4 55C24 56 42 48 42 33C42 24 36 19 29 19C20 19 14 26 15 34C15.500 38.500 18 41.500 21.375 43${WIRE_END.slice(10)}`;
const HOT: Metal = { body: 0xffa02e, lit: 0xfff4c8, shade: 0xd9541e };

export const COILEMUR: Record<string, Thing> = {
  // Its tail: a copper spring whipped round, a steel cap at its end.
  "Coil Swipe": {
    el: "electric",
    scene: () =>
      yard("#a58bff", 12, 6, 0.7) +
      hill(46, "#54439c", "#251b56") +
      hill(56, "#33276e", "#150f38"),
    draw: () =>
      // The light its cap draws behind it.
      path(
        "M50 18Q38 1 12 10Q33 9 42 26Z",
        lin(["#ffe27a/0", "#ffe27a/.95"], [0, 0, 1, 0]),
      ) +
      glow(47, 19, 15, "#ffd65b", 0.6) +
      spring({
        way: curve([-6, 60], [18, 58], [43, 50], [46, 25]),
        turns: 9,
        half: [6.5, 8.5],
        wire: 2.6,
        metal: { ...COPPER, shade: 0xa8622a },
        edge: COPPER_EDGE,
      }) +
      `<circle cx="47" cy="18.500" r="7.400" fill="${rad(["#ffffff", hex(STEEL), "#7f8aa3"])}" stroke="${COPPER_EDGE}" stroke-width="1.200"/>`,
  },
  // A red horseshoe magnet flung on a copper cable, poles first.
  "Magnet Lash": {
    el: "electric",
    scene: () =>
      yard("#c0a0ff", 52, 8, 0.75) +
      pylon(12, 47, 0.85, "#5b4aa6") +
      hill(46, "#4a3a92", "#21184f") +
      hill(55, "#2f2468", "#130d33"),
    draw: () =>
      glow(48, 16, 17, "#ffd65b", 0.5) +
      cable(
        "M-4 51C4 40 8 46 10 52C13 61 22 56 24 48L28 38",
        3.6,
        COPPER,
        COPPER_EDGE,
      ) +
      at(37, 27, 45, 0.72, at(-32, -33, 0, 1, magnet(false))) +
      spark([
        [40.5, 9, 1],
        [45, 10, 2.8],
        [46.5, 16, 3],
        [52, 16, 3],
        [54, 23, 1],
      ]),
  },
  // Two jumper clips, red and black, the coil between them white hot.
  "Static Clamp": {
    el: "electric",
    scene: () =>
      yard("#a58bff", 32, 10, 0.7) +
      far(
        "M-2 50V38H8V32H18V40H28V36H38V42H46V30H56V38H66V66H-2Z",
        "#4a3a92",
        "#1f174c",
      ) +
      hill(56, "#2c2164", "#130d33"),
    draw: () =>
      glow(32, 50, 22, "#ff8a2b", 0.6, 14) +
      glow(32, 14, 13, "#ffd65b", 0.6) +
      spring({
        way: curve(LEFT!, [LEFT![0] - 1, 60], [RIGHT![0] + 1, 60], RIGHT!),
        turns: 11,
        half: [4.4, 4.4],
        wire: 2.1,
        metal: HOT,
        edge: "#7a2408",
      }) +
      at(
        32,
        32,
        0,
        0.5,
        fought("#3f0f22", (g) => drawClip(g, CLIPS[0]!, 1)) +
          fought(RUBBER_EDGE, (g) => drawClip(g, CLIPS[1]!, 1)) +
          fought(GOLD_EDGE, (g) =>
            drawCurrent(
              g,
              currentLine(
                { x: -14, y: -40 },
                { x: 14, y: -40 },
                { now: 0, seed: 4, step: 9, stray: 6 },
              ),
              4.4,
              TONES,
              1,
            ),
          ),
      ),
  },
  // A black cable in a loop, copper hairs at its cut end, live.
  "Live Wire": {
    el: "electric",
    scene: () =>
      yard("#c9a8ff", 40, 20, 0.95) +
      hill(50, "#5a48a6", "#271d5a") +
      hill(58, "#33276e", "#150f38"),
    draw: () => {
      const skin = { ...RUBBER, body: 0x5d4e8c, lit: 0xc3b5f0 };
      return (
        glow(46, 18, 19, "#ffd65b", 0.75) +
        // Its copper hairs, fanned out.
        [-32, -15, 2, 19, 36]
          .map((turn) =>
            at(
              46.5,
              24,
              turn + 8,
              1,
              stroke("M0 0V-9.500", COPPER_EDGE, 3.4) +
                stroke("M0 0V-9.500", "#e8924a", 1.9),
            ),
          )
          .join("") +
        cable(WIRE, 6, skin, RUBBER_EDGE) +
        // Its end once more, over the loop it comes out of.
        [
          // A hair shorter at both ends, so that no line shows where it joins.
          [8, RUBBER_EDGE, 'pathLength="100" stroke-dasharray="0 1 98 9"'],
          [6, hex(skin.body), ""],
          [1.8, hex(skin.lit), 'transform="translate(-.480 -1.200)"'],
        ]
          .map(([wide, tone, more]) =>
            path(
              WIRE_END,
              "none",
              `stroke="${tone}" stroke-width="${wide}" ${more}`,
            ),
          )
          .join("") +
        // The current jumping off them.
        spark([
          [39.5, 14, 1.4],
          [37, 10, 2.2],
          [34.5, 11.5, 2],
          [32, 7, 0.4],
        ]) +
        spark([
          [53, 18, 1.4],
          [55, 21, 2.2],
          [57, 19, 2],
          [60, 23, 0.4],
        ])
      );
    },
  },
  // The great horseshoe, red pole and blue, nuts and bolts leaping to it.
  Electromagnet: {
    el: "electric",
    scene: () =>
      yard("#a58bff", 32, 20, 0.8) +
      far("M-2 48Q32 42 66 48V66H-2Z", "#4a3a92", "#1b1444"),
    draw: () =>
      contact(32, 57, 25, 4) +
      glow(32, 16, 20, "#ffd65b", 0.45) +
      magnet(true) +
      spark([
        [16, 9, 1],
        [23, 13, 3.4],
        [29, 7, 3.6],
        [35, 12, 3.6],
        [41, 6, 3.4],
        [48, 9, 1],
      ]) +
      at(
        0,
        0,
        0,
        0.5,
        fought(MAGNET_EDGE, (g) => {
          scrap(g, { x: 35, y: 84 }, 0, 11, 0.3);
          scrap(g, { x: 93, y: 74 }, 1, 11, 2.5);
          scrap(g, { x: 63, y: 60 }, 2, 12, 0.2);
        }).replaceAll(SCRAP_INK, MAGNET_EDGE),
      ),
  },
};
