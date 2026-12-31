/**
 * Tails that bend: in place of the rig's own, for whoever's `Placed` has a
 * `tail`. Its root is where the rig's is, and it is the game's own drawing.
 */
import type { CharacterId } from "@arena/shared";
import type { Facing } from "../../../apps/client/src/animation/controller";
import { placeOf, type Point } from "./arms";
import { createBender } from "./bent-picture";
import { GROUND } from "./legs";
import type { FlameArt } from "./flame-art";
import { drawFlame, type Burning } from "./living-flame";
import { put, type Picture } from "./paint";
import { mix } from "./time";
import type { Placed } from "./stage";
import { BODY_ART_IN_RIG, type Studio } from "./studio";
import { paintTails } from "./tail-art";
import { AS_DRAWN, sitsBy, type TailEnd } from "./tail-end";
import { markTip } from "./tip-lights";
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
/** Only what comes before a place along it, on that side of a line across. */
function clipBefore(c: CanvasRenderingContext2D, { x, y, heading }: Station) {
  const FAR = 200;
  c.translate(x, y);
  c.rotate((-heading * Math.PI) / 180);
  c.beginPath();
  c.rect(-FAR, -FAR, FAR, 2 * FAR);
  c.rotate((heading * Math.PI) / 180);
  c.translate(-x, -y);
  c.clip();
}
/** So near what it lies on, in art units, it leaves its shadow there. */
const TOUCHES = 3;
/** So many links of the strip lie over the part that stays as drawn. */
const LAPS = 2;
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

/** Where a tail's tip is in its place, which way up what it bears is, and how
 *  large an art unit is there. */
export interface Tip {
  at: Point;
  turn: number;
  unit: number;
  /** The end a flame sits on there, if not one as the game draws it. */
  end?: TailEnd;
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
  /** Where the light at its tip is in its place. */
  tipAt(studio: Studio, p: Placed, pose: TailPose): Tip;
  /** The same for a body the rig does not stand. */
  tipOfRooted(studio: Studio, on: Rooted, pose: TailPose): Tip;
  /** What `id` bears at its tail's tip (a flame, a bead), or the light round it,
   *  alone, `size` against the game's. */
  drawTipAlone(
    studio: Studio,
    id: CharacterId,
    tip: Tip,
    size?: number,
    which?: "end" | "glow",
  ): void;
  /** The fire `id` bears, for a tail that isn't one of these. */
  flameOf(id: CharacterId, facing: Facing): FlameArt;
  /** Where its tip is, in rig units from its figure's foot. */
  tipOf(studio: Studio, p: Placed, pose: TailPose): { x: number; y: number };
}
/** How long it is, along itself. */
const lengthOf = (rest: readonly Station[]) =>
  rest.reduce(
    (all, { x, y }, i) =>
      i ? all + Math.hypot(x - rest[i - 1].x, y - rest[i - 1].y) : 0,
    0,
  );
/** A bead with so much of its light left: darker, and nearly gray. */
const dulled = (lit: number) =>
  `brightness(${mix(0.4, 1, lit)}) saturate(${mix(0.35, 1, lit)})`;
