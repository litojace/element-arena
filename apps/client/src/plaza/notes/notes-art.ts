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
import {
  notePlace,
  RIM,
  RIM_FLOAT,
  RIM_HEAD,
  rimName,
  type Basin,
} from "./note-places";
import { litNote, mistyNote, noteLabel, noteStand } from "./note-glyphs";
import { shadeOf } from "./note-tones";
import type { RimNames } from "./rim-names";

export interface NoteLook {
  low: boolean;
  reduced: boolean;
  /** How dark it is (0..1); by day unless said. */
  night?: number;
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

/** A note with its name: where its head is, how large and how plainly seen
 * (0..1) it is. */
export interface NoteMark {
  id: KeeperNoteId;
  x: number;
  y: number;
  alpha: number;
  size: number;
  /** How much of that its name shows (0..1); all of it unless said. */
  named?: number;
  /** On the rim: where its name is, and the middle of its stand. */
  rim?: { name: { x: number; y: number }; foot: { x: number; y: number } };
}
/** A name's middle under its note's head, where the note isn't on the rim. */
const NAME_UNDER = 19.5;

/** How much of a ringing note is laid over itself again for the night to take:
 * on Low, where the tint lies over everything (night-shine.ts). */
type Dark = Pick<NoteLook, "low" | "night">;
const nightLift = (o: Dark) => (o.low ? 0.45 * (o.night ?? 0) : 0);

/** A ringing note's picture, in its own colors by day and by night. */
function blitLit(g: G, { id, x, y, size, alpha }: NoteMark, o: Dark) {
  GFX.blit(g, litNote(id), x, y, size, false, alpha);
  const lift = nightLift(o);
  if (lift <= 0) return;
  g.globalCompositeOperation = "lighter";
  GFX.blit(g, litNote(id), x, y, size, false, alpha * lift);
  g.globalCompositeOperation = "source-over";
}

/** A ringing note, all there is of it: on the rim its stand too. Without `o`
 * its plain shape, as a bird behind it is cut (birds-behind.ts). */
export function drawMark(g: G, mark: NoteMark, o: Dark = { low: false }) {
  const { id, x, y, alpha, size, named = 1, rim } = mark;
  if (alpha <= 0) return;
  if (rim) GFX.blit(g, noteStand(), rim.foot.x, rim.foot.y, 1, false, alpha);
  blitLit(g, mark, o);
  const at = rim?.name ?? { x, y: y + NAME_UNDER * size };
  if (named > 0)
    GFX.blit(g, noteLabel(id), at.x, at.y, size, false, alpha * named);
}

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
  drawMark(
    g,
    {
      id,
      x: x + sway,
      y: y - 118 - up,
      alpha: fadeInOut(k, 0.1, 0.4) * (1 - replaced / LASTS.giving),
      size: 1,
    },
    o,
  );
}

/** A ringing note's light on the stone round its foot after dark. */
function lightStone(
  g: G,
  color: string,
  foot: { x: number; y: number },
  strength: number,
) {
  if (strength <= 0) return;
  g.save();
  g.globalCompositeOperation = "lighter";
  g.translate(foot.x, foot.y + 3);
  g.scale(1, 0.62);
  GFX.blit(g, noteGlow(color), 0, 0, 0.78, false, strength * 0.75);
  g.restore();
}

/**
 * The eight notes round the rim while any rings, each on its stand: the
 * ringing ones in color, each fading over its last seconds, the missing ones
 * in clouded crystal, so friends see which to add. `shown`: how plainly all
 * of it is there; `names`: how plainly each name shows. Returns the ringing
 * ones as they were drawn.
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
  const notes = KEEPER_NOTES.map(({ id, color }, i) => {
    const note = ringing.get(id),
      on = note ? litNow(note, now) : 0,
      foot = notePlace(F, id, RIM),
      bob = o.reduced ? 0 : Math.sin(now * 2.4 + i) * RIM_FLOAT.bob;
    const mark: NoteMark = {
      id,
      x: foot.x,
      // It lifts off as it lights up: the clouded note never shows beside it.
      y: foot.y - RIM_HEAD - (RIM_FLOAT.up + bob) * on,
      alpha: on,
      size: 1,
      named: names?.of(id),
      rim: { name: rimName(F, id), foot },
    };
    return { mark, color, on };
  });
  // What is further up the screen first. Every light, then every stand, then
  // the notes: none lies over the one beside it, and the light falls on the
  // stone, not on the bronze.
  notes.sort((a, b) => a.mark.rim!.foot.y - b.mark.rim!.foot.y);
  if (!o.low)
    for (const { mark, color, on } of notes)
      if (on > 0) {
        GFX.blit(
          g,
          noteGlow(color),
          mark.x,
          mark.y + 10,
          0.72,
          false,
          on * 0.85,
        );
        lightStone(g, color, mark.rim!.foot, on * (o.night ?? 0));
      }
  for (const { mark } of notes) {
    const { x, y } = mark.rim!.foot;
    GFX.blit(g, noteStand(), x, y, 1, false, shown);
  }
  for (const { mark, on } of notes) {
    const { id, x, y, named = 1, rim } = mark,
      { name } = rim!;
    // The clouded one stays whole under the other as it lights up or goes
    // out: two half-seen pictures would let the stone through.
    if (on < 1) GFX.blit(g, mistyNote(id), x, y, 1, false, shown);
    if (on > 0) blitLit(g, mark, o);
    if (named > 0)
      GFX.blit(g, noteLabel(id), name.x, name.y, 1, false, shown * named);
  }
  return notes.filter((n) => n.on > 0).map((n) => n.mark);
}
