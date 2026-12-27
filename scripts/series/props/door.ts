/**
 * The front door as one solid thing: a box of planks turned about its hinge
 * and seen from the set's eye, with its knobs, its latch and its shadows. The
 * knobs are fixed: what lets the door go is the bar inside, out of its keeper.
 *
 * On the door a spot is (along from the hinges, down from the top, out from
 * the inner face): out is more than 0 on our side of it.
 */
import {
  layOnPanel,
  trace,
  type Point,
  type See,
  type Spot,
} from "../engine/perspective";
import { put, type Picture } from "../engine/paint";
import { clamp } from "../engine/time";
import {
  DOOR_SIZE,
  KEEPER,
  KNOB_ON,
  LATCH,
  STRAPS,
  type DoorArt,
} from "./door-art";

type Ctx = CanvasRenderingContext2D;
const { wide, high, thick } = DOOR_SIZE;
const INK = "#160c08";
const PEN = 1.25;

/** Where the lamp in the room is, behind us and over our heads. */
const LAMP: Spot = [150, 640, 440];

export interface HungDoor {
  /** Where the hinges' pin stands on the wall. */
  hinge: number;
  /** How far it has turned toward us, radians. */
  turn: number;
  /** How far the latch's free end is up, radians. */
  latch: number;
  see: See;
}
type OnDoor = (along: number, down: number, out: number) => Spot;
const onDoor = ({ hinge, turn }: HungDoor): OnDoor => {
  const cos = Math.cos(turn),
    sin = Math.sin(turn);
  return (along, down, out) => [
    hinge + along * cos - out * sin,
    along * sin + out * cos,
    high - down,
  ];
};

/** How much of the lamp a side turned to `facing` takes, 0 to 1. */
function litBy(facing: readonly [number, number], [across, toward]: Spot) {
  const x = LAMP[0] - across,
    y = LAMP[1] - toward;
  return clamp((facing[0] * x + facing[1] * y) / Math.hypot(x, y));
}
function shade(c: Ctx, corners: readonly Point[], light: number) {
  trace(c, corners);
  c.fillStyle = `rgba(22,11,14,${0.62 * (1 - light)})`;
  c.fill();
  c.lineWidth = PEN;
  c.lineJoin = "round";
  c.strokeStyle = INK;
  c.stroke();
}

/** Draw on a sheet that stands `out` from a face, at a spot of the door. */
function onSheet(
  c: Ctx,
  on: OnDoor,
  see: See,
  [along, down, out]: Spot,
  draw: () => void,
) {
  const [x, y] = see(on(along, down, out)),
    [ax, ay] = see(on(along + 1, down, out)),
    [dx, dy] = see(on(along, down + 1, out));
  c.save();
  c.transform(ax - x, ay - y, dx - x, dy - y, x, y);
  draw();
  c.restore();
}

/** A round thing standing out of a face, slice by slice. */
const KNOB_SLICES = [
  // How far out, half its width and half its height, and its brass.
  [0, 11, 11, "#7d5c2a"],
  [1.5, 11, 11, "#a87d38"],
  [3, 10, 10, "#b98a3e"],
  [4, 4.6, 4.6, "#7d5c2a"],
  [6, 4.4, 4.4, "#8a672f"],
  [8, 5, 5, "#8a672f"],
  [9, 11, 6.4, "#9a7434"],
  [10.5, 13.6, 7.8, "#ab823b"],
  [12, 14.6, 8.4, "#bd9244"],
  [13.5, 15, 8.6, "#cda04e"],
  [15, 15, 8.6, "#dcaf58"],
] as const;
/** The slices drawn between two of the list, so that no step shows. */
const BETWEEN = 4;
function drawKnob(
  c: Ctx,
  on: OnDoor,
  see: See,
  art: Picture,
  /** Which face it is on, and whether that face is the one we see. */
  { outer, facesUs }: { outer: boolean; facesUs: boolean },
) {
  const sheet = (out: number, draw: () => void) => {
    const { along, down } = KNOB_ON;
    onSheet(c, on, see, [along, down, outer ? -thick - out : out], draw);
  };
  const slices = KNOB_SLICES.slice(1).flatMap((to, i) => {
    const from = KNOB_SLICES[i];
    return Array.from({ length: BETWEEN }, (_, n) => {
      const k = n / BETWEEN;
      return {
        out: from[0] + (to[0] - from[0]) * k,
        rx: from[1] + (to[1] - from[1]) * k,
        ry: from[2] + (to[2] - from[2]) * k,
        brass: to[3],
      };
    });
  });
  // Nearest last.
  if (!facesUs) slices.reverse();
  const oval = (rx: number, ry: number, fill: string) => {
    c.beginPath();
    c.ellipse(0, 0, rx, ry, 0, 0, 7);
    c.fillStyle = fill;
    c.fill();
  };
  const paint = (grown: number, brass?: string) => {
    for (const s of slices)
      sheet(s.out, () => oval(s.rx + grown, s.ry + grown, brass ?? s.brass));
  };
  paint(0.95, INK);
  paint(0);
  if (facesUs) sheet(15, () => put(c, art));
}

