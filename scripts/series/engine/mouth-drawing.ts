/**
 * Draws a mouth of speech on a canvas, at (0, 0) in the art units of the
 * champion's own head. Teeth are one flat, rounded row, never points; the one
 * exception is a fang a champion has in the game.
 */
import type { CharacterId } from "@arena/shared";
import { OUTLINE_WEIGHT } from "../../../apps/client/src/art-outline";
import type { MouthForm } from "./lip-shapes";

export const INSIDE = "#4a1b1f";
export const TONGUE = "#ff7d9c";
export const TEETH = "#fffaf0";
/** Lines as thin as the champions' own. */
export const thin = (width: number) => +(width * OUTLINE_WEIGHT).toFixed(2);

/** How each one's mouth differs from the others'. */
interface Manner {
  /** How large it is and how far it opens, beside the others'. */
  size?: number;
  opens?: number;
  /** Where its one fang hangs, -1 to 1 across the mouth. */
  fang?: number;
}
const MANNERS: Partial<Record<CharacterId, Manner>> = {
  mossloth: { size: 0.86, opens: 0.66 },
  cindrake: { fang: -0.36 },
};
/** Half the widest mouth, in art units: a wide smile doesn't make a big one. */
const WIDEST = 9;
/** How much of a fang shows below a row of teeth. */
const FANG_OUT = 1.15;
/** Below this a mouth is a line. */
const LINE = 0.9;
/** How a circle's arc is written as a curve. */
const ARC = 0.5523;

/** A champion's mouth: whose, half its width, and its ink. */
export interface MouthOwner {
  id: CharacterId;
  half: number;
  ink: string;
}

/** The mouth as that champion makes it, in art units. */
export function sized(form: MouthForm, { id, half }: MouthOwner) {
  const { size = 1, opens = 1 } = MANNERS[id] ?? {};
  return {
    ...form,
    wide: form.wide * Math.min(half, WIDEST) * size,
    open: form.open * opens,
  };
}

/** The edge of the opening, and how far up and down it goes. */
function edgeOf({ wide, open, round, corners }: MouthForm) {
  const top = -open * (0.1 + 0.22 * round),
    bottom = top + open,
    corner = open * 0.18 * round - corners,
    /** A point `u` across, `v` of the way from the corners to `y`. */
    at = (u: number, y: number, v = 1) =>
      [wide * u, corner + (y - corner) * v] as const,
    // A bowl's upper edge leaves its corner flat; a ring's goes straight up.
    lean = 1 - (1 - round) * 0.34,
    low = ARC * (0.62 + 0.38 * round);
  const path = new Path2D();
  path.moveTo(-wide, corner);
  path.bezierCurveTo(
    ...at(-lean, top, ARC * round),
    ...at(-ARC, top),
    ...at(0, top),
  );
  path.bezierCurveTo(
    ...at(ARC, top),
    ...at(lean, top, ARC * round),
    ...at(1, corner),
  );
  path.bezierCurveTo(
    ...at(1, bottom, low),
    ...at(ARC, bottom),
    ...at(0, bottom),
  );
  path.bezierCurveTo(
    ...at(-ARC, bottom),
    ...at(-1, bottom, low),
    ...at(-1, corner),
  );
  path.closePath();
  return { path, top, bottom };
}

/** Lips together: a small line that keeps the face's corners. */
function drawLine(c: CanvasRenderingContext2D, m: MouthForm) {
  c.lineWidth = thin(2.2);
  c.beginPath();
  c.moveTo(-m.wide, -m.corners + m.open * 0.3);
  c.quadraticCurveTo(
    0,
    1.3 + m.corners + m.open,
    m.wide,
    -m.corners + m.open * 0.3,
  );
  c.stroke();
}

function drawInside(
  c: CanvasRenderingContext2D,
  m: MouthForm,
  top: number,
  rowOfTeeth: boolean,
) {
  const { wide, open } = m;
  c.fillStyle = INSIDE;
  c.fillRect(-wide * 1.2, top - 2, wide * 2.4, open + 4);
  // At rest it lies at the bottom; for an L its tip comes up to the teeth.
  const up = m.tongue,
    lies = top + open * (0.98 - 0.38 * up),
    across = wide * (0.62 - 0.14 * up);
  c.fillStyle = TONGUE;
  c.beginPath();
  c.ellipse(0, lies, across, open * (0.26 + 0.2 * up), 0, 0, Math.PI * 2);
  c.fill();
  if (rowOfTeeth && m.teeth > 0.02) {
    const high = open * m.teeth + 1.4;
    c.fillStyle = TEETH;
    c.beginPath();
    c.roundRect(-wide * 0.98, top - 1.4, wide * 1.96, high, 1.1);
    c.fill();
  }
}

/** Its one fang, hanging from `y`, `large` of its size. */
function drawFang(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  large: number,
) {
  c.fillStyle = "#ffffff";
  c.lineWidth = thin(1.1);
  c.beginPath();
  c.moveTo(x - 1.8 * large, y);
  c.lineTo(x, y + 3.9 * large);
  c.lineTo(x + 1.8 * large, y);
  c.fill();
  c.stroke();
}

/** Draws `form` as its owner makes it, about (0, 0). */
export function drawMouthForm(
  c: CanvasRenderingContext2D,
  form: MouthForm,
  owner: MouthOwner,
) {
  const m = sized(form, owner),
    fang = MANNERS[owner.id]?.fang,
    fangX = m.wide * (fang ?? 0),
    // Over a full row of teeth the fang hangs out, over the lip.
    showsRow = m.teeth > 0.5;
  c.save();
  c.strokeStyle = owner.ink;
  c.lineCap = c.lineJoin = "round";
  if (m.open < LINE) {
    if (fang !== undefined) drawFang(c, fangX, 0.8, 1);
    drawLine(c, m);
    c.restore();
    return;
  }
  const { path, top, bottom } = edgeOf(m);
  c.save();
  c.clip(path);
  drawInside(c, m, top, fang === undefined || showsRow);
  if (fang !== undefined && !showsRow)
    drawFang(c, fangX, top + 0.4, Math.min(1, m.open / 5));
  c.restore();
  if (fang !== undefined && showsRow)
    drawFang(c, fangX, bottom * 0.62, FANG_OUT);
  c.lineWidth = thin(1.6);
  c.stroke(path);
  if (m.tucked > 0.3) {
    // The lip the teeth rest on: a short line of its own.
    c.globalAlpha = m.tucked * 0.55;
    c.beginPath();
    c.moveTo(-m.wide * 0.4, bottom + 1.7);
    c.quadraticCurveTo(0, bottom + 2.4, m.wide * 0.4, bottom + 1.7);
    c.stroke();
  }
  c.restore();
}
