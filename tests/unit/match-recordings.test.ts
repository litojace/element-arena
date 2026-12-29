import { describe, expect, it, vi } from "vitest";
import type { Snapshot } from "../../packages/shared/src";
import {
  matchRecordings,
  type RecordingsAudio,
} from "../../apps/client/src/battle/match-recordings";

/** The game's audio with these decoded; what it is asked for is noted. */
function audioWith(decoded: string[]) {
  const has = (names: readonly string[]) =>
    names.every((name) => decoded.includes(name));
  const asked: string[] = [];
  const audio = {
    soundsPrepared: has,
    prepareSounds: vi.fn(async (ids) => void asked.push(...ids)),
    bossPrepared: (boss) => has(boss ? [boss] : []),
    prepareBoss: vi.fn((boss) => void asked.push(boss!)),
    skillsPrepared: has,
    prepareSkills: vi.fn((champions) => void asked.push(...champions)),
  } satisfies RecordingsAudio;
  return { audio, asked };
}
const match = (characters: string[], boss?: string) =>
  ({
    players: characters.map((character) => ({ character })),
    ...(boss ? { raid: { boss } } : {}),
  }) as unknown as Snapshot;

describe("the recorded sounds a match plays", () => {
  it("asks for the new fighters' when Roulette draws them", () => {
    const { audio, asked } = audioWith(["voltkit", "pyranda"]);
    expect(matchRecordings(audio, match(["voltkit", "pyranda"]), "p0")).toBe(
      true,
    );
    expect(asked).toEqual([]);
    expect(matchRecordings(audio, match(["mossloth", "voltkit"]), "p0")).toBe(
      false,
    );
    expect(asked).toEqual(["mossloth", "voltkit"]);
  });
  it("asks for a raid's boss and its raiders", () => {
    const { audio, asked } = audioWith([]);
    expect(matchRecordings(audio, match(["voltkit"], "tidewyrm"), "p0")).toBe(
      false,
    );
    expect(asked).toEqual(["tidewyrm", "voltkit"]);
  });
});
