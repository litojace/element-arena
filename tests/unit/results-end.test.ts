// What each kind of match hands the results screen (results/end/): who won,
// in whose words, what it paid and which buttons it has. The screen itself:
// tests/visual (docs/results-2-0.md).
import { afterEach, describe, expect, it } from "vitest";
import {
  pvpEnd,
  type PvpFacts,
} from "../../apps/client/src/results/end/pvp-end";
import { raidEnd } from "../../apps/client/src/results/end/raid-end";
import { spireEnd } from "../../apps/client/src/results/end/spire-end";
import { wordsMarkup } from "../../apps/client/src/results/screen/words-markup";
import { storyEnd } from "../../apps/client/src/results/end/story-end";
import { trainingEnd } from "../../apps/client/src/results/end/training-end";
import { watchEnd } from "../../apps/client/src/results/end/watch-end";
import { goneAtTheEnd } from "../../apps/client/src/results/end/left-early";
import { foremost } from "../../apps/client/src/results/end/status";
import type { EndView } from "../../apps/client/src/results/end/view";
import { titleName } from "../../apps/client/src/cosmetic-names";
import { setLocale } from "../../apps/client/src/i18n";
import { LOCALES, MESSAGES } from "../../apps/client/src/i18n/all";
import type { Snapshot } from "../../packages/shared/src/index";
import type { PartyWinAward } from "../../packages/shared/src/party-wins";
import { payoutOf, stageRef } from "../../packages/shared/src/story/rewards";
import { SPIRE_FLOORS, SPIRE_REWARDS } from "../../packages/shared/src/spire";
import {
  STORY_CHAPTERS,
  storyStage,
} from "../../packages/shared/src/story/catalog";
import {
  finishedClimb,
  finishedMatch,
  finishedRaid,
  paidJourney,
  REF,
} from "../helpers/finished-rooms";

const pvp = (state: Snapshot, more: Partial<PvpFacts> = {}) =>
  pvpEnd({ state, myId: "me", friendIds: new Set(), gone: new Set(), ...more });
const RATING = {
  rating: 1126,
  before: 1112,
  matches: 21,
  rank: "Flare III",
  previousRank: "Flare III",
  next: { name: "Flare II", at: 1140 },
};
const saved = (reply: object = {}) => ({
  status: "done" as const,
  reply: { confirmed: true, records: [], achievements: [], ...reply },
});
const told = (stars: number, added: number) => ({
  stageId: "c1-t2",
  encore: false,
  status: "saved" as const,
  stars,
  seconds: 83,
  recorded: {
    stars,
    added,
    encore: false,
    paid: [
      payoutOf(stageRef("c1-t2"), storyStage("c1-t2")!.stage.firstClear),
      { ...payoutOf(stageRef("c1-t2"), {}), ref: "chest:c1:6", coins: 200 },
    ],
  },
});
const inStory = (s: Snapshot): Snapshot =>
  ({ ...s, story: { stageId: "c1-t2", encore: false } }) as Snapshot;

afterEach(() => setLocale("en"));

