/** Solid shapes as points and triangles. x goes to the viewer's right, y up and
 *  z toward us, for a thing that stands upright and faces us. */
export type Spot = readonly [x: number, y: number, z: number];
export interface Mesh {
  points: Spot[];
  faces: (readonly [number, number, number])[];
}
const DEG = Math.PI / 180;

export const minus = (a: Spot, b: Spot): Spot => [
  a[0] - b[0],
  a[1] - b[1],
  a[2] - b[2],
];
export const dot = (a: Spot, b: Spot) =>
  a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: Spot, b: Spot): Spot => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export function unit(a: Spot): Spot {
  const long = Math.hypot(...a) || 1;
  return [a[0] / long, a[1] / long, a[2] / long];
}

export const moved = (mesh: Mesh, to: (spot: Spot) => Spot): Mesh => ({
  ...{ faces: mesh.faces, points: mesh.points.map(to) },
});
export const at =
  (x: number, y: number, z = 0) =>
  (s: Spot): Spot => [s[0] + x, s[1] + y, s[2] + z];
/** Turned in degrees: about the way to us (clockwise as we see it), about its
 *  upright (its front goes to the right), about the level line (its top comes
 *  to us), in that order. */
export function turned({ z = 0, y = 0, x = 0 }) {
  const [sz, cz, sy, cy, sx, cx] = [z, y, x].flatMap((it) => [
    Math.sin(it * DEG),
    Math.cos(it * DEG),
  ]);
  return ([a, b, c]: Spot): Spot => {
    const [right, up] = [a * cz + b * sz, b * cz - a * sz],
      [right2, near] = [right * cy + c * sy, c * cy - right * sy];
    return [right2, up * cx - near * sx, up * sx + near * cx];
  };
}
export const joined = (...meshes: Mesh[]): Mesh => ({
  points: meshes.flatMap(({ points }) => points),
  faces: meshes.flatMap(({ faces }, i) => {
    const from = meshes
      .slice(0, i)
      .reduce((sum, { points }) => sum + points.length, 0);
    return faces.map(([a, b, c]) => [a + from, b + from, c + from] as const);
  }),
});

/** Its inner side out. */
export const insideOut = ({ points, faces }: Mesh): Mesh => ({
  points,
  faces: faces.map(([a, b, c]) => [c, b, a] as const),
});

/** Rows of as many places each, joined row to row. `round`: each row closes on
 *  itself. */
export function sheet(rows: readonly (readonly Spot[])[], round = false): Mesh {
  const wide = rows[0].length,
    faces: [number, number, number][] = [];
  for (let i = 1; i < rows.length; i++)
    for (let j = round ? 0 : 1; j < wide; j++) {
      const before = (j + wide - 1) % wide,
        [a, b] = [(i - 1) * wide + before, (i - 1) * wide + j],
        [d, e] = [i * wide + j, i * wide + before];
      faces.push([a, b, d], [a, d, e]);
    }
  return { points: rows.flat(), faces };
}

const AROUND = 64;
/** Turned on a lathe about its upright: how wide it is at which height, from
 *  one end to the other. `deep`: so much of that toward us. */
export const lathe = (
  profile: readonly (readonly [half: number, y: number])[],
  deep = 1,
  around = AROUND,
) =>
  sheet(
    profile.map(([half, y]) =>
      Array.from({ length: around }, (_, i): Spot => {
        const a = (i / around) * 2 * Math.PI;
        return [half * Math.sin(a), y, deep * half * Math.cos(a)];
      }),
    ),
    true,
  );
export const ball = (half: Spot, middle: Spot = [0, 0, 0], fine = 24): Mesh =>
  moved(
    lathe(
      Array.from({ length: fine + 1 }, (_, i) => {
        const a = (i / fine) * Math.PI;
        return [Math.sin(a), -Math.cos(a)] as const;
      }),
      1,
      2 * fine,
    ),
    (s) => [
      middle[0] + s[0] * half[0],
      middle[1] + s[1] * half[1],
      middle[2] + s[2] * half[2],
    ],
  );

/** A rod along a line of places, so thick (its half) at each of them. A ring
 *  is one that closes. */
