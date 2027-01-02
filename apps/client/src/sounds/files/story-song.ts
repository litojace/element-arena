/**
 * The song everybody in the Vale hums, by the premiere's mouths: the player,
 * two villagers, a sheep, and the one that hums it wrong
 * (scripts/sounds/voices/song.py).
 */
import type { SoundFile } from "./sound-file";
import songDoUrl from "../story-song-do.m4a";
import songReUrl from "../story-song-re.m4a";
import songMiUrl from "../story-song-mi.m4a";
import songSolUrl from "../story-song-sol.m4a";
import songDo2Url from "../story-song-do-2.m4a";
import songRe2Url from "../story-song-re-2.m4a";
import songMi2Url from "../story-song-mi-2.m4a";
import songSol2Url from "../story-song-sol-2.m4a";
import songDoByTwoUrl from "../story-song-do-by-two.m4a";
import songReByTwoUrl from "../story-song-re-by-two.m4a";
import songMiByTwoUrl from "../story-song-mi-by-two.m4a";
import songSolByTwoUrl from "../story-song-sol-by-two.m4a";
import songSheepUrl from "../story-song-sheep.m4a";
import songWrongUrl from "../story-song-wrong.m4a";

export const STORY_SONG_SOUNDS = {
  "story-song-do": { url: songDoUrl, gain: 0.0138 },
  "story-song-re": { url: songReUrl, gain: 0.0135 },
  "story-song-mi": { url: songMiUrl, gain: 0.0135 },
  "story-song-sol": { url: songSolUrl, gain: 0.0128 },
  "story-song-do-2": { url: songDo2Url, gain: 0.0138 },
  "story-song-re-2": { url: songRe2Url, gain: 0.014 },
  "story-song-mi-2": { url: songMi2Url, gain: 0.0137 },
  "story-song-sol-2": { url: songSol2Url, gain: 0.0128 },
  "story-song-do-by-two": { url: songDoByTwoUrl, gain: 0.0142 },
  "story-song-re-by-two": { url: songReByTwoUrl, gain: 0.0132 },
  "story-song-mi-by-two": { url: songMiByTwoUrl, gain: 0.0112 },
  "story-song-sol-by-two": { url: songSolByTwoUrl, gain: 0.0118 },
  "story-song-sheep": { url: songSheepUrl, gain: 0.0396 },
  "story-song-wrong": { url: songWrongUrl, gain: 0.0645 },
} satisfies Record<string, SoundFile>;
