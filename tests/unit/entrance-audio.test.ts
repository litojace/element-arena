// The entrances that sound (skins/entrance-sounds.ts): only your own, as you
// greet, decoded before the match, and never over the countdown's tick.
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import type { Snapshot } from "../../packages/shared/src";
import { matchSounds } from "../../apps/client/src/battle-music";
import { EntranceAudio } from "../../apps/client/src/battle/entrance-audio";
import { FIGHT_SOUNDS } from "../../apps/client/src/game-audio/fight-sounds";
import { ENTRANCE_SOUNDS } from "../../apps/client/src/skins/entrance-sounds";
import { SIGNATURE_ENTRANCES } from "../../apps/client/src/skins/signature";
import { SOUND_FILES } from "../../apps/client/src/sounds/sound-files";

const OCTAVE = "octave-entrance";
const RECORDING = "story-octave-entrance";
const match = (phase: string, worn: Record<string, string | undefined>) =>
  ({
    phase,
    players: Object.entries(worn).map(([id, entrance]) => ({
      id,
      raidLook: { entrance },
    })),
  }) as unknown as Snapshot;
function heard() {
  const play = vi.fn();
  return { play, entrance: new EntranceAudio(play) };
}

describe("an entrance's sound", () => {
  it("plays once as you greet, and again in the next round", () => {
    const { play, entrance } = heard();
    entrance.observe(match("briefing", { me: OCTAVE }), "me");
    expect(play).not.toHaveBeenCalled();
    for (let i = 0; i < 3; i++)
      entrance.observe(match("countdown", { me: OCTAVE }), "me");
    expect(play).toHaveBeenCalledTimes(1);
    expect(play.mock.calls[0][1]).toBe(RECORDING);
    entrance.observe(match("playing", { me: OCTAVE }), "me");
    entrance.observe(match("countdown", { me: OCTAVE }), "me");
    expect(play).toHaveBeenCalledTimes(2);
  });

  it("is heard by nobody else: not a rival, a friend or a watcher", () => {
    for (const me of ["you", "watcher", null, undefined]) {
      const { play, entrance } = heard(),
        s = match("countdown", { them: OCTAVE, you: "nova-entrance" });
      entrance.observe(s, me);
      expect(play, String(me)).not.toHaveBeenCalled();
      expect(matchSounds(s, me), String(me)).toEqual([]);
    }
  });

  it("is decoded behind the loading screen", () => {
    const s = match("briefing", { me: OCTAVE, them: undefined });
    expect(matchSounds(s, "me")).toEqual([RECORDING]);
  });

  it("belongs to an entrance there is, and is never over the countdown", () => {
    const levels = JSON.parse(
      readFileSync(
        "apps/client/src/sounds/files/story-entrances.levels.json",
        "utf8",
      ),
    );
    for (const [id, { recording }] of Object.entries(ENTRANCE_SOUNDS)) {
      expect(SIGNATURE_ENTRANCES[id], id).toBeDefined();
      const { phone, recipePhone } = levels[recording],
        db = phone + 20 * Math.log10(SOUND_FILES[recording].gain);
      for (const level of [db, recipePhone])
        expect(level, id).toBeLessThanOrEqual(FIGHT_SOUNDS.parts.count.db);
    }
  });
});
