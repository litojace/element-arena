/**
 * Voltkit under a pole, all four round it, like a frightened koala: the hips
 * up against the wood, the neck a little lower under the weight of his head,
 * which hangs back to look at us. The near arm and leg go up in front of the
 * pole, the far two behind it (the Blender desk's pose, 30 Dec); each hand
 * closes over its top (grip.ts). The rig has
 * no view of a body on its back, so that is drawn here in its own fur; the
 * head and the tail are the rig's.
 *
 * Drawn in rig units: (0, 0) is on the pole's middle line over the body's
 * middle, its head toward the left.
 */
import type { Part } from "../../../apps/client/src/animation/assets";
import { mixHex } from "../../../apps/client/src/champion-markings";
import { voltkitPolished } from "../../../apps/client/src/champion-redesign/plush/voltkit";
import {
  twoBones,
  type ArmPart,
  type BentArm,
  type Point,
} from "../engine/arms";
import { BONES } from "../engine/skeleton";
import { drawBuiltArm } from "./built-arm";
import type { Torso } from "../engine/figures";
import { LEG } from "../engine/legs";
import type { DrawnLimb, LegPart } from "../engine/limb-roots";
import { markLimb, markTail } from "../engine/figure-ends";
import { markFace } from "../engine/subjects";
import { isLeftOut } from "../engine/lay-arm";
import { lay, layDrawn } from "../engine/lay-parts";
import type { TailPose } from "../engine/tail-chain";
import type { Rooted } from "../engine/tails";
import { put, rasterize, type Picture } from "../engine/paint";
import type { Placed } from "../engine/stage";
import { BODY_ART_IN_RIG, RIG_TALL, type Studio } from "../engine/studio";
import { FOOT } from "./foot";
import { POLE } from "./furniture";
import { drawTipsOver, drawTouch, drawTipsTouch, type Rod } from "./grip";
import { drawGrownLeg } from "./grown-leg";
import { drawBentLeg } from "./leg";
import { drawStaticFur } from "./static-fur";

/** How it holds on, at one moment. */
export interface Cling {
  /** Its neck, and how far its head is turned: PI is upside down. */
  neck: Point & { turn: number };
  /** How its tail hangs, TAIL_TURN round from how it stands. */
  tail: TailPose;
}
/** Still: a scene lets it shiver from there. */
export const CLINGS: Cling = {
  // (As high as the wood lets it: a lamp hangs on the wall behind.)
  neck: { x: -20.6, y: 23.2, turn: -1.95 },
  tail: { bends: [-14, -34, -30, 4, 50] },
};

const { mid, dark } = voltkitPolished.palette!;
const BELLY = "#fff6da";
const PEN = `stroke="${dark}" stroke-width=".68" stroke-linejoin="round" stroke-linecap="round"`;
/** From the side, belly up: his hips against the wood, his chest hanging off it
 *  from both arms. */
const BODY =
  "M-16 13C-15.4 9.4 -12 7.6 -7.4 6C-2.6 4.2 2 2.8 7 2.8C10.4 2.8 12.6 3.6 14.5 4.6C20 7.4 20.6 16 17 21.6C13 27.4 3 28.6 -5 27C-13 25.4 -17 19.4 -16 13Z";
const bodyArt = `<defs><clipPath id="cling-body"><path d="${BODY}"/></clipPath><linearGradient id="cling-coat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffdc78"/><stop offset=".6" stop-color="${mid}"/><stop offset="1" stop-color="#d49a33"/></linearGradient></defs><path d="${BODY}" fill="url(#cling-coat)"/><path d="M-7 2C-6.6 10.4 -2.8 14 2.2 14C7.2 14 11 9.6 11.4 2Z" fill="${BELLY}" clip-path="url(#cling-body)"/><path d="${BODY}" fill="none" ${PEN}/>`;
/** The scarf round a neck that lies along the wood: its
 *  end hangs straight down, as the tail does. Its own cloth and bolt. */
const { accent } = voltkitPolished.palette!;
const scarfArt = `<defs><linearGradient id="cling-cloth" gradientUnits="userSpaceOnUse" x1="0" y1="3" x2="0" y2="31"><stop offset="0" stop-color="${accent}"/><stop offset="1" stop-color="${mixHex(accent, dark, 0.5)}"/></linearGradient></defs><path d="M-9.4 11.4C-3 12.6 2.2 20 -.4 33.4C-4.6 31 -8 27.4 -9.6 22Z" fill="url(#cling-cloth)" ${PEN}/><path d="M3 -8.5L-4.4 .5H-.6L-3 8.5L4.8 -1.5H1Z" transform="translate(-3.5 22.4) scale(.36)" fill="#ffd24a" stroke="${dark}" stroke-width="2" stroke-linejoin="round"/>`;
const BODY_PAPER = { x: -19, y: 0, w: 42, h: 32 } as const;
/** Its scarf hangs lower than its belly. */
const SCARF_PAPER = { ...BODY_PAPER, h: 37 } as const;
const HEAD: readonly Part[] = [
  ...(["earFar", "head", "ears", "eyes", "flame"] as const),
];

