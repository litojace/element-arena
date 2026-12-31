/**
 * Voltkit at the box, one ear bent down to its lid. The head, the two round
 * ears, the tail and the body are the rig's own, laid here a piece at a time
 * (lid-body.ts); each arm is whole, on its bones, from that body's shoulder to
 * its paw: there is no paw here without its arm.
 */
import type { TailPose } from "../engine/tail-chain";
import type { Part } from "../../../apps/client/src/animation/assets";
import type { ArmPart, BentArm, Point } from "../engine/arms";
import { isLeftOut } from "../engine/lay-arm";
import { markLimb } from "../engine/figure-ends";
import type { LimbLayer } from "../engine/limb-layers";
import { EARS, lay, turnAbout } from "../engine/lay-parts";
import { BONES, type Bones } from "../engine/skeleton";
import type { Placed } from "../engine/stage";
import { BODY_ART_IN_RIG, type Studio } from "../engine/studio";
import { BASE, drawBentEar } from "./bent-ear";
import { drawBuiltArm } from "./built-arm";
import { markFace } from "../engine/subjects";
import { layGoggles } from "./goggles";
import {
  drawChest,
  drawLidBody,
  hiddenLimb,
  shoulderAt,
  type LidBody,
} from "./lid-body";

/** An arm on its bones, and where it goes: onto the lid, or up beside the
 *  head. */
export interface LidArm {
  arm: ArmPart;
  bones: Bones;
  goes: "onLid" | "up";
}
/** Where all of it is at one moment, in the room's own units. Its body is at
 *  the box's right end, as deep in the picture as the box's back: what is over
 *  the lid or past that end is before the box. */
export interface OverTheLid {
  /** The middle of the box's foot. */
  box: number;
  neck: { x: number; y: number; turn: number };
  /** Its head is over the wood, not behind it still. */
  onLid: boolean;
  /** The ear nearer the lid's end: 0 up, 1 bent down onto the wood, and
   *  below 0 tucked in over the head. */
  bent: number;
  /** How far its goggles have slipped, radians. */
  askew?: number;
  /** The other ear, turned about its base. */
  pricked: number;
  body: LidBody;
  arms: readonly LidArm[];
  tail: TailPose;
}

const HEAD: readonly Part[] = ["head", "eyes"];
const LAYERS = {
  onLid: "over everything",
  up: "behind its body",
} as const satisfies Record<LidArm["goes"], LimbLayer>;
/** Where an arm goes: as posed, or as check-layers.mts asks. */
function lidLayer({ laidAs }: Studio, { arm, goes }: LidArm) {
  const asked = laidAs?.who === "voltkit" && laidAs.limb === arm,
    to = !asked ? goes : laidAs.layer === LAYERS.onLid ? "onLid" : "up";
  return { goes: to, layer: LAYERS[to] };
}

export function overTheLid() {
  function drawHead(studio: Studio, p: Placed, at: OverTheLid) {
    const { c } = studio,
      { neck } = at;
    c.save();
    c.translate(neck.x, neck.y);
    c.rotate(neck.turn);
    turnAbout(c, { x: -BASE.x, y: BASE.y }, at.pricked);
    lay(studio, p, EARS, "head", "right");
    c.restore();
    drawBentEar(studio, at);
    c.save();
    c.translate(neck.x, neck.y);
    c.rotate(neck.turn);
    lay(studio, p, HEAD, "head");
    const askew = at.askew ?? 0;
    studio.goggles.push({ p, askew });
    layGoggles(studio, p, askew);
    c.restore();
    markFace(studio, p, neck);
  }
  function drawArm(studio: Studio, p: Placed, at: OverTheLid, it: LidArm) {
    const size = studio.sizeOf(p),
      unit = size * BODY_ART_IN_RIG,
      { upper, fore, half } = BONES.voltkit,
      from = shoulderAt(studio, p, at.neck, at.body, it.arm),
      out = it.arm === "armR" ? 1 : -1;
    const along = (from: Point, turned: number, bone: number): Point => {
      const turn = at.body.turn - (out * turned * Math.PI) / 180;
      return {
        x: from.x - Math.sin(turn) * bone * unit,
        y: from.y + Math.cos(turn) * bone * unit,
      };
    };
    const elbow = along(from, it.bones.upper, upper),
      paw = along(elbow, it.bones.fore, fore),
      bent: BentArm = {
        ...({ who: "voltkit", size, short: 0, long: 1 } as const),
        ...{ curls: out, from, elbow, paw, wide: 2 * half * unit },
      };
    studio.armsDrawn.push({ ...bent, arm: it.arm });
    const limb = hiddenLimb(it.arm, [from, elbow, paw]);
    studio.limbsDrawn.push(limb);
    if (isLeftOut(studio, "voltkit", it.arm)) return;
    drawBuiltArm(studio.c, {
      ...bent,
      lies: "behind",
      at: it.arm === "armR" ? "right" : "left",
      lean: at.body.turn,
    });
    markLimb(studio, p, limb);
  }
  const drawThose = (
    studio: Studio,
    p: Placed,
    at: OverTheLid,
    where: LidArm["goes"],
  ) => {
    for (const it of at.arms) {
      const { goes, layer } = lidLayer(studio, it);
      if (goes !== where) continue;
      studio.limbsLaid.push({ who: "voltkit", limb: it.arm, layer });
      drawArm(studio, p, at, it);
    }
  };
  return {
    /** All that the box stands before. */
    behind(studio: Studio, p: Placed, at: OverTheLid) {
      drawLidBody(studio, p, at, () => drawThose(studio, p, at, "up"));
      if (!at.onLid) drawHead(studio, p, at);
      studio.figures.drawAgain();
    },
    /** What lies over the lid and its edge. */
    before(studio: Studio, p: Placed, at: OverTheLid) {
      drawThose(studio, p, at, "onLid");
      // (Their shoulders are under its scarf.)
      drawChest(studio, p, at);
      if (at.onLid) drawHead(studio, p, at);
      studio.figures.drawAgain();
    },
  };
}
