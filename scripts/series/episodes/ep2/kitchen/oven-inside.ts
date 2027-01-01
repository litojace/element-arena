/**
 * What is behind the oven's mouth, deep as it is: a brick vault, a bed of
 * embers, round logs on it, and flames before and behind them. In the room's
 * own places, so that from the side one looks into it, and not at a picture.
 */
import type { Fire, Flame } from "../../../props/fire/flames";
import { clamp } from "../../../engine/time";
import { OVEN, BENCH } from "../kitchen-map";
import { lands, type Lens, type Place } from "./lens";
import type { Pen } from "./materials";
import {
  CM,
  facingDoor,
  facingUs,
  lying,
  painted,
  type Corners,
  type Surface,
} from "./surfaces";

const { face, mouth } = OVEN,
  DEEP = 0.9,
  BACK = face - DEEP,
  FLOOR = BENCH.tall,
  TOP = FLOOR + mouth.tall,
  WIDE = mouth.front - mouth.back,
  DENSE = 6;

/** So much the vault is wider than the hole in the face: no gap at its edge. */
const PAST = 0.025;
/** The mouth's round (oven.ts, `arch`), from its near foot over to its far one. */
const ROUND = 20,
  /** Where the arch begins, as a share of the mouth's height from its top. */
  RISE = 0.34;
function roundOfMouth(): { y: number; up: number }[] {
  const over = Array.from({ length: ROUND + 1 }, (_, i) => {
    const turn = (Math.PI * i) / ROUND,
      // (Flatter on top than a circle, as the arch in the face is.)
      flat = (v: number) => Math.sign(v) * Math.abs(v) ** 0.72;
    return {
      y:
        (mouth.front + mouth.back) / 2 +
        (WIDE / 2 + PAST) * flat(Math.cos(turn)),
      up: TOP + PAST - RISE * mouth.tall * (1 - flat(Math.sin(turn))),
    };
  });
  return [
    { y: mouth.front + PAST, up: FLOOR },
    ...over,
    { y: mouth.back - PAST, up: FLOOR },
  ];
}

/** Bricks in courses of `COURSE` cm. `odd`: laid half a brick further. */
const LAPS = 0.03,
  COURSE = 9,
  BRICK = 17;
function layBricks(c: Pen, w: number, high: number, odd: boolean) {
  const courses = Math.max(1, Math.round(high / COURSE)),
    tall = high / courses;
  for (let n = 0; n < courses; n++) {
    const shift = (n % 2 === 0) === odd ? 0 : BRICK / 2;
    c.fillStyle = "rgba(54,8,10,.45)";
    c.fillRect(0, n * tall, w, 0.9);
    for (let x = shift + 4; x < w; x += BRICK)
      c.fillRect(x, n * tall, 0.9, tall);
    c.fillStyle = "rgba(255,190,110,.16)";
    c.fillRect(0, n * tall + 0.9, w, 1);
  }
}
/** One strip of the vault; its left edge is the mouth's. It glows beside the
 *  flames, and is darker and redder by the mouth, further back and higher up
 *  (`up`: 0 on the floor, 1 at the top): the fire stands out against it. */
const bricks = (high: number, odd: boolean, up: number) =>
  painted(DEEP * CM, high, DENSE, (c) => {
    const w = DEEP * CM,
      glow = c.createLinearGradient(0, 0, w, 0);
    glow.addColorStop(0, "#3a1012");
    glow.addColorStop(0.15, "#6a1c14");
    glow.addColorStop(0.5, "#b23c1a");
    glow.addColorStop(1, "#6e1c16");
    c.fillStyle = glow;
    c.fillRect(0, 0, w, high);
    c.fillStyle = `rgba(44,10,16,${0.62 * up ** 1.3})`;
    c.fillRect(0, 0, w, high);
    layBricks(c, w, high, odd);
  });
const embers = () =>
  painted(DEEP * CM, WIDE * CM, DENSE, (c) => {
    const w = DEEP * CM,
      h = WIDE * CM,
      bed = c.createLinearGradient(w, 0, 0, 0);
    bed.addColorStop(0, "#7a2213");
    bed.addColorStop(0.2, "#e2622a");
    bed.addColorStop(1, "#ffc45c");
    c.fillStyle = bed;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      c.fillStyle = i % 3 ? "rgba(70,16,10,.55)" : "rgba(255,226,130,.75)";
      c.beginPath();
      c.ellipse((i * 37.7) % w, (i * 23.3) % h, 3.4, 2.2, i, 0, 7);
      c.fill();
    }
  });
const farWall = () =>
  painted(WIDE * CM, mouth.tall * CM, DENSE, (c) => {
    const w = WIDE * CM,
      h = mouth.tall * CM,
      glow = c.createRadialGradient(w / 2, h, 4, w / 2, h * 0.9, w * 0.72);
    glow.addColorStop(0, "#f0862f");
    glow.addColorStop(0.35, "#b93c1a");
    glow.addColorStop(0.7, "#6c1a16");
    glow.addColorStop(1, "#3c0e13");
    c.fillStyle = glow;
    c.fillRect(0, 0, w, h);
    layBricks(c, w, h, false);
  });

