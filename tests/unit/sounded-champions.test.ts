import { describe, expect, it } from "vitest";
import type { Fighter, Snapshot } from "../../packages/shared/src";
import { spireRoster } from "../../packages/shared/src/spire";
import { soundedChampions } from "../../apps/client/src/battle/scene-draw";

/** A snapshot with only what the list is read from. */
const snapshot = (players: Partial<Fighter>[], roster?: string[]) =>
  ({
    players,
    ...(roster ? { raid: { spire: { roster } } } : {}),
  }) as unknown as Snapshot;

describe("whose skill sounds a match decodes before it starts", () => {
  it("has each champion on the court once", () => {
    const s = snapshot([
      { character: "voltkit" },
      { character: "pyranda" },
      { character: "voltkit" },
    ]);
    expect(soundedChampions(s)).toEqual(["voltkit", "pyranda"]);
  });
  it("has a climb's Echoes before any is on the court", () => {
    const roster = spireRoster(1);
    const champions = soundedChampions(
      snapshot([{ character: "mossloth" }], roster),
    );
    expect(roster).toContain("voltkit");
    expect(new Set(champions)).toEqual(new Set(["mossloth", ...roster]));
  });
  it("leaves out a raid boss's seat, which has its own cues", () => {
    const s = snapshot([
      { character: "mossloth" },
      { character: "terradon", raidBoss: "grumblecrag" } as Partial<Fighter>,
    ]);
    expect(soundedChampions(s)).toEqual(["mossloth"]);
  });
});
