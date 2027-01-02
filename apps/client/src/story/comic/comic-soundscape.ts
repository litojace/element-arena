/**
 * What is heard behind the page being read (soundscapes/): its place's beds.
 * They follow the reader: pages in one place share one sound that never
 * starts again, however fast they are turned, and another place fades in
 * over the last. They give way to what the page says: quiet where it asks
 * for silence, well down while a note that carries the plot sounds
 * (CueSpec.clear), wherever that falls, and down under every other sound of
 * the page (owner, 31 Dec: "nó kiểu lấn át tiếng chính"). The music the
 * chapter is read to (reading-music.ts) gives way with them, by as much.
 */
import type { ReadingPlayer } from "../../music/reading-song";
import type { BedLayer, BedPlayer } from "../../sounds/sound-beds";
import { BED_IDS } from "../../sounds/sound-files";
import { panelCues, type CueHow } from "./comic-cues";
import type { ComicAudio } from "./comic-sounds";
import type { ComicPanel } from "./comic-types";
import { COMIC_CUES } from "./cues";
import { stopsAfter } from "./cues/cue";
import { HEARD_MS } from "./cues/heard-for";
import type { ComicMusic } from "./reading-music";
import { placeOf } from "./soundscapes";
import { PLACES, type PlaceId } from "./soundscapes/places";

/** A place's level in a comic, of its beds' own: at its loudest it is 12 dB
 *  under a bubble's pop, from 200 Hz to 2 kHz too, and 20 dB once it has made
 *  room for one (docs/story-audio/direction.md). */
export const PLACE_LEVEL = 0.355;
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
/** How a place goes down, and comes back up (s). For a hush or a note slowly,
 *  or it would be heard to swell behind every note; under a page's other
 *  sounds it makes room at once. */
const SLOWLY = { down: 0.4, back: 2.4 },
  AT_ONCE = { down: 0.08, back: 0.6 };
/** Of the place's level: what is left while a plot note sounds. */
export const UNDER_NOTE = 0.06;
/** The place gives way this long before a plot note (ms). */
export const NOTE_LEAD_MS = 500;

/** Of the place's level: what is left under a page's other sounds (-8 dB). */
export const UNDER_SOUND = 0.4;
/** It is down by the time they start (ms). */
export const SOUND_LEAD_MS = 80;

/** Notes nearer each other than this are one stretch: the place does not
 *  come up between them only to go down again (ms). */
const NOTES_APART_MS = 2500;
/** And other sounds: steps are one walk, a pop and its page one moment. */
const SOUNDS_APART_MS = 700;

/** A stretch of a panel its place gives way for, and how far. */
interface Quiet {
  from: number;
  to: number;
  level: number;
  /** How fast it goes and comes back (s). */
  pace: { down: number; back: number };
}

/** When a panel's place gives way: its written hushes, its plot notes, and
 *  every other sound it plays (`how` it is shown: a gesture nobody sees move
 *  makes none), for as long as it is heard. */
export function quietStretches(panel: ComicPanel, how?: CueHow): Quiet[] {
  const hushes = (panel.sound?.hush ?? []).map((h) => ({
    from: h.at,
    to: h.until ?? Infinity,
    level: 0,
    pace: SLOWLY,
  }));
  const notes: Quiet[] = [],
    sounds: Quiet[] = [];
  for (const [at, cue, , tuning] of panelCues(panel, how)) {
    const { clear } = COMIC_CUES[cue];
    if (clear)
      notes.push({
        from: at - NOTE_LEAD_MS,
        to: at + clear,
        level: UNDER_NOTE,
        pace: SLOWLY,
      });
    else
      sounds.push({
        from: at - SOUND_LEAD_MS,
        to: at + Math.min(HEARD_MS[cue], stopsAfter(tuning)),
        level: UNDER_SOUND,
        pace: AT_ONCE,
      });
  }
  return [
    ...hushes,
    ...joined(notes, NOTES_APART_MS),
    ...joined(sounds, SOUNDS_APART_MS),
  ];
}

/** Stretches with less than `apart` ms between them, made one. */
function joined(stretches: readonly Quiet[], apart: number): Quiet[] {
  const out: Quiet[] = [];
  for (const q of [...stretches].sort((a, b) => a.from - b.from)) {
    const last = out.at(-1);
    if (last && q.from - last.to < apart) last.to = Math.max(last.to, q.to);
    else out.push({ ...q });
  }
  return out;
}

/** The stretch that holds the place down `at` ms into a panel: the quietest. */
const quietestAt = (stretches: readonly Quiet[], at: number) =>
  stretches
    .filter((q) => q.from <= at && at < q.to)
    .reduce<Quiet | undefined>(
      (least, q) => (least && least.level <= q.level ? least : q),
      undefined,
    );

/** How loud the place is `at` ms into a panel, of its own level. */
export const levelAt = (stretches: readonly Quiet[], at: number) =>
  quietestAt(stretches, at)?.level ?? 1;

export class ComicSoundscape {
  private place?: PlaceId;
  private quiet: Quiet[] = [];
  /** The panel's own level: its softness. */
  private base = 1;
  /** The level last asked for, and how what held it down lets it back. */
  private asked = 1;
  private pace: Quiet["pace"] = SLOWLY;
  private startedAt = 0;
  private levels: ReturnType<typeof setTimeout>[] = [];
  /** Whether the page has music under it, and its level last asked for. */
  private musical = true;
  private musicAsked = 1;

  /** `music`: what the comic is read to, if anything. */
  constructor(
    private readonly audio:
      | (Pick<ComicAudio, "releaseSounds"> & {
          beds: BedPlayer;
          reading: ReadingPlayer;
        })
      | undefined,
    private readonly music?: ComicMusic,
  ) {}

  /** Nothing of the comic is still to come over the line: its music may. */
  startMusic() {
    if (this.music) void this.audio?.reading.play(this.music.track);
  }

  /** This panel just began to play. */
  play(panel: ComicPanel, how?: CueHow) {
    if (!this.audio) return;
    this.startedAt = performance.now();
    this.quiet = quietStretches(panel, how);
    this.base = panel.sound?.soft ?? 1;
    this.musical = !!this.music?.under.has(panel);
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
    if (this.music) this.audio?.reading.leave();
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
    const held = quietestAt(this.quiet, at);
    const level = this.base * (held?.level ?? 1);
    const back = this.pace.back;
    if (held) this.pace = held.pace;
    const { down } = this.pace;
    if (level !== this.asked) {
      this.audio?.beds.level(level, level < this.asked ? down : back);
      this.asked = level;
    }
    this.setMusic(level, { down, back });
  }

  /** The music's level: the place's, and none where the page has none. */
  private setMusic(level: number, pace: Quiet["pace"]) {
    if (!this.music) return;
    const to = this.musical ? level : 0;
    if (to === this.musicAsked) return;
    const { down, back } = this.musical ? pace : { ...pace, down: CROSS_S };
    this.audio?.reading.level(
      to,
      to < this.musicAsked ? down : this.musicAsked ? back : SLOWLY.back,
    );
    this.musicAsked = to;
  }

  private stopLevels() {
    for (const t of this.levels) clearTimeout(t);
    this.levels = [];
  }
}