interface Log {
  from: Place;
  to: Place;
  thick: number;
}
const at = (x: number, y: number, up: number): Place => ({ x, y, up });
/** Two lie out toward the mouth; one leans on the nearer of them, its other end
 *  down on the embers by the mouth: from the side too one sees what holds it. */
const LOGS: readonly Log[] = [
  {
    from: at(face - 0.72, 0.98, FLOOR + 0.07),
    to: at(face - 0.07, 0.92, FLOOR + 0.07),
    thick: 0.075,
  },
  {
    from: at(face - 0.7, 1.36, FLOOR + 0.075),
    to: at(face - 0.1, 1.44, FLOOR + 0.075),
    thick: 0.08,
  },
  {
    from: at(face - 0.6, 1.6, FLOOR + 0.31),
    to: at(face - 0.08, 1.07, FLOOR + 0.07),
    thick: 0.065,
  },
];
const SIDES = 22,
  EDGE_ON = 0.3;
/** One side of a log, split along it; some cracks still glow. */
const bark = (bright: number, glows: boolean) =>
  painted(60, 4, DENSE, (c) => {
    c.fillStyle = `rgb(${34 + 92 * bright},${14 + 34 * bright},${12 + 12 * bright})`;
    c.fillRect(0, 0, 60, 4);
    c.fillStyle = "rgba(20,6,6,.55)";
    for (let x = 4; x < 60; x += 11) c.fillRect(x, 1.2, 7, 0.8);
    if (!glows) return;
    c.fillStyle = "#ff9a3c";
    for (let x = 8; x < 60; x += 13) c.fillRect(x, 0.6, 5, 1.6);
  });
const sawn = () =>
  painted(20, 20, 12, (c: Pen) => {
    const ring = (r: number, color: string) => {
      c.fillStyle = color;
      c.beginPath();
      c.arc(10, 10, r, 0, 7);
      c.fill();
    };
    ring(9.9, "#2a0e0a");
    ring(8.4, "#a3532a");
    ring(6.2, "#c9743a");
    ring(5.5, "#a85a2d");
    ring(3.4, "#d6864a");
    ring(1.3, "#7c3a1c");
  });

/** Flames in a row, as shares of the row's width and the mouth's height. */
type Row = readonly { at: number; wide: number; tall: number }[];
const BEHIND: Row = [
    { at: 0.06, wide: 0.34, tall: 0.74 },
    { at: 0.3, wide: 0.4, tall: 1 },
    { at: 0.56, wide: 0.42, tall: 0.94 },
    { at: 0.8, wide: 0.38, tall: 0.86 },
    { at: 0.97, wide: 0.28, tall: 0.62 },
  ],
  BETWEEN: Row = [
    { at: 0.06, wide: 0.28, tall: 0.6 },
    { at: 0.28, wide: 0.32, tall: 0.86 },
    { at: 0.52, wide: 0.34, tall: 0.74 },
    { at: 0.76, wide: 0.32, tall: 0.82 },
    { at: 0.96, wide: 0.24, tall: 0.5 },
  ],
  BEFORE: Row = [
    { at: 0.05, wide: 0.2, tall: 0.5 },
    { at: 0.27, wide: 0.22, tall: 0.5 },
    { at: 0.52, wide: 0.24, tall: 0.44 },
    { at: 0.76, wide: 0.22, tall: 0.54 },
    { at: 0.95, wide: 0.17, tall: 0.32 },
  ];
/** From the side, over the bench, only the half by the mouth is seen: there they
 *  stand closer, and are drawn higher to fill it as they do from the front. */
const FROM_THE_SIDE = { to: 0.96, wide: 0.8, higher: 1.35 };
/** How far in each row is, from the far side of the fire to the near one, and
 *  where it begins when seen from the side: the front one's first flame burns
 *  before the log's end, where the mouth's rim would cut it. */
const ROWS = [
  { flames: BEHIND, near: 0.12, begins: 0.34, seed: 2 },
  { flames: BETWEEN, near: 0.45, begins: 0.3, seed: 31 },
  { flames: BEFORE, near: 0.8, begins: 0.74, seed: 77 },
] as const;

/** The mouth in the oven's face. */
const OPENING = facingDoor(face, [mouth.back, mouth.front], [FLOOR, TOP]);

