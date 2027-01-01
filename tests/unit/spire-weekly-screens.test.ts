import { describe, expect, it } from "vitest";
import { createWeeklyRoom } from "../../apps/server/src/spire-weekly";
import { raidHudView } from "../../apps/client/src/raid-hud";
import { raidPick } from "../../apps/client/src/raid-pick";
import { weeklyEnd } from "../../apps/client/src/results/end/weekly-end";
import { spireMarkup } from "../../apps/client/src/screens/spire-view";
import {
  challengeCooldown,
  challengeOf,
  echoSize,
  shownFloor,
} from "../../apps/client/src/spire/weekly/challenge";
import { weeklyRecord } from "../../apps/client/src/spire/weekly/record";
import { weeklyModel, weeklyTab } from "../../apps/client/src/spire/weekly/tab";
import { spireOverlay } from "../../apps/client/src/spire-ui";
import { floorName } from "../../apps/client/src/spire-climb";
import { SPIRE_FLOORS } from "../../packages/shared/src/spire";
import type { Snapshot } from "../../packages/shared/src/index";
import type { SpireSetClaim } from "../../packages/shared/src/spire-floor-set";
import {
  SPIRE_WEEKLY_REWARDS,
  spireWeekly,
  type SpireWeeklyProgress,
  type SpireWeeklyRule,
} from "../../packages/shared/src/spire-weekly";

// The weekly challenge as players see it: its tab, its room and its results.
const WEEK = spireWeekly("2027-01-06");
const progress = (more: Partial<SpireWeeklyProgress> = {}) => ({
  week: WEEK.week,
  places: [1, 2, 3],
  hard: false,
  weeks: 3,
  hardWeeks: 0,
  ...more,
});
const climber = (highestFloor: number, weekly?: SpireWeeklyProgress) => ({
  spire: {
    season: 0,
    highestFloor,
    checkpoint: 1,
    attempts: 1,
    claimed: [],
    weekly,
  },
});
const room = (rule: SpireWeeklyRule, more: { hard?: boolean } = {}) => {
  const a = createWeeklyRoom("WEEK", more.hard ? "hard" : "normal", {
    ...WEEK,
    rule,
  });
  a.add("me", "Mimi", "voltkit");
  a.start();
  return structuredClone(a.snapshot()) as Snapshot;
};
/** A run over on its `place`th floor, with what the account was paid. */
function finished(
  won: boolean,
  cleared: number,
  claim: Partial<SpireSetClaim> = {},
) {
  const s = room("zoomies", { hard: !!claim.mark }),
    climb = s.raid!.spire!;
  s.raid!.result = won ? "victory" : "defeat";
  climb.floor = climb.set!.floors[Math.min(cleared, 4)];
  climb.set!.cleared = cleared;
  climb.set!.saves = [
    {
      place: cleared,
      status: "saved",
      claims: [
        {
          playerId: "me",
          coins: 30,
          shards: 0,
          titles: [],
          items: [],
          weeks: 3,
          mark: false,
          ...claim,
        },
      ],
    },
  ] as never;
  return { ...s, phase: "finished" } as Snapshot;
}
const text = (html: string) =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

