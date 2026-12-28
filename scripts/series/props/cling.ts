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
import { bend, type ArmPart, type Point } from "../engine/arms";
import { lay } from "../engine/lay-parts";
import { put, rasterize, type Picture } from "../engine/paint";
import type { Placed } from "../engine/stage";
import { BODY_ART_IN_RIG, type Studio } from "../engine/studio";
import { FOOT } from "./foot";
import { LIMB_FURS } from "./furs";
import { drawGrip } from "./paw-marks";
import { drawSoftLimb } from "./soft-limb";
import { drawStaticFur } from "./static-fur";

/** How it holds on, at one moment. */
export interface Cling {
  /** Its neck, and how far its head is turned: PI is upside down. */
  neck: Point & { turn: number };
  /** The scarf round it, laid on the body the same way. */
  scarf: Point & { turn: number };
  /** The tail about its root, from how the rig draws it. */
  tail: number;
}

const { mid, dark } = voltkitPolished.palette!;
const BELLY = "#fff6da";
const PEN = `stroke="${dark}" stroke-width=".68" stroke-linejoin="round" stroke-linecap="round"`;
/** From the side, belly up: flat where the wood presses it. */
const bodyArt = `<defs><linearGradient id="cling-coat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffdc78"/><stop offset=".6" stop-color="${mid}"/><stop offset="1" stop-color="#d49a33"/></linearGradient></defs><path d="M-16 9C-15 4.6 -10 2.8 -4 2.7C3 2.6 10 2.6 14.5 4.6C20 7.4 20.6 16 17 21.6C13 27.4 3 28.6 -5 27C-13 25.4 -17.6 17 -16 9Z" fill="url(#cling-coat)" ${PEN}/><path d="M-15.2 9.4C-14.2 5.4 -9.6 3.4 -4 3.2C3 3 9.8 3 14 5C16.4 6.2 17.6 8 18 10.4C10 8.4 -7 9.4 -15.2 9.4Z" fill="${BELLY}"/>`;
const BODY_PAPER = { x: -19, y: 0, w: 42, h: 32 } as const;
const HEAD: readonly Part[] = [
  ...(["earFar", "head", "ears", "eyes", "flame"] as const),
];

/** Each arm and leg: where it leaves the body, and where it holds on. */
const ARMS = {
  far: { arm: "armR", from: { x: -9, y: 6 }, paw: { x: -16.5, y: -3.6 } },
  near: { arm: "armL", from: { x: -7, y: 9 }, paw: { x: -8.6, y: -3.4 } },
} as const satisfies Record<string, { arm: ArmPart; from: Point; paw: Point }>;
interface Leg {
  from: Point;
  knee: Point;
  ankle: Point;
  sole?: number;
}
const LEGS = {
  far: {
    from: { x: 14, y: 7 },
    knee: { x: 18, y: 3 },
    ankle: { x: 16.5, y: 0 },
    toes: { x: 17, y: -2.2 },
  },
  near: {
    from: { x: 9.4, y: 8.6 },
    knee: { x: 9, y: 5 },
    ankle: { x: 8.4, y: 1.2 },
    /** Its toes point up over the wood, its sole against it. */
    sole: Math.PI - 0.12,
  },
} as const satisfies Record<string, Leg & { toes?: Point }>;
/** The far ones' ends over the wood: a paw's and a foot's width. */
const GRIPS = {
  arm: { half: 7.6, high: 8 },
  leg: { half: FOOT.half, high: 8.6 },
} as const;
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
      const arm = ({ arm, from, paw }: (typeof ARMS)[keyof typeof ARMS]) => {
        const bent = bend("voltkit", s, own(from), own(paw), 1);
        studio.armsDrawn.push({ ...bent, arm });
        drawSoftLimb(c, { ...bent, kind: "arm", lies: "across" });
        return bent;
      };
      const leg = ({ from, knee, ankle, sole }: Leg) =>
        drawSoftLimb(c, {
          ...{ who: "voltkit", kind: "leg", size: s, lies: "across" },
          ...{ from: own(from), elbow: own(knee), paw: own(ankle), sole },
        });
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
      const farArm = arm(ARMS.far);
      leg(LEGS.far);
      put(c, pole);
      over("arm", farArm.paw);
      over("leg", own(LEGS.far.toes));
      laid(["tail"], "tail", { ...TAIL_ROOT, turn: at.tail });
      c.save();
      c.translate(p.x, p.y);
      c.scale(s, s);
      put(c, body);
      c.restore();
      leg(LEGS.near);
      const neck = own(at.neck);
      if (p.fluff) {
        const middle = {
          x: neck.x + Math.sin(at.neck.turn) * 15 * s,
          y: neck.y - Math.cos(at.neck.turn) * 15 * s,
        };
        drawStaticFur(c, t + 3, { ...middle, rx: 27 * s, ry: 24 * s }, p.fluff);
      }
      arm(ARMS.near);
      laid(["scarf"], "scarf", at.scarf);
      laid(HEAD, "head", at.neck);
      studio.figures.drawAgain();
    },
  };
}
