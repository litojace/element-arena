/**
 * How the comic plays its sounds: recorded ones (sounds/sound-files.ts;
 * owner, 21 Dec: the story's sounds more real) through the effects bus
 * (audio.ts: the Effects slider, its limiter, mute). Which sound each cue
 * is, and the game's own synthesized effect that stands in where a
 * recording can't be had, is data, a file per place (cues/).
 *
 * Every sound rises and falls on its own envelope, so none is cut short;
 * none loops. Behind them is the place the page shows, a soft bed that does
 * loop (comic-soundscape.ts; owner, 27 Dec): only here, never on a court
 * (CLAUDE.md, "Courts have no background ambience"). Under both is the
 * music its chapter is read to, which makes room for every sound of the page
 * (reading-music.ts; owner, 2 Jan 2027).
 */
import type { SoundCall } from "../../battle-sounds";
import type { ReadingPlayer } from "../../music/reading-song";
import type { BedPlayer } from "../../sounds/sound-beds";
import type { SoundId } from "../../sounds/sound-files";
import { COMIC_CUES, type ComicCue } from "./cues";
import { DIES_AWAY, type CueTuning } from "./cues/cue";

/**
 * What a comic plays through: the game's AudioManager (audio.ts).
 */
export interface ComicAudio {
  /** Let a tap start the audio context (a page tap is not a button). */
  unlock(): void;
  /** A cue: `sound`'s recording when it is decoded, else its recipe. */
  sfx(call: SoundCall | null, sound?: SoundId): void;
  /** Fetch and decode recordings ahead; resolves once none is still coming. */
  prepareSounds(ids: readonly SoundId[]): Promise<void>;
  /** The comic is done with these: too long to keep decoded. */
  releaseSounds(ids: readonly SoundId[]): void;
  /** What is heard behind the page (comic-soundscape.ts). */
  readonly beds: BedPlayer;
  /** The music the comic is read to (comic-soundscape.ts). */
  readonly reading: ReadingPlayer;
  /** Fade the scene's song out while the comic is open, back in when it closes. */
  holdMusic(held: boolean): void;
}

/** A cue as the effects bus plays it, `volume` of its usual level, tuned. */
export function comicCall(
  cue: ComicCue,
  volume = 1,
  { semitones = 0, cutAfter, fadeOut = DIES_AWAY }: CueTuning = {},
): SoundCall {
  const spec = COMIC_CUES[cue];
  return {
    recipe: spec.recipe,
    key: `comic:${cue}`,
    gap: spec.gap ?? 0.1,
    volume: (spec.volume ?? 1) * volume,
    pan: 0,
    priority: 2,
    vary: spec.vary ?? false,
    pitch: 2 ** (semitones / 12),
    ...(cutAfter !== undefined && {
      cut: cutAfter / 1000,
      cutFade: fadeOut / 1000,
    }),
  };
}
