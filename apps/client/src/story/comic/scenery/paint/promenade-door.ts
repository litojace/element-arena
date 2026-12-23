/**
 * A glasshouse's door on the Promenade, set deep in its marble arch: a
 * joined leaf (stiles and rails round a curtained pane and two raised
 * panels), brass fittings, and a brass sun standing off the arch's head.
 */
import { facingSun } from "../../../../art/cut-facets";
import { castShade, css, mix, tone, trace, type Ctx, type RGB } from "./brush";
import { brass, brassRail, sunRelief } from "./brass";
import { PROM } from "./promenade-palette";
import { boards } from "./promenade-stall";
import { TAU } from "./promenade-props";
import { inkAt } from "./promenade-view";

const plain = (col: RGB) => col;
/** The bottom rail, tall enough for its kick plate. */
const RAIL = 62;
interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
type Side = "left" | "top" | "right" | "bottom";

/** The four faces of a frame `d` wide inside `b`, sinking in or standing out. */
function bevel(c: Ctx, b: Box, d: number, col: (facing: number) => RGB) {
  const { x, y, w, h } = b;
  const o = { l: x, t: y, r: x + w, b: y + h },
    i = { l: x + d, t: y + d, r: x + w - d, b: y + h - d };
  const faces: Record<Side, [number, number][]> = {
    left: [
      [o.l, o.t],
      [i.l, i.t],
      [i.l, i.b],
      [o.l, o.b],
    ],
    top: [
      [o.l, o.t],
      [o.r, o.t],
      [i.r, i.t],
      [i.l, i.t],
    ],
    right: [
      [o.r, o.t],
      [o.r, o.b],
      [i.r, i.b],
      [i.r, i.t],
    ],
    bottom: [
      [o.l, o.b],
      [i.l, i.b],
      [i.r, i.b],
      [o.r, o.b],
    ],
  };
  const lean: Record<Side, readonly [number, number]> = {
    left: [-1, 0],
    top: [0, -1],
    right: [1, 0],
    bottom: [0, 1],
  };
  for (const side of ["top", "left", "right", "bottom"] as const) {
    trace(c, faces[side]);
    c.fillStyle = css(col(facingSun(...lean[side])));
    c.fill();
  }
  c.beginPath();
  c.rect(x, y, w, h);
  inkAt(c, 1, 1.8);
  c.beginPath();
  c.rect(i.l, i.t, i.r - i.l, i.b - i.t);
  inkAt(c, 1, 1.4, 0.7);
}

/** A panel in the leaf: sunk behind its rail, its middle raised again. */
function raisedPanel(c: Ctx, b: Box, wood: RGB, seed: number) {
  bevel(c, b, 9, (f) => tone(wood, -f * 0.42));
  const field = { x: b.x + 9, y: b.y + 9, w: b.w - 18, h: b.h - 18 };
  c.fillStyle = css(tone(wood, -0.26));
  c.fillRect(field.x, field.y, field.w, field.h);
  const raised = {
    x: field.x + 7,
    y: field.y + 7,
    w: field.w - 14,
    h: field.h - 14,
  };
  bevel(c, raised, 15, (f) => tone(wood, f * 0.4));
  onePiece(
    c,
    {
      x: raised.x + 15,
      y: raised.y + 15,
      w: raised.w - 30,
      h: raised.h - 30,
    },
    tone(wood, 0.08),
    true,
    seed,
  );
}

/** Wood with no joint in it: the middle of one board far wider than `b`. */
function onePiece(c: Ctx, b: Box, col: RGB, upright: boolean, seed: number) {
  const wide = 2000,
    [dx, dy] = upright ? [wide / 2, 0] : [0, wide / 2];
  c.save();
  c.translate(b.x - dx, b.y - dy);
  boards(c, 1, {
    pts: [
      [dx, dy],
      [dx + b.w, dy],
      [dx + b.w, dy + b.h],
      [dx, dy + b.h],
    ],
    wide,
    upright,
    col,
    seed,
  });
  c.restore();
}

/** One plank of the leaf's frame, its lit edge toward the light. */
function plank(c: Ctx, b: Box, wood: RGB, upright: boolean, seed: number) {
  const { x, y, w, h } = b;
  onePiece(c, b, wood, upright, seed);
  c.fillStyle = css(PROM.goldLit, 0.4);
  if (upright) c.fillRect(x + 2, y + 2, 3, h - 4);
  else c.fillRect(x + 2, y + 2, w - 4, 3);
}

