/**
 * What is heard behind the page being read (soundscapes/): its place's beds.
 * They follow the reader: pages in one place share one sound that never
 * starts again, however fast they are turned, and another place fades in
 * over the last. They give way to what the page says: quiet where it asks
 * for silence, and well down while a note that carries the plot sounds
 * (CueSpec.clear), wherever that falls.
 */
import type { BedLayer, BedPlayer } from "../../sounds/sound-beds";
import { BED_IDS } from "../../sounds/sound-files";
import { panelCues } from "./comic-cues";
import type { ComicAudio } from "./comic-sounds";
import type { ComicPanel } from "./comic-types";
import { COMIC_CUES } from "./cues";
import { placeOf } from "./soundscapes";
import { PLACES, type PlaceId } from "./soundscapes/places";

/** A place's level in a comic, of its beds' own: a page is quiet, with the
 *  bubbles and what happens on top (docs/story-audio/direction.md). */
export const PLACE_LEVEL = 0.515;
/** The beds behind a page in this place, as a comic plays them. */
export const bedsOf = (place: PlaceId | undefined): readonly BedLayer[] =>
  place
    ? PLACES[place].beds.map((bed) => ({
        ...bed,
        volume: (bed.volume ?? 1) * PLACE_LEVEL,
      }))
    : [];

/** From one place to another, and into silence or out of it (s). */
export const CROSS_S = 1.2;
/** Going quiet for a hush or a note, and coming back (s): slowly, or the
 *  place would be heard to swell behind every note. */
const DOWN_S = 0.4,
  BACK_S = 2.4;
/** Of the place's level: what is left while a plot note sounds. */
export const UNDER_NOTE = 0.06;
/** The place gives way this long before a plot note (ms). */
export const NOTE_LEAD_MS = 500;

/** Notes nearer each other than this are one stretch: the place does not
 *  come up between them only to go down again (ms). */
const APART_MS = 2500;

/** A stretch of a panel its place gives way for, and how far. */
interface Quiet {
  from: number;
  to: number;
  level: number;
}

/** When a panel's place gives way: its written hushes and its plot notes. */
export function quietStretches(panel: ComicPanel): Quiet[] {
  const hushes = (panel.sound?.hush ?? []).map((h) => ({
    from: h.at,
    to: h.until ?? Infinity,
    level: 0,
  }));
  const notes = panelCues(panel).flatMap(([at, cue]) => {
    const { clear } = COMIC_CUES[cue];
    return clear
      ? [{ from: at - NOTE_LEAD_MS, to: at + clear, level: UNDER_NOTE }]
      : [];
  });
  return [...hushes, ...joined(notes)];
}

/** Stretches with less than APART_MS between them, made one. */
function joined(stretches: readonly Quiet[]): Quiet[] {
  const out: Quiet[] = [];
  for (const q of [...stretches].sort((a, b) => a.from - b.from)) {
    const last = out.at(-1);
    if (last && q.from - last.to < APART_MS) last.to = Math.max(last.to, q.to);
    else out.push({ ...q });
  }
  return out;
}

/** How loud the place is `at` ms into a panel, of its own level. */
export function levelAt(stretches: readonly Quiet[], at: number) {
  return stretches
    .filter((q) => q.from <= at && at < q.to)
    .reduce((level, q) => Math.min(level, q.level), 1);
}

export class ComicSoundscape {
  private place?: PlaceId;
  private quiet: Quiet[] = [];
  /** The panel's own level: its softness. */
  private base = 1;
  /** The level last asked for: what comes back does so slowly. */
  private asked = 1;
  private startedAt = 0;
  private levels: ReturnType<typeof setTimeout>[] = [];

  constructor(
    private readonly audio:
      (Pick<ComicAudio, "releaseSounds"> & { beds: BedPlayer }) | undefined,
  ) {}

  /** This panel just began to play. */
  play(panel: ComicPanel) {
    if (!this.audio) return;
    this.startedAt = performance.now();
    this.quiet = quietStretches(panel);
    this.base = panel.sound?.soft ?? 1;
    this.goTo(placeOf(panel));
    this.timeLevels();
  }

  /** A tap finished the panel: what it was to go quiet for later is over,
   *  or, for good, now; a note already sounding is heard out. */
  hurry() {
    const now = performance.now() - this.startedAt;
    this.quiet = this.quiet.flatMap((q) => {
      if (q.to === Infinity) return [{ ...q, from: 0 }];
      return q.from <= now && now < q.to ? [q] : [];
    });
    this.timeLevels(now);
  }

  /** The comic closes: it fades with it, and its long recordings go. */
  close() {
    this.stopLevels();
    this.goTo(undefined);
    this.audio?.releaseSounds(BED_IDS);
  }

  private goTo(place: PlaceId | undefined) {
    if (place === this.place) return;
    this.place = place;
    this.audio?.beds.play(bedsOf(place), CROSS_S);
  }

  /** The level now, and each time it changes in what is left of the panel. */
  private timeLevels(now = 0) {
    this.stopLevels();
    this.setLevel(now);
    const turns = this.quiet
      .flatMap((q) => [q.from, q.to])
      .filter((at) => at > now && at < Infinity);
    for (const at of new Set(turns))
      this.levels.push(setTimeout(() => this.setLevel(at), at - now));
  }

  private setLevel(at: number) {
    const level = this.base * levelAt(this.quiet, at);
    if (level === this.asked) return;
    this.audio?.beds.level(level, level < this.asked ? DOWN_S : BACK_S);
    this.asked = level;
  }

  private stopLevels() {
    for (const t of this.levels) clearTimeout(t);
    this.levels = [];
  }
}
