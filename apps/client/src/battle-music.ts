import type { Snapshot } from "@arena/shared";
import type { BackgroundTheme, MusicTheme } from "./music-files";
import { CUE_SOUNDS, type SoundId } from "./sounds/sound-files";
import { pvpSong } from "./music/pvp-song";
import { floorSounds } from "./story/floor/floor-sounds";
import { myEntranceSound } from "./battle/entrance-audio";

/** The Spire climbs to its own tune; raids (every boss) and PvP have theirs. */
function battleTrack(state: Snapshot): BackgroundTheme {
  return state.raid?.spire ? "spire" : state.raid ? "raid" : pvpSong();
}
/**
 * The music a match can play, fetched from its room (audio.prepare), so no
 * recording loads in the fight.
 */
export function matchMusic(state: Snapshot): MusicTheme[] {
  return [battleTrack(state), "victory", "defeat", "draw"];
}
/**
 * The recorded sounds a match can play, decoded before it starts: a story
 * stage's stars, on its results, what its floor game sounds, and the entrance
 * `me` wears.
 */
export function matchSounds(
  state: Snapshot,
  me: string | null | undefined,
): SoundId[] {
  const entrance = myEntranceSound(state, me)?.spec.recording;
  return [
    ...(state.story
      ? [...Object.values(CUE_SOUNDS), ...floorSounds(state)]
      : []),
    ...(entrance ? [entrance] : []),
  ];
}
/** The local player's final outcome; rounds and training keep their battle track. */
export function battleMusic(state: Snapshot, playerId: string): MusicTheme {
  const background = battleTrack(state);
  if (state.phase !== "finished" || state.practice) return background;
  if (state.raid) return state.raid.result ?? "draw";
  const index = state.players.findIndex((p) => p.id === playerId);
  // Watching a match has no personal win/loss outcome.
  if (index < 0) return "draw";
  if (state.mode === "teams") {
    if (state.winnerTeam == null) return "draw";
    return state.winnerTeam === (state.players[index].team ?? index % 2)
      ? "victory"
      : "defeat";
  }
  if (!state.winner) return "draw";
  return state.winner === playerId ? "victory" : "defeat";
}
