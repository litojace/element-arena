/**
 * The two iron doors, the stairs' and Coilemur's: a leaf as thick as it is, on
 * its hinges, with its latch in the free edge and a lever on both faces, in a
 * frame that goes as deep into the wall. One thickness for both, in every
 * shot; roof/measured holds it to Blender's own view.
 */
import type { Lens } from "../../ep2/kitchen/lens";
import { EDGE, iron, INK, rivet, SEAM } from "../../ep2/kitchen/materials";
import { CM, lying, painted, type Corners } from "../../ep2/kitchen/surfaces";
import { nearOf, type Piece } from "./near";
import { boxSeen, onHung, type Box, type Hung, type Sides } from "./solid-box";

/** A doorway in a wall that faces us, hinged at its right. */
export interface Doorway {
  x0: number;
  x1: number;
  tall: number;
}
/** In units. */
export const THICK = 0.07;
const FRAME_DEEP = 0.17;
/** Wide open it has turned so far, in radians. */
const WIDE_OPEN = Math.PI * 0.56;
/** Between the leaf and its frame, and before the bricks. */
const GAP = 0.006,
  BEFORE_WALL = 0.01;
/** The lever's plate from the free edge and from the top; all of it in cm. */
const PLATE = { along: 17, down: 0.62 } as const;

const leafWide = (door: Doorway) => door.x1 - door.x0 - GAP;
/** The leaf as it hangs in the wall at depth `y`, `open` from 0 to 1. */
export function leafAt(door: Doorway, y: number, open: number) {
  const turn = open * WIDE_OPEN;
  const hung: Hung = {
    ...{ x: door.x1, y: y + BEFORE_WALL },
    along: { x: -Math.cos(turn), y: Math.sin(turn) },
  };
  const box: Box = {
    ...{ along: [0, leafWide(door)], out: [-THICK, 0], up: [0, door.tall] },
  };
  return { hung, box };
}

/** Brass, `wide` by `high` cm, this bright. */
const paintBrass = (wide: number, high: number, bright: number) =>
  painted(wide, high, 14, (c) => {
    const g = c.createLinearGradient(0, 0, 0, high);
    g.addColorStop(0, "#f0cd78");
    g.addColorStop(0.4, "#c9a24d");
    g.addColorStop(1, "#80602a");
    c.fillStyle = g;
    c.fillRect(0, 0, wide, high);
    c.fillStyle = `rgba(30,18,10,${1 - bright})`;
    c.fillRect(0, 0, wide, high);
    c.strokeStyle = INK;
    c.lineWidth = SEAM * 1.5;
    c.strokeRect(0, 0, wide, high);
  });
function brassSides({ along, out, up }: Box): Sides {
  const long = (along[1] - along[0]) * CM,
    deep = (out[1] - out[0]) * CM,
    high = (up[1] - up[0]) * CM,
    face = paintBrass(long, high, 1),
    end = paintBrass(deep, high, 0.72);
  return {
    ...{ outer: face, inner: face, start: end, end },
    top: paintBrass(long, deep, 1),
  };
}
/** The lever: its neck and the bar on it, standing out of the outer face; the
 *  same again out of the inner one. */
function leverBoxes(door: Doorway): readonly (readonly [Box, Box])[] {
  const at = leafWide(door) - PLATE.along / CM,
    up = door.tall * (1 - PLATE.down) + 0.065;
  const out = (from: number, to: number): readonly [Box["out"], Box["out"]] => [
    [from, to],
    [-THICK - to, -THICK - from],
  ];
  const neck = out(0, 0.036),
    bar = out(0.036, 0.062);
  return [0, 1].map((face) => [
    {
      along: [at - 0.018, at + 0.018],
      out: neck[face],
      up: [up - 0.018, up + 0.018],
    },
    {
      along: [at - 0.17, at + 0.03],
      out: bar[face],
      up: [up - 0.025, up + 0.025],
    },
  ]);
}
/** The bolt's nose, out of the free edge; two barrels on the hinges' line. */
function boltBox(door: Doorway): Box {
  const wide = leafWide(door),
    up = door.tall * (1 - PLATE.down);
  return {
    along: [wide, wide + 0.022],
    out: [-THICK * 0.66, -THICK * 0.34],
    up: [up - 0.03, up + 0.03],
  };
}
const barrelBoxes = (door: Doorway): readonly Box[] =>
  [0.14, 0.8].map((k) => ({
    along: [-0.014, 0.014],
    out: [0, 0.026],
    up: [door.tall * k, door.tall * k + 0.13],
  }));

