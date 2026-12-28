/**
 * Voltkit behind the box, over its lid, one ear bent down to the wood. The
 * head, the two round ears and the tail are the rig's own, laid here a piece
 * at a time; only the shoulders and the paws' ends are drawn, in its pen.
 *
 * It comes up behind the box and lays its chin on the lid before it: a piece
 * changes sides only while it is clear above the lid, where neither covers.
 */
import type { Part } from "../../../apps/client/src/animation/assets";
import { lay } from "../engine/lay-parts";
import { put, rasterize } from "../engine/paint";
import type { Placed } from "../engine/stage";
import { BODY_ART_IN_RIG, type Studio } from "../engine/studio";
import { clamp, ease } from "../engine/time";
import { bend, type ArmPart, type BentArm, type Point } from "../engine/arms";
import { BONES, SHOULDERS, type Bones } from "../engine/skeleton";
import { drawBuiltArm } from "./built-arm";
import { BROW } from "../engine/figure";
import { LIMB_FURS } from "./furs";
import { drawLimb } from "./limb";
import { drawAsOne, INSET, stretch } from "./one-line";
import { drawCreases } from "./paw-marks";

export interface PawAt {
  x: number;
  /** How far it is off the lid's edge: up, or down behind the box. */
  up: number;
  before: boolean;
  /** Off the lid, `up` over it, the forearm before the face's edge: its
   *  elbow leans on the lid's end. */
  lifted?: boolean;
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
  farArm?: Bones & { aside: number };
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
/** From its neck, at (0, 0): the back, and the arm bent round the box. */
const shouldersArt = `<defs><linearGradient id="fur" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd76a"/><stop offset=".55" stop-color="#ffcb47"/><stop offset="1" stop-color="#cf9a34"/></linearGradient><linearGradient id="back" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e6b13e"/><stop offset="1" stop-color="#c48f30"/></linearGradient></defs><path d="M-24 0C-36 10 -39 34 -38 96L39 96C40 40 38 10 26 0Z" fill="url(#back)" ${PEN} stroke-width="1.25"/><path d="M10 6C24 -4 40 2 46 16C51 28 52 40 45 45C37 50 24 46 14 42Z" fill="url(#fur)" ${PEN} stroke-width="1.25"/>`;
/** The back alone, where that arm is on its bones. */
const backArt = shouldersArt.replace(/<path d="M10 6C24.*$/, "");
const SHOULDERS_PAPER = { x: -52, y: -6, w: 104, h: 106 } as const;

const HEAD: readonly Part[] = ["head", "eyes"];
const EARS: readonly Part[] = ["earFar", "ears"];
/** The forearms, in its fur and its pen. */
const ARM = {
  wide: 10.5,
  fill: "#ffd158",
  pen: "#64431b",
  edge: 1.25,
} as const;
/** The one propped on its elbow, as the game's arms are (soft-arm.ts): half as
 *  wide as it is at the elbow, and at the paw. In the body's art units. */
const FOREARM = { half: 7.6, tip: 7 } as const;
/** Where the bent ear's base and middle are on the head, from its neck. */
const BASE = { x: -44.4, y: -28.4 } as const;
const EAR = { x: -45, y: -50.6, round: 24.6 } as const;
/** How far it bends: outward, and down past the cheek. */
const BENDS = -2;
/** The wood under that ear, about the middle of the lid's depth. */
const WOOD = 494;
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
  const [paw, shoulders, back] = await Promise.all([
    rasterize("paw", pawArt, PAW_PAPER, 12),
    rasterize("shoulders", shouldersArt, SHOULDERS_PAPER, 8),
    rasterize("the back", backArt, SHOULDERS_PAPER, 8),
  ]);

  /** Turn the pen by `angle` about a point `at`. */
  function turnAbout(
    c: CanvasRenderingContext2D,
    at: { x: number; y: number },
    angle: number,
  ) {
    c.translate(at.x, at.y);
    c.rotate(angle);
    c.translate(-at.x, -at.y);
  }
  /** The ear by the lid's end: it stops at the wood, a little flat there. */
  function drawBentEar(studio: Studio, p: Placed, at: OverTheLid) {
    const { c } = studio,
      { neck, bent } = at;
    const onHead = new DOMMatrix()
      .translate(neck.x, neck.y)
      .rotate((neck.turn * 180) / Math.PI)
      .translate(BASE.x, BASE.y)
      .rotate((BENDS * bent * 180) / Math.PI);
    const middle = onHead.transformPoint({
      x: EAR.x - BASE.x,
      y: EAR.y - BASE.y,
    });
    const deep = middle.y + EAR.round - WOOD,
      flat =
        neck.before && deep > 0
          ? Math.sqrt(EAR.round ** 2 - (EAR.round - deep) ** 2)
          : 0;
    // Its shadow gathers as it comes down on the wood.
    const near = neck.before ? clamp(1 + deep / 10) : 0;
    if (near)
      studio.contactShadow(middle.x + 1, WOOD + 0.6, 15 * near, 0.8 * near);
    c.save();
    if (flat) {
      c.beginPath();
      c.rect(middle.x - 60, WOOD - 120, 120, 120);
      c.clip();
    }
    c.translate(neck.x, neck.y);
    c.rotate(neck.turn);
    turnAbout(c, BASE, BENDS * bent);
    lay(studio, p, EARS, "head", "left");
    c.restore();
    if (!flat) return;
    c.beginPath();
    c.moveTo(middle.x - flat + 1, WOOD);
    c.lineTo(middle.x + flat - 1, WOOD);
    c.strokeStyle = "#64431b";
    c.lineWidth = 2;
    c.lineCap = "round";
    c.stroke();
  }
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
  /** A forearm up from its elbow on the lid: both of its ends are round. */
  function drawPropped(
    c: CanvasRenderingContext2D,
    elbow: Point,
    paw: Point,
    size: number,
  ) {
    const unit = size * BODY_ART_IN_RIG,
      fur = LIMB_FURS.voltkit.arm,
      long = Math.hypot(paw.x - elbow.x, paw.y - elbow.y) / unit,
      { half, tip } = FOREARM;
    c.save();
    c.translate(elbow.x, elbow.y);
    c.rotate(Math.atan2(elbow.x - paw.x, paw.y - elbow.y));
    c.scale(unit, unit);
    const coat = c.createLinearGradient(0, -half, 0, long);
    coat.addColorStop(0, fur.root);
    coat.addColorStop(1, fur.tip);
    const shape = stretch(
      ...([{ x: 0, y: 0 }, half - INSET] as const),
      ...([{ x: 0, y: long }, tip - INSET] as const),
    );
    drawAsOne(c, [shape], fur.ink, coat);
    c.clip(shape);
    c.translate(0, long);
    drawCreases(c, fur, tip);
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
      if (it.lifted) {
        // The shoulder is behind the cheek: the forearm is what shows.
        drawPropped(c, bent.elbow, bent.paw, size);
        return;
      }
      if (!underChin) drawForearm(c, bent.paw.x, bent.paw.y, before);
      drawPaw(c, bent.paw);
    });
  }
  /** One arm from behind the box, out to its side and up. */
  function drawFarArm(studio: Studio, p: Placed, { neck, farArm }: OverTheLid) {
    if (!farArm) return;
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
    studio.armsDrawn.push({ ...bent, arm: "armR" });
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
      c.translate(at.neck.x + (at.farArm?.aside ?? 0), at.neck.y);
      put(c, at.farArm ? back : shoulders);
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