describe("a match", () => {
  it("a duel: your side of the score, your fighter on the court", () => {
    const won = pvp(finishedMatch("duel", [3, 1]));
    expect(won).toMatchObject({
      mood: "win",
      title: "Victory!",
      line: "3 – 1 against Kai",
      mode: { token: "duel" },
      cast: { kind: "side", members: [{ id: "me", mood: "win" }] },
    });
    expect(pvp(finishedMatch("duel", [1, 3]))).toMatchObject({
      mood: "loss",
      title: "Good fight!",
      line: "1 – 3 against Kai",
      cast: { members: [{ id: "me", mood: "loss" }] },
    });
  });
  it("2v2: both of you stand there, you first, and Red is the rival", () => {
    const v = pvp(finishedMatch("teams", [3, 2]));
    expect(v.line).toBe("3 – 2 against Red team");
    expect(v.cast.kind === "side" && v.cast.members.map((m) => m.id)).toEqual([
      "me",
      "p3",
    ]);
    // The other side of the table starts at its third row.
    expect(v.details.table!.rows.map((r) => r.startsSide)).toEqual([
      false,
      false,
      true,
      false,
    ]);
  });
  it("free-for-all: the title is your place, the winner comes second", () => {
    const second = pvp(finishedMatch("ffa", [2, 3, 1, 0]));
    expect(second).toMatchObject({
      mood: "fine",
      title: "2nd place",
      line: "Kai took it with 3 rounds",
      note: { text: "Just 1 round behind Kai" },
    });
    expect(
      second.cast.kind === "podium" && second.cast.places.map((m) => m.id),
    ).toEqual(["p2", "me", "p3", "p4"]);
    expect(pvp(finishedMatch("ffa", [3, 2, 1, 0]))).toMatchObject({
      mood: "win",
      title: "1st place!",
      line: "You took it with 3 rounds",
      note: undefined,
    });
  });
  it("Roulette and the weekly arcade say their own name", () => {
    expect(
      pvp(finishedMatch("ffa", [3, 2, 1, 0], { mutators: ["random"] } as never))
        .mode.token,
    ).toBe("roulette");
    const arcade = pvp(
      finishedMatch("duel", [3, 1], { arcade: { id: "crown-chase" } } as never),
      { record: saved({ rating: RATING }) },
    );
    expect(arcade.rewards.map((r) => r.id)).not.toContain("rank");
    expect(arcade.mode.place).toBe("Crown Chase");
    expect(arcade.details.lines.join(" ")).toContain("rating stays separate");
  });
  it("says who left, only for those gone as it ended", () => {
    const s = finishedMatch("duel", [3, 0]);
    s.players[1].connected = false;
    const gone = goneAtTheEnd(s, "ROOM:1");
    expect(pvp(s, { gone }).line).toBe("Kai left the match");
    // Leaving the results is not leaving the match.
    const later = finishedMatch("duel", [3, 0]);
    expect(goneAtTheEnd(later, "ROOM:2").size).toBe(0);
    later.players[1].connected = false;
    expect(goneAtTheEnd(later, "ROOM:2").size).toBe(0);
  });
  it("pays: coins, XP and rank in front, season and mastery in Details", () => {
    const v = pvp(finishedMatch("duel", [3, 1]), {
      journey: paidJourney(`match:${REF}`),
      record: saved({
        rating: RATING,
        achievements: ["First blood"],
        records: [{ id: "p2", name: "Kai", wins: 2, losses: 1 }],
      }),
      coins: 45,
      masteryMatches: 5,
    });
    expect(v.rewards.map((r) => [r.id, r.gain])).toEqual([
      ["coins", "+45"],
      ["xp", "+250 XP"],
      ["rank", "+14"],
    ]);
    expect(v.details.progress.map((r) => r.id)).toEqual(["season", "mastery"]);
    // Lv 1 to 3, a mastery tier, a season tier, an achievement.
    expect(v.moments.map((m) => m.id.split(":")[0])).toEqual([
      "level",
      "mastery",
      "season",
      "achievement",
    ]);
    expect(v.note?.text).toBe("Flare II in 14 points");
    expect(v.status).toBeUndefined();
    expect(v.details.lines).toContain("XP: Match 75 · Missions 50 · Spark 125");
    // The medal has room for one gain: Details names them all.
    expect(v.details.lines[0]).toMatch(
      /^Level 3! · \[coins\]\+60 coins\[\/coins\] · Unlocked: Story Mode, Daily Missions, The Spire$/,
    );
    expect(v.details.buttons.map((b) => b.id)).toEqual([
      "add-friend-p2",
      "share-result",
    ]);
  });
  it("while it saves, says so and still has its buttons", () => {
    const v = pvp(finishedMatch("duel", [3, 1]), {
      journey: paidJourney("match:another"),
      record: { status: "pending" },
    });
    expect(v.status?.tone).toBe("busy");
    expect([v.main?.id, v.leave?.id]).toEqual(["rematch", "return"]);
    expect(v.ready).toBe("0/2 ready");
  });
  it("the daily gift: the note when nothing is nearer, always in Details", () => {
    const gift = "Tomorrow: 40 coins",
      plain = pvp(finishedMatch("duel", [3, 1]), { gift }),
      ranked = pvp(finishedMatch("duel", [3, 1]), {
        gift,
        record: saved({ rating: RATING }),
      });
    expect(plain.note?.text).toBe(gift);
    expect(ranked.note?.text).toContain("Flare II");
    for (const v of [plain, ranked]) expect(v.details.lines).toContain(gift);
  });
  it("three losses to a bot offer practice and an easier one", () => {
    const s = finishedMatch("duel", [1, 3], { vsBot: "hard" } as never);
    expect(pvp(s, { botLosses: 2 }).note).toBeUndefined();
    expect(
      pvp(s, { botLosses: 3 }).note?.offers?.map((b) => [b.id, b.value]),
    ).toEqual([
      ["coach-practice", undefined],
      ["coach-easier", "normal"],
    ]);
    const easy = finishedMatch("duel", [1, 3], { vsBot: "easy" } as never);
    expect(pvp(easy, { botLosses: 3 }).note?.offers).toHaveLength(1);
    // A bot room has nobody to wait for, and no lobby.
    expect(pvp(s).ready).toBeUndefined();
    expect(pvp(s).leave?.label).toBe("Lobby");
  });
  it("a new player's short match says how long the next one is", () => {
    const after = (introRounds: number | undefined, scores: [number, number]) =>
      pvp({
        ...finishedMatch("duel", scores),
        vsBot: "easy",
        introRounds,
      } as Snapshot).note?.text;
    expect(after(1, [0, 1])).toBe(
      "The next match is one round too. You've got this!",
    );
    expect(after(1, [1, 0])).toBe("Next match: win 2 rounds to take it.");
    expect(after(2, [1, 2])).toBe("Next match: win 2 rounds to take it.");
    expect(after(2, [2, 0])).toBe("Next match: win 3 rounds to take it.");
    expect(after(undefined, [3, 0])).toBeUndefined();
  });
  it("names the room when you are not in it", () => {
    expect(() =>
      pvpEnd({
        state: finishedMatch("duel", [3, 1]),
        myId: "stranger",
        friendIds: new Set(),
        gone: new Set(),
      }),
    ).toThrow("room ROOM");
  });
});

