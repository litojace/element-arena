import { describe, expect, it } from "vitest";
import type { Economy } from "../../packages/shared/src/shop";
import {
  WEEKEND_CUP,
  cupPrize,
  cupWeek,
  weekendCup,
  weekendCupSchema,
  type WeekendCupBoard,
} from "../../packages/shared/src/weekend-cup";
import { GOLDEN_HOUR } from "../../packages/shared/src/golden-hour";
import { cupNews, cupPrizeNews } from "../../apps/client/src/accounts";
import {
  cupFramePreview,
  cupPanel,
  cupStatus,
} from "../../apps/client/src/screens/ranks-view";
import { JOURNEY_ITEM_BY_ID } from "../../packages/shared/src/journey";
import { cosmeticTier } from "../../packages/shared/src/cosmetic-tier";
import { LOOK_ITEMS } from "../../packages/shared/src/shop";

// The Weekend Cup (docs/weekend-cup.md): a points table over a weekend's
// Golden Hours. The database's arena_cup_week and arena_cup_ends agree with
// cupWeek and weekendCup (tests/integration/weekend-cup.test.ts).
const at = (s: string) => Date.parse(s);

describe("the Weekend Cup's clock", () => {
  it("names a weekend by its Friday, Pacific; Monday to Thursday the next", () => {
    expect(cupWeek(at("2026-12-04T00:30:00-08:00"))).toBe("2026-12-04");
    expect(cupWeek(at("2026-12-06T23:59:00-08:00"))).toBe("2026-12-04");
    expect(cupWeek(at("2026-12-07T00:00:00-08:00"))).toBe("2026-12-11");
    expect(cupWeek(at("2026-12-10T12:00:00-08:00"))).toBe("2026-12-11");
    // A Thursday night in Pacific time that is Friday in UTC.
    expect(cupWeek(at("2026-12-10T20:00:00-08:00"))).toBe("2026-12-11");
    // Across the year's end.
    expect(cupWeek(at("2026-12-28T12:00:00-08:00"))).toBe("2027-01-01");
  });

  it("is on in Golden Hour and ends with Sunday's", () => {
    const sat = weekendCup(at("2026-12-05T19:00:00-08:00"));
    expect(sat.on).toBe(true);
    expect(sat.hourEndsAt).toBe(at("2026-12-05T21:00:00-08:00"));
    expect(sat.endsAt).toBe(at("2026-12-06T21:00:00-08:00"));
    expect(sat.ended).toBe(false);
    const sunLate = weekendCup(at("2026-12-06T22:00:00-08:00"));
    expect(sunLate.ended).toBe(true);
    expect(sunLate.nextAt).toBe(at("2026-12-11T18:00:00-08:00"));
    const wed = weekendCup(at("2026-12-09T12:00:00-08:00"));
    expect(wed).toMatchObject({ week: "2026-12-11", on: false, ended: false });
    expect(wed.endsAt).toBe(at("2026-12-13T21:00:00-08:00"));
    // Summer time (PDT).
    expect(weekendCup(at("2027-07-01T12:00:00-07:00")).endsAt).toBe(
      at("2027-07-04T21:00:00-07:00"),
    );
    expect(GOLDEN_HOUR.days).toEqual([5, 6, 0]);
  });

  it("pays 1st to 3rd their prizes, and everyone else who qualified 75 coins", () => {
    // The table the owner approved (4 Dec 2026, docs/weekend-cup.md).
    expect(cupPrize(1)).toEqual({
      coins: 600,
      shards: 30,
      title: WEEKEND_CUP.title,
      frame: "weekend-cup-frame",
    });
    expect(cupPrize(2)).toEqual({
      coins: 400,
      shards: 20,
      title: null,
      frame: null,
    });
    expect(cupPrize(3)).toEqual({
      coins: 250,
      shards: 15,
      title: null,
      frame: null,
    });
    expect(cupPrize(9)).toEqual({
      coins: 75,
      shards: 0,
      title: null,
      frame: null,
    });
  });

  it("gives 1st a Legendary frame the Shop never sells", () => {
    expect(JOURNEY_ITEM_BY_ID[WEEKEND_CUP.frame]).toMatchObject({
      slot: "frame",
      name: "Weekend Cup frame",
    });
    expect(cosmeticTier(WEEKEND_CUP.frame)).toBe("legendary");
    expect(LOOK_ITEMS.some((i) => i.id === WEEKEND_CUP.frame)).toBe(false);
  });
});

const economy = (cup?: Economy["cup"], cupLast?: Economy["cupLast"]) =>
  ({ cup, cupLast }) as Economy;

