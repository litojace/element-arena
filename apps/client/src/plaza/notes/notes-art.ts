/**
 * How the Keepers' notes look on the Plaza (docs/keeper-notes.md, "What you
 * see"): the ring at your feet and the note over your head, the eight marks
 * along the fountain's rim that show what rings and what is missing. Everything fades in and out. Pure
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
import { mixHex } from "../../champion-markings";
import { fadeInOut, riseThenThin } from "../../animation/fade-curves";
import { GFX } from "../../hub-art/gfx";
import { notePlace, RIM, RIM_FLOAT, type Basin } from "./note-places";
import { carvedNote, litNote, noteShade } from "./note-glyphs";
import { shadeOf } from "./note-mark";
import type { RimNames } from "./rim-names";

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

/** A ringing note with its name: where its head is, how large and how
 * plainly seen (0..1) it is. */
export interface NoteMark {
  id: KeeperNoteId;
  x: number;
  y: number;
  alpha: number;
  size: number;
  /** How much of that its name shows (0..1); all of it unless said. */
  named?: number;
}
/** A note's picture and its name's, as one. */
function drawNamed(
  g: G,
  { note, name }: ReturnType<typeof litNote>,
  { x, y, alpha, size, named = 1 }: Omit<NoteMark, "id">,
) {
  if (alpha > 0) GFX.blit(g, note, x, y, size, false, alpha);
  if (alpha * named > 0) GFX.blit(g, name, x, y, size, false, alpha * named);
}
export const drawMark = (g: G, mark: NoteMark) =>
  drawNamed(g, litNote(mark.id), mark);

/** A ring on the ground, across its band: the note's own color, a little
 * lighter in the middle and soft to nothing at both edges, no line round it.
 * Its shoulders are a deeper shade of the same color, so a pale note still
 * reads on pale paving. */
const ringBand = (color: string) => {
  const deep = shadeOf(color, 0.22);
  return [
    [0, `${deep}00`],
    [0.2, `${deep}38`],
    [0.38, `${deep}d8`],
    [0.5, mixHex(color, "#ffffff", 0.12)],
    [0.62, `${deep}d8`],
    [0.8, `${deep}38`],
    [1, `${deep}00`],
  ] as const;
};

/** One ring on the ground, `r` across its middle line and `wide` in all. */
function drawBand(g: G, color: string, r: number, wide: number) {
  const inner = r - wide / 2,
    band = g.createRadialGradient(0, 0, inner, 0, 0, inner + wide);
  for (const [at, tone] of ringBand(color)) band.addColorStop(at, tone);
  g.lineWidth = wide;
  g.strokeStyle = band;
  g.beginPath();
  g.arc(0, 0, r, 0, 7);
  g.stroke();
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
    g.save();
    g.translate(x, y);
    g.scale(1, 0.55);
    drawBand(g, color, r, 15 - life * 5);
    g.restore();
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
  drawMark(g, {
    id,
    x: x + sway,
    y: y - 118 - up,
    alpha: fadeInOut(k, 0.1, 0.4) * (1 - replaced / LASTS.giving),
    size: 1,
  });
}

/**
 * The eight marks round the rim while any note rings: the ringing ones in
 * color, each fading over its last seconds, the missing ones as empty rings
 * so friends see which to add. `shown`: the empty rings' strength; `names`:
 * how plainly each name shows. Returns the ringing ones as they were drawn.
 */
export function drawRinging(
  g: G,
  F: Basin,
  ringing: ReadonlyMap<KeeperNoteId, Ringing>,
  shown: number,
  now: number,
  o: NoteLook,
  names?: RimNames,
): NoteMark[] {
  if (shown <= 0) return [];
  const marks = KEEPER_NOTES.map(({ id, color }) => {
    const note = ringing.get(id);
    return {
      id,
      color,
      ...notePlace(F, id, RIM),
      on: note ? litNow(note, now) : 0,
      size: 1,
      named: names?.of(id),
    };
  });
  // Every light and shade first: none lies over the note beside it.
  for (const { color, x, y, on } of marks) {
    if (on <= 0) continue;
    GFX.blit(g, noteShade(color), x, y + 9, 1, false, on);
    if (!o.low) GFX.blit(g, noteGlow(color), x, y, 0.7, false, on * 0.8);
  }
  for (const mark of marks)
    drawNamed(g, carvedNote(mark.id), {
      ...mark,
      alpha: shown * (1 - mark.on),
    });
  const lit = marks.flatMap(({ id, x, y, on, size, named }, i) => {
    const bob = o.reduced ? 0 : Math.sin(now * 2.4 + i) * RIM_FLOAT.bob;
    return on > 0
      ? [{ id, x, y: y - RIM_FLOAT.up + bob, alpha: on, size, named }]
      : [];
  });
  for (const mark of lit) drawMark(g, mark);
  return lit;
}