describe("a boss raid", () => {
  it("a clear: the boss, the time, the team's damage", () => {
    const v = raidEnd({
      state: finishedRaid(true, [4210, 3790], { rewardStatus: "saved" }),
      myId: "me",
    });
    expect(v).toMatchObject({
      mood: "win",
      line: "Cleared together in 1:44 · 8,000 damage",
      mode: { token: "raids", place: "2 raiders" },
      cast: { boss: { beaten: true } },
      status: { tone: "saved" },
      ready: "0/2 ready",
      note: undefined,
    });
    const [mine] = v.details.table!.rows;
    expect(mine.cells[0]).toEqual({ value: 4210, best: true, share: 53 });
  });
  it("a loss keeps the boss standing and says what to try", () => {
    const v = raidEnd({ state: finishedRaid(false, [900]), myId: "me" });
    expect(v).toMatchObject({
      mood: "loss",
      line: "Held on for 1:44 · 900 damage",
      mode: { place: "Solo" },
      cast: { boss: { beaten: false } },
      ready: undefined,
    });
    expect(v.note?.text.length).toBeGreaterThan(5);
  });
  it("says in the table who left and who only stood in", () => {
    const s = finishedRaid(true, [10, 10, 10], { standIns: ["p3"] });
    s.players.find((p) => p.id === "p2")!.out = true;
    const row = (id: string) =>
      raidEnd({ state: s, myId: "me" }).details.table!.rows.find(
        (r) => r.name === s.players.find((p) => p.id === id)!.name,
      )!.sub;
    expect(row("p2")).toMatch(/left/i);
    expect(row("p3")).toMatch(/stand-in/i);
    expect(row("me")).not.toMatch(/left|stand-in/i);
  });
  it("nobody goes again while a teammate is away", () => {
    const s = finishedRaid(true, [10, 10], { rewardStatus: "saved" });
    s.players.find((p) => p.id === "p2")!.connected = false;
    const v = raidEnd({ state: s, myId: "me" });
    expect(v.main?.disabled).toBe(true);
    expect(v.status?.tone).toBe("error");
  });
});