describe("the challenge's tab", () => {
  const tab = (highest: number, weekly?: SpireWeeklyProgress) =>
    weeklyTab(weeklyModel({}, climber(highest, weekly), WEEK));

  it("shows the rule, five floors and every prize the server pays", () => {
    const html = tab(34, progress());
    expect(text(html)).toContain("Snack Attack");
    expect(html.match(/class="wk-floor /g)).toHaveLength(5);
    expect(html.match(/is-done/g)).toHaveLength(3);
    expect(html.match(/is-next/g)).toHaveLength(1);
    for (const { coins, shards } of SPIRE_WEEKLY_REWARDS) {
      expect(text(html)).toContain(String(coins));
      if (shards) expect(text(html)).toContain(String(shards));
    }
    expect(text(html)).toContain("1 more week for the title");
  });
  it("counts nothing from last week's copy, but keeps the weeks finished", () => {
    const html = tab(34, progress({ week: "2026-12-28" }));
    expect(html).not.toContain("is-done");
    expect(text(html)).toContain("3 weeks finished");
  });
  it("opens Hard from floor 30 on, whatever was picked before", () => {
    const at = (floor: number) =>
      weeklyModel({ weeklyLevel: "hard" }, climber(floor), WEEK);
    expect(at(29)).toMatchObject({ level: "normal", hardOpen: false });
    expect(at(30)).toMatchObject({ level: "hard", hardOpen: true });
    expect(tab(29)).toMatch(/data-ui-weekly-level="hard"[^>]*disabled/);
  });
  it("stands on the Spire's page, open to a player with no climb yet", () => {
    const html = spireMarkup({ play: "solo", status: "", spireTab: "weekly" }, {
      ...climber(0),
      party: [],
      leader: true,
    } as never);
    expect(html).toContain("wk-rule");
    expect(text(html)).toContain("Play the challenge");
  });
});

describe("the challenge's room", () => {
  it("counts its own floors, and a climb keeps the Spire's", () => {
    const climb = room("zoomies").raid!.spire!;
    expect(shownFloor(climb)).toBe("1/5");
    expect(shownFloor({ ...climb, floor: climb.set!.floors[4] })).toBe("5/5");
    expect(shownFloor({ floor: 12 })).toBe(12);
    expect(challengeOf({ floor: 12 })).toBeUndefined();
  });
  it("draws the Echoes and counts the skills as the server plays them", () => {
    expect(echoSize(room("big-friends").raid!.spire)).toBeGreaterThan(1);
    expect(challengeCooldown(room("button-mash").raid!.spire)).toBeLessThan(1);
    for (const climb of [undefined, { floor: 12 }]) {
      expect(echoSize(climb)).toBe(1);
      expect(challengeCooldown(climb)).toBe(1);
    }
  });
  it("names its rule in the pick room, the briefing and the fight", () => {
    const s = room("big-friends", { hard: true });
    // Its top bar is one short line: the rule's own line says Hard.
    const pick = raidPick(s, 1)!;
    expect(pick).toMatchObject({
      kicker: "Weekly challenge",
      name: "Big Friends",
      line: expect.stringMatching(/^Hard · /),
    });
    expect(raidPick(room("big-friends"), 1)!.line).not.toContain("Normal");
    const card = spireOverlay({ ...s, phase: "briefing" }, s.players[0]);
    expect(card.title).toBe("Big Friends");
    expect(card.kicker).toBe("Weekly challenge · Hard");
    expect(text(card.body)).toContain("Floor 1/5");
    // Its Echoes are out.
    s.raid!.spire!.echoesLeft = 2;
    const hud = raidHudView({ ...s, phase: "playing" }, s.players[0]);
    expect(hud.title).toBe("BIG FRIENDS");
    // The bar says "Floor 1/5"; the line under it only names the floor.
    expect(hud.spire?.line).toContain("Floor 1/5");
    expect(hud.cue).toBe(floorName(SPIRE_FLOORS[s.raid!.spire!.floor]));
  });
});

describe("the challenge's results", () => {
  const end = (state: Snapshot, weekly?: SpireWeeklyProgress) =>
    weeklyEnd({ state, myId: "me", viewer: { weekly } });

  it('leaves "saved" out only where a title and a note fill the screen', () => {
    const pay = { coins: 80, shards: 15, weeks: 4 };
    const full = () =>
      finished(true, 5, { ...pay, titles: ["Rule Bender"], mark: true });
    expect(end(full()).status).toBeUndefined();
    expect(end(finished(true, 5, pay)).status?.tone).toBe("saved");
    // What went wrong is always said.
    const lost = full();
    lost.raid!.spire!.set!.saves!.push({ place: 4, status: "unavailable" });
    expect(end(lost).status?.tone).toBe("error");
  });
  it("won: the coins, the shards, the title and the weeks", () => {
    const v = end(
      finished(true, 5, {
        coins: 150,
        shards: 15,
        titles: ["Rule Bender"],
        weeks: 4,
        mark: true,
      }),
    );
    expect(v).toMatchObject({ mood: "win", title: "Hard challenge complete!" });
    expect(v.rewards.map((r) => r.gain ?? r.name)).toEqual([
      "+150",
      "+15",
      "4",
    ]);
    expect(v.moments).toHaveLength(1);
    expect(v.note?.text).toBe("Hard mark earned this week!");
  });
  it("lost: what it kept, how far it got and the next floor that pays", () => {
    const v = end(finished(false, 2));
    expect(v).toMatchObject({
      mood: "loss",
      title: "The Echoes held floor 3 of 5",
    });
    expect(v.rewards.map((r) => r.gain ?? r.name)).toEqual([
      "+30",
      "2/5",
      "3/4",
    ]);
    expect(v.note?.text).toContain("Floor 4 pays 40 coins");
    expect(v.ready).toBe("From floor 1");
  });
  it("lost with nothing new paid: the weeks and the floor the account lacks", () => {
    const s = finished(false, 2);
    s.raid!.spire!.set!.saves = [];
    const v = end(s, progress({ places: [1, 2, 3, 4], weeks: 2 }));
    expect(v.rewards.map((r) => r.name)).toEqual(["2/5", "2/4"]);
    expect(v.note?.text).toContain("Floor 5 pays 80 coins");
  });
  it("says plainly that going again pays nothing once the week is done", () => {
    const done = progress({ places: [1, 2, 3, 4, 5] });
    for (const v of [
      end(finished(false, 2), done),
      end(finished(true, 5), undefined),
    ])
      expect(v).toMatchObject({
        ready: "Pays nothing more this week",
        note: { text: expect.stringContaining("Every prize this week") },
      });
  });
  it("hands the account what the run saved, once", () => {
    const { set } = finished(true, 5, { weeks: 4, mark: true }).raid!.spire!,
      after = weeklyRecord(progress({ hardWeeks: 1 }), set!, "me");
    expect(after).toEqual({
      week: WEEK.week,
      places: [1, 2, 3, 4, 5],
      hard: true,
      weeks: 4,
      hardWeeks: 2,
    });
    expect(weeklyRecord(after, set!, "me")).toEqual(after);
    // Last week's copy keeps its weeks, never its floors.
    set!.saves = [];
    expect(
      weeklyRecord(progress({ week: "2026-12-28", hard: true }), set!, "me"),
    ).toMatchObject({ week: WEEK.week, places: [], hard: false, weeks: 3 });
  });
  it("says so when a floor could not be saved", () => {
    const s = finished(true, 5);
    s.raid!.spire!.set!.saves!.push({ place: 4, status: "unavailable" });
    expect(end(s).status).toMatchObject({ tone: "error" });
  });
  it("refuses a room without a challenge, naming it", () => {
    const s = finished(true, 5);
    s.raid!.spire!.set = undefined;
    expect(() => end(s)).toThrow(/WEEK/);
  });
});