export function rod(
  line: readonly Spot[],
  half: number | ((k: number) => number),
  { ring = false, round = 12 } = {},
): Mesh {
  const last = line.length - 1,
    wide = typeof half === "number" ? () => half : half;
  let side: Spot | undefined;
  const rows = line.map((place, i) => {
    const before = i ? line[i - 1] : ring ? line[last] : place,
      after = i < last ? line[i + 1] : ring ? line[0] : place,
      way = unit(minus(after, before)),
      any: Spot = Math.abs(way[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0],
      from = side ?? any,
      off = dot(from, way);
    side = unit([
      from[0] - way[0] * off,
      from[1] - way[1] * off,
      from[2] - way[2] * off,
    ]);
    const other = cross(way, side),
      r = wide(i / last);
    return Array.from({ length: round }, (_, k): Spot => {
      const a = (k / round) * 2 * Math.PI,
        [c, s] = [Math.cos(a) * r, Math.sin(a) * r];
      return [
        place[0] + side![0] * c + other[0] * s,
        place[1] + side![1] * c + other[1] * s,
        place[2] + side![2] * c + other[2] * s,
      ];
    });
  });
  if (ring) return sheet([...rows, rows[0]], true);
  const point = (at: Spot) => Array.from({ length: round }, () => at);
  return sheet([point(line[0]), ...rows, point(line[last])], true);
}
/** On a curve that sets out from `a` toward `b` and comes to `d` from `c`. */
export const curve =
  <P extends readonly number[]>(a: P, b: P, c: P, d: P) =>
  (k: number) => {
    const [p, q, r, s] = [
      (1 - k) ** 3,
      3 * k * (1 - k) ** 2,
      3 * k * k * (1 - k),
      k ** 3,
    ];
    return a.map((_, i) => p * a[i] + q * b[i] + r * c[i] + s * d[i]) as {
      -readonly [I in keyof P]: number;
    };
  };
/** `count` places from 0 to 1. */
export const along = <T>(count: number, place: (k: number) => T): T[] =>
  Array.from({ length: count }, (_, i) => place(i / (count - 1)));

/** What is inside a flat line of places, cut in triangles, ear by ear. */
function filled(line: readonly (readonly [number, number])[]) {
  const area = (a: number, b: number, c: number) =>
      (line[b][0] - line[a][0]) * (line[c][1] - line[a][1]) -
      (line[b][1] - line[a][1]) * (line[c][0] - line[a][0]),
    left = line.map((_, i) => i),
    faces: [number, number, number][] = [];
  while (left.length > 2) {
    const ear = left.findIndex((b, i) => {
      const a = left.at(i - 1)!,
        c = left[(i + 1) % left.length];
      return (
        area(a, b, c) >= 0 &&
        left.every(
          (p) =>
            p === a ||
            p === b ||
            p === c ||
            area(a, b, p) <= 0 ||
            area(b, c, p) <= 0 ||
            area(c, a, p) <= 0,
        )
      );
    });
    if (ear < 0)
      throw new Error(
        `A plate whose edge crosses itself: ${line.length} places`,
      );
    faces.push([left.at(ear - 1)!, left[ear], left[(ear + 1) % left.length]]);
    left.splice(ear, 1);
  }
  return faces;
}
/** Counterclockwise, as every edge here has to go. */
function around(line: readonly (readonly [number, number])[]) {
  const whole = line.reduce((sum, [x, y], i) => {
    const [nx, ny] = line[(i + 1) % line.length];
    return sum + x * ny - nx * y;
  }, 0);
  return whole > 0 ? line : line.toReversed();
}
/** A plate cut out along a flat line: its face at z 0, `thick` away from us. */
export function plate(
  edge: readonly (readonly [number, number])[],
  thick: number,
): Mesh {
  const line = around(edge),
    faces = filled(line),
    n = line.length,
    front = line.map(([x, y]): Spot => [x, y, 0]),
    back = line.map(([x, y]): Spot => [x, y, -thick]);
  return {
    points: [...front, ...back],
    faces: [
      ...faces,
      ...faces.map(([a, b, c]) => [c + n, b + n, a + n] as const),
      ...line.flatMap((_, i) => {
        const j = (i + 1) % n;
        return [[i, i + n, j + n] as const, [i, j + n, j] as const];
      }),
    ],
  };
}
/** A block about its middle. */
export const block = (wide: number, tall: number, deep: number): Mesh =>
  moved(
    plate(
      [
        [-wide / 2, -tall / 2],
        [wide / 2, -tall / 2],
        [wide / 2, tall / 2],
        [-wide / 2, tall / 2],
      ],
      deep,
    ),
    at(0, 0, deep / 2),
  );
/** A flat rectangle with round corners, as a line for a plate. */
export function roundedLine(wide: number, tall: number, corner: number) {
  const [x, y] = [wide / 2 - corner, tall / 2 - corner];
  return (
    [
      [x, y, 0],
      [-x, y, 90],
      [-x, -y, 180],
      [x, -y, 270],
    ] as const
  ).flatMap(([cx, cy, from]) =>
    along(7, (k) => {
      const a = (from + 90 * k) * DEG;
      return [cx + corner * Math.cos(a), cy + corner * Math.sin(a)] as const;
    }),
  );
}
