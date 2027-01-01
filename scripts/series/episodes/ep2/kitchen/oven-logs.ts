/**
 * The logs in the oven (oven-inside.ts): a pile in which one sees what holds
 * each of them, from every camera. Three lie on the brick floor side by side,
 * and two in the hollows between them, bedded in embers.
 */
import { clamp } from "../../../engine/time";
import { BENCH, OVEN } from "../kitchen-map";
import type { Lens, Place } from "./lens";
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
    lies(1, ON_FLOOR, 0.15, 0.6),
    lies(2, ON_FLOOR, 0.1, 0.62),
  ],
  UPPER: readonly Log[] = [
    lies(0.5, ON_TWO, 0.065, 0.58),
    lies(1.5, ON_TWO, 0.17, 0.52),
  ];
/** The pile's two sides, and the hollows that flames come up from. */
export const PILE = {
  back: FAR - THICK,
  front: FAR + 5 * THICK,
  hollows: ON_FLOOR + THICK * 0.6,
} as const;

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

/** The dark of a log on the floor, and the coals it is bedded in. */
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
const COALS = ["#3d1210", "#b5401c", "#6a2016", "#ff9a3c", "#8d8078"],
  COALS_HIGH = 0.045;
const coals = (wide: number) =>
  painted(wide * CM, COALS_HIGH * CM, 12, (c) => {
    const h = COALS_HIGH * CM;
    for (let i = 0; i * 2.1 < wide * CM; i++) {
      c.fillStyle = COALS[(i * 3) % COALS.length];
      c.beginPath();
      c.ellipse(
        i * 2.1,
        h,
        1.9,
        h * (0.5 + 0.4 * ((i * 7) % 5) * 0.25),
        0,
        0,
        7,
      );
      c.fill();
    }
  });

export function createLogs() {
  const art = {
    ...{ sawn: sawn(), contact: contact() },
    coals: { along: coals(0.7), across: coals(2 * THICK + 0.06) },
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
  /** What holds a lower one: dark under it, and coals along its foot. */
  const bedOf = ({ from, to, thick }: Log): Surface => ({
    art: art.contact,
    corners: lying(
      [from.x, to.x + 0.02],
      [from.y - thick * 1.5, from.y + thick * 1.5],
      FLOOR + 0.006,
    ),
  });
  const coalsBy = (lens: Lens, { from, to, thick }: Log): Surface => {
    const ups = [FLOOR, FLOOR + COALS_HIGH] as const;
    return lens.looks === "wall"
      ? {
          art: art.coals.along,
          corners: facingUs([to.x - 0.7, to.x], from.y + thick * 0.75, ups),
        }
      : {
          art: art.coals.across,
          corners: facingDoor(
            clamp(to.x + 0.012, from.x, OVEN.face),
            [from.y - thick - 0.03, from.y + thick + 0.03],
            ups,
          ),
        };
  };
  return {
    lower: (lens: Lens): Surface[] => [
      ...LOWER.map(bedOf),
      ...LOWER.flatMap((it) => [...log(lens, it), coalsBy(lens, it)]),
    ],
    upper: (lens: Lens): Surface[] => UPPER.flatMap((it) => log(lens, it)),
  };
}
