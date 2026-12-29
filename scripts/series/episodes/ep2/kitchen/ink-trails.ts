/**
 * What somebody with eight arms leaves: eight wet trails of near-black ink
 * down the floured wall, one of them on to the box; and, after the dark, a
 * thin wet smear along the bench to the oven's door. Drawn in cm.
 */
import { rng } from "../../../../../apps/client/src/lobby-dens/kit";
import {
  BENCH,
  BOX_LAST,
  CABINETS,
  INK_DOWN_THE_WALL,
  INK_TO_THE_BOX,
  OVEN,
  ROOM,
  WALL_Y,
} from "../kitchen-map";
import { INK_LOOK } from "./ink-look";
import type { Pen } from "./materials";
import type { Covers } from "./room";
import { CM, facingUs, lying, painted, type Surface } from "./surfaces";

/** A place a trail runs through, and its half width there: all in cm. */
type Through = readonly [x: number, y: number, half: number];
interface Way {
  /** From where it starts to its end, in cm of the drawing. */
  from: readonly [number, number];
  to: readonly [number, number];
  /** Its half width at both ends, and how far it winds. */
  wide: readonly [number, number];
  winds: number;
  seed: number;
  /** It goes on elsewhere: no round end. */
  goesOn?: boolean;
  /** An arm by itself: smooth and heavy, thick where it comes out, its round
   *  tip curled up to that side. */
  arm?: 1 | -1;
}
/** One that finds its own way, from place to place: on to the next flat, or
 *  dragged out dry at its end. */
interface Wandering {
  through: readonly Through[];
  seed: number;
  goesOn: boolean;
  /** Where it has gathered in a puddle: its middle and half its size, in cm. */
  puddle?: readonly [x: number, y: number, wide: number, deep: number];
}
const STEPS = 60;
/** The curl at an arm's end: how many points, how far round in radians, and
 *  how wide, in times its half width there. */
const CURL = { steps: 26, round: 5, wide: 3 } as const;
/** So much thicker an arm is where it comes out. */
const ROOT = 1.1;
interface Joint {
  x: number;
  y: number;
  half: number;
  side: readonly number[];
}
/** Bent softly through all its places, thicker and thinner on the way. */
function wanders(through: readonly Through[]): Joint[] {
  const last = through.length - 1,
    at = (i: number) => through[Math.min(last, Math.max(0, i))],
    between = (k: number, nth: 0 | 1 | 2) => {
      const i = Math.min(last - 1, Math.floor(k * last)),
        u = k * last - i,
        [a, b, c, d] = [-1, 0, 1, 2].map((off) => at(i + off)[nth]);
      return (
        b +
        0.5 *
          u *
          (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)))
      );
    };
  return Array.from({ length: STEPS + 1 }, (_, i) => {
    const k = i / STEPS,
      slope = ([0, 1] as const).map(
        (nth) =>
          between(Math.min(1, k + 0.01), nth) -
          between(Math.max(0, k - 0.01), nth),
      ),
      long = Math.hypot(slope[0], slope[1]);
    return {
      ...{ x: between(k, 0), y: between(k, 1), half: between(k, 2) },
      side: [-slope[1] / long, slope[0] / long],
    };
  });
}
/** Its spine, point by point, with its half width there. */
function spineOf({ from, to, wide, winds, seed, arm, goesOn }: Way): Joint[] {
  const dx = to[0] - from[0],
    dy = to[1] - from[1],
    long = Math.hypot(dx, dy),
    side = [-dy / long, dx / long];
  const spine = Array.from({ length: STEPS + 1 }, (_, i): Joint => {
    const k = i / STEPS,
      off =
        winds *
        Math.sin(k * Math.PI) *
        (Math.sin(k * 5 + seed) + 0.4 * Math.sin(k * 11 + seed * 2));
    return {
      ...{
        x: from[0] + dx * k + side[0] * off,
        y: from[1] + dy * k + side[1] * off,
      },
      half:
        (wide[0] + (wide[1] - wide[0]) * k) *
        (arm
          ? 1 + ROOT * Math.exp(-k * 14)
          : 1 + 0.14 * Math.sin(k * 23 + seed * 3)),
      side,
    };
  });
  if (!arm || goesOn) return spine;
  // On from its end, always tighter.
  let { x, y } = spine[STEPS],
    way = Math.atan2(y - spine[STEPS - 1].y, x - spine[STEPS - 1].x);
  for (let i = 1; i <= CURL.steps; i++) {
    const k = i / CURL.steps,
      step = (CURL.round * CURL.wide * wide[1] * (1 - 0.75 * k)) / CURL.steps;
    way -= (arm * CURL.round) / CURL.steps;
    x += Math.cos(way) * step;
    y += Math.sin(way) * step;
    spine.push({
      ...{ x, y, half: wide[1] * (1 - 0.5 * k) },
      side: [-Math.sin(way), Math.cos(way)],
    });
  }
  return spine;
}
/** One trail: flat, wet, ragged along both edges, dragged out dry at its end,
 *  with a thin gloss; bare rings where suckers sat. */
