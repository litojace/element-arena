import { drawsTriangles, line, shape, TAU, type G } from "./aura-kit";
import { bead } from "./round";
import { toneOf, turned, type Corner3, type Matter, type Stand } from "./solid";

/**
 * A mirror ball: rows of little mirrors on a round, a joint between
 * them. Most are silver violet, some catch a color. Only the mirrors that
 * look at the camera are drawn, each as bright as it faces the light.
 */
const INK = 0x47307c;
/** Between the mirrors: pale enough that a ball a few pixels wide stays light. */
const JOINT = 0x8f7dd2;
const SILVER: Matter = {
  ink: INK,
  shade: 0xaa9ae6,
  base: 0xe2dbff,
  lit: 0xffffff,
};
const CAUGHT: Matter[] = (
  [
    [0xc8568f, 0xff9cc6, 0xffe0ee],
    [0x3f97b8, 0x8fe0f2, 0xe6fbff],
    [0xc79436, 0xffdc7c, 0xfff8da],
    [0x4aa988, 0x9cf0cb, 0xe6fff4],
  ] as const
).map(([shade, base, lit]) => ({ ink: INK, shade, base, lit }));

/** Rows from its foot to its top, and mirrors round each. */
const ROWS = [5, 9, 10, 9, 5];
interface Mirror {
  corners: Corner3[];
  normal: Corner3;
  matter: Matter;
}
/** A point of a ball 1 across to each side: `up` from its foot (0) to its top
 *  (1), `a` round it. */
const onBall = (up: number, a: number): Corner3 => {
  const lift = (up - 0.5) * Math.PI;
  return [
    Math.cos(lift) * Math.cos(a),
    Math.cos(lift) * Math.sin(a),
    Math.sin(lift),
  ];
};
const MIRRORS: Mirror[] = ROWS.flatMap((many, row) =>
  Array.from({ length: many }, (_, i) => {
    const gap = 0.11,
      up = (k: number) => 0.03 + ((row + k) / ROWS.length) * 0.94,
      a = (k: number) => ((i + k + (row % 2) / 2) / many) * TAU,
      pick = (i * 5 + row * 3) % 11;
    return {
      corners: [
        onBall(up(gap), a(gap)),
        onBall(up(gap), a(1 - gap)),
        onBall(up(1 - gap), a(1 - gap)),
        onBall(up(1 - gap), a(gap)),
      ],
      normal: onBall(up(0.5), a(0.5)),
      matter: CAUGHT[pick] ?? SILVER,
    };
  }),
);

/** Draws one `r` across to each side round the stand's middle, `at` up. */
export function mirrorBall(
  g: G,
  { at, light }: Stand,
  [u, v, h]: Corner3,
  r: number,
  k: number,
) {
  const put = ([x, y, z]: Corner3) => at([u + x * r, v + y * r, h + z * r]),
    middle = at([u, v, h]),
    few = drawsTriangles(g) ? 14 : 12;
  const ball = (grow: number, color: number) =>
    bead(g, middle, (r + grow) * k, color, {
      few,
      high: (r * 1.03 + grow) * k,
    });
  ball(1.3, INK);
  ball(0, JOINT);
  for (const { corners, normal, matter } of MIRRORS) {
    const pts = corners.map(put);
    // Seen from behind, its corners go round the other way.
    const facing =
      turned(pts[0], pts[1], pts[2]) + turned(pts[0], pts[2], pts[3]);
    if (facing >= -0.05 * k) continue;
    shape(g, pts, toneOf(matter, light(normal)));
  }
}

/** The gold band that coils on its side, as a snail's shell does: its two
 *  edges, on side `v` of a ball `r` across at (u, h). */
export const goldCoil = (side: number, [u, , h]: Corner3, r: number) =>
  [0.85, -0.85].map((w) =>
    line(
      (a) => {
        const out = r * (0.74 - a * 0.078) + w,
          [x, z] = [Math.cos(a) * out, Math.sin(a) * out];
        return { x, y: z };
      },
      0,
      1.4 * TAU,
      15,
    ).map(({ x, y }): Corner3 => [
      u + x,
      side * Math.sqrt(Math.max(0, r * r - x * x - y * y)),
      h + y,
    ]),
  );
