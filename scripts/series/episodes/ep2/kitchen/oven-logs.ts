/**
 * The logs in the oven (oven-inside.ts): a pile in which one sees what holds
 * each of them, from every camera. Three lie on the brick floor side by side,
 * and two in the hollows between them, bedded in embers.
 */
import { newCanvas } from "../../../engine/paint";
import { rng } from "../../../../../apps/client/src/lobby-dens/paint-kit";
import { BENCH, OVEN } from "../kitchen-map";
import type { Lens, Place } from "./lens";
import type { Pen } from "./materials";
import { lying, painted, type Surface } from "./surfaces";

export interface Log {
  from: Place;
  to: Place;
  thick: number;
}
/** Half as thick as a log is, and where the pile's furthest one lies. */
export const THICK = 0.075;
const FAR = 0.99,
  FLOOR = BENCH.tall,
  DENSE = 6;
const at = (x: number, y: number, up: number): Place => ({ x, y, up });
/** One that lies out toward the mouth, `steps` logs nearer to us than the
 *  furthest; it ends so far behind the mouth. */
const lies = (steps: number, up: number, ends: number, long: number): Log => {
  const y = FAR + steps * 2 * THICK,
    to = OVEN.face - ends;
  return { from: at(to - long, y, up), to: at(to, y, up), thick: THICK };
};
const ON_FLOOR = FLOOR + THICK,
  /** Round on round, in the hollow between two. */
  ON_TWO = ON_FLOOR + Math.sqrt(3) * THICK;
/** The furthest first. The far ones reach further out: seen from the side,
 *  past the mouth's near rim, only they show. */
export const LOWER: readonly Log[] = [
    lies(0, ON_FLOOR, 0.035, 0.66),
    lies(1, ON_FLOOR, 0.17, 0.58),
    lies(2, ON_FLOOR, 0.14, 0.58),
  ],
  UPPER: readonly Log[] = [
    lies(0.5, ON_TWO, 0.065, 0.58),
    lies(1.5, ON_TWO, 0.19, 0.5),
  ];
/** The pile's two sides, and the hollows that flames come up from. */
export const PILE = {
  back: FAR - THICK,
  front: FAR + 5 * THICK,
  hollows: ON_FLOOR + THICK * 0.6,
} as const;

const SIDES = 22,
  EDGE_ON = 0.3;
/** The bark as it is unrolled, in cm: along the log, and once round it, from
 *  `turn` 0 (the side toward us) at its foot up over its top. */
const LONG = 60,
  /** Each of its sides is a whole number of pixels high, laid a little over
   *  the next one: no light shows between two. (A hair less, or its canvas
   *  gets a row more, and that one is empty.) */
  SIDE_HIGH = 13.999 / DENSE,
  LAPS = 1.14,
  ROUND = (SIDE_HIGH / LAPS) * SIDES;
const WOOD = "#7c3c20";
const turned = (turn: number) => ROUND * (1 - turn / (2 * Math.PI));
/** What the fire does to it: charred on top, along its foot and by its end,
 *  and a few cracks in the char still glow. */
