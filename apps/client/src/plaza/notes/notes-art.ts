/**
 * How the Keepers' notes look on the Plaza (docs/keeper-notes.md, "What you
 * see"): the ring at your feet and the note over your head, the eight marks
 * along the fountain's rim that show what rings and what is missing, and the
 * jets of its answer. Everything fades in and out. Pure drawing: when each
 * thing happened is fountain-notes.ts's.
 *
 * Graphics Low: no glow on the water and no drops. Reduce motion: nothing
 * moves; each note's mark lights up in its place and fades.
 */
import {
  KEEPER_NOTES,
  keeperNote,
  type KeeperNoteId,
} from "../../../../../packages/shared/src/keeper-notes";
import { fadeInOut, riseThenThin } from "../../animation/fade-curves";
import { GFX } from "../../hub-art/gfx";
import { waterOf } from "../plaza-fountain-art";

export interface NoteLook {
  low: boolean;
  reduced: boolean;
}
type Basin = { x: number; y: number; rx: number; ry: number; wall: number };
type G = CanvasRenderingContext2D;

const INK = "#0d0d0f",
  PAPER = "#fff6e0";
/** Seconds each lasts. */
export const LASTS = { sounded: 1.3, jet: 1.15, crown: 2 };

/** A soft disc of a note's color, painted once. */
const glow = (color: string) =>
  GFX.memo(`note-glow:${color}`, () =>
    GFX.sprite(96, 96, 48, 48, (g: G) => {
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, 48);
      gr.addColorStop(0, `${color}cc`);
      gr.addColorStop(0.45, `${color}55`);
      gr.addColorStop(1, `${color}00`);
      g.fillStyle = gr;
      g.fillRect(-48, -48, 96, 96);
    }),
  );

/** The note's mark: an eighth note in ink on its Keeper's color. */
const mark = (color: string) =>
  GFX.memo(`note-mark:${color}`, () =>
    GFX.sprite(36, 36, 18, 18, (g: G) => {
      g.beginPath();
      g.arc(0, 0, 14.5, 0, 7);
      g.fillStyle = color;
      g.fill();
      g.lineWidth = 2.4;
      g.strokeStyle = INK;
      g.stroke();
      g.fillStyle = INK;
      g.beginPath();
      g.ellipse(-2.6, 5.4, 4, 3, -0.35, 0, 7);
      g.fill();
      g.lineWidth = 2;
      g.lineCap = "round";
      g.lineJoin = "round";
      g.beginPath();
      g.moveTo(0.9, 4.8);
      g.lineTo(0.9, -8);
      g.quadraticCurveTo(2, -4, 6, -2.6);
      g.quadraticCurveTo(7.4, -0.8, 5.8, 1.6);
      g.stroke();
    }),
  );

/** A note's place on the basin's near side, DO on the left to DO on the
 * right: `out` 1 is the water's edge. */
function place(F: Basin, id: KeeperNoteId, out: number) {
  const i = KEEPER_NOTES.findIndex((n) => n.id === id),
    a = Math.PI * (1 - (i + 0.5) / KEEPER_NOTES.length),
    w = waterOf(F);
  return {
    x: F.x + Math.cos(a) * w.rx * out,
    y: F.y + w.dy + Math.sin(a) * w.ry * out,
  };
}

/** Someone sounded a note at (x, y), `age` seconds ago: the ring on the
 * ground, drawn under everyone. */
export function drawNoteRing(
  g: G,
  id: KeeperNoteId,
  x: number,
  y: number,
  age: number,
  o: NoteLook,
) {
  const k = age / LASTS.sounded;
  if (k >= 1) return;
  const { color } = keeperNote(id);
  const rings = o.reduced
    ? [[k, 0.55]]
    : [k, k * 1.35 - 0.35].map((r) => [r, r]);
  for (const [life, size] of rings) {
    if (life <= 0 || life >= 1) continue;
    const r = 24 + size * 74;
    g.globalAlpha = o.reduced ? fadeInOut(life, 0.2, 0.5) : riseThenThin(life);
    for (const [width, stroke] of [
      [8, INK],
      [5, color],
    ] as const) {
      g.lineWidth = width * (1 - life * 0.5);
      g.strokeStyle = stroke;
      g.beginPath();
      g.ellipse(x, y, r, r * 0.55, 0, 0, 7);
      g.stroke();
    }
  }
  g.globalAlpha = 1;
}

/** …and its mark rising from over their head. */
export function drawNoteOver(
  g: G,
  id: KeeperNoteId,
  x: number,
  y: number,
  age: number,
  o: NoteLook,
) {
  const k = age / LASTS.sounded;
  if (k >= 1) return;
  const up = o.reduced ? 20 : 46 * (1 - (1 - k) ** 2),
    sway = o.reduced ? 0 : Math.sin(age * 5) * 5;
  GFX.blit(
    g,
    mark(keeperNote(id).color),
    x + sway,
    y - 118 - up,
    1.1,
    false,
    fadeInOut(k, 0.1, 0.4),
  );
}