/** How he hangs, in radians round his hips: the neck lower than those. */
const SLOPE = { turn: -0.07, x: 14, y: 4 } as const;
/** Where a spot of his body is, as he hangs. */
function hung<At extends Point>(at: At): At {
  const cos = Math.cos(SLOPE.turn),
    sin = Math.sin(SLOPE.turn),
    x = at.x - SLOPE.x,
    y = at.y - SLOPE.y;
  return {
    ...at,
    x: SLOPE.x + x * cos - y * sin,
    y: SLOPE.y + x * sin + y * cos,
  };
}

/** Its arms, from their shoulders to where they hold on, pulled straight, side
 *  by side past the scarf: the near one covers a third of the far one's paw. */
const ARMS = {
  far: {
    arm: "armR",
    from: { x: -11, y: 9.4 },
    paw: { x: -8.9, y: -3.4 },
    /** Out from behind its head, where it can be seen. */
    elbow: -1,
  },
  near: {
    arm: "armL",
    from: { x: -7.2, y: 9.3 },
    paw: { x: -4.6, y: -3.3 },
    elbow: 1,
  },
} as const satisfies Record<
  string,
  { arm: ArmPart; from: Point; paw: Point; elbow: 1 | -1 }
>;
/** Each leg: where it leaves the body, and where it holds on. */
interface Leg {
  leg: LegPart;
  from: Point;
  knee: Point;
  ankle: Point;
  /** Its toes point up over the wood, its sole against it. */
  sole: number;
}
const LEGS = {
  far: {
    leg: "legR",
    from: { x: 16.6, y: 6.8 },
    knee: { x: 18.8, y: 3 },
    ankle: { x: 19.2, y: -1.2 },
    sole: Math.PI + 0.08,
  },
  near: {
    leg: "legL",
    from: { x: 12.2, y: 7.2 },
    knee: { x: 11.4, y: 3 },
    ankle: { x: 11.8, y: -1.2 },
    sole: Math.PI - 0.12,
  },
} as const satisfies Record<string, Leg>;
/** Half as wide as a foot is, in rig units. */
const HALF_FOOT = FOOT.half * BODY_ART_IN_RIG;
/** A leg from its hip over its knee to its sole, against the game's. */
const longOf = (...[hip, knee, ankle]: [Point, Point, Point]) =>
  (Math.hypot(knee.x - hip.x, knee.y - hip.y) +
    Math.hypot(ankle.x - knee.x, ankle.y - knee.y) +
    LEG.ankle) /
  LEG.long;
/** Where the neck of one who clings like that is in its place. */
export const neckOfHanging = (p: Placed, { neck }: Cling) => {
  const size = p.tall / RIG_TALL,
    { x, y, turn } = hung(neck);
  return { x: p.x + x * size, y: p.y + y * size, turn };
};
/** Parts of it that were drawn before on a canvas of their own, on its head. */
export function drawOnHangingHead(
  studio: Studio,
  p: Placed,
  at: Cling,
  from: HTMLCanvasElement,
) {
  const { c } = studio,
    neck = neckOfHanging(p, at);
  c.save();
  c.translate(neck.x, neck.y);
  c.rotate(neck.turn);
  layDrawn(studio, p, "head", { from });
  c.restore();
}
/** For engine/construction.ts: the same torso as standing, on its back, its
 *  bottom at the right. */
const TORSO: Torso = {
  bottom: { x: 19, y: 15 },
  ...{ high: 35.5, back: 12.4, belly: 12.4 },
  turn: -Math.PI / 2 + SLOPE.turn,
};
/** Its legs come out of it toward the beam. */
const UP: Point = { x: 0, y: -1 };
const TAIL_ROOT = hung({ x: 15.4, y: 17 });
const DOWN: Point = { x: 0, y: 1 };
/** From how it stands to how it hangs, in radians. */
const TAIL_TURN = 0.9;
function tailsOf({ tails }: Studio) {
  if (!tails) throw new Error("Its tail hangs, and no film asked for tails");
  return tails;
}
/** Its tail's root, on the body that hangs at `p`. */
function hangingFrom(studio: Studio, p: Placed): Rooted {
  const size = studio.sizeOf(p),
    at = { x: p.x + TAIL_ROOT.x * size, y: p.y + TAIL_ROOT.y * size };
  return {
    ...{ id: p.id, at, turn: TAIL_TURN, size },
    ...{ out: 0, under: Infinity },
  };
}
const drawHangingTail = (studio: Studio, p: Placed, pose: TailPose) =>
  tailsOf(studio).drawRooted(studio, hangingFrom(studio, p), pose);
/** Where the bead at the end of it is. */
export const tipOfHanging = (studio: Studio, p: Placed, pose: TailPose) =>
  tailsOf(studio).tipOfRooted(studio, hangingFrom(studio, p), pose);

