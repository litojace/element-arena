/**
 * Voltkit under a pole, all four round it, like a frightened koala: the belly
 * pressed up against the wood, both arms from the shoulders and both legs from
 * the hips over its top, and the head hanging back to look at us. The rig has
 * no view of a body on its back, so that is drawn here in its own fur; the
 * head and the tail are the rig's.
 *
 * Drawn in rig units: (0, 0) is on the pole's middle line over the body's
 * middle, its head toward the left.
 */
import { CHAMPION_OUTLINE } from "../../../apps/client/src/art-outline";
import type { Part } from "../../../apps/client/src/animation/assets";
import { voltkitPolished } from "../../../apps/client/src/champion-redesign/plush/voltkit";
import {
  bend,
  twoBones,
  type ArmPart,
  type BentArm,
  type Point,
} from "../engine/arms";
import { BONES } from "../engine/skeleton";
import { drawBuiltArm } from "./built-arm";
import type { Torso } from "../engine/figures";
import { LEG } from "../engine/legs";
import type { LegPart } from "../engine/limb-roots";
import { lay } from "../engine/lay-parts";
import { put, rasterize, type Picture } from "../engine/paint";
import type { Placed } from "../engine/stage";
import { BODY_ART_IN_RIG, type Studio } from "../engine/studio";
import { drawWithin } from "../engine/within";
import { FOOT } from "./foot";
import { LIMB_FURS } from "./furs";
import { drawGrip } from "./paw-marks";
import { drawBentLeg, drawStillBody } from "./leg";
import { drawSoftArm } from "./soft-arm";
import { drawStaticFur } from "./static-fur";

/** How it holds on, at one moment. */
export interface Cling {
  /** Its neck, and how far its head is turned: PI is upside down. */
  neck: Point & { turn: number };
  /** The scarf round it, laid on the body the same way. */
  scarf: Point & { turn: number };
  /** Its arms on their bones, both from one shoulder's height and both to be
   *  seen: the new way, for the sheets until the shots take it. */
  onBones?: boolean;
  /** The tail about its root, from how the rig draws it. */
  tail: number;
}

const { mid, dark } = voltkitPolished.palette!;
const BELLY = "#fff6da";
const PEN = `stroke="${dark}" stroke-width=".68" stroke-linejoin="round" stroke-linecap="round"`;
/** From the side, belly up: flat where the wood presses it. */
const bodyArt = `<defs><linearGradient id="cling-coat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffdc78"/><stop offset=".6" stop-color="${mid}"/><stop offset="1" stop-color="#d49a33"/></linearGradient></defs><path d="M-16 9C-15 4.6 -10 2.8 -4 2.7C3 2.6 10 2.6 14.5 4.6C20 7.4 20.6 16 17 21.6C13 27.4 3 28.6 -5 27C-13 25.4 -17.6 17 -16 9Z" fill="url(#cling-coat)" ${PEN}/><path d="M-7 3C-6.6 9.4 -2.8 13.4 2.2 13.4C7.2 13.4 11 9.6 11.4 3.6C7 2.7 -1 2.7 -7 3Z" fill="${BELLY}"/>`;
const BODY_PAPER = { x: -19, y: 0, w: 42, h: 32 } as const;
const HEAD: readonly Part[] = [
  ...(["earFar", "head", "ears", "eyes", "flame"] as const),
];

/** Each arm and leg: where it leaves the body, and where it holds on. */
const ARMS = {
  far: {
    arm: "armR",
    from: { x: -11, y: 7.4 },
    paw: { x: -14.8, y: -3.6 },
    /** Out from behind its head, where it can be seen. */
    elbow: -1,
  },
  near: {
    arm: "armL",
    from: { x: -7, y: 9 },
    paw: { x: -6.6, y: -3.4 },
    elbow: 1,
  },
} as const satisfies Record<
  string,
  { arm: ArmPart; from: Point; paw: Point; elbow: 1 | -1 }
>;
/** The same two on their bones: the far one shows between the cheek and the
 *  near one, which leaves the body well past the scarf. */
const BUILT_ARMS = {
  far: { ...ARMS.far, from: { x: -10.4, y: 8.6 }, paw: { x: -14.2, y: -3.4 } },
  near: { ...ARMS.near, from: { x: -7.4, y: 10.2 }, paw: { x: -3.6, y: -3.2 } },
} as const;
interface Leg {
  leg: LegPart;
  from: Point;
  knee: Point;
  ankle: Point;
  sole?: number;
}
const LEGS = {
  far: {
    leg: "legR",
    from: { x: 16.6, y: 7.2 },
    knee: { x: 19.8, y: 3.8 },
    ankle: { x: 19.3, y: 0 },
    toes: { x: 20.2, y: -2.2 },
  },
  near: {
    leg: "legL",
    from: { x: 12.2, y: 10 },
    knee: { x: 12.4, y: 5.8 },
    ankle: { x: 11.4, y: 1.6 },
    /** Its toes point up over the wood, its sole against it. */
    sole: Math.PI - 0.12,
  },
} as const satisfies Record<string, Leg & { toes?: Point }>;
/** A leg from its hip over its knee to its sole, against the game's. */
const longOf = (...[hip, knee, ankle]: [Point, Point, Point]) =>
  (Math.hypot(knee.x - hip.x, knee.y - hip.y) +
    Math.hypot(ankle.x - knee.x, ankle.y - knee.y) +
    LEG.ankle) /
  LEG.long;