describe("the news after a match", () => {
  it("says the Cup points a match gave, on the same weekend only", () => {
    const before = economy({ week: "2026-12-04", points: 6, matches: 2 });
    expect(
      cupNews(before, economy({ week: "2026-12-04", points: 9, matches: 3 })),
    ).toBe("+3 Cup points · 9 this weekend");
    expect(cupNews(before, before)).toBeNull();
    expect(
      cupNews(before, economy({ week: "2026-12-11", points: 3, matches: 1 })),
    ).toBeNull();
    expect(cupNews(undefined, before)).toBeNull();
  });

  it("tells your prize once per weekend", () => {
    const store = new Map<string, string>();
    const s = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
    };
    const e = economy(undefined, {
      week: "2026-12-04",
      place: 2,
      coins: 200,
      shards: 10,
      champion: "voltkit",
    });
    expect(cupPrizeNews(e, "me", s)).toBe(
      "Weekend Cup: #2 · [coins]+200 coins[/coins], +10 Void Shards",
    );
    expect(cupPrizeNews(e, "me", s)).toBeNull();
    // Another account on this device hears its own.
    expect(cupPrizeNews(e, "other", s)).not.toBeNull();
    const rest = economy(undefined, {
      week: "2026-12-11",
      place: 5,
      coins: 50,
      shards: 0,
      champion: null,
    });
    expect(cupPrizeNews(rest, "me", s)).toBe(
      "Weekend Cup: #5 · [coins]+50 coins[/coins]",
    );
    // 1st: the frame is yours too.
    const won = economy(undefined, {
      week: "2026-12-18",
      place: 1,
      coins: 600,
      shards: 30,
      champion: "voltkit",
    });
    expect(cupPrizeNews(won, "me", s)).toBe(
      "Weekend Cup champ! [coins]+600 coins[/coins], +30 Void Shards, and the Cup frame is yours",
    );
    expect(cupPrizeNews(economy(), "me", s)).toBeNull();
  });
});

describe("Ranks → Cup", () => {
  const board: WeekendCupBoard = weekendCupSchema.parse({
    week: "2026-12-04",
    rows: [
      {
        place: 1,
        name: "<i>Kai</i>",
        avatar: null,
        points: 12,
        wins: 4,
        matches: 4,
      },
      {
        place: null,
        name: "tester",
        avatar: null,
        points: 1,
        wins: 0,
        matches: 1,
        me: true,
      },
    ],
    me: { place: null, points: 1, wins: 0, matches: 1 },
    last: { week: "2026-11-27", winner: "Mina", mine: null },
  });

  it("shows the clock: live in Golden Hour, the next one otherwise", () => {
    expect(cupStatus(at("2026-12-05T19:00:00-08:00"))).toEqual({
      live: true,
      text: expect.stringContaining("left"),
    });
    expect(cupStatus(at("2026-12-09T12:00:00-08:00")).text).toContain(
      "Next Golden Hour in",
    );
    expect(cupStatus(at("2026-12-06T21:30:00-08:00")).text).toContain(
      "Final table",
    );
  });

  it("lists the table, escapes names, and says how to get a place", () => {
    const html = cupPanel(board, "", at("2026-12-05T19:00:00-08:00"));
    expect(html).toContain("&lt;i&gt;Kai&lt;/i&gt;");
    expect(html).not.toContain("<i>Kai</i>");
    expect(html).toContain("play 2 more to get a place");
    expect(html.match(/rk-cup-row/g)).toHaveLength(2);
    expect(html).toContain('class="rk-cup-row is-me"');
    expect(html.match(/<li class="is-\d">/g)).toHaveLength(4);
    expect(html).toContain("Last weekend's champ: <b>Mina</b>");
  });

  it("shows what only 1st gets, and opens the frame's preview", () => {
    const me = { name: "tester", avatar: null, champion: "voltkit" as const };
    const html = cupPanel(board, "", at("2026-12-05T19:00:00-08:00"), me);
    expect(html).toContain("data-cup-frame");
    expect(html).toContain('data-cosmetic="weekend-cup-frame"');
    expect(html).toContain("Weekend Cup frame");
    expect(html).not.toContain("rk-cup-champ is-yours");
    expect(
      cupPanel(board, "", undefined, { ...me, owned: [WEEKEND_CUP.frame] }),
    ).toContain("rk-cup-champ is-yours");
    const p = cupFramePreview(me);
    expect(p.art).toEqual({ cosmetic: WEEKEND_CUP.frame, champion: "voltkit" });
    expect(p.name).toBe("Weekend Cup frame");
    expect(p.rarity).toBe("legendary");
    expect(p.state?.key).toBe("locked");
    expect(p.facts[0].html).toContain("600");
    expect(
      cupFramePreview({ ...me, owned: [WEEKEND_CUP.frame] }).state?.key,
    ).toBe("owned");
  });

  it("says when it is still loading, or what went wrong", () => {
    expect(cupPanel(null)).toContain("rk-cup-empty");
    expect(cupPanel(null, "Offline")).toContain("Offline");
  });
});
