/**
 * What somebody with eight arms leaves: eight wet trails of near-black ink
 * down the floured wall, one of them on to the box; and, after the dark, a
 * thin wet smear along the bench to the oven's door. Drawn in cm.
 */
import { rng } from "../../../../../apps/client/src/lobby-dens/kit";
import { clamp, ease, mix } from "../../../engine/time";
import {
  BENCH,
  BOX_LAST,
  CABINETS,
  INK_DOWN_THE_WALL,
  INK_TO_THE_BOX,
  OVEN,
  ROOM,
  SHELF,
  WALL_Y,
} from "../kitchen-map";
import { INK_LOOK } from "./ink-look";
import { inkShoulder } from "./ink-shoulder";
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
  /** An arm by itself, wet and heavy: thick where it comes out, uneven all the
   *  way down, and thinned out into a drip. */
  arm?: true;
}
/** One that finds its own way, from place to place: on to the next flat, or
 *  dragged out dry at its end. */
interface Wandering {
  through: readonly Through[];
  seed: number;
  goesOn: boolean;
  /** It comes over the flat's edge aslant: its start lies along that edge, as
   *  wide as the flat before leaves off, and turns to its own way from there. */
  alongEdge?: true;
  /** So flat to the eye that rings would be dashes. */
  bare?: true;
  /** It has come only so far yet, 0 to 1. */
  until?: number;
}
/** One of the room's flats it goes over, `long` cm of it. */
interface Flat {
  long: number;
  way: Wandering;
  corners: Surface["corners"];
}
const STEPS = 60;
/** An arm runs thin from here on, down to this share of its width, with a drop
 *  at the very end. */
const DRIP = { from: 0.6, to: 0.92, thin: 0.2, drop: 0.34 } as const;
const dripping = (k: number) => {
  const run = ease(k, DRIP.from, DRIP.to);
  return (
    1 -
    (1 - DRIP.thin) * run +
    DRIP.drop * Math.exp(-(((k - 0.985) / 0.022) ** 2))
  );
};
/** So much thicker an arm is where it comes out. */
const ROOT = 1.1;
interface Joint {
  x: number;
  y: number;
  half: number;
  side: readonly number[];
}
/** Square to a way, one unit long. */
const across = ([x, y]: readonly number[]) => {
  const long = Math.hypot(x, y);
  return [-y / long, x / long];
};
/** So much of its way it needs to turn from the edge it came over. */
const EDGE_TURNS = 0.3;
/** Bent softly through all its places, thicker and thinner on the way. */
function wanders({ through, until = 1, alongEdge }: Wandering): Joint[] {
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
    const k = (until * i) / STEPS,
      /** (Round and a little thicker where it is still coming.) */
      tip = until < 1 ? Math.sqrt(1 - (i / STEPS) ** 24) * 1.1 : 1,
      slope = ([0, 1] as const).map(
        (nth) =>
          between(Math.min(1, k + 0.01), nth) -
          between(Math.max(0, k - 0.01), nth),
      ),
      own = across(slope),
      turned = alongEdge ? ease(k, 0, EDGE_TURNS) : 1;
    return {
      ...{ x: between(k, 0), y: between(k, 1), half: between(k, 2) * tip },
      side: across([mix(0, own[1], turned), -mix(-1, own[0], turned)]),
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
          ? (1 + ROOT * Math.exp(-k * 14)) *
            (1 + 0.1 * Math.sin(k * 31 + seed * 3) + 0.07 * Math.sin(k * 67)) *
            (goesOn ? 1 : dripping(k))
          : 1 + 0.14 * Math.sin(k * 23 + seed * 3)),
      side,
    };
  });
  return spine;
}
/** One trail: flat, wet, ragged along both edges, dragged out dry at its end,
 *  with a thin gloss; bare rings where suckers sat. */