describe("the Spire", () => {
  const claim = (titles: string[]) => ({
    floor: 9,
    status: "saved",
    claims: [{ playerId: "me", coins: 25, titles }],
  });
  it("held: the best floor, the coins, and where the next climb starts", () => {
    const v = spireEnd({
      state: finishedClimb(false, 7, 6, [claim([])]),
      myId: "me",
    });
    expect(v).toMatchObject({
      mood: "loss",
      title: "The Echoes held floor 7",
      line: "Climb time 4:05",
      mode: { token: "spire" },
      cast: { boss: undefined },
    });
    expect(v.rewards).toMatchObject([
      { id: "coins", gain: "+25" },
      { id: "best", name: "6" },
    ]);
    // The server's tip says no more than the title and the button do.
    expect(v.ready).toBe("From floor 1");
    expect(v.note).toBeUndefined();
  });
  it("a zone conquered: the boss, the next zone, its title's medal", () => {
    const v = spireEnd({
      state: finishedClimb(true, 10, 10, [claim(["Zone Breaker"])]),
      myId: "me",
    });
    expect(v.title).toBe("Zone 1 conquered!");
    expect(v.line).toBe("Raid Coliseum is yours. Zone 2 is open!");
    expect(v.note).toBeUndefined();
    expect(v.details.lines[0]).toMatch(/^Ascendant .+ defeated\.$/);
    expect(v.details.lines[1]).toContain("floor 11");
    expect(v.moments).toMatchObject([{ title: "Zone Breaker", note: "Title" }]);
    // "First clears" is said once, under the coins.
    expect(v.rewards[0].label).toBe("First clears");
  });
});

describe("the Spire's top, and floors that didn't save", () => {
  it("the summit: its own title, and no next zone to open", () => {
    const top = Math.max(...Object.keys(SPIRE_FLOORS).map(Number)),
      v = spireEnd({ state: finishedClimb(true, top, top), myId: "me" });
    expect(v.title).toMatch(/the Spire is yours!$/);
    expect(v.line).not.toContain("is open");
  });
  it("one floor not saved is said, whatever the others did", () => {
    const save = (status: string) => ({ floor: 9, status, claims: [] }),
      v = spireEnd({
        state: finishedClimb(false, 9, 8, [save("saved"), save("unavailable")]),
        myId: "me",
      });
    expect(v.status).toEqual({
      tone: "error",
      text: MESSAGES.en["spire.end.saveFailed"],
    });
  });
});

describe("a win with friends (docs/party-wins.md)", () => {
  const award = (outcome: PartyWinAward["outcome"], coins: number) =>
    ({ outcome, coins, titles: [], items: [] }) satisfies PartyWinAward;
  const paid = award("paid", 60),
    told = award("no-friend", 0);
  it("paid: its own coins, first in the row, and why", () => {
    const v = raidEnd({
      state: finishedRaid(true, [10, 10], { partyWin: { me: paid } }),
      myId: "me",
    });
    expect(v.rewards[0]).toMatchObject({
      id: "coins",
      gain: "+60",
      label: "With friends",
    });
    expect(v.note?.text).toBe("Your first win with a friend today!");
  });
  it("not paid: no coins, and the line says why", () => {
    const v = raidEnd({
      state: finishedRaid(true, [10, 10], {
        partyWin: { me: told, p2: paid },
      }),
      myId: "me",
    });
    expect(v.rewards.filter((r) => r.id === "coins")).toEqual([]);
    expect(v.note?.text).toBe(
      "Add each other as friends to earn 60 coins next time.",
    );
  });
  it("a climb the gate stopped says which raid opens the next floor", () => {
    const s = finishedClimb(true, 4, 4),
      note = () => spireEnd({ state: s, myId: "me" }).note?.text;
    s.raid!.spire!.ceiling = 4;
    expect(note()).toBe(
      "Floor 5 opens once every climber has beaten Cragmuff.",
    );
    s.raid!.spire!.ceiling = 10;
    expect(note()).not.toContain("Cragmuff");
  });
  it("a climb the gate stopped leads to that raid, alone or in a party", () => {
    const s = finishedClimb(true, 4, 4),
      ids = () => {
        const v = spireEnd({ state: s, myId: "me" });
        return {
          main: v.main?.id,
          to: v.main?.value,
          details: v.details.buttons.map((b) => b.id),
        };
      };
    s.raid!.spire!.ceiling = 4;
    expect(ids()).toEqual({
      main: "spire-gate-raid",
      to: "solo",
      details: ["raid-retry", "raid-lobby"],
    });
    s.players.push({ ...s.players[0], id: "p2", name: "Kai" });
    expect(ids()).toEqual({
      main: "spire-gate-raid",
      to: "party",
      details: ["raid-retry", "raid-lobby"],
    });
    s.raid!.spire!.ceiling = 10;
    expect(ids()).toEqual({ main: "raid-retry", details: ["raid-lobby"] });
  });
  it("a climb says it too, and keeps its other lines in Details", () => {
    const s = finishedClimb(true, 6, 6);
    s.raid!.partyWin = { me: told };
    const alone = spireEnd({ state: finishedClimb(true, 6, 6), myId: "me" }),
      v = spireEnd({ state: s, myId: "me" });
    expect(v.note?.text).toContain("Add each other");
    expect(alone.note?.text.length).toBeGreaterThan(5);
    expect(v.details.lines).toContain(alone.note!.text);
  });
});

