/**
 * Voltkit at the box, one ear bent down to its lid. The head, the two round
 * ears, the tail and the body are the rig's own, laid here a piece at a time
 * (lid-body.ts); each arm is whole, on its bones, from that body's shoulder to
 * its paw: there is no paw here without its arm.
 */
import type { Part } from "../../../apps/client/src/animation/assets";
import type { ArmPart, BentArm, Point } from "../engine/arms";
import { isLeftOut } from "../engine/lay-arm";
import { EARS, lay, turnAbout } from "../engine/lay-parts";
import { BONES, type Bones } from "../engine/skeleton";
import type { Placed } from "../engine/stage";
import { BODY_ART_IN_RIG, type Studio } from "../engine/studio";
import { BASE, drawBentEar } from "./bent-ear";
import { drawBuiltArm } from "./built-arm";
import { layGoggles } from "./goggles";
import {
  drawChest,
  drawLidBody,
  hiddenLimb,
  shoulderAt,
  type LidBody,
} from "./lid-body";

/** An arm on its bones, and where it goes: behind the box with its body, onto
 *  the lid, over its far edge, or up beside the head. */
export interface LidArm {
  arm: ArmPart;
  bones: Bones;
  goes: "behind" | "onLid" | "up";
}
/** Where all of it is at one moment, in the room's own units. */
export interface OverTheLid {
  /** The middle of the box's foot. */
  box: number;
  /** Where its body is: behind the box; at its right end, as deep in the
   *  picture as the box's back, so what is over the lid or past that end is
   *  before the box; or before all of it. */
  side: "behind" | "end" | "before";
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
  /** The tail about its root, from how the rig draws it. */
  tail: { sway: number };
}

const HEAD: readonly Part[] = ["head", "eyes"];
/** The far edge of the lid: what is behind the box ends there. */
const LID_BACK = 489.5;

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
    drawBentEar(studio, p, at);
    c.save();
    c.translate(neck.x, neck.y);
    c.rotate(neck.turn);
    lay(studio, p, HEAD, "head");
    const askew = at.askew ?? 0;
    studio.goggles.push({ p, askew });
    layGoggles(studio, p, askew);
    c.restore();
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
    studio.limbsDrawn.push(hiddenLimb(it.arm, [from, elbow, paw]));
    if (isLeftOut(studio, "voltkit", it.arm)) return;
    drawBuiltArm(studio.c, {
      ...bent,
      lies: "behind",
      at: it.arm === "armR" ? "right" : "left",
      lean: at.body.turn,
    });
  }
  const those = (at: OverTheLid, where: readonly LidArm["goes"][]) =>
    at.arms.filter(({ goes }) => where.includes(goes));
  function drawAll(studio: Studio, p: Placed, at: OverTheLid) {
    drawLidBody(studio, p, { ...at, tail: at.tail.sway }, () => {
      for (const it of at.arms) drawArm(studio, p, at, it);
    });
    drawHead(studio, p, at);
  }
  return {
    /** All that the box stands before. */
    behind(studio: Studio, p: Placed, at: OverTheLid) {
      if (at.side === "before") return;
      drawLidBody(studio, p, { ...at, tail: at.tail.sway }, () => {
        for (const it of those(at, ["behind", "up"]))
          drawArm(studio, p, at, it);
      });
      if (!at.onLid) drawHead(studio, p, at);
      studio.figures.drawAgain();
    },
    /** What lies over the lid and its edge. */
    before(studio: Studio, p: Placed, at: OverTheLid) {
      const { c } = studio;
      if (at.side === "before") drawAll(studio, p, at);
      else {
        for (const it of those(at, ["onLid"])) drawArm(studio, p, at, it);
        // (Their shoulders are under its scarf. From behind the box only what
        // is over the lid's far edge is seen.)
        c.save();
        if (at.side === "behind") {
          c.beginPath();
          c.rect(at.box - 400, LID_BACK - 400, 800, 400);
          c.clip();
        }
        drawChest(studio, p, at);
        c.restore();
        if (at.onLid) drawHead(studio, p, at);
      }
      studio.figures.drawAgain();
    },
  };
}
