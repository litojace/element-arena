/** The staff badge of episode 3: a silver coin with an eye and eight curled
 *  arms on dark enamel, a pin across its back. */
import {
  along,
  curve,
  lathe,
  moved,
  rod,
  turned,
  type Spot,
} from "../engine/mesh";
import type { Look, Piece, Thing } from "../engine/thing";

export const STAFF_INK = "#2a1a1c";
/** Of the badge's and the keys' drawing, to a cm. */
export const STAFF_UNIT = 1 / 4.6;
const INK: Look = { flat: STAFF_INK, shade: STAFF_INK };
const SILVER: Look = {
    ...{ flat: "#c9d1e2", shade: "#737c98", light: "#ffffff" },
    ...{ shadeAt: 0.1, lightAt: 0.8, soft: 0.25 },
  },
  ARMS: Look = { flat: "#dfe5f2", shade: "#a9b2cb", shadeAt: 0.1, soft: 0.2 },
  IRIS: Look = { flat: "#ff6bd0", shade: "#d64aa9", shadeAt: 0.1, soft: 0.1 },
  GLINT: Look = { flat: "#ffffff", shade: "#ffffff" };
/** Enamel, darker toward its lower edge. */
const ENAMEL = ["#5444d2", "#4335b4", "#352995", "#271c70", "#1b1348"].map(
  (flat): Look => ({ flat, shade: "#17103e", shadeAt: -0.2, soft: 0.3 }),
);
/** One arm, up from the eye: a hook whose tip curls to its right. */
type Flat = readonly [number, number];
const ARM: Flat[] = [
  ...along(12, curve<Flat>([0, 15], [-5, 21], [5, 26], [0, 32])),
  ...along(10, curve<Flat>([0, 32], [-3, 37], [6, 41], [8, 35])),
];
function offArm(x: number, y: number) {
  // (All eight are one, turned.)
  const eighth = Math.PI / 4,
    way = Math.atan2(x, y) - eighth / 2,
    far = Math.hypot(x, y);
  return Math.min(
    ...[-1, 0, 1].map((next) => {
      const a = way - (Math.round(way / eighth) + next) * eighth,
        [px, py] = [far * Math.sin(a), far * Math.cos(a)];
      return ARM.slice(1).reduce((least, [bx, by], i) => {
        const [ax, ay] = ARM[i],
          [dx, dy] = [bx - ax, by - ay],
          k = Math.max(
            0,
            Math.min(
              1,
              ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1),
            ),
          );
        return Math.min(least, Math.hypot(px - ax - dx * k, py - ay - dy * k));
      }, Infinity);
    }),
  );
}
function onFront([x, y]: Spot): Look | undefined {
  const far = Math.hypot(x, y),
    lid = 8.5 * (1 - (x / 19) ** 2) - Math.abs(y);
  if (far > 41.6) return undefined;
  if (far > 40) return INK;
  if (lid > -1.4) {
    if (Math.hypot(x + 2.4, y - 2.8) < 1.7) return GLINT;
    if ((x / 2.3) ** 2 + (y / 5.2) ** 2 < 1) return INK;
    if (lid < 1.2 || Math.abs(far - 7.4) < 0.9) return INK;
    return far < 7.4 ? IRIS : SILVER;
  }
  const off = far > 13 ? offArm(x, y) : Infinity;
  if (off < 2.1) return ARMS;
  if (off < 3.7) return INK;
  const deep = Math.hypot(x, y - 12) / 46;
  return ENAMEL[Math.min(4, Math.floor(deep * 5))];
}
/** Its axis toward us. */
const coin = moved(
  lathe([
    ...([
      [0, -3],
      [46, -3],
      [49, -1.6],
      [49.4, 0.6],
    ] as const),
    ...([
      [48, 2.6],
      [44, 3.2],
      [41.6, 2.4],
      [30, 3.2],
      [14, 4],
      [0, 4.3],
    ] as const),
  ]),
  turned({ x: 90 }),
);
const badge: Piece = {
    ...{ name: "badge", mesh: coin, look: SILVER },
    paints: (spot) => (spot[2] > 1.8 ? onFront(spot) : undefined),
  },
  pin: Piece = {
    ...{ name: "pin", look: { ...SILVER, flat: "#aab3c8" } },
    mesh: rod(
      [
        [-24, 4, -3],
        [-22, 4, -6.5],
        [22, 4, -6.5],
        [24, 4, -3],
      ],
      1.7,
    ),
  };
export const staffBadge: Thing = {
  ...{ unit: STAFF_UNIT, ink: { color: STAFF_INK, wide: 2.6, inner: 2 } },
  pieces: [badge, pin],
  marks: [
    {
      ...{ color: "#ffffff", wide: 2.6, much: 0.9 },
      line: along(14, (k): Spot => {
        const a = ((-67 + 48 * k) * Math.PI) / 180;
        return [45.4 * Math.sin(a), 45.4 * Math.cos(a), 3];
      }),
    },
  ],
  weight: [0, 0, 0.5],
  grips: { back: [0, 0, -3], edge: [0, -49, 0] },
};
