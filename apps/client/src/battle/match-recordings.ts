import type { Snapshot } from "../../../../packages/shared/src/index";
import type { AudioManager } from "../audio";
import { matchSounds } from "../battle-music";
import { soundedChampions } from "./scene-draw";

/** What of the game's audio this asks. */
export type RecordingsAudio = Pick<
  AudioManager,
  | "soundsPrepared"
  | "prepareSounds"
  | "bossPrepared"
  | "prepareBoss"
  | "skillsPrepared"
  | "prepareSkills"
>;

/**
 * Is every recorded sound of this match decoded, or not coming? A story
 * stage's own, the entrance `me` wears, its boss's with the fight's, and the skills' of everyone on
 * the court. What is missing is asked for, one decode after another (asked
 * again each time is one request).
 *
 * The loading screen waits for it (battle-renderer.ts, matchWarm). After
 * the briefing every snapshot asks it again (battle-hud.ts, renderBattle),
 * as the fighters' art does, for what no loading screen here knew:
 * Roulette's fighters of the next round, drawn as its countdown starts, and
 * a match come back to, or watched, mid-fight. (A raid's HUD asked on every
 * snapshot already, through arenaLoading; a PvP match's only in its briefing.)
 */
export function matchRecordings(
  audio: RecordingsAudio,
  s: Snapshot,
  me: string | null | undefined,
): boolean {
  const sounds = matchSounds(s, me),
    champions = soundedChampions(s),
    boss = s.raid?.boss;
  const heard = audio.soundsPrepared(sounds);
  if (!heard) void audio.prepareSounds(sounds);
  const roars = audio.bossPrepared(boss);
  if (!roars) audio.prepareBoss(boss);
  const voiced = audio.skillsPrepared(champions);
  if (!voiced) audio.prepareSkills(champions);
  return heard && roars && voiced;
}