function trail(c: Pen, way: Way | Wandering, rings = true) {
  const found = "through" in way,
    spine = found ? wanders(way.through) : spineOf(way),
    arm = found ? undefined : way.arm,
    thick = spine[0].half,
    luck = rng(Math.round(way.seed * 97) + 7),
    rough = found ? 0.1 : 0.28,
    ragged = () => (arm ? 1 : 1 + rough * (luck() - 0.5)),
    /** Its last tenth runs dry. */
    thins = (i: number) =>
      way.goesOn || arm ? 1 : Math.min(1, ((STEPS - i) / STEPS) * 9),
    body = new Path2D(),
    sides = [1, -1].map((to) =>
      spine.map(({ x, y, half, side }, i) => {
        const off = to * half * ragged() * thins(i);
        return [x + side[0] * off, y + side[1] * off] as const;
      }),
    );
  sides[0].forEach((at, i) => (i ? body.lineTo(...at) : body.moveTo(...at)));
  for (const at of sides[1].reverse()) body.lineTo(...at);
  body.closePath();
  if (arm) {
    const { x, y, half } = spine[spine.length - 1];
    body.moveTo(x + half, y);
    body.arc(x, y, half, 0, 7);
  }
  c.lineJoin = "round";
  c.fillStyle = c.strokeStyle = INK_LOOK.body;
  c.lineWidth = 0.8;
  c.fill(body);
  c.stroke(body);
  if (found && way.puddle) fillPuddle(c, way.puddle);
  // Dry streaks beyond its end, where the last of it was wiped along.
  if (!way.goesOn && !arm) {
    const end = spine[STEPS],
      before = spine[STEPS - 6],
      long = Math.hypot(end.x - before.x, end.y - before.y),
      on = [(end.x - before.x) / long, (end.y - before.y) / long];
    c.lineCap = "round";
    for (const at of [-0.7, -0.2, 0.35, 0.8]) {
      const x = before.x + end.side[0] * end.half * at,
        y = before.y + end.side[1] * end.half * at,
        runs = long + 6 + 10 * luck();
      c.lineWidth = 0.7 + 0.8 * luck();
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + on[0] * runs, y + on[1] * runs);
      c.stroke();
    }
  }
  c.save();
  c.clip(body);
  c.strokeStyle = INK_LOOK.gloss;
  c.lineWidth = thick * 0.13;
  c.lineCap = "round";
  // (Long and short by turns: even dashes look like a seam.)
  c.setLineDash([14, 5, 3, 11, 7, 17].map((v) => v * thick * 0.5));
  c.beginPath();
  spine.forEach(({ x, y, half, side }, i) => {
    const at = [x - side[0] * half * 0.5, y - side[1] * half * 0.5] as const;
    if (i) c.lineTo(...at);
    else c.moveTo(...at);
  });
  c.stroke();
  c.setLineDash([]);
  if (rings) stampRings(c, spine);
  c.restore();
}
/** Round, but no circle: in the ink's color that is set. */
function fillPuddle(
  c: Pen,
  [x, y, wide, deep]: NonNullable<Wandering["puddle"]>,
) {
  for (const [dx, dy, k] of [
    [0, 0, 1],
    [-0.55, 0.3, 0.62],
    [0.6, 0.15, 0.55],
  ] as const) {
    c.beginPath();
    c.ellipse(x + dx * wide, y + dy * deep, k * wide, k * deep, 0, 0, 7);
    c.fill();
  }
}
function stampRings(c: Pen, spine: ReturnType<typeof spineOf>) {
  let since = 0;
  spine.forEach(({ x, y, half, side }, i) => {
    if (!i || i > STEPS - 7) return;
    since += Math.hypot(x - spine[i - 1].x, y - spine[i - 1].y);
    if (since < half * 2.6) return;
    since = 0;
    c.strokeStyle = INK_LOOK.ring;
    c.lineWidth = half * 0.2;
    c.beginPath();
    c.arc(
      ...([x + side[0] * half * 0.3, y + side[1] * half * 0.3] as const),
      ...([half * 0.36, 0, 7] as const),
    );
    c.stroke();
  });
}

