/**
 * Where things lie on the finale's trail (docs/story-trail.md): the night
 * road, the bank Pangrove dug into, the tunnel under it and the hall under
 * the Coliseum, in the trail's painting units. The Roots' comic painters
 * (story/comic/scenery/paint/roots-*.ts) work in the hall's own frame, lit
 * from its one light: `inTunnel` and `inHall` lay that frame on the trail,
 * its light by the stop that has one, so all of them light the right way.
 */
import { FRAME } from "../../../../comic/scenery/vale-frame";
import { wallFoot } from "../../../../comic/scenery/roots-frame";
import {
  clamp01,
  fbm,
  mix,
  type Ctx,
  type RGB,
} from "../../../../comic/scenery/paint/brush";
import { lit } from "../../../../comic/scenery/paint/roots-light";
import { TRAIL_GAP, TRAIL_PAD } from "../../trail-layout";
import { SHOWN_H, TRAIL_H } from "../trail-frame";

/** Where stop `i` is, across. */
export const stopX = (i: number) => (TRAIL_PAD + i * TRAIL_GAP) * TRAIL_H;

/** Units of the trail to one of the hall's, and how far up it is moved. */
const SCALE = 0.8,
  UP = 87;

/** The hall's frame laid on the trail with its middle at `mid`. */
interface Room {
  mid: number;
}
/** The tunnel's end round "Down", the hall round "First Tussle". */
const TUNNEL: Room = { mid: stopX(2) };
const HALL_ROOM: Room = { mid: stopX(5) };

/** A place on the trail in a room's own frame. */
export const fromTrail = (room: Room, x: number, y: number) =>
  [(x - room.mid) / SCALE + FRAME.w / 2, (y + UP) / SCALE] as const;

const inRoom = (room: Room) => (c: Ctx, paint: (c: Ctx) => void) => {
  c.save();
  c.translate(room.mid - (FRAME.w / 2) * SCALE, -UP);
  c.scale(SCALE, SCALE);
  paint(c);
  c.restore();
};
/** Paint in the tunnel's frame, or the hall's. */
export const inTunnel = inRoom(TUNNEL);
export const inHall = inRoom(HALL_ROOM);

/** Where the tunnel opens into the hall: the way between two roots. */
export const OPENS = stopX(2) + 262;
/** Which of the two a place is in. */
export const roomAt = (x: number) => (x < OPENS ? TUNNEL : HALL_ROOM);
/** Paint something standing at trail (x, y) in its room's frame, there. */
export function standingAt(
  c: Ctx,
  x: number,
  y: number,
  paint: (c: Ctx, x: number, y: number) => void,
) {
  const room = roomAt(x);
  inRoom(room)(c, (own) => paint(own, ...fromTrail(room, x, y)));
}
/** A length on the trail in the rooms' own units. */
export const inUnits = (long: number) => long / SCALE;

/** Where the wall meets the floor, by trail x. */
export const footAt = (x: number) =>
  wallFoot(fromTrail(roomAt(x), x, 0)[0]) * SCALE - UP;

/** How far into the hall's light a place is, 0 in the tunnel to 1. */
const intoHall = (x: number) => clamp01((x - OPENS + 70) / 140);

/** `lit` (roots-light.ts) at a place on the trail: the two rooms' lights meet
 *  where one opens into the other. */
export function litAt(
  col: RGB,
  bright: RGB,
  deep: RGB,
  k: number,
  x: number,
  y: number,
): RGB {
  const by = (room: Room) =>
    lit(col, bright, deep, k, ...fromTrail(room, x, y));
  const t = intoHall(x);
  if (t <= 0) return by(TUNNEL);
  if (t >= 1) return by(HALL_ROOM);
  return mix(by(TUNNEL), by(HALL_ROOM), t);
}

/** The bank's turf from the picture's top to its foot: where the night road
 *  ends and the earth is cut open. */
const EDGE: readonly (readonly [x: number, y: number])[] = [
  [1434, -20],
  [1378, 60],
  [1318, 150],
  [1268, 250],
  [1242, 340],
  [1238, 430],
  [1248, 520],
  [1264, 620],
  [1278, 700],
  [1304, 800],
];
const EARTHY = 9;
/** Where the turf is at height y. */
export function edgeAt(y: number) {
  const i = Math.max(
    0,
    Math.min(EDGE.length - 2, EDGE.findIndex(([, ey]) => ey > y) - 1),
  );
  const [x0, y0] = EDGE[i],
    [x1, y1] = EDGE[i + 1];
  const t = clamp01((y - y0) / (y1 - y0));
  const smooth = t * t * (3 - 2 * t);
  const straight = x0 + (x1 - x0) * t;
  return (
    straight * 0.5 +
    (x0 + (x1 - x0) * smooth) * 0.5 +
    (fbm(y / 34, 5, 1301, 3) - 0.5) * EARTHY * 2
  );
}
/** The furthest left the earth reaches, and the furthest right the night. */
export const CUT = { from: 1220, to: 1440 } as const;

/** Everything under the turf: the clip of all that is underground. */
export function under(c: Ctx, width: number) {
  c.beginPath();
  c.moveTo(width, -20);
  for (let y = -20; y < FOOT; y += 6) c.lineTo(edgeAt(y), y);
  c.lineTo(edgeAt(FOOT), FOOT);
  c.lineTo(width, FOOT);
  c.closePath();
}

/** How far down the ground under the trail is painted: past the picture's
 *  foot, or the night shows through its last row. */
export const FOOT = SHOWN_H + 4;

/** The earth overhead: its lower edge from the mouth, over the tunnel, down
 *  where the tunnel ends, and up out of the picture over the hall. */
const ROOF: readonly (readonly [x: number, y: number])[] = [
  [1232, 470],
  [1262, 408],
  [1294, 300],
  [1352, 214],
  [1440, 170],
  [1560, 160],
  [1680, 178],
  [1748, 214],
  [1800, 206],
  [1850, 128],
  [1920, 48],
  [2010, -24],
];
/** Where the earth overhead ends, at trail x; above the picture past it. */
export function roofAt(x: number) {
  if (x >= ROOF[ROOF.length - 1][0]) return -40;
  const i = Math.max(0, ROOF.findIndex(([rx]) => rx > x) - 1);
  const p = (n: number) => ROOF[Math.max(0, Math.min(ROOF.length - 1, n))];
  const [a, b, d, e] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
  const t = clamp01((x - b[0]) / (d[0] - b[0]));
  const y =
    0.5 *
    (2 * b[1] +
      (d[1] - a[1]) * t +
      (2 * a[1] - 5 * b[1] + 4 * d[1] - e[1]) * t * t +
      (3 * b[1] - a[1] - 3 * d[1] + e[1]) * t * t * t);
  return y + (fbm(x / 44, 3, 1307, 3) - 0.5) * 22;
}
export const ROOF_ENDS = ROOF[ROOF.length - 1][0];

/** The round paved floor two stops share: "Shh" on its west side, "The
 *  Octave" on its east. */
export const COURT = {
  x: (stopX(3) + stopX(4)) / 2,
  y: 592,
  rx: 470,
  ry: 158,
} as const;
/** How far out on it a place is: 0 its middle, 1 its rim. */
export const outOn = (x: number, y: number) =>
  Math.hypot((x - COURT.x) / COURT.rx, (y - COURT.y) / COURT.ry);