/** The brass plate along the door's foot, brushed, a screw in each corner. */
function kickPlate(c: Ctx, b: Box) {
  const { x, y, w, h } = b;
  castShade(c, (g) => g.fillRect(x + 3, y + 5, w, h), 5);
  const g = c.createLinearGradient(x, y, x + w * 0.9, y + h * 4);
  g.addColorStop(0, css(brass(0.75)));
  g.addColorStop(0.35, css(brass(0.05)));
  g.addColorStop(0.55, css(brass(0.5)));
  g.addColorStop(1, css(brass(-0.5)));
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
  bevel(c, b, 4, (f) => brass(f));
  for (const sx of [x + 14, x + w - 14])
    for (const sy of [y + 12, y + h - 12]) {
      c.beginPath();
      c.arc(sx, sy, 3.4, 0, TAU);
      c.fillStyle = css(brass(0.7));
      c.fill();
      inkAt(c, 1, 1.2);
    }
}

/** A brass knob on its plate, with its own shade on the wood. */
function knob(c: Ctx, x: number, y: number) {
  castShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(x + 6, y + 10, 17, 15, 0, 0, TAU);
      g.fill();
    },
    6,
  );
  const plate = { x: x - 15, y: y - 46, w: 30, h: 92 };
  c.fillStyle = css(brass(0));
  c.fillRect(plate.x, plate.y, plate.w, plate.h);
  bevel(c, plate, 5, (f) => brass(f));
  // The keyhole under it.
  c.beginPath();
  c.arc(x, y + 26, 4, 0, TAU);
  c.rect(x - 2, y + 26, 4, 11);
  c.fillStyle = css(PROM.bronzeDeep);
  c.fill();
  const g = c.createRadialGradient(x - 5, y - 6, 1, x, y, 16);
  g.addColorStop(0, css(PROM.white));
  g.addColorStop(0.25, css(PROM.goldLit));
  g.addColorStop(0.65, css(PROM.gold));
  g.addColorStop(1, css(PROM.goldShade));
  c.beginPath();
  c.arc(x, y - 4, 15, 0, TAU);
  c.fillStyle = g;
  c.fill();
  inkAt(c, 1, 2);
}

/** How far the arch's marble stands round the door. */
const ARCH = 44;
/** Whether the arch round `door` hides any of a round thing on the wall behind. */
export const archHides = (
  door: Box,
  thing: { x: number; y: number; r: number },
) =>
  Math.hypot(thing.x - (door.x + door.w / 2), thing.y - (door.y + door.w / 2)) <
  door.w / 2 + ARCH + thing.r;

/** The marble arch: its lit face, and the deep edge the door stands in. */
function arch(c: Ctx, b: Box, wide: number) {
  const mid = b.x + b.w / 2,
    spring = b.y + b.w / 2,
    foot = b.y + b.h;
  const outline = (grow: number) => {
    c.beginPath();
    c.moveTo(b.x - grow, foot);
    c.lineTo(b.x - grow, spring);
    c.arc(mid, spring, b.w / 2 + grow, Math.PI, 0);
    c.lineTo(b.x + b.w + grow, foot);
    c.closePath();
  };
  castShade(
    c,
    (g) => {
      g.translate(16, 10);
      g.beginPath();
      g.moveTo(b.x - wide, foot);
      g.lineTo(b.x - wide, spring);
      g.arc(mid, spring, b.w / 2 + wide, Math.PI, 0);
      g.lineTo(b.x + b.w + wide, foot);
      g.fill();
    },
    12,
  );
  outline(wide);
  const g = c.createLinearGradient(b.x - wide, b.y, b.x + b.w + wide, foot);
  g.addColorStop(0, css(PROM.marbleLit));
  g.addColorStop(1, css(tone(PROM.marbleMid, -0.02)));
  c.fillStyle = g;
  c.fill();
  inkAt(c, 1, 2.6);
  // The joints between its stones.
  for (let i = 1; i < 9; i++) {
    const a = Math.PI + (i / 9) * Math.PI;
    c.beginPath();
    c.moveTo(mid + Math.cos(a) * (b.w / 2), spring + Math.sin(a) * (b.w / 2));
    c.lineTo(
      mid + Math.cos(a) * (b.w / 2 + wide),
      spring + Math.sin(a) * (b.w / 2 + wide),
    );
    inkAt(c, 1, 1.5, 0.45);
  }
  for (const y of [spring, spring + 170, spring + 330])
    for (const [x0, x1] of [
      [b.x - wide, b.x],
      [b.x + b.w, b.x + b.w + wide],
    ]) {
      c.beginPath();
      c.moveTo(x0, y);
      c.lineTo(x1, y);
      inkAt(c, 1, 1.5, 0.45);
    }
  // The head behind the sun, sunk: shaded under its upper left edge.
  outline(0);
  c.fillStyle = css(mix(PROM.marbleMid, PROM.rose, 0.35));
  c.fill();
  c.save();
  outline(0);
  c.clip();
  castShade(
    c,
    (s) => {
      // All round the opening but for the opening itself, moved a little
      // down and right: what is left falls inside its upper left edge.
      s.beginPath();
      s.rect(b.x - 60, b.y - 60, b.w + 120, b.h + 120);
      s.moveTo(b.x + 10, foot + 60);
      s.lineTo(b.x + 10, spring + 13);
      s.arc(mid + 10, spring + 13, b.w / 2, Math.PI, 0);
      s.lineTo(b.x + b.w + 10, foot + 60);
      s.closePath();
      s.fill("evenodd");
    },
    12,
  );
  c.restore();
  outline(0);
  inkAt(c, 1, 2.2);
}