/** A face of the leaf, its left at the free edge; the lever itself stands out
 *  of it, so it is a thing of its own. */
const paintFace = (w: number, h: number, color: string) =>
  painted(w, h, 5, (c) => {
    iron(c, { x: 0, y: 0, w, h }, 81, color);
    c.strokeStyle = INK;
    c.lineWidth = EDGE;
    c.strokeRect(0.5, 0.5, w - 1, h - 1);
    for (const [y, tall] of [
      [12, h * 0.36],
      [h * 0.36 + 24, h * 0.64 - 36],
    ]) {
      c.fillStyle = "rgba(16,12,30,.28)";
      c.fillRect(10, y, w - 20, tall);
      c.fillStyle = "rgba(230,230,255,.2)";
      c.fillRect(10, y + tall - 1.4, w - 20, 1.4);
      c.lineWidth = SEAM;
      c.strokeRect(10, y, w - 20, tall);
    }
    for (let y = 6; y < h; y += (h - 12) / 6)
      for (const x of [5, w - 5]) rivet(c, x, y, 1.8);
    // The lever's plate and the keyhole, on the side away from the hinges.
    const x = PLATE.along,
      y = h * PLATE.down;
    c.fillStyle = "#c9a24d";
    c.beginPath();
    c.roundRect(x - 6, y - 14, 12, 34, 4);
    c.fill();
    c.stroke();
    c.fillStyle = "#120c1a";
    c.beginPath();
    c.arc(x, y + 7, 2.6, 0, 7);
    c.fill();
    c.fillRect(x - 1.1, y + 7, 2.2, 7.5);
  });
/** An edge of the same steel, both its corners worn bright; in the free one,
 *  the latch's plate. */
const paintEdge = (h: number, color: string, latch: boolean) =>
  painted(THICK * CM, h, 12, (c) => {
    const w = THICK * CM;
    iron(c, { x: 0, y: 0, w, h }, 83, color);
    c.fillStyle = "rgba(226,228,255,.16)";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(236,238,255,.6)";
    c.fillRect(0.45, 0, 0.7, h);
    c.fillStyle = "rgba(16,12,30,.4)";
    c.fillRect(w - 1.1, 0, 0.7, h);
    c.strokeStyle = INK;
    c.lineWidth = EDGE;
    c.strokeRect(0, 0, w, h);
    if (!latch) return;
    const y = h * PLATE.down;
    c.fillStyle = "#c9a24d";
    c.lineWidth = SEAM;
    c.beginPath();
    c.roundRect(w / 2 - 2, y - 11, 4, 22, 1.2);
    c.fill();
    c.stroke();
    c.fillStyle = "#3a2a12";
    for (const at of [-8.4, 8.4]) {
      c.beginPath();
      c.arc(w / 2, y + at, 0.8, 0, 7);
      c.fill();
    }
  });
/** What is seen of the frame through the doorway: a side `h` high, or its head
 *  lying. Its outer edge is at the left, the stop for the leaf behind. */
const paintJamb = (h: number, strike: boolean) =>
  painted(FRAME_DEEP * CM, h, 8, (c) => {
    const w = FRAME_DEEP * CM,
      leaf = THICK * CM + 0.8;
    iron(c, { x: 0, y: 0, w, h }, 85, "#4d4a62");
    c.fillStyle = "rgba(230,230,255,.3)";
    c.fillRect(0, 0, 1, h);
    // The leaf shuts against this step.
    c.fillStyle = "rgba(12,8,24,.55)";
    c.fillRect(leaf, 0, 2.2, h);
    c.fillStyle = "rgba(12,8,24,.28)";
    c.fillRect(leaf + 2.2, 0, w - leaf - 2.2, h);
    c.strokeStyle = INK;
    c.lineWidth = SEAM;
    c.strokeRect(0, 0, w, h);
    if (!strike) return;
    const y = h * PLATE.down;
    c.fillStyle = "#b18d45";
    c.fillRect(1.6, y - 8, 5, 16);
    c.strokeRect(1.6, y - 8, 5, 16);
    c.fillStyle = "#120c1a";
    c.fillRect(2.8, y - 3.6, 2.6, 7.2);
  });

