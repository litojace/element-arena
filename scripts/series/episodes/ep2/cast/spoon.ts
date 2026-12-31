/**
 * Cindrake's wooden spoon: one, as long in every shot. Its arms are short, so
 * the handle is too, and a paw holds it at its very end: only a small knob
 * shows behind the paw, and nothing crosses the forearm. Drawn in cm (100 a
 * champion's height), its grip at (0, 0) and its bowl up.
 */
import type { Arms } from "../../../props/arms";
import { bendArm, type ArmPart, type ArmPose } from "../../../engine/arms";
import { drawWithin, type Draw } from "../../../engine/within";
import { grown } from "../../../engine/front-arms";
import { layArm } from "../../../engine/lay-arm";
import { newCanvas, put, rasterize } from "../../../engine/paint";
import type { Placed } from "../../../engine/stage";
import type { Studio } from "../../../engine/studio";
import type { Place } from "../kitchen/lens";
import type { InRoom } from "../kitchen/room";
import { shapeShadow } from "../kitchen/shape-shadow";
import { CM, standing } from "../kitchen/surfaces";
import { backArt, spoonRolled } from "./spoon-turned";

export interface HeldSpoon {
  arm: ArmPart;
  /** Turned from upright, in degrees; more is to the viewer's right. */
  turn: number;
  /** Cake in its bowl: just scooped, a thread of cream still hanging from it;
   *  all of it; or what a first bite has left. */
  cake?: "scooped" | "whole" | "bitten";
  /** Rolled about its handle, from 0, its open side to us, to 1, its back. */
  rolled?: number;
  /** That paw is raised before its own head, from the side. */
  beforeHead?: boolean;
}
const DENSE = 10;

/** The champions' own outline: as dark and as thick on it as on the paw. */
const OUTLINE = `stroke="#4a2114" stroke-width=".95" stroke-linejoin="round"`;
/** All of it, in cm. */
const COVERS = { x: -10, y: -43, w: 20, h: 51 } as const;

const HANDLE = `
<path d="M-1.7 3.600L-1.5 -18Q0 -20 1.5 -18L1.7 3.600Z" fill="#c98d52" ${OUTLINE}/>
<path d="M-2.4 4.400C-2.4 2.500 2.4 2.500 2.4 4.400C2.4 6.500 -2.4 6.500 -2.4 4.400Z" fill="#c98d52" ${OUTLINE}/>`,
  HANDLE_LINES = `
<path d="M.9 2.500V-17" fill="none" stroke="#9c6433" stroke-width=".9" opacity=".7"/>
<path d="M-.7 2.500V-15" fill="none" stroke="#f0c48c" stroke-width=".8" stroke-linecap="round"/>`,
  BOWL = `
<path d="M0 -40C5.6 -40 7.4 -34 6.6 -28.5C5.9 -23 2.6 -19 0 -17.5C-2.6 -19 -5.9 -23 -6.6 -28.5C-7.4 -34 -5.6 -40 0 -40Z" fill="#dba468" ${OUTLINE}/>
<path d="M0 -37.5C3.9 -37.5 5 -33 4.5 -29C4 -25 1.8 -22.4 0 -21.4C-1.8 -22.4 -4 -25 -4.5 -29C-5 -33 -3.9 -37.5 0 -37.5Z" fill="#a86c38"/>
<path d="M-2.9 -24.5C-1.5 -22.6 1.5 -22.6 2.9 -24.5C3.9 -26.5 4.5 -29 4.3 -31C2 -26.5 -1 -25 -2.9 -24.5Z" fill="#c98d52"/>`,
  spoonArt = HANDLE + BOWL + HANDLE_LINES;
/** A soft heap of cream in the bowl's hollow that bulges over its rim on one
 *  side, and a crumb of cake beside it. */