/** How far the latch's bar stands out of the inner face, back and front. */
const BAR = { from: 1.5, to: 5, slices: 8 } as const;
function drawBar(
  c: Ctx,
  on: OnDoor,
  see: See,
  art: Picture,
  { lift, facesUs }: { lift: number; facesUs: boolean },
) {
  const { along, down, back, reach, half } = LATCH;
  const sheet = (out: number, draw: () => void) =>
    onSheet(c, on, see, [along, down, out], () => {
      c.rotate(-lift);
      draw();
    });
  const slab = (grown: number, fill: string) => {
    for (let i = 0; i <= BAR.slices; i++)
      sheet(BAR.from + ((BAR.to - BAR.from) * i) / BAR.slices, () => {
        c.beginPath();
        c.roundRect(
          -back - grown,
          -half - grown,
          back + reach + grown * 2,
          (half + grown) * 2,
          4,
        );
        c.fillStyle = fill;
        c.fill();
      });
  };
  slab(0.8, INK);
  slab(0, "#8a672f");
  if (facesUs) sheet(BAR.to, () => put(c, art));
}
/** Where the keeper stands on the wall, its lip in front of the bar's end. */
function keeperAt(c: Ctx, see: See, hinge: number, art: Picture, out: number) {
  const [x, y] = see([hinge + KEEPER.along, out, high - KEEPER.down]);
  c.save();
  c.translate(x, y);
  put(c, art);
  c.restore();
}
/** The keeper's plate, under the bar: before the door. */
export const drawKeeper = (c: Ctx, art: DoorArt, see: See, hinge: number) =>
  keeperAt(c, see, hinge, art.keeper, 0);
/** The keeper's lip, over the bar's end: after the door. */
export const drawKeeperLip = (c: Ctx, art: DoorArt, see: See, hinge: number) =>
  keeperAt(c, see, hinge, art.lip, BAR.to);

/** The barrels it hangs on, and their leaves on the frame. */
function drawHinges(c: Ctx, { hinge, see }: HungDoor) {
  for (const down of STRAPS.down) {
    const [x, y] = see([hinge - 3, 2, high - down + 3]),
      tall = STRAPS.high + 6;
    c.lineWidth = 1.4;
    c.strokeStyle = INK;
    c.fillStyle = "#4d3220";
    c.fillRect(x - 14, y + 3, 12, tall - 6);
    c.strokeRect(x - 14, y + 3, 12, tall - 6);
    c.beginPath();
    c.arc(x - 9, y + tall / 2, 1.8, 0, 7);
    c.fillStyle = "#a99a80";
    c.fill();
    const metal = c.createLinearGradient(x - 4, 0, x + 4, 0);
    metal.addColorStop(0, "#58402c");
    metal.addColorStop(0.35, "#c0a988");
    metal.addColorStop(1, "#3b2718");
    c.fillStyle = metal;
    c.beginPath();
    c.roundRect(x - 4, y, 8, tall, 2.4);
    c.fill();
    c.stroke();
    c.beginPath();
    for (const part of [1 / 3, 2 / 3]) {
      c.moveTo(x - 4, y + tall * part);
      c.lineTo(x + 4, y + tall * part);
    }
    c.stroke();
  }
}

/** Whether the eye is on the outer face's side of the turned door. */
function showsOuter(on: OnDoor, see: See) {
  const [near] = see(on(wide, 0, 0)),
    [far] = see(on(0, 0, 0));
  return near < far;
}

export function drawDoor(c: Ctx, art: DoorArt, door: HungDoor) {
  const { see, turn, latch } = door;
  const on = onDoor(door);
  const outer = showsOuter(on, see);
  const face = outer ? -thick : 0;
  const knob = (outside: boolean) =>
    drawKnob(c, on, see, art.knob, {
      outer: outside,
      facesUs: outside === outer,
    });
  const bar = () =>
    drawBar(c, on, see, art.latch, { lift: latch, facesUs: !outer });

  // What is behind the door first, from this side of it.
  if (outer) drawHinges(c, door);
  if (outer) bar();
  if (turn > 0.02) knob(!outer);

  const corners = (at: (a: number, d: number) => Point, w: number) => [
    at(0, 0),
    at(w, 0),
    at(w, high),
    at(0, high),
  ];
  const onFace = (along: number, down: number) => see(on(along, down, face));
  layOnPanel(c, outer ? art.outer : art.inner, { wide, high }, onFace);
  const cos = Math.cos(turn),
    sin = Math.sin(turn),
    middle = on(wide / 2, high / 2, face);
  shade(
    c,
    corners(onFace, wide),
    litBy(outer ? [sin, -cos] : [-sin, cos], middle),
  );
  if (turn > 0.004) {
    const onEdge = (across: number, down: number) =>
      see(on(wide, down, -across));
    layOnPanel(c, art.side, { wide: thick, high }, onEdge);
    shade(c, corners(onEdge, thick), litBy([cos, sin], middle));
  }
  knob(outer);
  if (!outer) bar();
  if (!outer) drawHinges(c, door);
}

/** What the open door does to the floor and the wall behind it. */
export interface DoorShadows {
  /** On the floor, from the lamp and right under it. */
  floor: Point[];
  under: Point[];
  /** On the wall beside the door; none until the shadow leaves the opening. */
  wall?: Point[];
}
export function doorShadows(door: HungDoor): DoorShadows {
  const { see, hinge } = door;
  const on = onDoor(door);
  const [across, toward] = on(wide, high, 0);
  // From the lamp past the free edge, on to the wall.
  const past = LAMP[1] / (LAMP[1] - toward);
  const lands = LAMP[0] + (across - LAMP[0]) * past,
    tall = LAMP[2] + (high - LAMP[2]) * past;
  return {
    floor: [see([hinge, 0, 0]), see([across, toward, 0]), see([lands, 0, 0])],
    under: [
      see(on(0, high, 3)),
      see(on(wide + 2, high, 3)),
      see(on(wide + 2, high, -thick - 4)),
      see(on(0, high, -thick - 4)),
    ],
    wall:
      lands < hinge
        ? [
            see([hinge, 0, 0]),
            see([hinge, 0, high]),
            see([lands, 0, tall]),
            see([lands, 0, 0]),
          ]
        : undefined,
  };
}
/** The free corner's place on the floor, for the light that comes past it. */
export const doorsCorner = (door: HungDoor) => onDoor(door)(wide, high, 0);
