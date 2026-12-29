/**
 * Draws a mouth of speech on a canvas, at (0, 0) in the art units of the
 * champion's own head. Teeth are one flat, rounded row, never points; the one
 * exception is a fang a champion has in the game.
 */
import type { CharacterId } from "@arena/shared";
import { OUTLINE_WEIGHT } from "../../../apps/client/src/art-outline";
import { fangIn, rowBesideFang } from "./fang";
import type { MouthForm } from "./lip-shapes";
import { mouthEdge } from "./mouth-edge";
import { INSIDE, TONGUE } from "./talking-heads";

const TEETH = "#fffaf0";
/** Lines as thin as the champions' own. */
const thin = (width: number) => +(width * OUTLINE_WEIGHT).toFixed(2);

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
/** How far a fang reaches up into what it grows from, inside its own edges. */
const SEAM = 0.2,
  INSET = 0.75;
/** Below this a mouth is a line. */
const LINE = 0.9;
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

/** Its lips as one closed line. */
function outlineOf({ upper, lower }: ReturnType<typeof mouthEdge>) {
  const path = new Path2D(),
    back = [...lower].reverse().map((lip) => [...lip].reverse());
  path.moveTo(...upper[0][0]);
  for (const [, a, b, end] of [...upper, ...back])
    path.bezierCurveTo(...a, ...b, ...end);
  path.closePath();
  return path;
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

/** Behind the lips, with `row` of the opening filled by teeth. */
function drawInside(
  c: CanvasRenderingContext2D,
  m: MouthForm,
  top: number,
  row: number,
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
  if (row > 0.02) {
    const high = open * row + 1.4;
    c.fillStyle = TEETH;
    c.beginPath();
    c.roundRect(-wide * 0.98, top - 1.4, wide * 1.96, high, 1.1);
    c.fill();
  }
}

/** A fang, its root open: it grows out of what is above it. */
function drawFang(
  c: CanvasRenderingContext2D,
  { left, point, right }: ReturnType<typeof fangIn>,
) {
  c.save();
  c.fillStyle = TEETH;
  c.lineWidth = thin(1.1);
  // Square ends: round ones would stand up into the teeth above.
  c.lineCap = "butt";
  // (Filled a hair higher, or a seam shows between it and the teeth.)
  c.beginPath();
  c.moveTo(left[0] + INSET, left[1] - SEAM);
  c.lineTo(...left);
  c.lineTo(...point);
  c.lineTo(...right);
  c.lineTo(right[0] - INSET, right[1] - SEAM);
  c.fill();
  c.beginPath();
  c.moveTo(...left);
  c.lineTo(...point);
  c.lineTo(...right);
  c.stroke();
  c.restore();
}

/** The lip that teeth rest on: a short line of its own. */
function drawTuckedLip(
  c: CanvasRenderingContext2D,
  { wide, tucked }: MouthForm,
  bottom: number,
) {
  c.save();
  c.lineWidth = thin(1.6);
  c.globalAlpha = tucked * 0.55;
  c.beginPath();
  c.moveTo(-wide * 0.4, bottom + 1.7);
  c.quadraticCurveTo(0, bottom + 2.4, wide * 0.4, bottom + 1.7);
  c.stroke();
  c.restore();
}

/** Draws `form` as its owner makes it, about (0, 0). */
export function drawMouthForm(
  c: CanvasRenderingContext2D,
  form: MouthForm,
  owner: MouthOwner,
) {
  const m = sized(form, owner),
    fang = MANNERS[owner.id]?.fang,
    hasFang = fang !== undefined,
    fangX = m.wide * (fang ?? 0);
  c.save();
  c.strokeStyle = owner.ink;
  c.lineCap = c.lineJoin = "round";
  if (m.open < LINE) {
    if (hasFang) drawFang(c, fangIn(m, fangX));
    drawLine(c, m);
    c.restore();
    return;
  }
  const edge = mouthEdge(m),
    path = outlineOf(edge);
  c.save();
  c.clip(path);
  drawInside(c, m, edge.top, hasFang ? rowBesideFang(m.teeth) : m.teeth);
  c.restore();
  c.lineWidth = thin(1.6);
  c.stroke(path);
  // (A fang rests on the lip by itself, and a line would cross it.)
  if (hasFang) drawFang(c, fangIn(m, fangX, edge));
  else if (m.tucked > 0.3) drawTuckedLip(c, m, edge.bottom);
  c.restore();
}