const CAKE = `
<path d="M-4.400 -26.200C-5.600 -27.600 -4.800 -30 -3 -30L1.600 -28.600C2.400 -26.800 1.600 -24.400 -.4 -23.800C-2 -23.400 -3.400 -24.800 -4.400 -26.200Z" fill="#f3c878" ${OUTLINE}/>
<path d="M-2.600 -26.400h.1M-.8 -25.200h.1" stroke="#c18a45" stroke-width="1" stroke-linecap="round"/>`,
  WHOLE = `${CAKE}
<path d="M-4.600 -29.400C-6.200 -31 -5.200 -33.800 -3 -33.600C-3.400 -36.200 -.4 -37.800 1.400 -36.200C3.600 -37.400 6.200 -35.600 5.600 -33.400C8.200 -33 8.800 -29.800 6.800 -28.600C6 -26.200 3.200 -26.200 2 -27.600C.6 -26.400 -1.400 -26.800 -2 -28.400C-3 -28 -4 -28.400 -4.600 -29.400Z" fill="#fffaf0" ${OUTLINE}/>
<path d="M-4 -29.700C-2.800 -29.200 -2 -30 -1 -29.200C0 -28.200 1.400 -29 2.400 -28.600C4.200 -28.200 6.200 -29.200 7 -31C7.600 -29.800 6.800 -29 6.200 -28.800C5.600 -27 3.400 -26.800 2.200 -28.200C.8 -27.200 -1 -27.400 -1.600 -29C-2.600 -28.600 -3.400 -28.900 -4 -29.700Z" fill="#ecd9c4"/>`,
  /** It stays behind as the spoon goes up. */
  SCOOPED = `
<path d="M-4.200 -33.200C-7 -33.400 -8.400 -31 -8.600 -27C-8.700 -24.600 -8.900 -23.400 -9.200 -22.400C-9.700 -20.800 -7.300 -20.600 -7.400 -22.400C-7.400 -25.600 -6.800 -29 -4 -29.800Z" fill="#fffaf0" ${OUTLINE}/>${WHOLE}`,
  /** The cream has the marks of two teeth. */
  BITTEN = `${CAKE}
<path d="M3.600 -33.400C4.800 -32.600 5 -31 4.300 -29.800" fill="none" stroke="#fffaf0" stroke-width="1.100" stroke-linecap="round"/>
<path d="M-4.600 -29.400C-6.200 -31 -5.200 -33.800 -3 -33.600C-2.700 -35.200 -.9 -35.500 .2 -34.500C-.7 -32.700 .5 -31.500 1.900 -31.800C1.600 -30.300 2.500 -29.300 3.800 -29.300C3.400 -27.700 2.700 -27.300 2 -27.600C.6 -26.400 -1.400 -26.800 -2 -28.400C-3 -28 -4 -28.400 -4.600 -29.400Z" fill="#fffaf0" ${OUTLINE}/>
<path d="M-4 -29.700C-2.800 -29.200 -2 -30 -1 -29.200C0 -28.200 1.400 -29 2.700 -28.500C2.500 -27.900 2.300 -27.900 2.200 -28.200C.8 -27.200 -1 -27.400 -1.600 -29C-2.600 -28.600 -3.400 -28.900 -4 -29.700Z" fill="#ecd9c4"/>`;

const paintIt = () => rasterize("Cindrake's spoon", spoonArt, COVERS, DENSE);
/** Where its handle goes into a beam, from its grip, and how the wood split. */
const STUCK_AT = -3,
  SPLIT = `
<path d="M-11 .6L-5 -.7L-2 -1.700L2 -1.700L5 -.3L12 1.200L5.500 1.300L2.600 2.600L-2.400 2.600L-5.500 1.100Z" fill="#3a2119"/>
<path d="M-2.200 -1.500L-5.400 -4.200L-4.800 -.6ZM2.100 -1.500L4.600 -4.800L4.700 -.3Z" fill="#d3a676" stroke="#4a2a1c" stroke-width=".5" stroke-linejoin="round"/>`;
/** Where the handle ends, from its grip; so much of it is in the wood. */
const HANDLE_ENDS = 7;
export const IN_THE_WOOD = HANDLE_ENDS - STUCK_AT;
/** The slot itself, once nothing is in it any more: deep, and dark. */
const SLOT = `<path d="M-2.300 -1.800L2.200 -1.900L2.700 1.900L.4 2.600L-2.500 1.900Z" fill="#150a08"/>`;

