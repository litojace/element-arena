/**
 * After the sack has burst: flour on the floor and the bench like fresh snow,
 * the hollow where a chestnut lay in it, and a line of tiny prints from there.
 */
import {
  fbm,
  texture,
} from "../../../../../apps/client/src/lobby-dens/paint-kit";
import { BENCH, CABINETS, WALL_Y, type Spot } from "../kitchen-map";
import { FLOUR_LYING } from "./flour";
import type { Pen } from "./materials";
import { CM, facingUs, lying, painted, type Surface } from "./surfaces";

/** How much of the floor it covers, and pixels a cm. */
const FLOOR = { x: [-3.6, 12], y: [-1.3, 7], dense: 1.4 } as const,
  TOP = { dense: 2 } as const;
/** It thins out toward its far ends over so many cm. */
const THINS = 120;
/** How far apart its mounds are, in cm: big and soft, or they read as waves. */
const MOUNDS = { wide: 74, deep: 96 } as const;
/** A slope is looked at over so many cm, and how much of a shade it makes. */
const SLOPE = { over: 9, shade: 2.1 } as const;
const [LIT, SHADED] = [
  [255, 255, 255],
  [212, 210, 226],
] as const;

function snow(c: Pen, w: number, h: number, seed: number, thins: number) {
  const high = (x: number, y: number) =>
    fbm(x / MOUNDS.wide, y / MOUNDS.deep, seed, 2);
  texture(c, 0, 0, w, h, 1, (x, y) => {
    const here = high(x, y),
      // Lit from above and behind: what falls away toward us is in shade.
      falls = (here - high(x - SLOPE.over * 0.4, y + SLOPE.over)) * SLOPE.shade,
      shade = Math.min(1, Math.max(0, 0.16 + falls)),
      grain = (fbm(x * 1.7, y * 1.7, seed + 9, 1) - 0.5) * 5,
      rag = fbm(x / 26, y / 26, seed + 4, 3),
      edge = thins ? Math.min(1, Math.min(x, w - x) / thins) : 1,
      covers = Math.min(1, Math.max(0, (edge * 1.9 - rag) * 3.2));
    return [
      ...(LIT.map(
        (v, ch) => v + (SHADED[ch] - v) * shade + grain,
      ) as unknown as readonly [number, number, number]),
      covers * 252,
    ];
  });
}

/** Not quite to the marble's ends and back: its rim shows, in cm. */
const RIM = { bare: 1.6, soft: 1.2 } as const;
function baresRim(c: Pen, w: number, h: number) {
  c.save();
  c.globalCompositeOperation = "destination-out";
  for (const [x, y, wide, high] of [
    [0, 0, 1, h],
    [w, 0, -1, h],
    [0, 0, w, 1],
  ]) {
    const lies = wide === w,
      way = lies ? 1 : wide,
      far = way * (RIM.bare + RIM.soft),
      g = lies
        ? c.createLinearGradient(0, 0, 0, far)
        : c.createLinearGradient(x, 0, x + far, 0);
    g.addColorStop(0, "#000");
    g.addColorStop(RIM.bare / (RIM.bare + RIM.soft), "#000");
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.fillRect(x, y, lies ? w : far, lies ? far : high);
  }
  c.restore();
}

/** Swept up against what stands in its way: its top a soft row of humps, so
 *  high at most, in cm; `long` cm of it; `under` so much shade, 0 to 1. */
function heap(long: number, high: number, seed: number, under: number) {
  const ROOM = 4;
  const top = (x: number) =>
    ROOM +
    high *
      (1 -
        (0.25 + 0.75 * fbm(x / 34, 0.5, seed, 2)) *
          Math.min(1, x / 40, (long - x) / 40));
  return painted(long, high + ROOM, 3, (c) => {
    const shape = new Path2D(`M0 ${high + ROOM}`);
    for (let x = 0; x <= long; x += 2) shape.lineTo(x, top(x));
    shape.lineTo(long, high + ROOM);
    shape.closePath();
    const g = c.createLinearGradient(0, ROOM, 0, high + ROOM);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.55, "#f3f2f8");
    g.addColorStop(1, "#c9c5da");
    c.fillStyle = g;
    c.fill(shape);
    // (In the shade of what juts out over it.)
    const shade = c.createLinearGradient(0, 0, 0, high + ROOM);
    shade.addColorStop(0, `rgba(96,78,116,${under})`);
    shade.addColorStop(1, `rgba(96,78,116,${under * 0.25})`);
    c.fillStyle = shade;
    c.fill(shape);
    // (A soft line where it lies against the wood behind it.)
    c.save();
    c.clip(shape);
    c.strokeStyle = "rgba(255,255,255,.9)";
    c.lineWidth = 2;
    c.stroke(shape);
    c.restore();
  });
}

