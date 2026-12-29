/**
 * After the sack has burst: flour on the floor and the bench like fresh snow,
 * the hollow where a chestnut lay in it, and a line of tiny prints from there.
 */
import {
  fbm,
  texture,
} from "../../../../../apps/client/src/lobby-dens/paint-kit";
import { BENCH, type Spot } from "../kitchen-map";
import type { Pen } from "./materials";
import { CM, lying, painted, type Surface } from "./surfaces";

/** How much of the floor it covers, and pixels a cm. */
const FLOOR = { x: [-3, 7.5], y: [-1.3, 5.5], dense: 1.4 } as const,
  TOP = { dense: 2 } as const;
/** It thins out toward its far ends over so many cm. */
const THINS = 110;

function snow(c: Pen, w: number, h: number, seed: number, thins: number) {
  const deep = (x: number, y: number) =>
    fbm(x / 34, y / 15, seed, 3) + 0.35 * fbm(x / 9, y / 5, seed + 5, 2);
  texture(c, 0, 0, w, h, 1, (x, y) => {
    const here = deep(x, y),
      // Lit from above: the slopes toward us lie in their own shade.
      slope = Math.max(-1, Math.min(1, (here - deep(x, y - 1.6)) * 7)),
      edge = thins ? Math.min(1, Math.min(x, w - x) / thins) : 1,
      covers = Math.min(1, 0.5 + Math.max(0, (here - 0.2) * 3.4)) * edge;
    return [
      ...([244 - 13 * slope, 239 - 15 * slope, 236 - 10 * slope] as const),
      covers * 251,
    ];
  });
}

/** Pressed into it: the dent's half width, and a print's, in cm. */
const DENT = 5,
  PRINT = { long: 3.7, wide: 3, apart: 1.9, step: 7.6 } as const;
/** Round the prints, in cm, and pixels a cm. */
const PATCH = { room: 14, dense: 14 } as const;
/** Seen lying: a hollow, dark under its near rim's far side, lit on the near. */
function hollow(c: Pen, shape: Path2D, deep: number) {
  c.save();
  c.translate(0, deep * 0.55);
  c.strokeStyle = "rgba(255,255,253,.95)";
  c.lineWidth = deep * 0.7;
  c.stroke(shape);
  c.restore();
  c.fillStyle = "#b9a5a2";
  c.fill(shape);
  c.save();
  c.clip(shape);
  c.translate(0, -deep * 0.3);
  c.strokeStyle = "rgba(104,80,88,.75)";
  c.lineWidth = deep;
  c.stroke(shape);
  c.restore();
}
/** A plain round little sole, going up the page: a bit wider in front. */
function printShape() {
  const { long, wide } = PRINT;
  return new Path2D(
    `M0 ${-long / 2}C${wide * 0.72} ${-long / 2} ${wide * 0.6} ${long / 2} 0 ${long / 2}C${-wide * 0.6} ${long / 2} ${-wide * 0.72} ${-long / 2} 0 ${-long / 2}Z`,
  );
}
/** From the dent at `from` straight to `to`, where the last one is. */
function paintPrints(from: Spot, to: Spot): Surface {
  const { room, dense } = PATCH,
    left = Math.min(from.x, to.x) * CM - room,
    back = Math.min(from.y, to.y) * CM - room,
    wide = Math.abs(to.x - from.x) * CM + 2 * room,
    high = Math.abs(to.y - from.y) * CM + 2 * room;
  const on = ({ x, y }: Spot) => ({ x: x * CM - left, y: y * CM - back }),
    start = on(from),
    end = on(to),
    far = Math.hypot(end.x - start.x, end.y - start.y),
    way = Math.atan2(end.y - start.y, end.x - start.x),
    steps = Math.round((far - DENT) / PRINT.step);
  const art = painted(wide, high, dense, (c) => {
    c.lineJoin = "round";
    const dent = new Path2D();
    dent.ellipse(0, 0, DENT, DENT * 0.92, 0, 0, 7);
    c.save();
    c.translate(start.x, start.y);
    hollow(c, dent, 1.6);
    c.restore();
    const shape = printShape();
    for (let i = 1; i <= steps; i++) {
      const k = (DENT + (far - DENT) * (i / steps)) / far,
        side = i % 2 ? 1 : -1;
      c.save();
      c.translate(
        start.x + (end.x - start.x) * k - Math.sin(way) * side * PRINT.apart,
        start.y + (end.y - start.y) * k + Math.cos(way) * side * PRINT.apart,
      );
      c.rotate(way + Math.PI / 2);
      hollow(c, shape, 0.55);
      c.restore();
    }
  });
  return {
    art,
    corners: lying(
      [left / CM, (left + wide) / CM],
      [back / CM, (back + high) / CM],
      0.001,
    ),
  };
}

/** What two heels plow: how far apart, how wide, in cm; and pixels a cm. */
const TRACKS = { apart: 13, wide: 5, room: 6, dense: 6 } as const;
/** Along the bench, where somebody was dragged from `x0` to `x1`. */
function paintTracks([x0, x1]: readonly [number, number], y: number): Surface {
  const { apart, wide, room, dense } = TRACKS,
    long = Math.abs(x1 - x0) * CM,
    deep = apart + wide + 2 * room;
  return {
    art: painted(long, deep, dense, (c) => {
      c.lineCap = "round";
      for (const at of [0, apart]) {
        const middle = room + wide / 2 + at,
          track = new Path2D();
        track.roundRect(1, middle - wide / 2, long - 2, wide, wide / 2);
        // (Plowed up: a low heap along both sides.)
        c.strokeStyle = "rgba(255,255,253,.95)";
        c.lineWidth = 3;
        c.stroke(track);
        hollow(c, track, 1);
      }
    }),
    corners: lying(
      [Math.min(x0, x1), Math.max(x0, x1)],
      [y - deep / CM / 2, y + deep / CM / 2],
      BENCH.tall + 0.001,
    ),
  };
}

export function paintFallenFlour() {
  const [left, right] = FLOOR.x,
    [back, front] = FLOOR.y,
    wide = (right - left) * CM,
    deep = (front - back) * CM,
    long = (BENCH.right - BENCH.left) * CM,
    top = (BENCH.front - BENCH.back) * CM;
  return {
    floor: {
      art: painted(wide, deep, FLOOR.dense, (c) =>
        snow(c, wide, deep, 7, THINS),
      ),
      corners: lying(FLOOR.x, FLOOR.y, 0),
    } satisfies Surface,
    bench: {
      art: painted(long, top, TOP.dense, (c) => snow(c, long, top, 31, 0)),
      corners: lying(
        [BENCH.left, BENCH.right],
        [BENCH.back, BENCH.front],
        BENCH.tall,
      ),
    } satisfies Surface,
    ...{ prints: paintPrints, tracks: paintTracks },
  };
}
export type FallenFlour = ReturnType<typeof paintFallenFlour>;
