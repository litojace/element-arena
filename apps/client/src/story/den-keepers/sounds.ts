/**
 * What a small Keeper sounds like (docs/den-keepers.md, "Sounds"): only
 * Snoozaku, asleep, with the story's own snore recording (CC0,
 * sounds/CREDITS.md), well under its level in the comic. Rare: once in one
 * and a half to three minutes on the Lobby, and when it is tapped.
 */
import type { BodyId } from "./who";
import { comicCall, type ComicAudio } from "../comic/comic-sounds";
import { COMIC_CUES, type ComicCue } from "../comic/cues";

const SOUNDS: Partial<Record<BodyId, ComicCue>> = { somnara: "snore" };
/** Its level against the comic's. */
const QUIET = 0.4;
const APART_MS = { least: 90_000, most: 180_000 };

export interface KeeperVoice {
  /** They move in: their recordings load, those of nobody else. */
  movesIn(ids: readonly BodyId[]): void;
  /** Its sound, if it has one. */
  says(id: BodyId): void;
}

/** For a stage without sound. */
export const NO_VOICE: KeeperVoice = { movesIn() {}, says() {} };

/** The Keepers' sounds through the game's effects bus. */
export const keeperVoice = (
  audio: Pick<ComicAudio, "sfx" | "prepareSounds">,
): KeeperVoice => ({
  movesIn(ids) {
    const cues = ids.flatMap((id) => SOUNDS[id] ?? []);
    if (cues.length)
      void audio.prepareSounds(cues.map((cue) => COMIC_CUES[cue].recording));
  },
  says(id) {
    const cue = SOUNDS[id];
    if (cue) audio.sfx(comicCall(cue, QUIET), COMIC_CUES[cue].recording);
  },
});

/** Now and then, one heard from whoever `present()` lists. Returns how to stop. */
export function murmurs(present: () => readonly BodyId[], voice: KeeperVoice) {
  let timer: ReturnType<typeof setTimeout>;
  const next = () => {
    timer = setTimeout(
      () => {
        for (const id of present()) voice.says(id);
        next();
      },
      APART_MS.least + Math.random() * (APART_MS.most - APART_MS.least),
    );
  };
  next();
  return () => clearTimeout(timer);
}
