import type { Snapshot } from "@arena/shared";
import type { SoundCall } from "../battle-sounds";
import { ENTRANCE_SOUNDS } from "../skins/entrance-sounds";
import type { SoundId } from "../sounds/sound-files";
import { specCall } from "../story/comic/comic-sounds";
import type { CueSpec } from "../story/comic/cues/cue";

type Me = string | null | undefined;

/** The sound of the entrance `me` wears in this match, if it has one. */
export function myEntranceSound(
  { players }: Pick<Snapshot, "players">,
  me: Me,
): { id: string; spec: CueSpec } | undefined {
  const id = me
    ? players?.find((p) => p.id === me)?.raidLook?.entrance
    : undefined;
  const spec = id && ENTRANCE_SOUNDS[id];
  return spec ? { id, spec } : undefined;
}

/**
 * Plays your entrance's sound as you greet, which is as a countdown starts
 * (arena-scene.ts, `greet`). Nobody else's is heard: up to four fighters
 * greet at once. Its recording was decoded behind the loading screen
 * (battle-music.ts, matchSounds).
 */
export class EntranceAudio {
  private phase?: Snapshot["phase"];

  constructor(private play: (call: SoundCall, sound: SoundId) => void) {}

  observe(next: Snapshot, me: Me) {
    const greets = next.phase === "countdown" && this.phase !== "countdown";
    this.phase = next.phase;
    const mine = greets && myEntranceSound(next, me);
    if (mine)
      this.play(
        specCall(`entrance:${mine.id}`, mine.spec),
        mine.spec.recording,
      );
  }
  /** Out of the match. */
  quiet() {
    this.phase = undefined;
  }
}
