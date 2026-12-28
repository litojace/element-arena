/**
 * Voltkit behind the box, over its lid, one ear bent down to the wood. The
 * head, the two round ears and the tail are the rig's own, laid here a piece
 * at a time (its body: lid-body.ts); only the paws' ends are drawn, in its pen.
 *
 * It comes up behind the box and lays its chin on the lid before it: a piece
 * changes sides only while it is clear above the lid, where neither covers.
 */
import type { Part } from "../../../apps/client/src/animation/assets";
import { EARS, lay, turnAbout } from "../engine/lay-parts";
import { put, rasterize } from "../engine/paint";
import type { Placed } from "../engine/stage";
import { BODY_ART_IN_RIG, type Studio } from "../engine/studio";
import { bend, type ArmPart, type BentArm, type Point } from "../engine/arms";
import { BONES, type Bones } from "../engine/skeleton";
import { BASE, drawBentEar } from "./bent-ear";
import { drawBuiltArm } from "./built-arm";
import { layGoggles } from "./goggles";
import { drawLidBody, hiddenLimb, jointAt, type LidBody } from "./lid-body";
import { drawLimb } from "./limb";

export interface PawAt {
  x: number;
  /** How far it is off the lid's edge: up, or down behind the box. */
  up: number;
  before: boolean;
  /** Over the lid's front edge under the chin, which lies on it: that line
   *  stays whole. */
  underChin?: boolean;
}
/** Where all of it is at one moment, in the room's own units. */
export interface OverTheLid {
  neck: { x: number; y: number; turn: number; before: boolean };
  /** The ear nearer the lid's end: 0 up, 1 bent down onto the wood, and
   *  below 0 tucked in over the head. */
  bent: number;
  /** How far its goggles have slipped, radians. */
  askew?: number;
  /** The other ear, turned about its base. */
  pricked: number;
  paws: readonly PawAt[];
  /** Its body behind the box, bent over to the wood. */
  body: LidBody;
  /** The arm by the lid's end on its bones (engine/skeleton.ts), from the
   *  shoulder of that body. None while it reaches over the lid toward us:
   *  then all of it is behind its paw. */
  farArm?: Bones;
  /** The tail about its root, from how the rig draws it. */
  tail: { sway: number };
}

const PEN = `stroke="#64431b" stroke-linejoin="round" stroke-linecap="round"`;
const pawArt = `<defs><linearGradient id="paw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd566"/><stop offset="1" stop-color="#ffefc0"/></linearGradient></defs><path d="M-9 -8C-9 -13.5 9 -13.5 9 -8L8.5 4C8 9.5 -8 9.5 -8.5 4Z" fill="url(#paw)" ${PEN} stroke-width="1.25"/><path d="M-3.4 1.4V7M3.4 1.4V7" fill="none" ${PEN} stroke-width="1.5" opacity=".55"/>`;
const PAW_PAPER = { x: -12, y: -16, w: 24, h: 28 } as const;
const HEAD: readonly Part[] = ["head", "eyes"];
/** The forearms, in its fur and its pen. */
const ARM = {
  wide: 10.5,
  fill: "#ffd158",
  pen: "#64431b",
  edge: 1.25,
} as const;
/** The paws' ends, against the drawing above: as wide as the game's arms. */
const PAW_SIZE = 0.82;
/** The far edge of the lid: what is behind the box ends there. */
const LID_BACK = 489.5;
/** Where a paw lies on its edge. */
const LID_EDGE = 498.5;
/** The table hides all below this. */
const TABLE_TOP = 560;
export async function paintOverTheLid() {
  const paw = await rasterize("paw", pawArt, PAW_PAPER, 12);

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
  /** From a lifted paw down behind the lid's far edge. */
  function drawForearm(
    c: CanvasRenderingContext2D,
    x: number,
    y: number,
    before: boolean,
  ) {
    c.save();
    if (before) {
      c.beginPath();
      c.rect(x - 20, LID_BACK - 100, 40, 100);
      c.clip();
    }
    const foot = Math.max(y, LID_BACK - 40) + 40;
    drawLimb(c, { from: { x, y }, to: { x, y: foot } }, ARM);
    c.restore();
  }
  function drawPaw(c: CanvasRenderingContext2D, at: { x: number; y: number }) {
    c.save();
    c.translate(at.x, at.y);
    c.scale(PAW_SIZE, PAW_SIZE);
    put(c, paw);
    c.restore();
  }
  /** Each paw goes where it is sent as far as the game's own arm goes, from
   *  the shoulder the head hides. */
  function drawPaws(
    studio: Studio,
    p: Placed,
    at: OverTheLid,
    before: boolean,
    underChin = false,
  ) {
    const { c } = studio,
      size = studio.sizeOf(p);
    at.paws.forEach((it, i) => {
      if (it.before !== before || !!it.underChin !== underChin) return;
      const arm: ArmPart = i ? "armR" : "armL",
        shoulder = jointAt(studio, p, at.neck, at.body, arm);
      const bent = bend(
        "voltkit",
        size,
        shoulder,
        { x: it.x, y: LID_EDGE - it.up },
        i ? -1 : 1,
      );
      studio.armsDrawn.push({ ...bent, arm });
      studio.limbsDrawn.push(hiddenLimb(arm, [shoulder, bent.elbow, bent.paw]));
      if (!underChin) drawForearm(c, bent.paw.x, bent.paw.y, before);
      drawPaw(c, bent.paw);
    });
  }
  /** One arm from behind the box, out to its side and up. */
  function drawFarArm(
    studio: Studio,
    p: Placed,
    { neck, body, farArm, paws }: OverTheLid,
  ) {
    if (!farArm) return;
    const size = studio.sizeOf(p),
      unit = size * BODY_ART_IN_RIG,
      { upper, fore, half } = BONES.voltkit,
      from = jointAt(studio, p, neck, body, "armR");
    const along = (at: Point, turned: number, bone: number): Point => ({
      x: at.x + Math.sin((turned * Math.PI) / 180) * bone * unit,
      y: at.y + Math.cos((turned * Math.PI) / 180) * bone * unit,
    });
    const elbow = along(from, farArm.upper, upper),
      paw = along(elbow, farArm.fore, fore),
      bent: BentArm = {
        ...({ who: "voltkit", size, short: 0, curls: 1, long: 1 } as const),
        ...{ from, elbow, paw, wide: 2 * half * unit },
      };
    // (While its mitt is on the lid that one is noted down.)
    if (paws.length < 2) {
      studio.armsDrawn.push({ ...bent, arm: "armR" });
      studio.limbsDrawn.push(hiddenLimb("armR", [from, elbow, paw]));
    }
    drawBuiltArm(studio.c, { ...bent, lies: "behind", at: "right", lean: 0 });
  }
  return {
    /** All that the box, and the table, stand before. */
    behind(studio: Studio, p: Placed, at: OverTheLid) {
      const { c } = studio;
      c.save();
      c.beginPath();
      c.rect(at.neck.x - 200, TABLE_TOP - 400, 400, 400);
      c.clip();
      drawLidBody(studio, p, { ...at, tail: at.tail.sway }, () =>
        drawFarArm(studio, p, at),
      );
      if (!at.neck.before) drawHead(studio, p, at);
      drawPaws(studio, p, at, false);
      c.restore();
      studio.figures.drawAgain();
    },
    /** What lies over the lid and its edge. */
    before(studio: Studio, p: Placed, at: OverTheLid) {
      drawPaws(studio, p, at, true, true);
      if (at.neck.before) drawHead(studio, p, at);
      drawPaws(studio, p, at, true);
      studio.figures.drawAgain();
    },
  };
}
