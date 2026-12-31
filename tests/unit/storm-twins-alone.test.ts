/**
 * The Ascendant Storm Twins against a raider who came alone (the Spire's
 * floor 70): Short Circuit has an answer that costs little, and what is hard
 * instead (rushes, quicker warnings) can always be walked out of.
 */
import { afterEach, describe, expect, it } from "vitest";
import {
  RULES,
  type CharacterId,
  type Fighter,
  type Snapshot,
} from "../../packages/shared/src/index";
import { createRaidArena } from "../../apps/server/src/raid-bosses";
import { shortShare } from "../../apps/server/src/raid-ascendant-storm-twins";
import {
  RAID_REACTION,
  RAID_SLOWEST_SPEED,
} from "../../apps/server/src/raid-ai";
import {
  ASCENDANT_STORM_TWINS as A,
  RAID_TELEGRAPH_FLOOR,
  STORM_TWINS as S,
  ascendantStormTwinsLonePattern,
  ascendantStormTwinsPattern,
  type RaidAttack,
  type RaidWarning,
} from "../../packages/shared/src/raid";
import { ascendantStormTwinsCue } from "../../apps/client/src/ascendant-storm-twins-art";
import { LOCALES, setLocale } from "../../apps/client/src/i18n";

type Inner = ReturnType<typeof createRaidArena> & { [key: string]: any };
const TEAM: CharacterId[] = ["voltkit", "terradon", "lumoth", "cindrake"];
const arena = (size: number, phase: number) => {
  const a = createRaidArena("ONE", "storm-twins", {
    variant: "ascendant",
  }) as Inner;
  TEAM.slice(0, size).forEach((c, i) => a.add("p" + i, "P" + i, c));
  a.configure(3);
  a.start();
  a.phase = "playing";
  a.raid.phase = phase;
  return a;
};
/** Seconds the slowest champion needs to see it and walk `px`. */
const leaves = (px: number) => RAID_REACTION + px / RAID_SLOWEST_SPEED;

afterEach(() => setLocale("en"));

describe("where a rush aims", () => {
  const lead = (variant: "ascendant" | undefined, size: number) => {
    const a = arena(size, 1);
    if (!variant) a.raid.variant = undefined;
    return [a.rushLead(), a.telegraph("twin-rush", S.rush.delay)];
  };
  it("as far ahead as the Ascendant's warning lasts, alone or together", () => {
    for (const size of [1, 2, 4]) {
      const [aim, warned] = lead("ascendant", size);
      expect(aim, `${size} raiders`).toBe(warned);
    }
  });
  it("as it always did in the ordinary raid", () => {
    expect(lead(undefined, 1)[0]).toBe(S.rush.delay);
    expect(lead(undefined, 2)[0]).toBe(S.rush.delay);
  });
});

describe("a lone raider's Short Circuit", () => {
  it("costs far less on the line than in a party, or than leaving it", () => {
    expect(shortShare(1, 1, 1)).toBe(A.short.alone);
    expect(shortShare(1, 1, 1) * 2).toBeLessThanOrEqual(shortShare(0, 1, 1));
    // Last one standing of a party: still the party's share.
    expect(shortShare(1, 1, 2)).toBeGreaterThan(A.short.alone);
  });
  it("is called without a word of sharing, in every language", async () => {
    const line = { x: 500, y: 450, tx: 900, ty: 450 };
    const state = (others: number) =>
      ({
        time: 0,
        players: Array.from({ length: 1 + others }, (_, i) => ({
          id: "p" + i,
          x: 700,
          y: 450,
          hp: 100,
        })),
        raid: {
          boss: "storm-twins",
          variant: "ascendant",
          partySize: 1 + others,
          warnings: [
            {
              id: 1,
              kind: "short-circuit",
              ...line,
              radius: A.short.width,
              at: 3,
            },
          ],
        },
      }) as unknown as Snapshot;
    for (const locale of LOCALES) {
      await setLocale(locale);
      const cue = (others: number) =>
        ascendantStormTwinsCue(state(others), "p0", undefined);
      expect(cue(0), locale).toContain("3");
      expect(cue(0), locale).not.toMatch(/\d\s*\/\s*\d/);
      expect(cue(1), locale).toMatch(/2\s*\/\s*2/);
    }
  });
});

describe("a lone raider's quicker Twins", () => {
  it("warn for less alone, never under the floor, and the same in a party", () => {
    for (const [kind, seconds] of Object.entries(A.aloneWindup) as [
      RaidAttack,
      number,
    ][]) {
      expect(seconds, kind).toBeGreaterThanOrEqual(RAID_TELEGRAPH_FLOOR);
      expect(arena(1, 2).telegraph(kind, 9), kind).toBe(seconds);
      expect(arena(2, 2).telegraph(kind, 9), kind).toBeGreaterThan(seconds);
    }
  });
  it("leave the slowest champion time to walk out of a rush and a clap", () => {
    expect(A.aloneWindup["twin-rush"]).toBeGreaterThanOrEqual(
      leaves(S.rush.width + RULES.radius),
    );
    // A clap is round its twin: from arm's length to its edge.
    expect(A.aloneWindup.thunderclap).toBeGreaterThanOrEqual(
      leaves(S.clap.radius - S.radius),
    );
  });
  it("leave room between the two rush lanes", () => {
    // Out of a lane: its half width and the body.
    const out = S.rush.width + RULES.radius;
    expect(A.soloOffset - 2 * out).toBeGreaterThanOrEqual(2 * RULES.radius);
  });
  it("send the same attacks as a party's, with more rushes", () => {
    const rushes = (p: RaidAttack[]) =>
      p.filter((k) => k === "twin-rush").length / p.length;
    for (const phase of [1, 2, 3]) {
      const alone = ascendantStormTwinsLonePattern(phase),
        party = ascendantStormTwinsPattern(phase);
      expect(new Set(alone)).toEqual(new Set(party));
      expect(rushes(alone)).toBeGreaterThan(rushes(party));
      expect(arena(1, phase).pattern()).toEqual(alone);
      expect(arena(2, phase).pattern()).toEqual(party);
    }
  });
  it("come quicker alone", () => {
    for (const phase of [1, 2, 3])
      expect(arena(1, phase).cadence()).toBeLessThan(arena(4, phase).cadence());
  });
});
