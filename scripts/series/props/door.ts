/**
 * The front door as one solid thing: a box of planks turned about its hinge
 * and seen from the set's eye, with its knobs, its latch and its shadows.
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
import type { Picture } from "../engine/paint";
import { clamp } from "../engine/time";
import { DOOR_SIZE, KNOB_ON, STRAPS, type DoorArt } from "./door-art";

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
  /** How far its knob is turned, radians. */
  knob: number;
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
  turned: number,
  /** Which face it is on, and whether that face is the one we see. */
  { outer, facesUs }: { outer: boolean; facesUs: boolean },
) {
  const { along, down } = KNOB_ON;
  const plane = (out: number, draw: () => void) => {
    const at = outer ? -thick - out : out;
    const [x, y] = see(on(along, down, at)),
      [ax, ay] = see(on(along + 1, down, at)),
      [dx, dy] = see(on(along, down + 1, at));
    c.save();
    c.transform(ax - x, ay - y, dx - x, dy - y, x, y);
    c.rotate(turned);
    draw();
    c.restore();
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
      plane(s.out, () => oval(s.rx + grown, s.ry + grown, brass ?? s.brass));
  };
  paint(0.95, INK);
  paint(0);
  if (!facesUs) return;
  plane(15, () => c.drawImage(art.canvas, art.x, art.y, art.w, art.h));
}

/** The latch's tongue, out of the free edge; the knob draws it in. */
function drawLatch(c: Ctx, on: OnDoor, see: See, turned: number) {
  const out = 6.5 * (1 - clamp(turned / 1.1));
  if (out < 0.3) return;
  const top = KNOB_ON.down - 7,
    foot = KNOB_ON.down + 7,
    near = -3.6,
    back = -thick + 3.6;
  const at = (a: number, d: number, o: number) => see(on(a, d, o));
  const sides = [
    [at(wide, top, near), at(wide + out, top, back), at(wide, top, back)],
    [
      at(wide, top, near),
      at(wide + out, top, back),
      at(wide + out, foot, back),
      at(wide, foot, near),
    ],
  ];
  for (const [i, side] of sides.entries()) {
    trace(c, side);
    c.fillStyle = i ? "#d3c7ae" : "#f3ead6";
    c.fill();
    c.lineWidth = 0.7;
    c.strokeStyle = INK;
    c.stroke();
  }
}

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
  const { see, turn } = door;
  const on = onDoor(door);
  const outer = showsOuter(on, see);
  const face = outer ? -thick : 0;
  const knob = (outside: boolean) =>
    drawKnob(c, on, see, art.knob, outside ? -door.knob : door.knob, {
      outer: outside,
      facesUs: outside === outer,
    });

  // What is behind the door first, from this side of it.
  if (outer) drawHinges(c, door);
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
    drawLatch(c, on, see, door.knob);
  }
  knob(outer);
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
