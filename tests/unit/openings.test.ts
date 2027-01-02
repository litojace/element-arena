import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// What has opened since a player last looked, and the one sheet that names it
// (apps/client/src/lobby/openings.ts, level-openings.ts).
const hub = vi.hoisted(() => ({
  level: 1 as number | undefined,
  went: [] as string[],
}));
vi.mock("../../apps/client/src/lobby/hub", () => ({
  levelNow: () => hub.level,
  openFeature: (feature: string) => hub.went.push(feature),
}));
import {
  loadSeenLevel,
  saveSeenLevel,
} from "../../apps/client/src/feature-unlocks";
import {
  leadsTo,
  openingsDue,
  openingsSheet,
  type Opening,
} from "../../apps/client/src/lobby/openings";
import { confirmModal } from "../../apps/client/src/ui/components";

beforeEach(() => {
  const kept = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => kept.get(k) ?? null,
    setItem: (k: string, v: string) => void kept.set(k, v),
  });
  hub.went = [];
});
afterEach(() => vi.unstubAllGlobals());

/** The player was told of everything up to `seen`, and is at `level` now. */
const reached = (seen: number, level: number | undefined) => {
  saveSeenLevel("one", seen);
  hub.level = level;
  return openingsDue("one");
};
const named = (openings: readonly Opening[]) => openings.map(({ id }) => id);

describe("what is due", () => {
  it("all the levels gained have opened, in order, until they are told", () => {
    const due = reached(2, 6);
    expect(named(due.openings)).toEqual(["missions", "plaza", "shop", "ranks"]);
    // (Asking changes nothing.)
    expect(named(openingsDue("one").openings)).toHaveLength(4);
    due.told();
    expect(openingsDue("one").openings).toEqual([]);
  });
  it("never the story: its film tells of it", () => {
    const due = reached(1, 2);
    expect(named(due.openings)).not.toContain("story");
    due.told();
    expect(loadSeenLevel("one")).toBe(2);
  });
  it("nothing for an account this browser meets for the first time", () => {
    hub.level = 30;
    const due = openingsDue("new here");
    expect(due.openings).toEqual([]);
    due.told();
    expect(loadSeenLevel("new here")).toBe(30);
  });
  it("nothing, and nothing remembered, before the level is known", () => {
    const due = reached(3, undefined);
    expect(due.openings).toEqual([]);
    due.told();
    expect(loadSeenLevel("one")).toBe(3);
  });
});

describe("the sheet", () => {
  it("of one thing says what it is, and what comes next", () => {
    const { openings } = reached(2, 3);
    const sheet = openingsSheet(3, openings);
    expect(sheet).toMatchObject({
      kicker: "Level 3",
      title: "Unlocked: Daily Missions",
      cancel: "Later",
      confirm: "Open",
    });
    expect(confirmModal(sheet)).toContain("The Plaza · Lv 4");
    leadsTo(openings)?.();
    expect(hub.went).toEqual(["missions"]);
  });
  it("of several names each once with its own icon, and leads nowhere", () => {
    const { openings } = reached(2, 5);
    const html = confirmModal(openingsSheet(5, openings));
    const rows = html.match(/<li>.*?<\/li>/g) ?? [];
    expect(
      rows.map((row) => [
        /data-icon="([^"]+)"/.exec(row)?.[1],
        row
          .replace(/<[^>]+>/g, " ")
          .trim()
          .split(/\s{2,}/),
      ]),
    ).toEqual([
      ["missions", ["Daily Missions", "Lv 3"]],
      ["home", ["The Plaza", "Lv 4"]],
      ["shop", ["The Shop", "Lv 5"]],
    ]);
    expect(html).toContain("Ranks · Lv 6");
    expect(html).toContain('data-icon="unlock"');
    expect(html).not.toContain("data-ui-cancel");
    expect(leadsTo(openings)).toBeUndefined();
  });
  it("speaks of nothing next once every level has opened its own", () => {
    for (const seen of [4, 5])
      expect(
        confirmModal(openingsSheet(6, reached(seen, 6).openings)),
      ).not.toContain("Next");
  });
});