/** Something small painted flat on the beam's side, `wide` cm each way. */
const onTheBeam = (
  at: Place,
  wide: number,
  paint: (c: CanvasRenderingContext2D) => void,
): InRoom => {
  const { canvas, c } = newCanvas(wide * DENSE, wide * DENSE);
  c.scale(DENSE, DENSE);
  c.translate(wide / 2, wide / 2);
  paint(c);
  const art = {
    ...{ canvas, x: -wide / 2, y: -wide / 2, w: wide, h: wide },
  };
  return {
    ...{ at, shadow: [0, 0], lights: [] },
    surfaces: (lens) => [standing(lens, art, at)],
  };
};
const splitRoom = { x: -20, y: -10, w: 40, h: 20 } as const;
const paintSplit = (more = "") =>
  rasterize("The split wood", SPLIT + more, splitRoom, DENSE);
export async function paintHole() {
  const hole = await paintSplit(SLOT);
  return (at: Place) => onTheBeam(at, splitRoom.w, (c) => put(c, hole));
}
/** Hanging from the wood its handle is driven into, `turn` as below. */
export async function paintStuckSpoon() {
  const spoon = await paintIt(),
    split = await paintSplit();
  return (at: Place, turn: number, pulled = 0) =>
    onTheBeam(at, 120, (c) => {
      put(c, split);
      c.rotate((turn * Math.PI) / 180);
      c.beginPath();
      c.rect(-60, -100, 120, 100);
      c.clip();
      c.translate(0, -STUCK_AT - pulled);
      put(c, spoon);
    });
}
/** Where the middle of a spoon is that hangs so from `hole`, `turn` as below,
 *  for one who looks along the bench. */
export function middleOfStuck(hole: Place, turn: number, pulled = 0): Place {
  const away = STUCK_AT + pulled - (COVERS.y + COVERS.h / 2),
    way = (turn * Math.PI) / 180;
  return {
    ...hole,
    y: hole.y - (Math.sin(way) * away) / CM,
    up: hole.up + (Math.cos(way) * away) / CM,
  };
}
/** Out of its paw: turning in the air about its middle, `turn` in degrees. One
 *  that lies down is seen from so low that it is only `flat` of its height. */
export async function paintThrownSpoon() {
  const spoon = await paintIt(),
    across = 2 * Math.hypot(COVERS.w, COVERS.h);
  return (at: Place, turn: number, flat = 1): InRoom => {
    const { canvas, c } = newCanvas(across * DENSE, across * DENSE);
    c.scale(DENSE, DENSE);
    c.translate(across / 2, across / 2);
    c.scale(1, flat);
    c.rotate((turn * Math.PI) / 180);
    c.translate(0, -COVERS.y - COVERS.h / 2);
    put(c, spoon);
    const art = {
      ...{ canvas, x: -across / 2, y: -across / 2, w: across, h: across },
    };
    return {
      ...{ at, shadow: [0, 0], lights: [] },
      surfaces: (lens) => [standing(lens, art, at)],
      throws: (lens) => shapeShadow(lens, at, spoonFromAbove(turn)),
    };
  };
}
/** The same from right over it, about its middle: a thin handle and a longer,
 *  rounder bowl, as long as it leans. */
