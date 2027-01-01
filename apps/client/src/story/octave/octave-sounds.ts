/**
 * What the Octave sounds like (docs/story/finale.md, "T4"). The Keepers are
 * its music, so the court's song makes way. Fawnfare hums each note as it
 * comes, flat, a little less so each time; the Keeper gives the clean note,
 * and it is held from then on, softly, under everything: seven notes, one
 * chord, the one the eighth will close. A miss hums sour, and what is held
 * bows down with it.
 *
 * It follows the room's snapshots (once a frame) and holds what they say is
 * held, so sound that could not start yet (a tab in the back, a recording
 * still being decoded) starts as soon as it can.
 */
import {
  OCTAVE,
  type OctaveSnapshot,
} from "../../../../../packages/shared/src/story/octave-game";
import { OCTAVE_NOTES } from "../../../../../packages/shared/src/story/octave";
import type { HeldSound } from "../../sounds/held-sound";
import type { SoundId } from "../../sounds/sound-files";
import { comicCall } from "../comic/comic-sounds";
import { COMIC_CUES, type ComicCue } from "../comic/cues";
import type { CueTuning } from "../comic/cues/cue";
import { KEEPER_NOTES } from "../comic/cues/notes";
import type { FloorAudio } from "../floor/floor-drawing";
import { MOVE_SOUNDS } from "./move-sounds";

/** Each note: the Keeper's (semitones over DO), the loop it is held on, and Fawnfare trying it, flat (scripts/sounds/voices/fawnfare.py has by how much). */
const NOTES: readonly { above: number; held: ComicCue; tries: ComicCue }[] = [
  { above: KEEPER_NOTES.do, held: "heldDo", tries: "fawnTriesDo" },
  { above: KEEPER_NOTES.re, held: "heldRe", tries: "fawnTriesRe" },
  { above: KEEPER_NOTES.mi, held: "heldMi", tries: "fawnTriesMi" },
  { above: KEEPER_NOTES.fa, held: "heldFa", tries: "fawnTriesFa" },
  { above: KEEPER_NOTES.sol, held: "heldSol", tries: "fawnTriesSol" },
  { above: KEEPER_NOTES.la, held: "heldLa", tries: "fawnTriesLa" },
  { above: KEEPER_NOTES.ti, held: "heldTi", tries: "fawnTriesTi" },
];
/** Every recording it can play. */
export const OCTAVE_SOUNDS: readonly SoundId[] = [
  ...new Set(
    [
      ...NOTES.flatMap(({ held, tries }) => [held, tries]),
      ...Object.values(MOVE_SOUNDS).flatMap((moves) =>
        moves.map(({ cue }) => cue),
      ),
      ...(["keeperNote", "sour"] satisfies ComicCue[]),
    ].map((cue) => COMIC_CUES[cue].recording),
  ),
];
/** Softly: under the strikes, the hums and what you do. */
const HELD_VOLUME = 0.55;
/** All seven, once nothing else is left to hear. */
const CHORD = { share: 1.7, seconds: 1.2 };
/** What a miss does to them. */
const BOW = { share: 0.35, down: 0.25, up: 0.8 };
/** Fawnfare hums a moment after the spot lit up (s). */
const HUM_AFTER = 0.35;
/** A move's sound that could not play within this long of its time never does (s). */
const LATE = 0.5;
/** How long they take to fall silent once the room is over (s). */
const LEAVE_SECONDS = 1.2;

export class OctaveSounds {
  private readonly held: (HeldSound | undefined)[] = NOTES.map(() => undefined);
  private share = 1;
  /** When the go now on began: its Keeper lit up (the room's time). */
  private goAt = 0;
  /** What has sounded already: a step's sound plays once. */
  private readonly told = new Set<string>();

  constructor(private readonly audio: FloorAudio) {
    audio.holdMusic(true);
  }

  follow(octave: OctaveSnapshot, time: number) {
    const { note, step, since } = octave;
    const heldNow =
      step === "ring" ? note + 1 : step === "hang" ? NOTES.length : note;
    if (step === "see") this.goAt = since;
    if (step === "do") this.goAt = since - OCTAVE.see;
    if (step !== "hang") this.moves(octave, time);
    if (step === "see" && time - since >= HUM_AFTER)
      this.once(`hum-${since}`, () => this.cue(NOTES[note].tries));
    if (step === "ring")
      this.once(`ring-${since}`, () =>
        this.cue("keeperNote", { semitones: NOTES[note].above }),
      );
    if (step === "sour") this.once(`sour-${since}`, () => this.cue("sour"));
    for (let i = 0; i < heldNow; i++) this.held[i] ??= this.hold(i);
    if (step === "sour" && time - since < OCTAVE.sour - BOW.up)
      this.bring(BOW.share, BOW.down);
    else if (step === "hang") this.bring(CHORD.share, CHORD.seconds);
    else this.bring(1, BOW.up);
  }

  /** What the Keeper's own move sounds like, each part once a go. */
  private moves({ note, misses }: OctaveSnapshot, time: number) {
    MOVE_SOUNDS[OCTAVE_NOTES[note].name]?.forEach(({ cue, volume, at }, i) => {
      const late = time - this.goAt - at(misses);
      if (late >= 0 && late <= LATE)
        this.once(`move-${this.goAt}-${i}`, () => this.cue(cue, {}, volume));
    });
  }

  /** You left the room, or it is over. */
  end() {
    this.held.forEach((sound) => sound?.end(LEAVE_SECONDS));
    this.held.fill(undefined);
    this.audio.holdMusic(false);
  }

  private hold(note: number) {
    const sound = this.audio.hold(
      COMIC_CUES[NOTES[note].held].recording,
      HELD_VOLUME,
    );
    // One that starts late joins the others where they are.
    if (this.share !== 1) sound?.level(this.share, BOW.down);
    return sound;
  }
  private bring(share: number, seconds: number) {
    if (share === this.share) return;
    this.share = share;
    this.held.forEach((sound) => sound?.level(share, seconds));
  }
  private once(key: string, play: () => void) {
    if (this.told.has(key)) return;
    this.told.add(key);
    play();
  }
  private cue(cue: ComicCue, tuning?: CueTuning, volume = 1) {
    this.audio.sfx(comicCall(cue, volume, tuning), COMIC_CUES[cue].recording);
  }
}
