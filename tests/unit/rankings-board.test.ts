import { describe, expect, it } from "vitest";
import type { Rankings } from "../../packages/shared/src/rankings/api";
import {
  friendsBoard,
  placed,
  type BoardPlayer,
} from "../../apps/client/src/screens/rankings/board";
import {
  rankingsMarkup,
  rankingsView,
  type RankingsView,
} from "../../apps/client/src/screens/rankings/shell";

// The rankings beside PvP (docs/rankings-2-0.md): a board of friends, and
// the pages round it.
const player = (name: string, count: number, me = false): BoardPlayer => ({
  name,
  count,
  me,
});
const rows = (players: BoardPlayer[]) =>
  placed(players).map((p) => [p.name, p.place]);

describe("a board of friends", () => {
  it("says places in the upper half only, and nobody is told they are last", () => {
    expect(
      rows([
        player("me", 1, true),
        player("A", 9),
        player("B", 5),
        player("C", 3),
      ]),
    ).toEqual([
      ["A", 1],
      ["B", 2],
      ["C", null],
      ["me", null],
    ]);
  });
  it("gives equal counts one place, yours shown first", () => {
    expect(
      rows([
        player("A", 5),
        player("me", 5, true),
        player("B", 2),
        player("C", 1),
      ]),
    ).toEqual([
      ["me", 1],
      ["A", 1],
      ["B", null],
      ["C", null],
    ]);
  });
  it("leaves out friends with nothing to show, never you", () => {
    expect(rows([player("me", 0, true), player("A", 0)])).toEqual([
      ["me", null],
    ]);
  });
  it("tells you alone how far the next one is", () => {
    const board = placed([
      player("A", 9),
      player("B", 7),
      player("me", 4, true),
    ]);
    expect(board.map((p) => p.ahead)).toEqual([
      null,
      null,
      { name: "B", by: 3 },
    ]);
    expect(
      friendsBoard([player("B", 7), player("me", 4, true)], "spire"),
    ).toContain("3 more to catch B");
  });
  it("offers Friends when there is nobody to compare with", () => {
    const html = friendsBoard([player("me", 4, true)], "spire");
    expect(html).toContain("data-ranks-friends");
    expect(html).not.toContain("rnk-person");
  });
  it("escapes names", () => {
    const html = friendsBoard(
      [player("<b>x</b>", 7), player("me", 4, true)],
      "spire",
    );
    expect(html).not.toContain("<b>x</b>");
  });
});

const counts: Rankings = {
  me: {
    spire: 24,
    fishing: 0,
    together: 9,
    kindness: 4,
    wins: { cindrake: 11 },
    mastery: { cindrake: 17, voltkit: 3 },
  },
  friends: [
    { id: "f", name: "Kai", spire: 31, fishing: 2, together: 0, wins: {} },
  ],
};
const show = (v: Partial<RankingsView>, rankings: Rankings | null = counts) =>
  rankingsMarkup(
    { ...rankingsView(), ...v },
    { board: null, friends: null, rankings, me: { name: "tester" } },
  );

describe("the rankings' pages", () => {
  it("opens on My ranks: a tile for each, the way to its page", () => {
    const html = show({});
    const pages = [...html.matchAll(/rnk-tile" data-ranking-page="(\w+)"/g)];
    expect(pages.map((m) => m[1])).toEqual([
      "pvp",
      "champions",
      "spire",
      "fishing",
      "together",
      "together",
    ]);
    expect(html).toContain("Cindrake · Silver");
    expect(html).toContain("24/30");
  });
  it("gives Friends to every ranking but PvP's own and My ranks", () => {
    for (const page of ["champions", "spire", "fishing", "together"] as const)
      expect(show({ page }), page).toContain('data-ui-ranking-view="friends"');
    for (const page of ["mine", "pvp"] as const)
      expect(show({ page }), page).not.toContain("data-ui-ranking-view");
  });
  it("never ranks anybody by kindness", () => {
    expect(show({ page: "together", view: "friends" })).not.toContain(
      "rank-badge-board-0-kindness",
    );
  });
  it("names each badge once on a page, so none takes another's paint", () => {
    for (const page of ["mine", "pvp", "spire", "fishing", "together"] as const)
      for (const view of ["ladder", "friends"] as const) {
        const ids = [
          ...show({ page, view }).matchAll(/<linearGradient id="([^"]+)"/g),
        ].map((m) => m[1]);
        expect(new Set(ids).size, `${page} ${view}`).toBe(ids.length);
      }
  });
  it("shows loading, then a retry when the counts can't be had", () => {
    expect(show({}, null)).toContain("Counting your ranks");
    const html = rankingsMarkup(rankingsView(), {
      board: null,
      friends: null,
      rankings: null,
      rankingsProblem: "Down.",
      me: { name: "t" },
    });
    expect(html).toContain("data-ranks-retry");
    expect(html).toContain("Down.");
  });
});