/** The far ones' ends over the wood: a paw's and a foot's width. */
const GRIPS = {
  arm: { half: 7.6, high: 8 },
  leg: { half: FOOT.half, high: 8.6 },
} as const;
/** For engine/construction.ts: the same torso as standing, on its back, its
 *  bottom at the right. */
const TORSO: Torso = {
  bottom: { x: 19, y: 15 },
  ...{ high: 35.5, back: 12.4, belly: 12.4, turn: -Math.PI / 2 },
};
/** Its legs come out of it toward the beam. */
const UP: Point = { x: 0, y: -1 };
const TAIL_ROOT: Point = { x: 17, y: 17 };

export async function paintCling() {
  const body = await rasterize("the body that clings", bodyArt, BODY_PAPER, 24);
  return {
    draw(studio: Studio, p: Placed, at: Cling, t: number, pole: Picture) {
      const { c } = studio,
        s = studio.sizeOf(p);
      const own = ({ x, y }: Point): Point => ({
        x: p.x + x * s,
        y: p.y + y * s,
      });
      const arm = ({
        arm,
        from,
        paw,
        elbow,
      }: (typeof ARMS)[keyof typeof ARMS]) => {
        const bent = bend("voltkit", s, own(from), own(paw), elbow);
        studio.armsDrawn.push({ ...bent, arm });
        const joints = [bent.from, bent.elbow, bent.paw] as const;
        studio.limbsDrawn.push({
          ...{ who: "voltkit", part: arm, long: bent.long },
          ...{ lies: "across", overBody: true, joints },
        });
        drawSoftArm(c, {
          ...bent,
          ...{ lies: "across", lean: Math.PI, itsBody: drawTorso },
        });
        return bent;
      };
      const leg = (
        { leg, from, knee, ankle, sole }: Leg,
        lies: "across" | "behind",
      ) => {
        const joints = [own(from), own(knee), own(ankle)] as const,
          [hip, elbow, paw] = joints;
        studio.limbsDrawn.push({
          ...{ who: "voltkit", part: leg, long: longOf(from, knee, ankle) },
          ...{ lies, overBody: lies === "across", joints },
        });
        const bent = {
          ...({ who: "voltkit", size: s, lies, toes: 0 } as const),
          ...{ from: hip, elbow, paw, sole, out: UP },
        };
        drawBentLeg(c, bent);
        if (lies === "across")
          drawWithin(
            c,
            drawTorso,
            (on) => drawBentLeg(on, bent),
            (on) => drawStillBody(on, bent),
          );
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
      const drawTorso = (on: CanvasRenderingContext2D) => {
        on.save();
        on.translate(p.x, p.y);
        on.scale(s, s);
        put(on, body);
        on.restore();
      };
      /** What comes over the wood from behind: only its round end shows. */
      const over = (kind: "arm" | "leg", to: Point) => {
        c.save();
        c.translate(to.x, to.y);
        c.scale(s * BODY_ART_IN_RIG, s * BODY_ART_IN_RIG);
        drawGrip(c, LIMB_FURS.voltkit[kind], GRIPS[kind], CHAMPION_OUTLINE);
        c.restore();
      };
      if (p.fluff) {
        const body = own({ x: 2, y: 15 });
        drawStaticFur(c, t, { ...body, rx: 19 * s, ry: 14 * s }, p.fluff);
      }
      /** From its shoulder over the wood, neither bone ever longer. */
      const builtArm = (way: keyof typeof BUILT_ARMS) => {
        const { arm, from, paw, elbow } = BUILT_ARMS[way],
          { upper, fore, half } = BONES.voltkit,
          joint = own(from),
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
        studio.limbsDrawn.push({
          ...{ who: "voltkit", part: arm, long: bent.long, joints },
          ...{ lies, overBody: way === "near" },
        });
        drawBuiltArm(c, { ...bent, lies, at: "side", lean: 0 });
        return bent;
      };
      const farArm = at.onBones ? builtArm("far") : arm(ARMS.far);
      leg(LEGS.far, "behind");
      put(c, pole);
      over("arm", farArm.paw);
      over("leg", own(LEGS.far.toes));
      laid(["tail"], "tail", { ...TAIL_ROOT, turn: at.tail });
      drawTorso(c);
      leg(LEGS.near, "across");
      const neck = own(at.neck);
      if (p.fluff) {
        const middle = {
          x: neck.x + Math.sin(at.neck.turn) * 15 * s,
          y: neck.y - Math.cos(at.neck.turn) * 15 * s,
        };
        drawStaticFur(c, t + 3, { ...middle, rx: 27 * s, ry: 24 * s }, p.fluff);
      }
      if (at.onBones) builtArm("near");
      else arm(ARMS.near);
      laid(["scarf"], "scarf", at.scarf);
      laid(HEAD, "head", at.neck);
      studio.figures.drawAgain();
      studio.built?.push({ p, view: c.getTransform(), torso: TORSO });
    },
  };
}