/** The flats of the one that comes to the box: so wide, and so much of that left
 *  of where it comes in; in units. */
const OVER = { wide: 1.4, left: 0.95 } as const;
/** In cm from there. It feels its way down the cupboard, spreads where the
 *  skirting stops it, and goes over the floor in one long bend. */
const DOWN_THE_CUPBOARD: readonly Through[] = [
    [0, -2, 4.6],
    [9, 18, 6.4],
    [2, 38, 3.4],
    [-20, 54, 3],
    [-26, 74, 6.6],
    [-12, 94, 4],
    [-20, 112, 3.6],
    [-44, 126, 6],
    [-58, 140, 10],
  ],
  OVER_THE_FLOOR: readonly Through[] = [
    [-58, -3, 10],
    [-63, 9, 12],
    [-50, 24, 7],
    [-24, 36, 3.6],
    [-12, 54, 3.4],
    [-30, 76, 6.4],
    [-26, 96, 4],
    [0, 122, 3.4],
  ],
  UNDER_THE_BOX: readonly Through[] = [
    [0, -2, 4.4],
    [3, 30, 5],
    [-4, 66, 3.8],
    [0, 107, 4.4],
  ];

const WALL = { x: [-0.5, 6], dense: 4 } as const;
const LAID = 0.004;

/** How far out from the wall the ceiling is soaked. */
const SOAKED = 0.6;
/** A dark wet stain along the top of a drawing, lower where an arm comes out of
 *  it at `roots`; `deep` times as deep. */
function stain(c: Pen, roots: readonly number[], deep = 1) {
  const luck = rng(71);
  const blots = roots.flatMap((x) =>
    Array.from({ length: 7 }, (_, i) => {
      const off = (i - 3) * 6 + 5 * (luck() - 0.5);
      return {
        ...{ x: x + off, wide: 8 + 5 * luck() },
        tall: deep * (4 + 5 * luck()) * (1 - Math.abs(off) / 34),
      };
    }),
  );
  // (A damp edge round it, then the wet itself.)
  for (const [grown, color] of [
    [1.5, "rgba(26,15,38,.28)"],
    [1.22, "rgba(26,15,38,.4)"],
    [1, INK_LOOK.body],
  ] as const) {
    c.fillStyle = color;
    c.beginPath();
    for (const { x, wide, tall } of blots) {
      c.moveTo(x + wide * grown, 0);
      c.ellipse(x, 0, wide * grown, tall * grown, 0, 0, 7);
    }
    c.fill();
  }
}