// The screen puts the sign before the words (words-markup.ts, SIGN): a raid's
// own tick made two.
it.each(LOCALES)("says a save's sign once ($id)", ({ id: lang }) => {
  const twice = Object.entries(MESSAGES[lang]).filter(
    ([key, text]) =>
      /^(raid\.result|spire\.end|story\.result|results)\./.test(key) &&
      /^[✓!]\s/.test(text),
  );
  expect(twice).toEqual([]);
});

describe("a story stage", () => {
  it("won: three goals, the new ones marked, the chest on its own", () => {
    const v = storyEnd({
      state: inStory(finishedMatch("duel", [2, 0])),
      myId: "me",
      result: told(0b011, 0b010),
    });
    expect(v).toMatchObject({
      mood: "win",
      title: "Stage cleared!",
      line: "Time 1:23",
    });
    expect(v.story!.goals.map((g) => [g.lit, g.isNew])).toEqual([
      [true, false],
      [true, true],
      [false, false],
    ]);
    expect(v.story!.chests.map((c) => c.stars)).toEqual([6]);
    expect(v.rewards[0].id).toBe("coins");
  });
  it("its XP stands with your level, as after any match; alone until then", () => {
    const end = (journey?: never) =>
        storyEnd({
          state: inStory(finishedMatch("duel", [2, 0])),
          myId: "me",
          result: told(0b011, 0b010),
          journey,
        }),
      paid = {
        xp: 5300,
        recent: [
          {
            ref: "stage:c1-t2",
            amount: 100,
            source: "story",
            at: "2026-12-25T20:00:00Z",
          },
        ],
      } as never,
      xpOf = (v: EndView) => v.rewards.find((p) => p.id === "xp");
    expect(xpOf(end(paid))).toMatchObject({
      gain: "+100 XP",
      name: "Lv 18",
      meter: { wraps: false },
    });
    expect(xpOf(end())).toEqual({ id: "xp", gain: "+100 XP", label: "" });
    expect(wordsMarkup(end())).toContain("<b>+100 XP</b></li>");
  });
  it("a level its first clear reached is in Details, never over the goals", () => {
    const v = storyEnd({
      state: inStory(finishedMatch("duel", [2, 0])),
      myId: "me",
      result: told(0b001, 0b001),
      journey: {
        xp: 4160,
        recent: [
          {
            ref: "stage:c1-t2",
            amount: 100,
            source: "story",
            at: "2026-12-25T20:00:00Z",
          },
        ],
      } as never,
    });
    expect(v.moments).toEqual([]);
    expect(v.rewards.find((p) => p.id === "xp")).toMatchObject({
      name: "Lv 16",
      meter: { wraps: true },
    });
    expect(v.details.lines).toHaveLength(1);
    expect(v.details.lines[0]).toMatch(
      /^Level 16.* · \[coins\]\+30 coins\[\/coins\]/,
    );
  });
  it("a stage won again brings no XP of its first clear", () => {
    const again = told(0b111, 0b100);
    again.recorded.paid = [];
    const v = storyEnd({
      state: inStory(finishedMatch("duel", [2, 0])),
      myId: "me",
      result: again,
      journey: {
        xp: 4200,
        recent: [
          {
            ref: "stage:c1-t2",
            amount: 100,
            source: "story",
            at: "2026-12-25T20:00:00Z",
          },
        ],
      } as never,
    });
    expect([v.rewards, v.moments]).toEqual([[], []]);
  });
  it("a Keeper's own line is the note, under the stage's title", () => {
    const s = inStory(finishedRaid(true, [10]));
    Object.assign(s.raid!, {
      message: "Cragmuff sits down.",
      story: { holding: true },
    });
    expect(
      storyEnd({ state: s, myId: "me", result: told(1, 1) }),
    ).toMatchObject({
      title: "Stage cleared!",
      line: "Time 1:23",
      note: { text: "Cragmuff sits down." },
    });
  });
  it("lost: nothing's lost, and no saving to wait for", () => {
    const v = storyEnd({
      state: inStory(finishedMatch("duel", [0, 2])),
      myId: "me",
    });
    expect(v).toMatchObject({ mood: "loss", status: undefined, rewards: [] });
    expect(v.story!.goals.some((g) => g.lit)).toBe(false);
    expect([v.main?.id, v.second?.id, v.leave?.id]).toEqual([
      "story-again",
      undefined,
      "story-leave",
    ]);
  });
  it("won: gold goes on along the road, the same stage comes second", () => {
    const v = storyEnd({
      state: inStory(finishedMatch("duel", [2, 0])),
      myId: "me",
    });
    expect([v.main?.id, v.second?.id, v.leave?.id]).toEqual([
      "story-continue",
      "story-again",
      undefined,
    ]);
  });
});