function trail(c: Pen, way: Way | Wandering, rings = true) {
  const found = "through" in way,
    spine = found ? wanders(way) : spineOf(way),
    arm = found ? undefined : way.arm,
    thick = spine[0].half,
    luck = rng(Math.round(way.seed * 97) + 7),
    // (One that is still coming has no edge of its own yet: it would crawl.)
    rough = found ? (way.until ? 0 : 0.05) : arm ? 0.12 : 0.28,
    ragged = () => 1 + rough * (luck() - 0.5),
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
  c.lineJoin = "round";
  c.fillStyle = c.strokeStyle = INK_LOOK.body;
  c.lineWidth = 0.8;
  c.fill(body);
  c.stroke(body);
  if (arm) {
    // (By itself: in one outline with the rest it would cut a hole.)
    const { x, y, half } = spine[spine.length - 1];
    c.beginPath();
    c.arc(x, y, half, 0, 7);
    c.fill();
  }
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
 *  skirting stops it, and winds over the floor: seen from the bench's end, low
 *  along the floor, only wide bends and an uneven width show as such. */
/** How deep the cupboards' top is, in cm, and their height with it. */
const SHELF_LONG = (CABINETS.deep + SHELF.over) * CM,
  SHELF_UP = CABINETS.tall + SHELF.tall;
const OVER_THE_SHELF: readonly Through[] = [
    [0, -1, 4.6],
    [0.3, SHELF_LONG * 0.5, 4.9],
    // (As wide as the next flat's slanting start is along the edge.)
    [1.6, SHELF_LONG + 1, 6.2],
  ],
  DOWN_THE_CUPBOARD: readonly Through[] = [
    [0, -2, 4.6],
    [9, 18, 6.4],
    [2, 38, 3.4],
    [-20, 54, 3],
    [-26, 74, 6.6],
    [-12, 94, 4],
    [-20, 112, 3.6],
    [-46, 126, 5.6],
    [-54, 141, 7.4],
  ],
  OVER_THE_FLOOR: readonly Through[] = [
    [-54, -3, 7.4],
    [-60, 10, 13],
    [-42, 28, 10],
    [-10, 44, 6],
    [14, 62, 10],
    [6, 80, 7.5],
    [-18, 96, 8],
    [-14, 112, 4],
    [0, 124, 0.6],
  ],
  /** Or, where nobody shall stand before it: only along the cupboards' foot.
   *  (Seen from the bench's end its length is short and its width is not: it
   *  thins out over most of its way.) */
  ALONG_THE_FOOT: readonly Through[] = [
    // (It comes from under the cupboards' ink straight, as wide as that is.)
    [-54, 5, 7.4],
    [-42, 8, 3.3],
    [-26, 9, 3],
    [-12, 9.3, 2.5],
    [3, 9.6, 1.9],
    [22, 10, 1.1],
    [42, 12, 0.1],
  ],
  /** Its last places when its tip has curled out from the wall. */
  CURLED: readonly Through[] = [
    [21, 13, 1.4],
    [33, 20.5, 0.5],
  ],
  /** Along the cupboards' foot, its tip so far out from it, 0 to 1. */
  alongTheFoot = (curls: number): readonly Through[] => {
    const stays = ALONG_THE_FOOT.length - CURLED.length;
    return ALONG_THE_FOOT.map((at, i) => {
      const to = CURLED[i - stays] ?? at;
      return [0, 1, 2].map((nth) =>
        mix(at[nth], to[nth], curls),
      ) as unknown as Through;
    });
  },
  UNDER_THE_BOX: readonly Through[] = [
    [0, -2, 4.4],
    [15, 26, 8],
    [-2, 54, 4.6],
    [-15, 80, 8.4],
    [0, 107, 5],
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
    arm: true,
  }));
  const onTheWall = (draw: (c: Pen) => void): Surface => ({
    art: painted((right - left) * CM, ROOM.tall * CM, WALL.dense, draw),
    corners: facingUs(WALL.x, WALL_Y + LAID, [0, ROOM.tall]),
  });
  /** Where they come out: wet, along the seam of wall and ceiling. */
  const roots = [...INK_DOWN_THE_WALL.map(([from]) => from), at + 0.06];
  const wall = onTheWall((c) => {
    stain(c, roots.map(x), 2.2);
    for (const way of ways) trail(c, way);
    trail(c, {
      ...{ from: [x(at) + 6, -4], to: [x(at), down(CABINETS.tall)] },
      ...{ wide: [7.5, 4.6], winds: 6, seed: 4.4 },
      ...{ goesOn: true, arm: true },
    });
  });
  /** The same trail over one more of the room's flats, `long` cm of it: its
   *  places are told from where it came in. */
  const goesOver = (long: number, way: Wandering) =>
    painted(OVER.wide * CM, long, 6, (c) => {
      c.translate(OVER.left * CM, 0);
      trail(c, way, !way.bare);
    });
  const xs = [at - OVER.left, at - OVER.left + OVER.wide] as const,
    front = WALL_Y + CABINETS.deep;
  /** Where it comes over the edge: one line for both flats, without a gap. */
  const EDGE_Y = front + SHELF.over + 0.005;
  /** What it goes over from the wall on: each flat's painting and place. */
  const flats = {
    shelf: {
      ...{ long: SHELF_LONG },
      way: {
        ...{ through: OVER_THE_SHELF, seed: 4, goesOn: true, bare: true },
      },
      corners: lying(xs, [WALL_Y, EDGE_Y], SHELF_UP + LAID),
    },
    cupboards: {
      ...{ long: SHELF_UP * CM },
      way: {
        ...{ through: DOWN_THE_CUPBOARD, seed: 1, goesOn: true },
      },
      corners: facingUs(xs, EDGE_Y, [0, SHELF_UP + LAID]),
    },
    // (Thin toward the bench's back edge, and up over it.)
    floor: {
      ...{ long: (BENCH.back - front) * CM },
      way: {
        ...{ through: OVER_THE_FLOOR, seed: 2, goesOn: true },
      },
      corners: lying(xs, [front, BENCH.back], LAID),
    },
    // (In under the box.)
    bench: {
      ...{ long: (ends - BENCH.back) * CM },
      way: { ...{ through: UNDER_THE_BOX, seed: 3, goesOn: true } },
      corners: lying(xs, [BENCH.back, ends], BENCH.tall + LAID),
    },
  } as const satisfies Record<string, Flat>;
  const laid = ({ long, way, corners }: Flat): Surface => ({
    ...{ art: goesOver(long, way), corners },
  });
  const onTheRoom: Pick<Covers, "ceiling" | "wall"> = {
    ceiling: [
      {
        art: painted((right - left) * CM, SOAKED * CM, WALL.dense, (c) =>
          stain(c, roots.map(x), 3.2),
        ),
        corners: lying(WALL.x, [WALL_Y, WALL_Y + SOAKED], ROOM.tall - LAID),
      },
    ],
    wall: [wall],
  };
  const whole = {
    // (There from the first: the wall's trail ends on it.)
    shelf: laid(flats.shelf),
    cupboards: laid(flats.cupboards),
    floor: laid(flats.floor),
    bench: laid(flats.bench),
  };
  const trails: Covers = {
    ...onTheRoom,
    ...{
      cupboards: [
        whole.shelf,
        whole.cupboards,
        inkShoulder(at, WALL_Y, EDGE_Y),
      ],
      floor: [whole.floor],
    },
    bench: [whole.bench],
  };
  /** Down the cupboards, and no farther from them than their foot. */
  const atTheFoot = (curls = 0): Covers => ({
    ...{ ...onTheRoom, cupboards: trails.cupboards },
    floor: [
      {
        ...laid({
          ...{
            long: 40,
            way: {
              through: alongTheFoot(curls),
              seed: 2,
              goesOn: true,
              alongEdge: true,
            },
          },
          corners: lying(xs, [front, front + 0.4], LAID),
        }),
        moves: true,
      },
    ],
  });
  /** When it is on each flat, of the way it still has. */
  const COMES = {
    ...{ cupboards: [0, 0.62], floor: [0.62, 0.74], bench: [0.74, 1] },
  } as const;
  /** Only so far yet, 0 to 1: painted anew for each picture. */
  const running = (far: number): Covers => {
    const on = (flat: keyof typeof COMES): Surface[] => {
      const [from, to] = COMES[flat],
        until = clamp((far - from) / (to - from)),
        { long, way, corners } = flats[flat];
      if (until <= 0.02) return [];
      if (until === 1) return [whole[flat]];
      const { through, seed } = way;
      return [
        {
          art: goesOver(long, { through, seed, goesOn: true, until }),
          ...{ corners, moves: true },
        },
      ];
    };
    return {
      ...onTheRoom,
      ...{
        cupboards: [whole.shelf, ...on("cupboards")],
        floor: on("floor"),
        bench: on("bench"),
      },
    };
  };
  /** Only the first so many of them, before anybody has seen any; `down` of
   *  the way they come. */
  const first = [1, 2].map((count) =>
    onTheWall((c) => {
      for (const way of ways.slice(0, count)) trail(c, way);
    }),
  );
  return {
    ...{ trails, atTheFoot, running },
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
/** The whole way of the one that comes to the box, flat after flat: what each
 *  goes through. For the test that no flat between two is left bare. */
export const WAY_TO_THE_BOX = {
  shelf: OVER_THE_SHELF,
  cupboards: DOWN_THE_CUPBOARD,
  floor: OVER_THE_FLOOR,
} as const;
export const paintInk = () => ({ ...paintTrails(), smear: paintSmear() });
export type Ink = ReturnType<typeof paintInk>;
