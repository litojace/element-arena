/**
 * Voltkit behind the box, over its lid, one ear bent down to the wood. The
 * head, the two round ears and the tail are the rig's own, laid here a piece
 * at a time; only the shoulders and the paws' ends are drawn, in its pen.
 *
 * It comes up behind the box and lays its chin on the lid before it: a piece
 * changes sides only while it is clear above the lid, where neither covers.
 */
import type { Part } from "../../../apps/client/src/animation/assets";
import { EARS, lay, turnAbout } from "../engine/lay-parts";
import { put, rasterize } from "../engine/paint";
import type { Placed } from "../engine/stage";
import { BODY_ART_IN_RIG, type Studio } from "../engine/studio";
import { ease } from "../engine/time";
import { bend, type ArmPart, type BentArm, type Point } from "../engine/arms";
import { BONES, SHOULDERS, type Bones } from "../engine/skeleton";
import { BASE, drawBentEar } from "./bent-ear";
import { drawBuiltArm } from "./built-arm";
import { BROW } from "../engine/figure";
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
  /** The arm by the lid's end on its bones (engine/skeleton.ts), from its
   *  shoulder behind the box; and how far that body is to the side of its
   *  neck, which leans over to the wood. */
  farArm: Bones & { aside: number };
  /** The tail: its sway, and how far it is still down behind the table. */
  tail: { sway: number; low: number };
}

/** A paw that comes up from behind the box at `at` and lands on its lid. */
export function pawLands(t: number, x: number, at: number): PawAt {
  const rises = ease(t, at, at + 0.22),
    lands = ease(t, at + 0.22, at + 0.36);
  return { x, up: -6 + 28 * rises - 22 * lands, before: t >= at + 0.22 };
}

const PEN = `stroke="#64431b" stroke-linejoin="round" stroke-linecap="round"`;
const pawArt = `<defs><linearGradient id="paw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd566"/><stop offset="1" stop-color="#ffefc0"/></linearGradient></defs><path d="M-9 -8C-9 -13.5 9 -13.5 9 -8L8.5 4C8 9.5 -8 9.5 -8.5 4Z" fill="url(#paw)" ${PEN} stroke-width="1.25"/><path d="M-3.4 1.4V7M3.4 1.4V7" fill="none" ${PEN} stroke-width="1.5" opacity=".55"/>`;
const PAW_PAPER = { x: -12, y: -16, w: 24, h: 28 } as const;
/** From its neck, at (0, 0). */
const backArt = `<defs><linearGradient id="back" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e6b13e"/><stop offset="1" stop-color="#c48f30"/></linearGradient></defs><path d="M-24 0C-36 10 -39 34 -38 96L39 96C40 40 38 10 26 0Z" fill="url(#back)" ${PEN} stroke-width="1.25"/>`;
const BACK_PAPER = { x: -52, y: -6, w: 104, h: 106 } as const;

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
/** Its shoulders' joints, from the neck down, in the body's art units. */
const SHOULDER_DOWN = 8;
/** The tail's joint, from the neck. */
const TAIL = { x: 34, y: 49, turn: -0.42 } as const;

export async function paintOverTheLid() {
  const [paw, back] = await Promise.all([
    rasterize("paw", pawArt, PAW_PAPER, 12),
    rasterize("the back", backArt, BACK_PAPER, 8),
  ]);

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
    const size = studio.sizeOf(p);
    turnAbout(c, { x: BROW.x * size, y: BROW.y * size }, at.askew ?? 0);
    lay(studio, p, ["flame"], "head");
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
    const { c, figures } = studio,
      size = studio.sizeOf(p),
      neck = figures.joint(p.id, "head");
    at.paws.forEach((it, i) => {
      if (it.before !== before || !!it.underChin !== underChin) return;
      const arm: ArmPart = i ? "armR" : "armL",
        joint = figures.joint(p.id, arm);
      const shoulder = {
        x: at.neck.x + (joint.x - neck.x) * size,
        y: at.neck.y + (joint.y - neck.y) * size,
      };
      const bent = bend(
        "voltkit",
        size,
        shoulder,
        { x: it.x, y: LID_EDGE - it.up },
        i ? -1 : 1,
      );
      studio.armsDrawn.push({ ...bent, arm });
      if (!underChin) drawForearm(c, bent.paw.x, bent.paw.y, before);
      drawPaw(c, bent.paw);
    });
  }
  /** One arm from behind the box, out to its side and up. */
  function drawFarArm(
    studio: Studio,
    p: Placed,
    { neck, farArm, paws }: OverTheLid,
  ) {
    const size = studio.sizeOf(p),
      unit = size * BODY_ART_IN_RIG,
      { upper, fore, half } = BONES.voltkit,
      from = {
        x: neck.x + farArm.aside + (SHOULDERS.front.x - 100) * unit,
        y: neck.y + SHOULDER_DOWN * unit,
      };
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
    if (paws.length < 2) studio.armsDrawn.push({ ...bent, arm: "armR" });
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
      c.save();
      c.translate(at.neck.x + TAIL.x, at.neck.y + TAIL.y + at.tail.low);
      c.rotate(TAIL.turn + at.tail.sway);
      lay(studio, p, ["tail"], "tail");
      c.restore();
      drawFarArm(studio, p, at);
      c.save();
      c.translate(at.neck.x + at.farArm.aside, at.neck.y);
      put(c, back);
      c.restore();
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