// Every title a climb or a story stage gives, by the name the Wardrobe has
// for it: a zone's medal once read "Earthshaker of the Spire" in Vietnamese.
describe("the training match", () => {
  const training = (lesson: object) =>
    trainingEnd(
      {
        ...finishedMatch("duel", [1, 0]),
        training: {
          step: 7,
          waiting: false,
          held: false,
          replay: false,
          ...lesson,
        },
      } as Snapshot,
      "me",
    );
  it("pays once the account has it, then leads to choosing a fighter", () => {
    expect(training({})).toMatchObject({
      mood: "win",
      rewards: [],
      status: { tone: "busy" },
      main: { id: "training-pick" },
      second: { id: "training-again" },
    });
    const paid = training({ coins: 100 });
    expect(paid.status).toBeUndefined();
    expect(paid.rewards).toHaveLength(1);
  });
  it("a replay pays nothing, and leads back to the Lobby", () => {
    const again = training({ replay: true });
    expect(again).toMatchObject({
      rewards: [],
      main: { id: "training-leave" },
    });
    expect(again.status).toBeUndefined();
  });
});

describe("a title won", () => {
  const spire = SPIRE_REWARDS.filter((r) => r.kind === "title"),
    stages = STORY_CHAPTERS.flatMap((c) => c.stages).filter(
      (s) => s.firstClear.titles?.length,
    ),
    chests = STORY_CHAPTERS.flatMap((c) => c.chests);
  it.each(LOCALES)("is said in the player's language ($id)", async ({ id }) => {
    await setLocale(id);
    const said: [title: string, name: string][] = [];
    for (const { floor, item } of spire) {
      const v = spireEnd({
        state: finishedClimb(true, floor, floor, [
          {
            floor,
            status: "saved",
            claims: [{ playerId: "me", coins: 0, titles: [item] }],
          },
        ]),
        myId: "me",
      });
      said.push([v.moments[0].title, item]);
    }
    for (const { id: stageId, firstClear } of stages) {
      const v = storyEnd({
        state: inStory(finishedMatch("duel", [2, 0])),
        myId: "me",
        result: {
          ...told(1, 1),
          recorded: {
            stars: 1,
            added: 1,
            encore: false,
            paid: [
              payoutOf(stageRef(stageId), firstClear),
              ...chests.map((c) => payoutOf(`chest:c1:${c.stars}`, c.reward)),
            ],
          },
        },
      });
      const won = firstClear.titles!.map((title) => title.id);
      won.forEach((name, i) => said.push([v.moments[i].title, name]));
      v.story!.chests.forEach((c, i) =>
        (chests[i].reward.titles ?? []).forEach((title, at) =>
          said.push([c.titles[at], title.id]),
        ),
      );
    }
    expect(said.length).toBeGreaterThan(spire.length);
    for (const [title, name] of said) {
      expect(title).toBe(titleName(name));
      if (id !== "en") expect(title, `${id}: ${name}`).not.toBe(name);
    }
  });
});