export function paintIronDoor(door: Doorway, color: string) {
  const w = leafWide(door) * CM,
    h = door.tall * CM,
    face = paintFace(w, h, color);
  const [[neck, bar]] = leverBoxes(door),
    [barrel] = barrelBoxes(door);
  return {
    leaf: {
      ...{ outer: face, inner: face },
      ...{ end: paintEdge(h, color, true), start: paintEdge(h, color, false) },
      top: painted(w, THICK * CM, 6, (c) =>
        iron(c, { x: 0, y: 0, w, h: THICK * CM }, 84, color),
      ),
    } satisfies Sides,
    ...{ neck: brassSides(neck), bar: brassSides(bar) },
    ...{ bolt: brassSides(boltBox(door)), barrel: brassSides(barrel) },
    jambs: {
      latch: paintJamb(h, true),
      hinge: paintJamb(h, false),
      head: paintJamb((door.x1 - door.x0) * CM, false),
    },
  };
}
export type IronDoorArt = ReturnType<typeof paintIronDoor>;

/** The frame's own depth: before the wall is laid, behind what hangs in it. */
export function framePieces(
  lens: Lens,
  door: Doorway,
  y: number,
  { jambs }: IronDoorArt,
): Piece[] {
  const { x0, x1, tall } = door,
    back = y - FRAME_DEEP,
    near = nearOf(lens, x0, y);
  const side = (x: number): Corners => [
    { x, y, up: tall },
    { x, y: back, up: tall },
    { x, y: back, up: 0 },
    { x, y, up: 0 },
  ];
  // (Its picture is a jamb's, laid down: turned a quarter.)
  const [backLeft, backRight, frontRight, frontLeft] = lying(
    [x0, x1],
    [back, y],
    tall,
  );
  return [
    ...(lens.eye.up < tall
      ? [
          {
            ...{ art: jambs.head, near },
            corners: [frontLeft, backLeft, backRight, frontRight] as const,
          },
        ]
      : []),
    ...(lens.eye.x > x0 ? [{ art: jambs.latch, near, corners: side(x0) }] : []),
    ...(lens.eye.x < x1 ? [{ art: jambs.hinge, near, corners: side(x1) }] : []),
  ];
}
/** The leaf and all that is on it, the furthest first. */
export function doorPieces(
  lens: Lens,
  door: Doorway,
  y: number,
  open: number,
  art: IronDoorArt,
): Piece[] {
  const { hung, box } = leafAt(door, y, open),
    near = nearOf(lens, door.x0, y) + BEFORE_WALL;
  const seen = (it: Box, sides: Sides) => boxSeen(lens, hung, it, sides, near);
  const [outer, inner] = leverBoxes(door).map(([neck, bar]) => ({
    neck: seen(neck, art.neck),
    bar: seen(bar, art.bar),
  }));
  // On which side of the leaf our eye is.
  const a = onHung(hung)(0, 0, 0),
    out = onHung(hung)(0, 1, 0),
    fromOutside =
      (lens.eye.x - a.x) * (out.x - a.x) + (lens.eye.y - a.y) * (out.y - a.y) >
      0;
  const [far, by] = fromOutside ? [inner, outer] : [outer, inner];
  const barrels = barrelBoxes(door).flatMap((it) => seen(it, art.barrel));
  return [
    // (Shut, its other side is in the dark behind it.)
    ...(open > 0
      ? [...far.bar, ...far.neck, ...seen(boltBox(door), art.bolt)]
      : []),
    ...(fromOutside ? [] : barrels),
    ...seen(box, art.leaf),
    ...(fromOutside ? barrels : []),
    ...by.neck,
    ...by.bar,
  ];
}