export async function createTails(
  cast: readonly CharacterId[],
): Promise<Tails> {
  const artOf = await paintTails(cast),
    bend = createBender(),
    drawn: DrawnTail[] = [];

  /** Where it starts, in rig units from its figure's foot. */
  function rootOf({ figures }: Studio, id: CharacterId): Point {
    const facing = figures.facing(id),
      joint = figures.joint(id, "tail"),
      { fromJoint } = artOf(id, facing);
    return {
      x: joint.x + fromJoint.x * BODY_ART_IN_RIG * tailSide(facing),
      y: joint.y + fromJoint.y * BODY_ART_IN_RIG,
    };
  }
  /** Where the rig has it on `p`, and what is under it. */
  function onIts(studio: Studio, p: Placed): Rooted {
    const root = rootOf(studio, p.id),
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
      { rest, still } = artOf(on.id, facing),
      side = tailSide(facing),
      ground: Ground = {
        under: on.under / BODY_ART_IN_RIG,
        ends:
          pose.edge === undefined
            ? undefined
            : (pose.edge - on.out * side) / BODY_ART_IN_RIG,
      };
    return { rest, side, ground, chain: posed(rest, pose, ground, still) };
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
  /** The air against the fire at its tip, which goes with body and tail, in
   *  art units a second as the pen is at its root. */
  function airOn(
    { size }: Rooted,
    side: number,
    rest: readonly Station[],
    { goes }: TailPose,
  ): Point {
    if (!goes) return { x: 0, y: 0 };
    const unit = size * BODY_ART_IN_RIG,
      long = lengthOf(rest);
    return {
      x: -goes.own.x * long - (goes.body.x / unit) * side,
      y: -goes.own.y * long - goes.body.y / unit,
    };
  }
  /** The pen where a flame of that size sits on such an `end`, from where the
   *  tail's last point is. */
  function toSeat(
    { c }: Studio,
    { rest, root, flame }: ReturnType<typeof artOf>,
    end: TailEnd,
    size: number,
  ) {
    if (!flame) return;
    const { x, y } = rest[rest.length - 1],
      sits = sitsBy(flame, { x: x + root.x, y: y + root.y }, end, size);
    c.translate(sits.x, sits.y);
  }
  const endOf = (
    { reach }: ReturnType<typeof artOf>,
    chain: readonly Station[],
  ): TailEnd => ({ heading: chain[chain.length - 1].heading, reach });
  /** What is at its tip: fire upright, a bead turned with it. */
  function drawTip(
    studio: Studio,
    art: ReturnType<typeof artOf>,
    chain: readonly Station[],
    pose: TailPose,
    which: "glow" | "end",
    air?: Burning["air"],
  ) {
    const { c, now } = studio,
      { rest, end, glow, root, tip, flame } = art,
      was = rest[rest.length - 1],
      is = chain[chain.length - 1],
      fire = tip === "fire" ? (pose.fire ?? 1) : 1;
    if (!fire) return;
    c.save();
    c.translate(is.x, is.y);
    toSeat(studio, art, endOf(art, chain), fire);
    if (tip === "bead") c.rotate(((was.heading - is.heading) * Math.PI) / 180);
    c.scale(fire, fire);
    c.translate(-was.x - root.x, -was.y - root.y);
    const lit = tip === "bead" ? (pose.lit ?? 1) : 1;
    if (which === "glow") {
      c.globalAlpha *= lit;
      put(c, glow);
    } else if (flame) drawFlame(c, flame, { t: now, air });
    else {
      if (lit < 1) c.filter = dulled(lit);
      put(c, end);
    }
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
    const asDrawn = (picture?: Picture) => {
      if (!picture) return;
      const { c } = studio;
      c.save();
      c.translate(-art.root.x, -art.root.y);
      put(c, picture);
      c.restore();
    };
    atRoot(studio, on, side, () => {
      asDrawn(art.join?.under);
      drawContact(studio, chain, ground);
      // (A light round a bead is behind it, one round a flame before the
      //  tail: over it, both would only pale it a little.)
      drawTip(studio, art, chain, pose, "glow");
      // (What stays as drawn turns too tight for a strip: it is laid down as
      //  it is, and the strip goes on from there.)
      const from = Math.round(art.still * (chain.length - 1));
      if (from) {
        studio.c.save();
        clipBefore(studio.c, chain[from]);
        asDrawn(art.length);
        studio.c.restore();
      }
      const start = Math.max(0, from - LAPS);
      bend(
        ...([studio.c, art.length, art.root] as const),
        ...([rest.slice(start), chain.slice(start), from > 0] as const),
      );
      asDrawn(art.join?.over);
      drawTip(studio, art, chain, pose, "end", airOn(on, side, rest, pose));
      if (facing !== "up") markTip(studio, on.id, chain[chain.length - 1], 1);
    });
    drawn.push({
      ...{ who: on.id, facing, rest, chain, ground },
      lit: facing !== "up",
    });
  }
  function tipOfRooted(studio: Studio, on: Rooted, pose: TailPose): Tip {
    const art = artOf(on.id, studio.figures.facing(on.id)),
      { rest, side, chain } = held(studio, on, pose),
      unit = on.size * BODY_ART_IN_RIG,
      is = chain[chain.length - 1],
      was = rest[rest.length - 1],
      x = is.x * side * unit,
      y = is.y * unit,
      cos = Math.cos(on.turn),
      sin = Math.sin(on.turn),
      turns = ((was.heading - is.heading) * Math.PI) / 180;
    return {
      at: { x: on.at.x + x * cos - y * sin, y: on.at.y + x * sin + y * cos },
      turn: on.turn + (art.tip === "bead" ? turns * side : 0),
      unit,
      end: endOf(art, chain),
    };
  }
  return {
    drawn,
    tipOfRooted,
    tipAt: (studio, p, pose) => tipOfRooted(studio, onIts(studio, p), pose),
    drawTipAlone(
      studio,
      id,
      { at, turn, unit, end = AS_DRAWN },
      size = 1,
      which = "end",
    ) {
      const { c, figures } = studio,
        facing = figures.facing(id),
        art = artOf(id, facing),
        { rest, root, flame, [which]: picture } = art,
        { x, y } = rest[rest.length - 1];
      c.save();
      c.translate(at.x, at.y);
      c.rotate(turn);
      c.scale(unit * tailSide(facing), unit);
      toSeat(studio, art, end, size);
      c.scale(size, size);
      c.translate(-x - root.x, -y - root.y);
      if (flame && which === "end") drawFlame(c, flame, { t: studio.now });
      else put(c, picture);
      c.restore();
      markTip(studio, id, at, unit);
    },
    ownBends: (id: CharacterId, facing: Facing) =>
      bendsOf(artOf(id, facing).rest),
    draw: (studio, p, pose) => drawRooted(studio, onIts(studio, p), pose),
    drawRooted,
    drawFire(studio, p, pose) {
      const on = onIts(studio, p),
        art = artOf(p.id, studio.figures.facing(p.id)),
        { chain, side } = held(studio, on, pose);
      atRoot(studio, on, side, () =>
        drawTip(
          ...([studio, art, chain, pose, "end"] as const),
          airOn(on, side, art.rest, pose),
        ),
      );
    },
    flameOf(id, facing) {
      const { flame } = artOf(id, facing);
      if (!flame) throw new Error(`${id} has no fire at its tail's tip`);
      return flame;
    },
    tipOf(studio, p, pose) {
      const root = rootOf(studio, p.id),
        { side, chain } = held(studio, onIts(studio, p), pose),
        { x, y } = chain[chain.length - 1];
      return {
        x: root.x + x * side * BODY_ART_IN_RIG,
        y: root.y + y * BODY_ART_IN_RIG,
      };
    },
  };
}
