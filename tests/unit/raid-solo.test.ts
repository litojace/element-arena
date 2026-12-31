import { describe, expect, it } from "vitest";
import { t } from "../../apps/client/src/i18n";
import {
  foughtAlone,
  knockoutNote,
  soloRevives,
} from "../../apps/client/src/raid-solo";
import { downedCard } from "../../apps/client/src/raid-ui";
import type { Snapshot } from "../../packages/shared/src";
import {
  RAID_BOSSES,
  raidSoloRevive,
  type RaidBossId,
} from "../../packages/shared/src/raid";

describe("the solo ★★★ warning", () => {
  it("follows the server's solo-revive rule for every boss", () => {
    for (const boss of Object.keys(RAID_BOSSES) as RaidBossId[]) {
      expect(soloRevives(boss)).toBe(!!raidSoloRevive(boss));
      // ★★★ bosses give no self-revive; the others do.
      expect(soloRevives(boss)).toBe(RAID_BOSSES[boss].stars < 3);
    }
  });
});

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

describe("who can get you up", () => {
  const ALLIES = [{}, {}];

  it("is nobody in a solo raid or a solo Spire climb, in story or out", () => {
    expect(foughtAlone(briefing("prismatail"))).toBe(true);
    const spire = briefing("grumblecrag", [{ echo: true }, { echo: true }]);
    spire.raid!.spire = {} as NonNullable<Snapshot["raid"]>["spire"];
    expect(foughtAlone(spire)).toBe(true);
    spire.players.push(...(ALLIES as Snapshot["players"]));
    expect(foughtAlone(spire)).toBe(false);
  });

  it("tells a downed player to crawl to an ally only where one is there", () => {
    const downed = (others: object[]) => {
      const room = briefing("prismatail", others) as Snapshot;
      room.raid!.downed = { me: { progress: 0 } };
      return downedCard(room, "me");
    };
    expect(downed([])).toContain(t("raid.down.wait"));
    expect(downed(ALLIES)).toContain(t("raid.down.crawl"));
  });
});