export async function paintCling() {
  const [body, scarf] = await Promise.all([
    rasterize("the body that clings", bodyArt, BODY_PAPER, 24),
    rasterize("the scarf that hangs", scarfArt, SCARF_PAPER, 24),
  ]);
  return {
    draw(studio: Studio, p: Placed, at: Cling, t: number, pole: Picture) {
      const { c } = studio,
        s = studio.sizeOf(p);
      const own = ({ x, y }: Point): Point => ({
        x: p.x + x * s,
        y: p.y + y * s,
      });
      const rod: Rod = {
        top: p.y - POLE.thick / 2,
        foot: p.y + POLE.thick / 2,
      };
      const leg = (
        { leg, from, knee, ankle, sole }: Leg,
        lies: "across" | "behind",
      ) => {
        const joints = [own(from), own(knee), own(ankle)] as const,
          [hip, elbow, paw] = joints;
        const limb: DrawnLimb = {
          ...{ who: "voltkit", part: leg, long: longOf(from, knee, ankle) },
          ...{ lies, overBody: lies === "across", joints },
        };
        studio.limbsDrawn.push(limb);
        const bent = {
          ...({ who: "voltkit", size: s, lies, toes: 0 } as const),
          ...{ from: hip, elbow, paw, sole, out: UP },
        };
        if (lies === "across") drawGrownLeg(c, bent, drawTorso);
        else drawBentLeg(c, bent);
        markLimb(studio, p, limb);
      };
      const laid = (
        parts: readonly Part[],
        joint: Part,
        at: Point & { turn: number },
      ) => {
        const spot = own(at);
        c.save();
        c.translate(spot.x, spot.y);
        c.rotate(at.turn);
        lay(studio, p, parts, joint);
        c.restore();
      };
      const onBody = (picture: Picture) => (on: CanvasRenderingContext2D) => {
        on.save();
        on.translate(p.x, p.y);
        on.scale(s, s);
        on.translate(SLOPE.x, SLOPE.y);
        on.rotate(SLOPE.turn);
        on.translate(-SLOPE.x, -SLOPE.y);
        put(on, picture);
        on.restore();
      };
      const drawTorso = onBody(body);
      if (p.fluff) {
        const body = own({ x: 2, y: 15 });
        drawStaticFur(c, t, { ...body, rx: 19 * s, ry: 14 * s }, p.fluff);
      }
      /** From its shoulder over the wood, neither bone ever longer. */
      const builtArm = (way: keyof typeof ARMS) => {
        const { arm, from, paw, elbow } = ARMS[way],
          { upper, fore, half } = BONES.voltkit,
          joint = own(hung(from)),
          ends = twoBones(
            joint,
            own(paw),
            (upper + fore) * BODY_ART_IN_RIG * s,
            elbow,
          ),
          joints = [joint, ends.elbow, ends.paw] as const,
          lies = way === "near" ? "across" : "behind";
        const bent: BentArm = {
          ...({ who: "voltkit", size: s, short: 0, curls: elbow } as const),
          ...{ from: joint, elbow: ends.elbow, paw: ends.paw },
          wide: 2 * half * BODY_ART_IN_RIG * s,
          long: 1,
        };
        studio.armsDrawn.push({ ...bent, arm });
        const limb: DrawnLimb = {
          ...{ who: "voltkit", part: arm, long: bent.long, joints },
          ...{ lies, overBody: way === "near" },
        };
        studio.limbsDrawn.push(limb);
        if (!isLeftOut(studio, "voltkit", arm))
          drawBuiltArm(c, {
            ...{ ...bent, lies, at: "side", lean: 0, bare: true },
            bendsOver: way === "near",
          });
        markLimb(studio, p, limb);
        return bent;
      };
      const farArm = builtArm("far");
      leg(LEGS.far, "behind");
      put(c, pole);
      drawTipsTouch(c, "voltkit", farArm.paw, rod, s);
      drawTouch(c, rod, s, {
        ...{ a: own(hung(ARMS.near.from)), b: own(ARMS.near.paw) },
        half: farArm.wide / 2,
      });
      drawTouch(c, rod, s, {
        ...{ a: own(LEGS.near.knee), b: own(LEGS.near.ankle) },
        half: HALF_FOOT * s,
      });
      if (!isLeftOut(studio, "voltkit", ARMS.far.arm))
        drawTipsOver(c, "voltkit", farArm.paw, rod, s);
      drawHangingTail(studio, p, at.tail);
      markTail(studio, p, own(TAIL_ROOT), DOWN);
      drawTorso(c);
      leg(LEGS.near, "across");
      const neck = own(hung(at.neck));
      if (p.fluff) {
        const middle = {
          x: neck.x + Math.sin(at.neck.turn) * 15 * s,
          y: neck.y - Math.cos(at.neck.turn) * 15 * s,
        };
        drawStaticFur(c, t + 3, { ...middle, rx: 27 * s, ry: 24 * s }, p.fluff);
      }
      builtArm("near");
      if (!studio.figures.necksAreBare()) onBody(scarf)(c);
      laid(HEAD, "head", hung(at.neck));
      markFace(studio, p, { ...neck, turn: at.neck.turn });
      studio.figures.drawAgain();
      studio.built?.push({ p, view: c.getTransform(), torso: TORSO });
    },
  };
}
