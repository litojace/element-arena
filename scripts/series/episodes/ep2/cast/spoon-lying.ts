/**
 * Cindrake's spoon at rest on a table or a floor, its length along the
 * picture. It lies as a real one does, on two points: the round belly of its
 * bowl and the end of its handle. The neck between them stands highest, and
 * whoever looks from so low sees its bowl aslant: an ellipse, and under it the
 * belly. All of it is worked out in cm from the handle's end and the ground,
 * then seen from where the lens is.
 */
import { mix } from "../../../engine/time";
import type { Lens, Place } from "../kitchen/lens";
import type { InRoom } from "../kitchen/room";
import {
  CM,
  lying,
  painted,
  standing,
  type Surface,
} from "../kitchen/surfaces";

/** As long and as wide as in spoon.ts: to the neck, and to the bowl's tip. */
const NECK = 24.5,
  LONG = 46.5,
  WIDE = 6.9,
  /** Where along the bowl it is widest, and stands on its belly. */
  FULL = 0.62;
/** So high over the ground: the neck, the bowl's rim at its tip, the middle of
 *  the handle's end. */
const HIGH = { neck: 4.9, tip: 4.3, end: 1.9 } as const,
  HANDLE = 1.6,
  KNOB = { long: 1.9, half: 2.1 } as const;
const WOOD = {
  ...{ handle: "#c98d52", rim: "#dba468", belly: "#b87b44" },
  ...{ hollow: "#a86c38", light: "#f0c48c", line: "#4a2114" },
} as const;
const DENSE = 10,
  ROOM = 8;

/** A place across the bowl, `u` from its neck, where it comes to a point on
 *  the handle, to its tip. */
function across(u: number) {
  const past = (u - FULL) / (1 - FULL),
    before = Math.max(0, 1 - u / FULL),
    round = Math.sqrt(Math.max(0, 1 - Math.max(0, past) ** 2)),
    rim = mix(HIGH.neck, HIGH.tip, u);
  return {
    along: mix(NECK, LONG, u),
    half:
      u > FULL ? WIDE * round : WIDE * Math.cos((before * Math.PI) / 2) ** 1.2,
    rim,
    /** From its rim down to its belly. */
    deep: rim * (u > FULL ? round : 1 - before ** 1.7),
  };
}
const BOWL = Array.from({ length: 41 }, (_, i) => across(i / 40));

/** Its bowl and its handle, for who looks so steeply down on it (`slant`: so
 *  much lower in the picture is what is one nearer). The handle's end is at
 *  (0, 0), its bowl to the right. */
function drawLying(c: CanvasRenderingContext2D, slant: number) {
  const far = BOWL.map(({ along, half, rim }) => [along, -rim - half * slant]),
    near = BOWL.map(({ along, half, rim }) => [along, -rim + half * slant]),
    under = BOWL.map(({ along, half, rim, deep }) => [
      along,
      -rim + Math.hypot(half * slant, deep),
    ]);
  const closed = (points: number[][]) => {
    const path = new Path2D();
    points.forEach(([x, y], i) => path[i ? "lineTo" : "moveTo"](x, y));
    path.closePath();
    return path;
  };
  const bowl = closed([...far, ...under.toReversed()]),
    inks = (path: Path2D, fill: string) => {
      c.fillStyle = fill;
      c.fill(path);
      c.stroke(path);
    };
  c.lineJoin = c.lineCap = "round";
  c.strokeStyle = WOOD.line;
  c.lineWidth = 0.95;

  // The handle, down from the neck to its end.
  const [from, to] = [-HIGH.end, -HIGH.neck],
    neck = NECK + 3;
  inks(
    closed([
      [KNOB.long, from - HANDLE],
      [neck, to - HANDLE],
      [neck, to + HANDLE],
      [KNOB.long, from + HANDLE],
    ]),
    WOOD.handle,
  );
  const knob = new Path2D();
  knob.ellipse(KNOB.long, from, KNOB.long, KNOB.half, 0, 0, 2 * Math.PI);
  inks(knob, WOOD.handle);

  inks(bowl, WOOD.belly);
  // Its rim, a band all round what it is hollowed out from.
  c.fillStyle = WOOD.rim;
  c.fill(closed([...far, ...near.toReversed()]));
  c.save();
  c.lineWidth = 0.5;
  c.beginPath();
  near.slice(3, -1).forEach(([x, y]) => c.lineTo(x, y));
  c.stroke();
  c.restore();
  const middle = NECK + (LONG - NECK) * 0.56,
    inside = (points: number[][]) =>
      points.map(([x, y], i) => [
        middle + (x - middle) * 0.78,
        -BOWL[i].rim + (y + BOWL[i].rim) * 0.74,
      ]),
    hollow = closed([...inside(far), ...inside(near).toReversed()]);
  c.fillStyle = WOOD.hollow;
  c.fill(hollow);
  // (The lamp reaches its near inner side.)
  c.save();
  c.clip(hollow);
  c.fillStyle = WOOD.handle;
  c.beginPath();
  c.ellipse(
    ...([middle + 2, -HIGH.tip + WIDE * slant * 0.95] as const),
    ...([(LONG - NECK) * 0.36, WIDE * slant * 0.6] as const),
    ...([0, 0, 2 * Math.PI] as const),
  );
  c.fill();
  c.restore();

  // Light along the handle's back, shade under it.
  const along = (off: number, color: string, wide: number, ends: number) => {
    c.strokeStyle = color;
    c.lineWidth = wide;
    c.beginPath();
    c.moveTo(KNOB.long + 3, from + off - 0.3);
    c.lineTo(ends, to + off + 0.2);
    c.stroke();
  };
  along(-0.6, WOOD.light, 0.75, NECK - 2);
  along(0.85, "#9c6433", 0.8, NECK);
}