function spoonFromAbove(turn: number) {
  const way = (turn * Math.PI) / 180,
    { bowl, handle } = FROM_ABOVE;
  // (`along` from the handle's end to the bowl's.)
  const spot = (along: number, near: number) =>
    [along * Math.sin(way), along * Math.cos(way), near] as const;
  return [
    [
      ...[spot(handle.from, -handle.half), spot(bowl.middle, -handle.half)],
      ...[spot(bowl.middle, handle.half), spot(handle.from, handle.half)],
    ],
    Array.from({ length: 20 }, (_, i) => {
      const a = (i / 20) * 2 * Math.PI;
      return spot(
        bowl.middle + bowl.long * Math.cos(a),
        bowl.half * Math.sin(a),
      );
    }),
  ];
}
/** In cm from its middle. */
const FROM_ABOVE = {
  handle: { from: -24, half: 1.9 },
  bowl: { middle: 11, long: 11.5, half: 5.5 },
} as const;
/** From here down its forearm, 0 its elbow: the bracer and the paw. */
const BRACER_FROM = 0.12;
/** Those two whole, with their lines all round, over the head they are before:
 *  what is nearer the elbow stays under its jaw. */
function drawPawAndBracer(
  studio: Studio,
  arms: Arms,
  p: Placed,
  pose: ArmPose,
) {
  const { c } = studio,
    { elbow, paw } = bendArm(studio, p, pose),
    along = { x: paw.x - elbow.x, y: paw.y - elbow.y };
  const far = 3 * Math.hypot(along.x, along.y),
    view = c.getTransform();
  c.save();
  c.translate(elbow.x + along.x * BRACER_FROM, elbow.y + along.y * BRACER_FROM);
  c.rotate(Math.atan2(along.y, along.x));
  c.beginPath();
  c.rect(0, -far, far, 2 * far);
  c.setTransform(view);
  c.clip();
  layArm(studio, arms, p, pose, { inked: true });
  c.restore();
}
export async function paintSpoon() {
  const spoon = await paintIt(),
    parts = {
      handle: await rasterize(
        "Its handle",
        HANDLE + HANDLE_LINES,
        COVERS,
        DENSE,
      ),
      bowl: await rasterize("Its bowl", BOWL, COVERS, DENSE),
      back: await rasterize("Its bowl's back", backArt(OUTLINE), COVERS, DENSE),
    },
    cake = {
      scooped: await rasterize("Cake just scooped", SCOOPED, COVERS, DENSE),
      whole: await rasterize("Cake on a spoon", WHOLE, COVERS, DENSE),
      bitten: await rasterize("Cake, a bite gone", BITTEN, COVERS, DENSE),
    };
  /** In the paw of whoever is just drawn at `p`. */
  return (studio: Studio, arms: Arms, p: Placed, held: HeldSpoon) => {
    const pose = p.arms?.find(({ arm }) => arm === held.arm);
    if (!pose) throw new Error(`${p.id}: no ${held.arm} to hold the spoon`);
    const { c } = studio,
      { paw } = bendArm(studio, p, pose);
    const laid =
      (draw: Draw): Draw =>
      (on) => {
        on.save();
        on.translate(paw.x, paw.y);
        on.rotate((held.turn * Math.PI) / 180);
        on.scale(p.tall / 100, p.tall / 100);
        draw(on);
        on.restore();
      };
    const cream = held.cake && cake[held.cake];
    laid((on) => {
      if (held.rolled)
        return spoonRolled({ ...parts, cake: cream }, held.rolled)(on);
      put(on, spoon);
      if (cream) put(on, cream);
    })(c);
    // The forearm again, over the handle its paw is closed round.
    drawWithin(
      c,
      (on) =>
        void layArm(studio, arms, p, pose, {
          ...{ on, inked: true },
          only: studio.figures.facing(p.id) === "down" ? "forearm" : undefined,
        }),
      (on) => grown(on, () => laid((on) => put(on, spoon))(on)),
    );
    if (held.beforeHead) drawPawAndBracer(studio, arms, p, pose);
  };
}
