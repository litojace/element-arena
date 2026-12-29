/**
 * Where things lie on the finale's trail (docs/story-trail.md): the night
 * road, the tunnel under the mound Pangrove dug into (rim.ts) and the hall
 * under the Coliseum, in the trail's painting units. The Roots' comic painters
 * (story/comic/scenery/paint/roots-*.ts) work in the hall's own frame, lit
 * from its one light: `inTunnel` and `inHall` lay that frame on the trail,
 * its light by the stop that has one, so all of them light the right way.
 */
import { FRAME } from "../../../../comic/scenery/vale-frame";
import { wallFoot } from "../../../../comic/scenery/roots-frame";
import {
  clamp01,
  mix,
  type Ctx,
  type RGB,
} from "../../../../comic/scenery/paint/brush";
import { lit } from "../../../../comic/scenery/paint/roots-light";
import { TRAIL_GAP, TRAIL_PAD } from "../../trail-layout";
import { TRAIL_H } from "../trail-frame";

/** Where stop `i` is, across. */
export const stopX = (i: number) => (TRAIL_PAD + i * TRAIL_GAP) * TRAIL_H;

/** Units of the trail to one of the hall's, and how far up it is moved. */
const SCALE = 0.8,
  UP = 87;

/** The hall's frame laid on the trail with its middle at `mid`. */
interface Room {
  mid: number;
  up: number;
}
/** The tunnel's end round "Down", lower as it is dug, and the hall round
 *  "First Tussle". */
const TUNNEL: Room = { mid: stopX(2), up: UP - 38 };
const HALL_ROOM: Room = { mid: stopX(5), up: UP };

/** A place on the trail in a room's own frame. */
export const fromTrail = (room: Room, x: number, y: number) =>
  [(x - room.mid) / SCALE + FRAME.w / 2, (y + room.up) / SCALE] as const;

const inRoom = (room: Room) => (c: Ctx, paint: (c: Ctx) => void) => {
  c.save();
  c.translate(room.mid - (FRAME.w / 2) * SCALE, -room.up);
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
/** A place on the trail in the hall's own frame, and back. */
export const toHall = (x: number, y: number) => fromTrail(HALL_ROOM, x, y);
export const fromHall = (x: number, y: number) =>
  [
    (x - FRAME.w / 2) * SCALE + HALL_ROOM.mid,
    y * SCALE - HALL_ROOM.up,
  ] as const;
/** A length on the trail in the rooms' own units. */
export const inUnits = (long: number) => long / SCALE;

/** How much lower the tunnel's floor lies for each unit east: it goes down. */
export const FALLS = 0.09;
/** Where the tunnel's wall meets its floor, and the hall's, by trail x. */
const tunnelFoot = (x: number) =>
  wallFoot(FRAME.w / 2) * SCALE - TUNNEL.up + (x - TUNNEL.mid) * FALLS;
export const hallFoot = (x: number) =>
  wallFoot(fromTrail(HALL_ROOM, x, 0)[0]) * SCALE - HALL_ROOM.up;
/** How far past its mouth into the hall the tunnel's floor levels out. */
const LEVELS = 170;
export function footAt(x: number) {
  if (x < OPENS) return tunnelFoot(x);
  const t = clamp01((x - OPENS) / LEVELS);
  const step = tunnelFoot(OPENS) - hallFoot(OPENS);
  return hallFoot(x) + step * (1 - t * t * (3 - 2 * t));
}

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

/** The round paved floor two stops share: "Shh" on its west side, "The
 *  Octave" on its east. */
export const COURT = {
  x: (stopX(3) + stopX(4)) / 2,
  y: 606,
  rx: 440,
  ry: 126,
} as const;
/** How far out on it a place is: 0 its middle, 1 its rim. */
export const outOn = (x: number, y: number) =>
  Math.hypot((x - COURT.x) / COURT.rx, (y - COURT.y) / COURT.ry);
