import { describe, expect, it } from "vitest";
import { knockoutNote } from "../../apps/client/src/raid-solo";
import type { Snapshot } from "../../packages/shared/src";
import type { RaidBossId } from "../../packages/shared/src/raid";

/** A briefing against `boss`: you, and who else is in the room. */
const briefing = (
  boss: RaidBossId,
  others: { raidBoss?: boolean; echo?: boolean }[] = [],
  partySize = 1,
) =>
  ({
    raid: { boss, partySize },
    players: [{ id: "me" }, { id: "boss", raidBoss: true }, ...others],
  }) as unknown as Pick<Snapshot, "raid" | "players">;

describe("what a raid's briefing says of a knockout", () => {
  it("warns a raider alone against a ★★★ boss that it ends the run", () => {
    expect(knockoutNote(briefing("prismatail"))).toEqual({
      meta: "raid.brief.meta.solo",
      warn: true,
    });
  });
  it("tells a raider alone against an easier boss of the self-revive", () => {
    expect(knockoutNote(briefing("tidewyrm"))).toEqual({
      meta: "raid.brief.meta.soloRevive",
      warn: false,
    });
  });
  it("doesn't warn in a story Keeper stage: its allies get you up", () => {
    // Tuned for one person, with two allies beside you (story-keeper.ts).
    for (const boss of ["prismatail", "emberwing", "storm-twins"] as const)
      expect(knockoutNote(briefing(boss, [{}, {}])), boss).toEqual({
        meta: "raid.brief.meta.team",
        warn: false,
      });
  });
  it("doesn't take an Echo in the room for an ally", () => {
    expect(knockoutNote(briefing("emberwing", [{ echo: true }])).warn).toBe(
      true,
    );
  });
  it("speaks of the team to a team", () => {
    expect(knockoutNote(briefing("prismatail", [{}], 2)).warn).toBe(false);
  });
});
