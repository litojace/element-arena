/**
 * What somebody with eight arms leaves: eight wet trails of near-black ink
 * down the floured wall, one of them on to the box; and, after the dark, a
 * thin wet smear along the bench to the oven's door. Drawn in cm.
 */
import { rng } from "../../../../../apps/client/src/lobby-dens/kit";
import { BENCH, BOX_LAST, CABINETS, OVEN, ROOM, WALL_Y } from "../kitchen-map";
import { INK_LOOK } from "./ink-look";
import type { Pen } from "./materials";
import type { Covers } from "./room";
import { CM, facingUs, lying, painted, type Surface } from "./surfaces";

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
}
const STEPS = 60;
/** Its spine, point by point, with its half width there. */
function spineOf({ from, to, wide, winds, seed }: Way) {
  const dx = to[0] - from[0],
    dy = to[1] - from[1],
    long = Math.hypot(dx, dy),
    side = [-dy / long, dx / long];
  return Array.from({ length: STEPS + 1 }, (_, i) => {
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
        (1 + 0.14 * Math.sin(k * 23 + seed * 3)),
      side,
    };
  });
}
/** One trail: flat, wet, ragged along both edges, dragged out dry at its end,
 *  with a thin gloss; bare rings where suckers sat. */
function trail(c: Pen, way: Way, rings = true) {
  const spine = spineOf(way),
    luck = rng(Math.round(way.seed * 97) + 7),
    ragged = () => 0.86 + 0.28 * luck(),
    /** Its last tenth runs dry. */
    thins = (i: number) =>
      way.goesOn ? 1 : Math.min(1, ((STEPS - i) / STEPS) * 9),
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
  c.lineJoin = "round";
  c.fillStyle = c.strokeStyle = INK_LOOK.body;
  c.lineWidth = 0.8;
  c.fill(body);
  c.stroke(body);
  // Dry streaks beyond its end, where the last of it was wiped along.
  if (!way.goesOn) {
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
  c.lineWidth = way.wide[0] * 0.16;
  c.lineCap = "round";
  c.setLineDash([way.wide[0] * 5, way.wide[0] * 3.4]);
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

/** Along the wall in units, and how low each comes, up from the floor. The
 *  first two come long before the others: from along the bench they are seen
 *  between the two tall cakes on the cupboards. */
const DOWN_THE_WALL = [
  [-0.1, 1.4],
  [0.35, 1.55],
  [3.42, 2.25],
  [3.98, 1.72],
  [4.78, 2.1],
  [5.12, 1.5],
  [5.36, 2.6],
] as const;
/** The one that reaches the box: down here, and over the bench's back edge. */
const TO_THE_BOX = { x: 3.72, ends: BOX_LAST.y - 0.3 } as const;
const WALL = { x: [-0.5, 6], dense: 4 } as const;
const LAID = 0.004;

function paintTrails() {
  const [left, right] = WALL.x,
    luck = rng(23),
    x = (at: number) => (at - left) * CM,
    down = (up: number) => (ROOM.tall - up) * CM,
    { x: at, ends } = TO_THE_BOX;
  const ways = DOWN_THE_WALL.map(([from, low], i): Way => ({
    ...{
      from: [x(from), -4],
      to: [x(from + 0.1 * (luck() - 0.5)), down(low)],
    },
    ...{ wide: [5.4, 3.6], winds: 5 + 4 * luck(), seed: i * 1.7 },
  }));
  const onTheWall = (draw: (c: Pen) => void): Surface => ({
    art: painted((right - left) * CM, ROOM.tall * CM, WALL.dense, draw),
    corners: facingUs(WALL.x, WALL_Y + LAID, [0, ROOM.tall]),
  });
  const wall = onTheWall((c) => {
    for (const way of ways) trail(c, way);
    trail(c, {
      ...{ from: [x(at) + 6, -4], to: [x(at), down(CABINETS.tall)] },
      ...{ wide: [6, 4.6], winds: 6, seed: 4.4, goesOn: true },
    });
  });
  /** The same trail over one more of the room's flats, `long` cm of it. */
  const goesOver = (long: number, seed: number, goesOn = true) =>
    painted(30, long, 6, (c) =>
      trail(c, {
        ...{ from: [15, -2], to: [15, goesOn ? long + 2 : long - 8] },
        ...{ wide: [4.6, 4.4], winds: 2.5, seed, goesOn },
      }),
    );
  const xs = [at - 0.15, at + 0.15] as const,
    front = WALL_Y + CABINETS.deep;
  const trails: Covers = {
    wall: [wall],
    cupboards: [
      {
        art: goesOver((CABINETS.tall + 0.07) * CM, 1),
        corners: facingUs(xs, front + 0.055, [0, CABINETS.tall + 0.07]),
      },
    ],
    floor: [
      {
        art: goesOver((BENCH.back - front) * CM, 2),
        corners: lying(xs, [front, BENCH.back], LAID),
      },
    ],
    bench: [
      {
        art: goesOver((ends - BENCH.back) * CM, 3, false),
        corners: lying(xs, [BENCH.back, ends], BENCH.tall + LAID),
      },
    ],
  };
  /** Only the first so many of them, before anybody has seen any. */
  const first = [1, 2].map((count) =>
    onTheWall((c) => {
      for (const way of ways.slice(0, count)) trail(c, way);
    }),
  );
  return { trails, first: (count: 1 | 2) => [first[count - 1]] };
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
