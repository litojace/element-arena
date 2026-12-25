import { afterEach, describe, expect, it, vi } from "vitest";
import {
  PARTY_WIN_OUTCOMES,
  PARTY_WIN_REWARDS,
  type PartyProgress,
} from "../../packages/shared/src/party-wins";
import { JOURNEY_ITEM_BY_ID } from "../../packages/shared/src/journey";
import { titleKnown } from "../../packages/shared/src/title-tier";
import { partyCard } from "../../apps/client/src/party/party-card";
import {
  nextPartyReward,
  otherPartyRewards,
} from "../../apps/client/src/party/party-reward-list";
import { partyWinNote } from "../../apps/client/src/party/party-win-note";
import { partyReveals } from "../../apps/client/src/party/party-reward-words";
import {
  loadPartyProgress,
  partyProgressOf,
} from "../../apps/client/src/party/party-progress";

const progress = (p: Partial<PartyProgress> = {}): PartyProgress => ({
  wonToday: false,
  days: 0,
  bosses: [],
  floor: 0,
  friends: 0,
  ...p,
});
const nameOf = (p: PartyProgress) => {
  const r = nextPartyReward(p);
  return r && (r.kind === "title" ? r.name : r.id);
};

afterEach(() => vi.useRealTimers());

describe("what winning with friends shows", () => {
  it("knows every reward: a title's tier, a Look's item", () => {
    for (const r of PARTY_WIN_REWARDS)
      if (r.kind === "title") expect(titleKnown(r.name), r.name).toBe(true);
      else expect(JOURNEY_ITEM_BY_ID[r.id], r.id).toBeDefined();
  });

  it("points at the nearest reward, not at one a pair can't move", () => {
    expect(nameOf(progress())).toBe("Better Together");
    // One friend of two is 1/2 for good: the days come first.
    expect(nameOf(progress({ days: 1, friends: 1 }))).toBe("besties-frame");
    expect(nameOf(progress({ days: 1, friends: 1, floor: 9 }))).toBe(
      "Partners in Climb",
    );
    expect(
      nameOf(
        progress({
          days: 30,
          friends: 1,
          floor: 70,
          bosses: ["1", "2", "3", "4", "5", "6", "7"],
        }),
      ),
    ).toBe("Squad Goals");
  });

  it("lists the others once, the earned ones last, each in its rarity's color", () => {
    const p = progress({ days: 6, friends: 2, bosses: ["1"] });
    const list = otherPartyRewards(p);
    const rows = list.split("<li ").slice(1);
    expect(rows).toHaveLength(PARTY_WIN_REWARDS.length - 1);
    expect(nameOf(p)).toBe("besties-frame");
    expect(list).not.toContain("Besties frame");
    expect(rows.map((r) => r.includes("is-done"))).toEqual([
      ...[false, false, false, false],
      ...[true, true],
    ]);
    const row = (name: string) => rows.find((r) => r.includes(name))!;
    expect(row("Better Together")).toMatch(/data-rarity="rare".*Earned.*1\/1/);
    expect(row("Dream Team")).toMatch(
      /data-rarity="legendary".*data-icon="leaderboard".*1\/7/,
    );
    expect(row("High Five")).toMatch(
      /data-rarity="epic".*data-icon="sparkle".*6\/15/,
    );
    expect(partyCard(p, true)).toMatch(
      /party-next-name">Next: <b [^>]*data-rarity="epic".*data-icon="frame".*Besties frame.*6\/7/,
    );
  });

  it("offers today's coins until they are won", () => {
    expect(partyCard(progress(), false)).toContain("First win with a friend");
    const won = partyCard(progress({ wonToday: true, days: 1 }), false);
    expect(won).toContain("Won with a friend today!");
    expect(won).not.toContain("ui-price");
  });

  it("says why, and shows coins only when they were paid", () => {
    expect(partyWinNote(undefined)).toBe("");
    for (const outcome of PARTY_WIN_OUTCOMES) {
      const coins = outcome === "paid" ? 60 : 0;
      const line = partyWinNote({ outcome, coins, titles: [], items: [] });
      expect(line.includes("ui-price"), outcome).toBe(outcome === "paid");
      expect(line, outcome).not.toContain("party.note");
    }
  });

  it("hands over a title and a Look as cards", () => {
    const cards = partyReveals({
      outcome: "already",
      coins: 0,
      titles: ["Dream Team", "Not One Of Ours"],
      items: ["besties-frame"],
    });
    expect(cards.map((c) => [c.slot, c.name])).toEqual([
      ["title", "Dream Team"],
      ["frame", "Besties frame"],
    ]);
  });

  it("forgets yesterday's win after Pacific midnight, and other accounts", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-23T07:30:00Z")); // 11:30 PM PT
    const answer = progress({ wonToday: true, days: 2 });
    expect(await loadPartyProgress("a", async () => answer)).toBe(true);
    expect(partyProgressOf("a")?.wonToday).toBe(true);
    expect(partyProgressOf("b")).toBeNull();
    vi.setSystemTime(new Date("2026-12-23T08:30:00Z"));
    expect(partyProgressOf("a")).toEqual({ ...answer, wonToday: false });
  });

  it("shows nothing on a server without it", async () => {
    expect(
      await loadPartyProgress("c", async () => {
        throw new Error("404");
      }),
    ).toBe(false);
    expect(await loadPartyProgress("c", async () => ({}))).toBe(false);
    expect(partyProgressOf("c")).toBeNull();
  });
});
