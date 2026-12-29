/**
 * Tails that bend: in place of the rig's own, for whoever's `Placed` has a
 * `tail`. Its root is where the rig's is, and it is the game's own drawing.
 */
import type { CharacterId } from "@arena/shared";
import type { Facing } from "../../../apps/client/src/animation/controller";
import { placeOf, type Point } from "./arms";
import { createBender } from "./bent-picture";
import { GROUND } from "./legs";
import { put } from "./paint";
import type { Placed } from "./stage";
import { BODY_ART_IN_RIG, type Studio } from "./studio";
import { paintTails } from "./tail-art";
import {
  bendsOf,
  posed,
  type Ground,
  type Station,
  type TailPose,
} from "./tail-chain";

/** Which way a tail goes in the picture: 1 is to the viewer's right. */
export const tailSide = (facing: Facing) =>
  facing === "down" || facing === "left" ? 1 : -1;

/** One whole tail as it was drawn, for check-tails.mts. */
export interface DrawnTail {
  who: CharacterId;
  facing: Facing;
  rest: readonly Station[];
  chain: readonly Station[];
  ground: Ground;
  /** Its light, a flame or a bead, could be hidden: its body is before it. */
  lit: boolean;
}
/** So near what it lies on, in art units, it leaves its shadow there. */
const TOUCHES = 3;
/** The cosine of a turn that still has it on its feet. */
const UPRIGHT = 0.95;

/** A tail's root, for a body that a scene lays itself. */
export interface Rooted {
  id: CharacterId;
  /** Where it is in its place, and how far its figure is turned. */
  at: Point;
  turn: number;
  size: number;
  /** In rig units: how far out from its figure's foot, for a pose's `edge`,
   *  and how far under it the ground is. */
  out: number;
  under: number;
}

export interface Tails {
  /** All that were drawn since somebody last emptied it. */
  drawn: DrawnTail[];
  /** The game's own way of holding it, to start a pose from. */
  ownBends(id: CharacterId, facing: Facing): number[];
  draw(studio: Studio, p: Placed, pose: TailPose): void;
  /** The same for a body the rig does not stand. */
  drawRooted(studio: Studio, on: Rooted, pose: TailPose): void;
  /** Its flame alone, for one that shines by itself. */
  drawFire(studio: Studio, p: Placed, pose: TailPose): void;
  /** Where its tip is, in rig units from its figure's foot. */
  tipOf(studio: Studio, p: Placed, pose: TailPose): { x: number; y: number };
}
export async function createTails(
  cast: readonly CharacterId[],
): Promise<Tails> {
  const artOf = await paintTails(cast),
    bend = createBender(),
    drawn: DrawnTail[] = [];

  /** Where the rig has it on `p`, and what is under it. */
  function onIts(studio: Studio, p: Placed): Rooted {
    const root = studio.figures.joint(p.id, "tail"),
      // (Turned over in the air, it has nothing under it.)
      upright = Math.cos(p.turn ?? 0) > UPRIGHT;
    return {
      ...{ id: p.id, at: placeOf(studio, p, root), out: root.x },
      ...{ turn: p.turn ?? 0, size: studio.sizeOf(p) },
      under: upright ? GROUND + (p.rise ?? 0) - root.y : Infinity,
    };
  }
  /** Its links, in art units about its root. */
  function held({ figures }: Studio, on: Rooted, pose: TailPose) {
    const facing = figures.facing(on.id),
      { rest } = artOf(on.id, facing),
      side = tailSide(facing),
      ground: Ground = {
        under: on.under / BODY_ART_IN_RIG,
        ends:
          pose.edge === undefined
            ? undefined
            : (pose.edge - on.out * side) / BODY_ART_IN_RIG,
      };
    return { rest, side, ground, chain: posed(rest, pose, ground) };
  }
  /** The pen at its root, in art units, the tail to the right. */
  function atRoot(
    { c }: Studio,
    { at, turn, size }: Rooted,
    side: number,
    draw: () => void,
  ) {
    const unit = size * BODY_ART_IN_RIG;
    c.save();
    c.translate(at.x, at.y);
    c.rotate(turn);
    c.scale(unit * side, unit);
    draw();
    c.restore();
  }
  /** What is at its tip: fire upright, a bead turned with it. */
  function drawTip(
    { c }: Studio,
    { rest, end, glow, root, tip }: ReturnType<typeof artOf>,
    chain: readonly Station[],
    pose: TailPose,
    which: "glow" | "end",
  ) {
    const was = rest[rest.length - 1],
      is = chain[chain.length - 1],
      fire = tip === "fire" ? (pose.fire ?? 1) : 1;
    if (!fire) return;
    c.save();
    c.translate(is.x, is.y);
    if (tip === "bead") c.rotate(((was.heading - is.heading) * Math.PI) / 180);
    c.scale(fire, fire);
    c.translate(-was.x - root.x, -was.y - root.y);
    put(c, which === "glow" ? glow : end);
    c.restore();
  }
  /** Dark right under what lies on something. */
  function drawContact(
    { c }: Studio,
    chain: readonly Station[],
    { under, ends = Infinity }: Ground,
  ) {
    c.save();
    for (const { x, y, half } of chain) {
      const off = under - y - half;
      if (off > TOUCHES || x > ends) continue;
      c.fillStyle = `rgba(40,18,10,${0.035 * (1 - Math.max(0, off) / TOUCHES)})`;
      c.beginPath();
      c.ellipse(x, under - 0.6, half * 1.1, half * 0.24, 0, 0, 7);
      c.fill();
    }
    c.restore();
  }
  function drawRooted(studio: Studio, on: Rooted, pose: TailPose) {
    const facing = studio.figures.facing(on.id),
      art = artOf(on.id, facing),
      { rest, chain, ground, side } = held(studio, on, pose);
    atRoot(studio, on, side, () => {
      drawContact(studio, chain, ground);
      // (A light round a bead is behind it, one round a flame before the
      //  tail: over it, both would only pale it a little.)
      drawTip(studio, art, chain, pose, "glow");
      bend(studio.c, art.length, art.root, rest, chain);
      drawTip(studio, art, chain, pose, "end");
    });
    drawn.push({
      ...{ who: on.id, facing, rest, chain, ground },
      lit: facing !== "up",
    });
  }
  return {
    drawn,
    ownBends: (id: CharacterId, facing: Facing) =>
      bendsOf(artOf(id, facing).rest),
    draw: (studio, p, pose) => drawRooted(studio, onIts(studio, p), pose),
    drawRooted,
    drawFire(studio, p, pose) {
      const on = onIts(studio, p),
        art = artOf(p.id, studio.figures.facing(p.id)),
        { chain, side } = held(studio, on, pose);
      atRoot(studio, on, side, () => drawTip(studio, art, chain, pose, "end"));
    },
    tipOf(studio, p, pose) {
      const root = studio.figures.joint(p.id, "tail"),
        { side, chain } = held(studio, onIts(studio, p), pose),
        { x, y } = chain[chain.length - 1];
      return {
        x: root.x + x * side * BODY_ART_IN_RIG,
        y: root.y + y * BODY_ART_IN_RIG,
      };
    },
  };
}