function paintTrails() {
  const [left, right] = WALL.x,
    luck = rng(23),
    x = (at: number) => (at - left) * CM,
    down = (up: number) => (ROOM.tall - up) * CM,
    { x: at, ends } = INK_TO_THE_BOX;
  const ways = INK_DOWN_THE_WALL.map(([from, low, wide], i): Way => ({
    ...{
      from: [x(from), -4],
      to: [x(from + 0.1 * (luck() - 0.5)), down(low)],
    },
    ...{ wide: [wide, 0.47 * wide], winds: 5 + 3 * luck(), seed: i * 1.7 },
    arm: i % 2 ? 1 : -1,
  }));
  const onTheWall = (draw: (c: Pen) => void): Surface => ({
    art: painted((right - left) * CM, ROOM.tall * CM, WALL.dense, draw),
    corners: facingUs(WALL.x, WALL_Y + LAID, [0, ROOM.tall]),
  });
  /** Where they come out: wet, along the seam of wall and ceiling. */
  const roots = [...INK_DOWN_THE_WALL.map(([from]) => from), at + 0.06];
  const wall = onTheWall((c) => {
    stain(c, roots.map(x));
    for (const way of ways) trail(c, way);
    trail(c, {
      ...{ from: [x(at) + 6, -4], to: [x(at), down(CABINETS.tall)] },
      ...{ wide: [7.5, 4.6], winds: 6, seed: 4.4 },
      ...{ goesOn: true, arm: 1 },
    });
  });
  /** The same trail over one more of the room's flats, `long` cm of it: its
   *  places are told from where it came in. */
  const goesOver = (long: number, way: Wandering) =>
    painted(OVER.wide * CM, long, 6, (c) => {
      c.translate(OVER.left * CM, 0);
      trail(c, way);
    });
  const xs = [at - OVER.left, at - OVER.left + OVER.wide] as const,
    front = WALL_Y + CABINETS.deep;
  const trails: Covers = {
    ceiling: [
      {
        art: painted((right - left) * CM, SOAKED * CM, WALL.dense, (c) =>
          stain(c, roots.map(x), 2.6),
        ),
        corners: lying(WALL.x, [WALL_Y, WALL_Y + SOAKED], ROOM.tall - LAID),
      },
    ],
    wall: [wall],
    cupboards: [
      {
        art: goesOver((CABINETS.tall + 0.07) * CM, {
          ...{ through: DOWN_THE_CUPBOARD, seed: 1, goesOn: true },
          puddle: [-57, 138, 15, 9],
        }),
        corners: facingUs(xs, front + 0.055, [0, CABINETS.tall + 0.07]),
      },
    ],
    floor: [
      {
        // (It ends where the arm was lifted up on to the bench.)
        art: goesOver((BENCH.back - front) * CM, {
          ...{ through: OVER_THE_FLOOR, seed: 2, goesOn: false },
          puddle: [-60, 7, 19, 11],
        }),
        corners: lying(xs, [front, BENCH.back], LAID),
      },
    ],
    // (In under the box.)
    bench: [
      {
        art: goesOver((ends - BENCH.back) * CM, {
          ...{ through: UNDER_THE_BOX, seed: 3, goesOn: true },
        }),
        corners: lying(xs, [BENCH.back, ends], BENCH.tall + LAID),
      },
    ],
  };
  /** Only the first so many of them, before anybody has seen any; `down` of
   *  the way they come. */
  const first = [1, 2].map((count) =>
    onTheWall((c) => {
      for (const way of ways.slice(0, count)) trail(c, way);
    }),
  );
  return {
    trails,
    first(count: 1 | 2, down = 1): Surface[] {
      const surface = first[count - 1],
        foot = ROOM.tall * (1 - down);
      return down === 1
        ? [surface]
        : [
            {
              ...surface,
              corners: facingUs(WALL.x, WALL_Y + LAID, [foot, ROOM.tall]),
            },
          ];
    },
  };
}

/** From under the box to the seam under the oven's door. */
function paintSmear(): Surface {
  const from = BOX_LAST.x + 0.1,
    long = (from - OVEN.face) * CM,
    back = 0.7,
    front = 1.45,
    y = (at: number) => (at - back) * CM,
    door = (OVEN.mouth.back + OVEN.mouth.front) / 2;
  return {
    art: painted(long, (front - back) * CM, 5, (c) =>
      trail(
        c,
        {
          ...{ from: [long + 2, y(1.15)], to: [-2, y(door)] },
          ...{ wide: [3, 4.6], winds: 7, seed: 0.6, goesOn: true },
        },
        false,
      ),
    ),
    corners: lying([OVEN.face, from], [back, front], BENCH.tall + LAID),
  };
}
export const paintInk = () => ({ ...paintTrails(), smear: paintSmear() });
export type Ink = ReturnType<typeof paintInk>;