/** Dark where it touches: under its belly and the end of its handle; soft and
 *  pale under what stands clear of the ground between them. */
function shadowOf(lens: Lens, at: Place, ground: number, to: 1 | -1): Surface {
  const [wide, deep] = [LONG + 2 * ROOM, 2 * (WIDE + ROOM)],
    lifted = Math.min(1, ((at.up - ground) * CM) / 12),
    looksAtWall = lens.looks === "wall",
    art = painted(
      looksAtWall ? wide : deep,
      looksAtWall ? deep : wide,
      4,
      (c) => {
        // (The painting's x is the room's: along the picture if one looks at
        // the wall, toward us if one looks along the bench.)
        if (looksAtWall) {
          c.translate(wide / 2, deep / 2);
          c.scale(to, 1);
        } else {
          c.translate(deep / 2, wide / 2);
          c.transform(0, -to, 1, 0, 0, 0);
        }
        c.translate(-LONG / 2, 0);
        const spot = (
          [x, long, half]: readonly [number, number, number],
          dark: number,
          soft: number,
        ) => {
          c.filter = `blur(${(soft + 3 * lifted) * 4}px)`;
          c.fillStyle = `rgba(44,20,16,${dark * (1 - 0.6 * lifted)})`;
          c.beginPath();
          c.ellipse(x, 1, long, half, 0, 0, 2 * Math.PI);
          c.fill();
        };
        const belly = mix(NECK, LONG, FULL);
        spot([LONG / 2, LONG / 2 - 1, 1.8], 0.24, 1.6);
        spot([belly, 9.5, 5.4], 0.34, 1.4);
        spot([belly, 6, 3.2], 0.55, 0.7);
        spot([2.4, 3, 1.9], 0.6, 0.5);
      },
    );
  const [x, y] = looksAtWall ? [wide, deep] : [deep, wide];
  return {
    art,
    corners: lying(
      [at.x - x / 2 / CM, at.x + x / 2 / CM],
      [at.y - y / 2 / CM, at.y + y / 2 / CM],
      ground + 0.002,
    ),
  };
}

export type SpoonLying = typeof spoonLying;
/** Its middle at `at`, `at.up` that of the ground its two points are on (more
 *  while it still hops), its bowl to the picture's right (1) or left (-1). */
export function spoonLying(
  at: Place,
  ground: number,
  to: 1 | -1,
  /** Rocked in the picture, in degrees. */
  rocks = 0,
): InRoom {
  const [wide, tall] = [LONG + 2 * ROOM, 2 * (WIDE + ROOM)];
  return {
    ...{ at, shadow: [0, 0], lights: [] },
    throws: (lens) => shadowOf(lens, at, ground, to),
    surfaces(lens) {
      const { eye } = lens,
        away = lens.looks === "wall" ? eye.y - at.y : eye.x - at.x,
        canvas = painted(wide, tall, DENSE, (c) => {
          c.translate(wide / 2, tall / 2);
          c.rotate((rocks * Math.PI) / 180);
          c.scale(to, 1);
          c.translate(-LONG / 2, 0);
          drawLying(c, (eye.up - at.up) / Math.abs(away));
        });
      return [
        standing(
          lens,
          { canvas, x: -wide / 2, y: -tall / 2, w: wide, h: tall },
          at,
        ),
      ];
    },
  };
}