/** Pressed into it: the dent's half width, and a print's, in cm. */
const DENT = 5.4,
  PRINT = { long: 4.4, wide: 3.6, apart: 2.2, step: 8.4 } as const;
/** Round the prints, in cm, and pixels a cm. */
const PATCH = { room: 14, dense: 14 } as const;
/** Seen lying: a hollow, dark under its near rim's far side, lit on the near. */
export function hollow(c: Pen, shape: Path2D, deep: number) {
  c.save();
  c.translate(0, deep * 0.55);
  c.strokeStyle = "rgba(255,255,253,.95)";
  c.lineWidth = deep * 0.7;
  c.stroke(shape);
  c.restore();
  c.fillStyle = "#978ea8";
  c.fill(shape);
  c.save();
  c.clip(shape);
  c.translate(0, -deep * 0.3);
  c.strokeStyle = "rgba(84,70,100,.8)";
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
    ...{ art, spared: FLOUR_LYING, trace: "the nut's dent and the prints" },
    corners: lying(
      [left / CM, (left + wide) / CM],
      [back / CM, (back + high) / CM],
      0.001,
    ),
  };
}

/** What two heels plow: how far apart, how wide, in cm; and pixels a cm. */
const TRACKS = { apart: 16, wide: 8, room: 6, dense: 6 } as const;
/** Along the bench, or on the floor, where somebody was dragged from `x0` to
 *  `x1`. */
function paintTracks(
  [x0, x1]: readonly [number, number],
  y: number,
  up: number = BENCH.tall,
): Surface {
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
        hollow(c, track, 1.7);
      }
    }),
    ...{ spared: FLOUR_LYING, trace: "where Voltkit was dragged" },
    corners: lying(
      [Math.min(x0, x1), Math.max(x0, x1)],
      [y - deep / CM / 2, y + deep / CM / 2],
      up + 0.001,
    ),
  };
}

const CUPBOARDS_Y = WALL_Y + CABINETS.deep,
  cabinetsEnd = CABINETS.left + CABINETS.count * CABINETS.wide;
/** Heaped `high` cm against something that faces us at depth `y`. */
const againstIt = (
  xs: readonly [number, number],
  y: number,
  high: number,
  seed: number,
  under: number,
): Surface => {
  const art = heap((xs[1] - xs[0]) * CM, high, seed, under);
  return {
    ...{ art, spared: FLOUR_LYING },
    corners: facingUs(xs, y + 0.02, [0, (high + 4) / CM]),
  };
};

/** The same marks are in many pictures: each is painted once. */
function onceEach<Asked extends unknown[]>(paint: (...of: Asked) => Surface) {
  const done = new Map<string, Surface>();
  return (...of: Asked) => {
    const key = JSON.stringify(of),
      it = done.get(key) ?? paint(...of);
    done.set(key, it);
    return it;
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
      ...{ corners: lying(FLOOR.x, FLOOR.y, 0), spared: FLOUR_LYING },
    } satisfies Surface,
    bench: {
      art: painted(long, top, TOP.dense, (c) => {
        snow(c, long, top, 31, 0);
        baresRim(c, long, top);
      }),
      corners: lying(
        [BENCH.left, BENCH.right],
        [BENCH.back, BENCH.front],
        BENCH.tall,
      ),
      spared: FLOUR_LYING,
    } satisfies Surface,
    /** Along the cupboards' foot, and before the bench's. */
    atTheWall: againstIt(
      [CABINETS.left, cabinetsEnd],
      CUPBOARDS_Y,
      17,
      3,
      0.14,
    ),
    atTheBench: againstIt(
      [BENCH.left + 0.5, BENCH.right],
      BENCH.front,
      13,
      12,
      0.42,
    ),
    ...{ prints: onceEach(paintPrints), tracks: onceEach(paintTracks) },
  };
}
export type FallenFlour = ReturnType<typeof paintFallenFlour>;