export function createOvenInside({ molten }: Fire) {
  const art = {
    ...{ embers: embers(), wall: farWall(), sawn: sawn() },
    line: painted(2, 2, 1, (c) => {
      c.fillStyle = "#1c0a0a";
      c.fillRect(0, 0, 2, 2);
    }),
    bark: Array.from({ length: SIDES }, (_, i) =>
      // (Lit by the fire from above, and on its foot by the embers.)
      bark(
        0.25 + 0.6 * Math.max(0, Math.sin((2 * Math.PI * i) / SIDES)),
        i % 5 === 2,
      ),
    ),
  };
  const round = roundOfMouth(),
    lining = round.slice(1).map((end, i) => {
      const a = round[i],
        // (A little over the next one, or a hair of light shows between them.)
        b = {
          y: end.y + (end.y - a.y) * LAPS,
          up: end.up + (end.up - a.up) * LAPS,
        };
      return {
        a,
        b,
        art: bricks(
          Math.hypot(a.y - b.y, a.up - b.up) * CM,
          i % 2 > 0,
          clamp(((a.up + b.up) / 2 - FLOOR) / mouth.tall),
        ),
      };
    });
  const vault = (lens: Lens): Surface[] => [
    {
      art: art.wall,
      corners: facingDoor(
        BACK,
        [mouth.back - PAST, mouth.front + PAST],
        [FLOOR, TOP + PAST],
      ),
    },
    // The furthest first: on both sides the nearer hides nothing of it.
    ...[...lining]
      .sort(
        (one, other) =>
          lands(lens, at(face, other.b.y, other.b.up)).far -
          lands(lens, at(face, one.a.y, one.a.up)).far,
      )
      .map(({ a, b, art }) => ({
        art,
        corners: [
          at(face, a.y, a.up),
          at(BACK, a.y, a.up),
          at(BACK, b.y, b.up),
          at(face, b.y, b.up),
        ] as Corners,
      })),
    {
      art: art.embers,
      corners: lying([BACK, face], [mouth.back, mouth.front], FLOOR + 0.004),
    },
  ];
  function log(lens: Lens, { from, to, thick }: Log): Surface[] {
    const long = Math.hypot(to.x - from.x, to.y - from.y),
      side = { x: -(to.y - from.y) / long, y: (to.x - from.x) / long };
    const out = (p: Place, turn: number, r = thick): Place =>
      at(
        p.x + side.x * r * Math.cos(turn),
        p.y + side.y * r * Math.cos(turn),
        p.up + r * Math.sin(turn),
      );
    const faces = art.bark.flatMap((bark, i): Surface[] => {
      const a = (2 * Math.PI * (i - 0.5)) / SIDES,
        b = (2 * Math.PI * (i + 0.53)) / SIDES,
        out0 = out(at(0, 0, 0), (a + b) / 2, 1),
        mid = out(from, (a + b) / 2),
        toEye =
          out0.x * (lens.eye.x - mid.x) +
          out0.y * (lens.eye.y - mid.y) +
          out0.up * (lens.eye.up - mid.up);
      const away = Math.hypot(
        lens.eye.x - mid.x,
        lens.eye.y - mid.y,
        lens.eye.up - mid.up,
      );
      return toEye > 0
        ? [
            {
              // (Where it turns away from us it has its line.)
              art: toEye / away < EDGE_ON ? art.line : bark,
              corners: [out(from, b), out(to, b), out(to, a), out(from, a)],
            },
          ]
        : [];
    });
    const s = Math.SQRT2;
    return [
      ...faces,
      ...[
        { end: to, way: 1 },
        { end: from, way: -1 },
      ]
        .filter(
          ({ end, way }) =>
            way *
              ((to.x - from.x) * (lens.eye.x - end.x) +
                (to.y - from.y) * (lens.eye.y - end.y)) >
            0,
        )
        .map(({ end }): Surface => {
          const corner = (k: number) =>
            out(end, Math.PI / 4 + (k * Math.PI) / 2, thick * s);
          return {
            art: art.sawn,
            corners: [corner(1), corner(0), corner(3), corner(2)],
          };
        }),
    ];
  }
  /** A row of flames square to the lens, as `near` to it as told, 0 to 1. */
  function row(lens: Lens, t: number, i: number): Surface {
    const { flames, near, begins, seed } = ROWS[i],
      side = lens.looks === "wall" ? FROM_THE_SIDE : null,
      wide = (side ? DEEP : WIDE) * CM,
      higher = side?.higher ?? 1,
      tall = mouth.tall * higher * CM,
      ups = [FLOOR, FLOOR + mouth.tall * higher] as const;
    const along = (at: number) =>
      wide * (side ? begins + (side.to - begins) * at : at);
    return {
      moves: true,
      art: painted(wide, tall, DENSE, (c) =>
        molten.together(
          c,
          flames.map(({ at, wide: w, tall: h }, n): Flame => ({
            ...{ x: along(at), y: tall - 1 },
            ...{ wide: wide * w * (side?.wide ?? 1), tall: tall * h },
            ...{ t, seed: seed + n * 7 },
          })),
        ),
      ),
      corners: side
        ? facingUs([BACK, face], mouth.back + WIDE * near, ups)
        : facingDoor(BACK + DEEP * near, [mouth.back, mouth.front], ups),
    };
  }
  /** The furthest first; `own` is how much it shines. */
  return (lens: Lens, t: number, own: number): Surface[] => {
    const [farLog, nearLog, across] = LOGS;
    return [
      ...vault(lens),
      row(lens, t, 0),
      ...log(lens, farLog),
      row(lens, t, 1),
      ...log(lens, nearLog),
      ...log(lens, across),
      row(lens, t, 2),
    ].map((it) => ({ ...it, own, through: OPENING }));
  };
}
