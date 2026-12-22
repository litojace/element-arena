/**
 * How the Keepers' notes look on the Plaza (docs/keeper-notes.md, "What you
 * see"): the ring at your feet and the note over your head, the eight marks
 * along the fountain's rim that show what rings and what is missing, and the
 * marks its jets carry (note-jets.ts). Everything fades in and out. Pure
 * drawing: when each thing happened is fountain-notes.ts's.
 *
 * Graphics Low: no glow on the water. Reduce motion: nothing
 * moves; each note's mark lights up in its place and fades.
 */
import {
  KEEPER_NOTES,
  keeperNote,
  type KeeperNoteId,
} from "../../../../../packages/shared/src/keeper-notes";
import { fadeInOut, riseThenThin } from "../../animation/fade-curves";
import { GFX } from "../../hub-art/gfx";
import { canvasDisplay } from "../../canvas-fonts";
import { fitText } from "../plaza-words";
import { notePlace, type Basin } from "./note-places";
import { noteName } from "./notes-bar";

export interface NoteLook {
  low: boolean;
  reduced: boolean;
}
type G = CanvasRenderingContext2D;

const INK = "#0d0d0f",
  PAPER = "#fff6e0";
/** Seconds each lasts. */
export const LASTS = {
  sounded: 1.3,
  /** A ringing note's mark, going out. */
  fading: 4,
};

/** A soft disc of a note's color, painted once. */
export const noteGlow = (color: string) =>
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

/** The mark's head: its radius, and the room its name has inside. */
const HEAD = { r: 15.5, room: 25 };

/**
 * A note's mark: an eighth note whose head carries its name (DO, RÊ, ミ), for
 * two notes can share a color. Ink on its Keeper's color; `empty`, not
 * ringing: only its line and name, in paper. Painted once for each language,
 * again when the font arrives.
 */
function mark(id: KeeperNoteId, empty: boolean) {
  const name = noteName(id);
  return GFX.memo(
    `note-mark:${id}:${name}:${empty}:${document.fonts?.status}`,
    () =>
      GFX.sprite(56, 72, 22, 48, (g: G) => {
        const line = empty ? PAPER : INK;
        // The stem and its flag, behind the head.
        g.strokeStyle = line;
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(HEAD.r - 1.6, -4);
        g.lineTo(HEAD.r - 1.6, -36);
        g.stroke();
        g.beginPath();
        g.moveTo(HEAD.r - 2.6, -37);
        g.quadraticCurveTo(HEAD.r + 2, -28, HEAD.r + 10, -24);
        g.quadraticCurveTo(HEAD.r + 14, -20, HEAD.r + 9, -13);
        g.quadraticCurveTo(HEAD.r + 9, -20, HEAD.r - 2.6, -25);
        g.closePath();
        g.fillStyle = line;
        g.fill();
        g.beginPath();
        g.arc(0, 0, HEAD.r, 0, 7);
        g.fillStyle = empty ? "rgba(13,13,15,.55)" : keeperNote(id).color;
        g.fill();
        g.lineWidth = 2.4;
        g.stroke();
        // Its name, in the middle of the head by its own measure.
        const font = (size: number) => `400 ${size}px ${canvasDisplay()}`,
          width = fitText(g, name, font, 16, 10, HEAD.room),
          m = g.measureText(name);
        g.fillStyle = line;
        g.textAlign = "center";
        g.fillText(
          name,
          0,
          (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2,
          width,
        );
      }),
  );
}

/** A ringing note's mark, its head at (x, y). */
export function drawMark(
  g: G,
  id: KeeperNoteId,
  x: number,
  y: number,
  size: number,
  alpha: number,
) {
  GFX.blit(g, mark(id, false), x, y, size, false, alpha);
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
  // (Low enough to clear the status line over a phone's fountain.)
  const up = o.reduced ? 10 : 22 * (1 - (1 - k) ** 2),
    sway = o.reduced ? 0 : Math.sin(age * 5) * 5;
  drawMark(g, id, x + sway, y - 106 - up, 1, fadeInOut(k, 0.1, 0.4));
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
    const p = notePlace(F, id, 1.13),
      note = left.get(id),
      on = note ? Math.min(1, note.age / 0.25, note.left / LASTS.fading) : 0;
    if (on < 1)
      GFX.blit(g, mark(id, true), p.x, p.y, 1, false, shown * (1 - on));
    if (on <= 0) continue;
    const bob = o.reduced ? 0 : Math.sin(time * 2.4 + i) * 2;
    if (!o.low) GFX.blit(g, noteGlow(color), p.x, p.y, 0.7, false, on * 0.8);
    drawMark(g, id, p.x, p.y + bob, 1, on);
  }
}
