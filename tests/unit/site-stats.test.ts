import { describe, expect, it } from "vitest";
import { bestDay, niceMax, shownDays } from "../../apps/site/src/stats/chart";
import {
  namePages,
  nameSources,
  sourceShares,
} from "../../apps/site/src/stats/names";
import { tiles } from "../../apps/site/src/stats/tiles";
import type { Row, Stats } from "../../apps/site/src/stats/types";

// What the website's stats page (/stats/) makes of the database's counts:
// apps/site/src/stats/. The page itself: tests/visual/website-stats.spec.ts.
const row = (name: string, visitors: number, views = visitors): Row => ({
  name,
  visitors,
  views,
});
const day = (d: number, visitors: number, views = visitors) => ({
  day: `2026-12-${String(d).padStart(2, "0")}`,
  visitors,
  views,
});
const stats = (over: Partial<Stats>): Stats => ({
  today: "2026-12-10",
  from: "2026-12-01",
  firstDay: "2026-12-09",
  days: Array.from({ length: 10 }, (_, i) =>
    i < 8 ? day(i + 1, 0) : day(i + 1, i === 8 ? 6 : 4, 10),
  ),
  pages: [],
  sources: [],
  ...over,
});

describe("the stats page's sources", () => {
  it("adds one source's many addresses into one line and keeps every count", () => {
    const rows = [
      row("google.com", 5, 7),
      row("com.google.android.googlequicksearchbox", 1),
      row("google.co.uk", 2),
      row("yandex.ru", 1),
      row("yandex.com.tr", 1),
      row("ya.ru", 1),
      row("m.facebook.com", 4),
      row("facebook.com", 2),
      row("ig", 3),
      row("l.instagram.com", 1),
      row("search.yahoo.com", 1),
      row("play.elementarenausa.com", 2),
    ];
    const named = nameSources(rows);
    expect(named.map((n) => [n.label, n.kind, n.visitors])).toEqual([
      ["Google", "search", 8],
      ["Facebook", "social", 6],
      ["Instagram", "social", 4],
      ["Yandex", "search", 3],
      ["The game", "game", 2],
      ["Yahoo", "search", 1],
    ]);
    const total = (list: Row[]) => list.reduce((t, r) => t + r.views, 0);
    expect(total(named)).toBe(total(rows));
    expect(named[0].raw).toContain("google.co.uk");
  });

  it("leaves what it doesn't know, and look-alikes, under their own names", () => {
    const names = ["ig-reel", "notgoogle.com", "google.com.evil.example"];
    expect(
      nameSources(names.map((n) => row(n, 1))).map((n) => n.label),
    ).toEqual(names);
  });

  it("shares out the visitors by kind, the biggest first, none empty", () => {
    const shares = sourceShares(
      nameSources([
        row("direct", 6),
        row("bing.com", 3),
        row("internal", 0, 9),
      ]),
    );
    expect(shares.map((s) => [s.kind, s.visitors])).toEqual([
      ["direct", 6],
      ["search", 3],
    ]);
    expect(shares.reduce((t, s) => t + s.share, 0)).toBeCloseTo(1);
    expect(sourceShares([])).toEqual([]);
  });
});

describe("the stats page's pages and numbers", () => {
  it("names the pages, the most viewed first", () => {
    const named = namePages([row("/zh-hans/", 1), row("/iphone/", 0, 8)]);
    expect(named.map((p) => p.label)).toEqual([
      "To the App Store",
      "Home, Chinese",
    ]);
  });

  it("averages over the days counted, not the days before counting began", () => {
    const t = tiles(stats({ pages: [row("/iphone/", 0, 3)] }));
    expect(t.today).toEqual({ value: "4", note: "6 yesterday" });
    expect(t.visitors).toEqual({ value: "10", note: "10 days, 5 a day" });
    expect(t.views).toEqual({ value: "20", note: "About 2 a visitor" });
    expect(t.store.value).toBe("3");
  });

  it("says nothing false before the first visit, or past the listed pages", () => {
    const none = tiles(
      stats({ firstDay: null, days: stats({}).days.slice(0, 7) }),
    );
    expect(none.visitors).toEqual({
      value: "0",
      note: "7 days, 0 a day",
    });
    expect(none.store.value).toBe("0");
    const pages = Array.from({ length: 20 }, (_, i) => row(`/p${i}/`, 1));
    expect(tiles(stats({ pages })).store.value).toBe("–");
  });
});

describe("the stats page's chart", () => {
  it("starts at the first day counted, with a week at least", () => {
    const days = stats({}).days;
    expect(shownDays(days, "2026-12-02")).toHaveLength(9);
    expect(shownDays(days, "2026-12-09")).toHaveLength(7);
    expect(shownDays(days, "2026-11-01")).toHaveLength(10);
    expect(shownDays(days, null)).toHaveLength(7);
  });

  it("tops the axis at a tidy number with a whole one half way", () => {
    expect([0, 5, 9, 12, 33, 61, 100, 101].map(niceMax)).toEqual([
      4, 6, 10, 20, 40, 80, 100, 200,
    ]);
    for (let n = 0; n < 3000; n++) {
      expect(niceMax(n)).toBeGreaterThanOrEqual(n);
      expect(Number.isInteger(niceMax(n) / 2)).toBe(true);
    }
  });

  it("finds the best day, the latest of equals", () => {
    expect(bestDay([day(1, 3), day(2, 9), day(3, 9), day(4, 1)])).toBe(2);
    expect(bestDay([day(1, 0)])).toBe(-1);
  });
});