describe("watching", () => {
  it("says who won and has one way: out", () => {
    const v = watchEnd(finishedMatch("duel", [1, 3]));
    expect(v).toMatchObject({
      title: "Kai wins",
      line: "3 – 1 against Mimi",
      leave: { id: "watch-stop" },
    });
    expect(v.main).toBeUndefined();
    expect(v.cast.kind === "side" && v.cast.members.some((m) => m.you)).toBe(
      false,
    );
    expect(watchEnd(finishedMatch("ffa", [1, 3, 0, 2])).cast.kind).toBe(
      "podium",
    );
    expect(watchEnd(finishedRaid(false, [5, 5])).mood).toBe("loss");
  });
  it("counts one revive and several", () => {
    const line = (revives: number) =>
      watchEnd(finishedRaid(true, [5, 5], { revives })).line;
    expect(line(1)).toMatch(/· 1 revive$/);
    expect(line(2)).toMatch(/· 2 revives$/);
  });
});

it("tells the most pressing of two savings", () => {
  const busy = { tone: "busy", text: "b" } as const,
    error = { tone: "error", text: "e" } as const;
  expect(foremost(busy, undefined, error)).toBe(error);
  expect(foremost(undefined)).toBeUndefined();
});

/** Every word a view says. */
const wordsOf = (v: EndView): string[] => {
  const out: string[] = [];
  const walk = (x: unknown) => {
    if (typeof x === "string") out.push(x);
    else if (Array.isArray(x)) x.forEach(walk);
    else if (x && typeof x === "object")
      for (const [k, y] of Object.entries(x)) if (k !== "fighter") walk(y);
  };
  walk(v);
  return out;
};
it("every end is whole in every language: no key, no gap left in a line", async () => {
  for (const { id } of LOCALES) {
    await setLocale(id);
    const views = [
      ...(
        [
          [3, 1],
          [1, 3],
        ] as number[][]
      ).map((n) => pvp(finishedMatch("duel", n))),
      pvp(finishedMatch("teams", [3, 2])),
      ...[0, 1, 2, 3].map((place) => {
        const scores = [3, 2, 1, 0];
        const [mine] = scores.splice(place, 1);
        return pvp(finishedMatch("ffa", [mine, ...scores]));
      }),
      raidEnd({ state: finishedRaid(true, [10, 10]), myId: "me" }),
      raidEnd({ state: finishedRaid(false, [10]), myId: "me" }),
      spireEnd({ state: finishedClimb(false, 7, 6), myId: "me" }),
      storyEnd({ state: inStory(finishedMatch("duel", [2, 0])), myId: "me" }),
      watchEnd(finishedMatch("teams", [3, 2])),
    ];
    for (const word of views.flatMap(wordsOf))
      expect(word, id).not.toMatch(
        /[{}]|undefined|NaN|<|&\w+;|^[a-z]+\.[a-zA-Z.]+$/,
      );
  }
});

describe("the words", () => {
  const won = (chest: boolean) => {
    const result = told(1, 1),
      { recorded } = result;
    return storyEnd({
      state: inStory(finishedMatch("duel", [2, 0])),
      myId: "me",
      result: {
        ...result,
        recorded: {
          ...recorded,
          paid: recorded.paid.filter(
            (p) => chest || !p.ref.startsWith("chest:"),
          ),
        },
      },
    });
  };
  it("a chest opened says the stars are kept: nothing else does", () => {
    expect(won(true).status).toBeUndefined();
    expect(won(false).status).toMatchObject({ tone: "saved" });
  });
  it("no last word stands on a line of its own", () => {
    const v = won(false);
    expect(
      wordsMarkup({
        ...v,
        status: { tone: "plain", text: "Not this time, friend." },
        note: { text: "Try it again" },
      }),
    ).toMatch(/this time,\u00a0friend\.[^]*Try it\u00a0again/);
  });
  it("a medal's note goes when a reward says the same", () => {
    const v = won(false),
      medal = {
        id: "title:x",
        color: "red",
        mark: { text: "1" },
        title: "Bestie",
      },
      small = (note: string) =>
        wordsMarkup({ ...v, moments: [{ ...medal, note }] }).includes(
          `Bestie</b><small>${note}</small>`,
        );
    expect(small("A title")).toBe(true);
    expect(small(v.rewards[0].label)).toBe(false);
  });
});
