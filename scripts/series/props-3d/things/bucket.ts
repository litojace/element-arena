/** The zinc bucket of episode 3, about its mouth's middle, where the tail has
 *  it: two rolled rings, and a wire handle on two ears that swings. */
import {
  along,
  at,
  ball,
  curve,
  lathe,
  rod,
  turned,
  type Spot,
} from "../engine/mesh";
import type { Look, Mark, Piece, Thing } from "../engine/thing";
import { ROOF_UNIT, roofInk } from "./roof-ink";

/** Half as wide on top and at its foot, and how tall. */
const TOP = 26,
  FOOT = 19,
  TALL = 46,
  THICK = 1.2;
const halfAt = (y: number) => TOP + ((TOP - FOOT) * y) / TALL;
const ZINC: Look = {
    ...{ flat: "#b9c1d3", shade: "#7d86a1", light: "#eef2fa" },
    ...{ shadeAt: 0.05, lightAt: 0.6, soft: 0.3 },
  },
  INSIDE: Look = { flat: "#5a6280", shade: "#3f4660", shadeAt: 0, soft: 0.3 },
  WIRE: Look = { flat: "#cdd5e4", shade: "#8f98b2", shadeAt: 0, soft: 0.2 };
/** Its two rings stand out a little. */
const ring = (y: number) =>
  [-1.6, 0, 1.6].map(
    (off) => [halfAt(y + off) + (off ? 0 : 1), y + off] as const,
  );
const shell: Piece = {
  name: "shell",
  mesh: lathe([
    ...([
      [0, -TALL],
      [FOOT - 1, -TALL],
      [FOOT, -TALL + 1],
    ] as const),
    ...[...ring(-34), ...ring(-14)],
    ...([
      [TOP - 0.4, -1.6],
      [TOP + 1.2, -0.8],
      [TOP + 1.2, 0.6],
    ] as const),
    ...([
      [TOP - THICK, 0.6],
      [TOP - THICK - 0.3, -2],
    ] as const),
    ...([
      [FOOT - THICK, -TALL + 2],
      [0, -TALL + 2],
    ] as const),
  ]),
  look: ZINC,
  paints: ([x, y, z]) =>
    Math.hypot(x, z) < halfAt(y) - 0.6 && y > -TALL + 1 && y < 0.5
      ? INSIDE
      : undefined,
};
const EAR = { x: 25.6, y: -3.4 } as const;
/** Up over its mouth; swung down so many degrees toward us. */
function handle(swung: number): Piece[] {
  const own = turned({ x: swung }),
    placed = (s: Spot) => at(0, EAR.y)(own(s)),
    arc = curve<Spot>([-EAR.x, 0, 0], [-31, 31, 0], [31, 31, 0], [EAR.x, 0, 0]);
  return [
    {
      name: "handle",
      thin: true,
      mesh: rod(along(30, arc), 1.4),
      place: placed,
      look: WIRE,
    },
    ...[-1, 1].map((side): Piece => ({
      ...{
        name: `ear ${side}`,
        look: { ...WIRE, flat: "#9aa3bc" },
        thin: true,
      },
      mesh: ball([1.8, 3, 3], [side * EAR.x, EAR.y, 0], 10),
    })),
  ];
}
/** The dark edges of its two rings. */
const hoops = [-14, -34].flatMap((y) =>
  [-2.4, 2.4].map((off): Mark => ({
    ...{ color: "#0d0d0f", wide: 1.1, much: 0.4 },
    line: along(65, (k): Spot => {
      const a = 2 * Math.PI * k,
        far = halfAt(y + off) + 0.1;
      return [Math.sin(a) * far, y + off, Math.cos(a) * far];
    }),
  })),
);
/** A long shine down its left front. */
const shine: Mark = {
  ...{ color: "#ffffff", wide: 3, much: 0.6 },
  line: along(12, (k): Spot => {
    const y = -8 - 31 * k,
      a = (-42 * Math.PI) / 180;
    return [Math.sin(a) * halfAt(y), y, Math.cos(a) * halfAt(y)];
  }),
};
const bucketWith = (swung: number): Thing => ({
  ...{ unit: ROOF_UNIT, ink: roofInk(3, 2) },
  ...{ pieces: [shell, ...handle(swung)], marks: [...hoops, shine] },
  // (A shell with a floor: lower than the middle of its height.)
  weight: [0, -25, 0],
  grips: {
    rim: [0, 0, TOP],
    handle: [
      0,
      EAR.y + 23.2 * Math.cos((swung * Math.PI) / 180),
      23.2 * Math.sin((swung * Math.PI) / 180),
    ],
  },
});
export const bucket = bucketWith(0);
export const bucketHandleDown = bucketWith(64);
