/**
 * What somebody with eight arms leaves: eight glossy trails of near-black ink
 * down the floured wall, one of them on to the box; and, after the dark, a
 * thin wet smear along the bench to the oven's door. Drawn in cm.
 */
import { INK_LOOK as ART } from "./ink-look";
import { rng } from "../../../../../apps/client/src/lobby-dens/kit";
import { BENCH, BOX_LAST, CABINETS, OVEN, ROOM, WALL_Y } from "../kitchen-map";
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
/** One trail: a wet body with a dark rim, a gloss down one side, and the rings
 *  its suckers pressed down the other. */
function trail(c: Pen, way: Way, rings = true) {
  const spine = spineOf(way),
    end = spine[STEPS],
    body = new Path2D();
  spine.forEach(({ x, y, half, side }, i) => {
    const at = [x + side[0] * half, y + side[1] * half] as const;
    if (i) body.lineTo(...at);
    else body.moveTo(...at);
  });
  for (const { x, y, half, side } of [...spine].reverse())
    body.lineTo(x - side[0] * half, y - side[1] * half);
  body.closePath();
  // (A drop hangs at its end.)
  if (!way.goesOn) {
    const drop = new Path2D();
    drop.arc(end.x, end.y, end.half * 1.25, 0, 7);
    body.addPath(drop);
  }
  c.lineJoin = "round";
  c.strokeStyle = ART.rim;
  c.lineWidth = 1.6;
  c.stroke(body);
  c.fillStyle = ART.body;
  c.fill(body);
  const along = (share: number, width: number, color: string) => {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineCap = "round";
    c.beginPath();
    spine.slice(2, -2).forEach(({ x, y, half, side }, i) => {
      const at = [
        x + side[0] * half * share,
        y + side[1] * half * share,
      ] as const;
      if (i) c.lineTo(...at);
      else c.moveTo(...at);
    });
    c.stroke();
  };
  along(-0.3, way.wide[0] * 0.55, ART.sheen);
  along(-0.55, way.wide[0] * 0.16, ART.gloss);
  if (!rings) return;
  let since = 0;
  spine.forEach(({ x, y, half, side }, i) => {
    if (!i || i > STEPS - 3) return;
    since += Math.hypot(x - spine[i - 1].x, y - spine[i - 1].y);
    if (since < half * 2.1) return;
    since = 0;
    c.strokeStyle = ART.ring;
    c.lineWidth = half * 0.17;
    c.beginPath();
    c.arc(
      ...([x + side[0] * half * 0.36, y + side[1] * half * 0.36] as const),
      ...([half * 0.33, 0, 7] as const),
    );
    c.stroke();
  });
}

/** Along the wall in units, and how low each comes, up from the floor. */
const DOWN_THE_WALL = [
  [2.42, 1.95],
  [3.42, 2.25],
  [3.98, 1.72],
  [4.78, 2.1],
  [5.12, 1.5],
  [5.36, 2.6],
  [3.18, 3.0],
] as const;
/** The one that reaches the box: down here, and over the bench's back edge. */
const TO_THE_BOX = { x: 3.72, ends: BOX_LAST.y - 0.4 } as const;
const WALL = { x: [2, 6], dense: 4 } as const;
const LAID = 0.004;

function paintTrails(): Covers {
  const [left, right] = WALL.x,
    luck = rng(23),
    x = (at: number) => (at - left) * CM,
    down = (up: number) => (ROOM.tall - up) * CM,
    { x: at, ends } = TO_THE_BOX;
  const wall: Surface = {
    art: painted((right - left) * CM, ROOM.tall * CM, WALL.dense, (c) => {
      for (const [i, [from, low]] of DOWN_THE_WALL.entries())
        trail(c, {
          ...{
            from: [x(from), -4],
            to: [x(from + 0.1 * (luck() - 0.5)), down(low)],
          },
          ...{ wide: [5.4, 3.6], winds: 5 + 4 * luck(), seed: i * 1.7 },
        });
      trail(c, {
        ...{ from: [x(at) + 6, -4], to: [x(at), down(CABINETS.tall)] },
        ...{ wide: [6, 4.6], winds: 6, seed: 4.4, goesOn: true },
      });
    }),
    corners: facingUs(WALL.x, WALL_Y + LAID, [0, ROOM.tall]),
  };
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
  return {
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
}

/** From beside the box to the seam under the oven's door. */
function paintSmear(): Surface {
  const from = BOX_LAST.x - 0.2,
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
          ...{ from: [long + 2, y(0.86)], to: [-2, y(door)] },
          ...{ wide: [4.2, 6.5], winds: 7, seed: 0.6, goesOn: true },
        },
        false,
      ),
    ),
    corners: lying([OVEN.face, from], [back, front], BENCH.tall + LAID),
  };
}
export const paintInk = () => ({ trails: paintTrails(), smear: paintSmear() });
export type Ink = ReturnType<typeof paintInk>;