export interface DoorLook {
  /** The opening: its left side, its head's top, its size. */
  box: Box;
  wood: RGB;
  /** What hangs behind the pane. */
  curtain(box: Box): void;
}
export function glasshouseDoor(c: Ctx, { box, wood, curtain }: DoorLook) {
  const { x, w } = box,
    foot = box.y + box.h,
    head = box.y + w / 2;
  arch(c, box, ARCH);
  sunRelief(c, 1, plain, {
    x: x + w / 2,
    y: head - 2,
    r: w * 0.4,
    flutes: 11,
    shade: 9,
  });
  // The leaf, joined: rails between stiles, the pane and panels sunk in it.
  const top = head + 14,
    stile = 52;
  const pane = { x: x + stile, y: top + 44, w: w - stile * 2, h: 172 };
  const low = pane.y + pane.h;
  for (const [y, h, seed] of [
    [top, 44, 3],
    [low, 40, 4],
    [foot - RAIL, RAIL, 5],
  ] as const)
    plank(c, { x: x + stile, y, w: w - stile * 2, h }, wood, false, 40 + seed);
  for (const k of [0, 1])
    plank(
      c,
      { x: x + k * (w - stile), y: top, w: stile, h: foot - top },
      tone(wood, 0.05 - k * 0.08),
      true,
      47 + k,
    );
  curtain(pane);
  // The pane sits behind its rail: a shade under the top and left, a bead.
  c.save();
  c.beginPath();
  c.rect(pane.x, pane.y, pane.w, pane.h);
  c.clip();
  castShade(
    c,
    (g) => {
      g.fillRect(pane.x - 30, pane.y - 30, pane.w + 60, 42);
      g.fillRect(pane.x - 30, pane.y - 30, 40, pane.h + 60);
    },
    9,
  );
  c.restore();
  frameBead(c, pane);
  const half = (pane.w - 14) / 2;
  for (const k of [0, 1])
    raisedPanel(
      c,
      {
        x: pane.x + k * (half + 14),
        y: low + 40,
        w: half,
        h: foot - RAIL - low - 40,
      },
      wood,
      60 + k,
    );
  plank(
    c,
    { x: pane.x + half, y: low + 40, w: 14, h: foot - RAIL - low - 40 },
    wood,
    true,
    66,
  );
  kickPlate(c, {
    x: x + 14,
    y: foot - RAIL + 8,
    w: w - 28,
    h: RAIL - 14,
  });
  knob(c, x + w - 26, low + 22);
  castShade(c, (g) => g.fillRect(x, head + 12, w, 12), 6);
  brassRail(c, { x: x - 6, y: head - 4, w: w + 12, h: 20 });
  // The arch's shade on the leaf.
  c.save();
  c.beginPath();
  c.rect(x, top, w, foot - top);
  c.clip();
  castShade(
    c,
    (g) => {
      g.fillRect(x - 40, top - 30, w + 80, 40);
      g.fillRect(x - 40, top, 48, foot - top);
    },
    10,
  );
  c.restore();
}
/** A thin brass bead round the pane. */
function frameBead(c: Ctx, { x, y, w, h }: Box) {
  const d = 7;
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.rect(x + d, y + d, w - d * 2, h - d * 2);
  c.clip("evenodd");
  bevel(c, { x, y, w, h }, d, (f) => brass(-f * 0.9));
  c.restore();
}
