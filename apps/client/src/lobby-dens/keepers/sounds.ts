/**
 * What a small Keeper sounds like (docs/den-keepers.md, "Sounds"): only
 * Snoozaku, asleep, with the story's own snore recording (CC0,
 * sounds/CREDITS.md), well under its level in the comic. Rare: once in one
 * and a half to three minutes on the Lobby, and when it is tapped.
 */
import type { RaidBossId } from "../../../../../packages/shared/src/raid-roster";
import {
  comicCall,
  COMIC_RECORDINGS,
  type ComicAudio,
  type ComicCue,
} from "../../story/comic/comic-sounds";

const SOUNDS: Partial<Record<RaidBossId, ComicCue>> = { somnara: "snore" };
/** Its level against the comic's. */
const QUIET = 0.4;
const APART_MS = { least: 90_000, most: 180_000 };

export type KeeperVoice = (id: RaidBossId) => void;

/** Plays a Keeper's sound through the game's effects bus, if it has one. */
export const keeperVoice =
  (audio: Pick<ComicAudio, "sfx">): KeeperVoice =>
  (id) => {
    const cue = SOUNDS[id];
    if (cue) audio.sfx(comicCall(cue, QUIET), COMIC_RECORDINGS[cue]);
  };

/** Now and then, one heard from whoever `present()` lists. Returns how to stop. */
export function murmurs(
  present: () => readonly RaidBossId[],
  voice: KeeperVoice,
) {
  let timer: ReturnType<typeof setTimeout>;
  const next = () => {
    timer = setTimeout(
      () => {
        for (const id of present()) voice(id);
        next();
      },
      APART_MS.least + Math.random() * (APART_MS.most - APART_MS.least),
    );
  };
  next();
  return () => clearTimeout(timer);
}