/**
 * The eight marks round the rim while any note rings: the ringing ones in
 * color, each fading over its last seconds, the missing ones as empty rings
 * so friends see which to add. `left`: seconds each still rings; `shown`:
 * the empty rings' strength.
 */
export function drawRinging(
  g: G,
  F: Basin,
  left: ReadonlyMap<KeeperNoteId, { age: number; left: number }>,
  shown: number,
  time: number,
  o: NoteLook,
) {
  if (shown <= 0) return;
  for (const [i, { id, color }] of KEEPER_NOTES.entries()) {
    const p = place(F, id, 1.12),
      note = left.get(id),
      on = note ? Math.min(1, note.age / 0.25, note.left / 4) : 0;
    g.globalAlpha = 0.75 * shown * (1 - on);
    g.lineWidth = 2;
    g.strokeStyle = PAPER;
    g.fillStyle = "rgba(13,13,15,.35)";
    g.beginPath();
    g.arc(p.x, p.y, 9, 0, 7);
    g.fill();
    g.stroke();
    g.globalAlpha = 1;
    if (on <= 0) continue;
    const bob = o.reduced ? 0 : Math.sin(time * 2.4 + i) * 2.5;
    if (!o.low) GFX.blit(g, glow(color), p.x, p.y, 0.7, false, on * 0.8);
    GFX.blit(g, mark(color), p.x, p.y - 3 + bob, 1, false, on);
  }
}

/** One note of the fountain's answer: its jet leaps out of the basin. */
export function drawJet(
  g: G,
  F: Basin,
  id: KeeperNoteId,
  age: number,
  height: number,
  o: NoteLook,
) {
  const k = age / LASTS.jet;
  if (k <= 0 || k >= 1) return;
  const { color } = keeperNote(id),
    { x, y } = place(F, id, 0.8),
    seen = fadeInOut(k, 0.12, 0.35);
  if (!o.low) GFX.blit(g, glow(color), x, y, 1.1, false, seen * 0.8);
  if (o.reduced) {
    GFX.blit(g, mark(color), x, y - 34, 1.2, false, seen);
    return;
  }
  const h = height * 4 * k * (1 - k),
    top = y - h;
  g.lineCap = "round";
  for (const [width, stroke, a] of [
    [9, color, 0.55],
    [5, color, 1],
    [2, "#ffffff", 0.9],
  ] as const) {
    g.globalAlpha = seen * a;
    g.strokeStyle = stroke;
    g.lineWidth = width;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x, top);
    g.stroke();
  }
  // Its ring on the water, and the crown of drops falling back.
  g.globalAlpha = riseThenThin(k);
  g.strokeStyle = color;
  g.lineWidth = 2.5;
  g.beginPath();
  g.ellipse(x, y, 6 + k * 24, 3 + k * 11, 0, 0, 7);
  g.stroke();
  if (!o.low) {
    g.globalAlpha = seen;
    g.fillStyle = color;
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2,
        dx = x + Math.cos(a) * (4 + k * 26),
        dy = top - Math.sin(k * Math.PI) * 10 + k * k * 34 + Math.sin(a) * 6;
      g.moveTo(dx + 2.4, dy);
      g.arc(dx, dy, 2.4, 0, 7);
    }
    g.fill();
  }
  g.globalAlpha = 1;
  GFX.blit(g, mark(color), x, top - 16, 1.15, false, seen);
}

/** The whole scale's last chord: a crown of colored water over the top. */
export function drawCrown(g: G, F: Basin, age: number, o: NoteLook) {
  const k = age / LASTS.crown;
  if (k <= 0 || k >= 1 || o.reduced) return;
  const top = F.y - 160,
    arms = o.low ? 8 : 24;
  g.lineCap = "round";
  g.lineWidth = o.low ? 4 : 5;
  g.globalAlpha = fadeInOut(k, 0.12, 0.45);
  for (let i = 0; i < arms; i++) {
    const a = ((i + 0.5) / arms) * Math.PI * 2,
      reach = (90 + (i % 3) * 26) * k,
      at = (s: number) => ({
        x: F.x + Math.cos(a) * reach * s,
        y:
          top +
          Math.sin(a) * reach * 0.45 * s -
          (120 + (i % 2) * 34) * 4 * (k * s * 0.6) * (1 - k * s * 0.6) +
          k * k * s * 120,
      }),
      tail = at(0.78),
      head = at(1);
    g.strokeStyle = KEEPER_NOTES[i % KEEPER_NOTES.length]!.color;
    g.beginPath();
    g.moveTo(tail.x, tail.y);
    g.lineTo(head.x, head.y);
    g.stroke();
  }
  g.globalAlpha = 1;
}