function burntBark(seed: number) {
  const next = rng(seed),
    { canvas, c } = newCanvas(LONG * DENSE, ROUND * DENSE);
  c.scale(DENSE, DENSE);
  const wood = c.createLinearGradient(0, ROUND, 0, 0);
  for (const [turn, color] of [
    [0, WOOD],
    [0.6, "#93502c"],
    [1.3, "#6f3420"],
    [1.9, "#4a2018"],
    [3.2, "#3a1612"],
    [4.6, "#2c0f0d"],
    [5.6, "#54241a"],
    [2 * Math.PI, WOOD],
  ] as const)
    wood.addColorStop(turn / (2 * Math.PI), color);
  c.fillStyle = wood;
  c.fillRect(0, 0, LONG, ROUND);
  c.lineCap = "round";
  // Furrows along it, none like the next.
  for (let i = 0; i < 90; i++) {
    const x = next() * LONG,
      y = next() * ROUND,
      long = 3 + 9 * next();
    c.strokeStyle = i % 4 ? "rgba(28,8,8,.5)" : "rgba(190,112,66,.3)";
    c.lineWidth = 0.35 + 0.5 * next();
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + long / 2, y + 1.6 * (next() - 0.5), x + long, y);
    c.stroke();
  }
  const char = (x: number, y: number, wide: number, high: number) => {
    const dark = c.createRadialGradient(0, 0, 0.1, 0, 0, 1);
    dark.addColorStop(0, "rgba(22,8,10,.9)");
    dark.addColorStop(0.6, "rgba(22,8,10,.72)");
    dark.addColorStop(1, "rgba(22,8,10,0)");
    c.save();
    c.translate(x, y);
    c.scale(wide, high);
    c.fillStyle = dark;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  };
  for (const turn of [1.5, 5.4])
    for (let x = 4 * next(); x < LONG + 4; x += 7 + 9 * next())
      char(
        x,
        turned(turn + 0.5 * (next() - 0.5)),
        4 + 5 * next(),
        3 + 2.4 * next(),
      );
  for (let y = 0; y < ROUND; y += 5) char(LONG, y, 2.5 + 3.5 * next(), 4);
  for (const turn of [1.25, 0.95, 5.75]) {
    const x = 10 + 40 * next(),
      y = turned(turn),
      way = Array.from({ length: 4 }, (_, i) => ({
        x: x + i * (1.5 + 1.1 * next()),
        y: y + 2 * (next() - 0.5),
      }));
    const crack = (color: string, width: number) => {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.beginPath();
      for (const it of way) c.lineTo(it.x, it.y);
      c.moveTo(way[1].x, way[1].y);
      c.lineTo(way[1].x + 0.8, way[1].y + 1.9);
      c.stroke();
    };
    char(x + 3, y, 7, 3.4);
    crack("rgba(226,74,22,.65)", 1.3);
    crack("#ffa443", 0.5);
  }
  return canvas;
}
/** One of its sides: a strip of the unrolled bark, `i`th round from `turn` 0. */
function barkSide(bark: HTMLCanvasElement, i: number) {
  const top = turned((2 * Math.PI * (i - 0.5 + LAPS)) / SIDES);
  return painted(LONG, SIDE_HIGH, DENSE, (c) => {
    // (Where its two edges meet the fire would show through as a thread.)
    c.fillStyle = WOOD;
    c.fillRect(0, 0, LONG, SIDE_HIGH);
    for (const again of [-ROUND, 0, ROUND])
      c.drawImage(bark, 0, again - top, LONG, ROUND);
  });
}
const sawn = (seed: number) =>
  painted(20, 20, 12, (c: Pen) => {
    const next = rng(seed);
    const ring = (r: number, color: string) => {
      c.fillStyle = color;
      c.beginPath();
      c.arc(10, 10, r, 0, 7);
      c.fill();
    };
    ring(9.9, "#220b09");
    ring(8.3, "#843f22");
    ring(6.4, "#a65c30");
    ring(5.5, "#8c4826");
    ring(3.4, "#b46c3c");
    ring(1.3, "#6a2f18");
    // Darker toward its rim, where the fire gets at it, and split by the heat.
    const scorched = c.createRadialGradient(10, 11.5, 2, 10, 10, 9.4);
    scorched.addColorStop(0, "rgba(26,8,8,0)");
    scorched.addColorStop(0.6, "rgba(26,8,8,.14)");
    scorched.addColorStop(1, "rgba(26,8,8,.8)");
    c.fillStyle = scorched;
    c.beginPath();
    c.arc(10, 10, 9.4, 0, 7);
    c.fill();
    c.strokeStyle = "rgba(34,10,8,.85)";
    c.lineCap = "round";
    for (let i = 0; i < 4; i++) {
      const turn = 1.6 * i + next(),
        from = 2 + 2.5 * next();
      c.lineWidth = 0.4 + 0.3 * next();
      c.beginPath();
      c.moveTo(10 + from * Math.cos(turn), 10 + from * Math.sin(turn));
      c.lineTo(
        10 + 8.6 * Math.cos(turn + 0.1),
        10 + 8.6 * Math.sin(turn + 0.1),
      );
      c.stroke();
    }
  });

/** The dark of a log on the floor. */
const contact = () =>
  painted(60, 30, 4, (c) => {
    const dark = c.createLinearGradient(0, 0, 0, 30);
    dark.addColorStop(0, "rgba(38,8,8,0)");
    dark.addColorStop(0.28, "rgba(38,8,8,.85)");
    dark.addColorStop(0.72, "rgba(38,8,8,.85)");
    dark.addColorStop(1, "rgba(38,8,8,0)");
    c.fillStyle = dark;
    c.fillRect(0, 0, 60, 30);
  });
/** What the fire did to one log, its own. */
function burnt(seed: number) {
  const bark = burntBark(seed);
  return {
    bark: Array.from({ length: SIDES }, (_, i) => barkSide(bark, i)),
    sawn: sawn(seed + 5),
  };
}
export function createLogs() {
  const art = {
      contact: contact(),
      line: painted(2, 2, 1, (c) => {
        c.fillStyle = "#1c0a0a";
        c.fillRect(0, 0, 2, 2);
      }),
    },
    wood = new Map(
      [...LOWER, ...UPPER].map((it, n) => [it, burnt(17 + n * 29)]),
    );
  function log(lens: Lens, it: Log): Surface[] {
    const { from, to, thick } = it,
      own = wood.get(it)!;
    const long = Math.hypot(to.x - from.x, to.y - from.y),
      side = { x: -(to.y - from.y) / long, y: (to.x - from.x) / long };
    const out = (p: Place, turn: number, r = thick): Place =>
      at(
        p.x + side.x * r * Math.cos(turn),
        p.y + side.y * r * Math.cos(turn),
        p.up + r * Math.sin(turn),
      );
    const faces = own.bark.flatMap((bark, i): Surface[] => {
      const a = (2 * Math.PI * (i - 0.5)) / SIDES,
        b = (2 * Math.PI * (i - 0.5 + LAPS)) / SIDES,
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
    // (A hair more than round it: no light between the two.)
    const s = Math.SQRT2 * 1.03;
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
            art: own.sawn,
            corners: [corner(1), corner(0), corner(3), corner(2)],
          };
        }),
    ];
  }
  /** What a lower one lies in: the dark under it. */
  const bedOf = ({ from, to, thick }: Log): Surface => ({
    art: art.contact,
    corners: lying(
      [from.x, to.x + 0.02],
      [from.y - thick * 1.5, from.y + thick * 1.5],
      FLOOR + 0.006,
    ),
  });
  return {
    lower: (lens: Lens): Surface[] => [
      ...LOWER.map(bedOf),
      ...LOWER.flatMap((it) => log(lens, it)),
    ],
    upper: (lens: Lens): Surface[] => UPPER.flatMap((it) => log(lens, it)),
  };
}
