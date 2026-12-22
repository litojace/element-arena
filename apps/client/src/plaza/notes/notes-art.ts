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
import { notePlace, RIM, type Basin } from "./note-places";
import { carvedNote, litNote, noteShade } from "./note-glyphs";
import { NOTE_PEN } from "./note-mark";

export interface NoteLook {
  low: boolean;
  reduced: boolean;
}
type G = CanvasRenderingContext2D;

/** Seconds each lasts. */
export const LASTS = {
  sounded: 1.3,
  /** One over a head, once the same player sounds the next. */
  giving: 0.16,
  /** A ringing note's mark, lighting up and going out. */
  lighting: 0.25,
  fading: 4,
};

/** A note ringing at the fountain, on the page's clock (s). */
export interface Ringing {
  from: number;
  until: number;
}
/** How strongly (0..1) its mark is lit. */
export const litNow = ({ from, until }: Ringing, now: number) =>
  Math.max(
    0,
    Math.min(1, (now - from) / LASTS.lighting, (until - now) / LASTS.fading),
  );
/** Sounded `now`, while it rang (`was`) or not: it lights up from where it
 * is, so a note played again never blinks. */
export const ringAgain = (
  was: Ringing | undefined,
  now: number,
  until: number,
): Ringing => ({
  from: now - (was ? litNow(was, now) : 0) * LASTS.lighting,
  until,
});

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

/** A ringing note's mark, its head at (x, y). */
export function drawMark(
  g: G,
  id: KeeperNoteId,
  x: number,
  y: number,
  alpha: number,
) {
  GFX.blit(g, litNote(id), x, y, 1, false, alpha);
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
      [5, NOTE_PEN],
      [3, color],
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
  replaced = 0,
) {
  const k = age / LASTS.sounded;
  if (k >= 1 || replaced >= LASTS.giving) return;
  // From clear over the walker's name, and no higher than the status line
  // over a phone's fountain.
  const up = o.reduced ? 6 : 14 * (1 - (1 - k) ** 2),
    sway = o.reduced ? 0 : Math.sin(age * 5) * 5;
  drawMark(
    g,
    id,
    x + sway,
    y - 118 - up,
    fadeInOut(k, 0.1, 0.4) * (1 - replaced / LASTS.giving),
  );
}

/**
 * The eight marks round the rim while any note rings: the ringing ones in
 * color, each fading over its last seconds, the missing ones as empty rings
 * so friends see which to add. `shown`: the empty rings' strength.
 */
export function drawRinging(
  g: G,
  F: Basin,
  ringing: ReadonlyMap<KeeperNoteId, Ringing>,
  shown: number,
  now: number,
  o: NoteLook,
) {
  if (shown <= 0) return;
  for (const [i, { id, color }] of KEEPER_NOTES.entries()) {
    const p = notePlace(F, id, RIM),
      note = ringing.get(id),
      on = note ? litNow(note, now) : 0;
    if (on < 1)
      GFX.blit(g, carvedNote(id), p.x, p.y, 1, false, shown * (1 - on));
    if (on <= 0) continue;
    const bob = o.reduced ? 0 : Math.sin(now * 2.4 + i) * 1.5;
    GFX.blit(g, noteShade(color), p.x, p.y + 9, 1, false, on);
    if (!o.low) GFX.blit(g, noteGlow(color), p.x, p.y, 0.7, false, on * 0.8);
    drawMark(g, id, p.x, p.y - 4 + bob, on);
  }
}
