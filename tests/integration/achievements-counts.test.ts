import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  openAchievementsDb,
  type AchievementsDb,
} from "../helpers/achievements-db";

// What the achievements count (migration 20270102180000): only rows the
// server wrote, three wins a day against one person, and never downward.
const id = (n: number) =>
  `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const [ana, bo, cy, dee] = [1, 2, 3, 4].map(id);
let db: AchievementsDb;
/** A duel between two people, on a day if given. */
const duel = (a: string, b: string, winner: 0 | 1, at?: string) =>
  db.play({
    players: [
      { id: a, team: 0 },
      { id: b, team: 1, character: "lumoth" },
    ],
    winner,
    at,
  });

beforeAll(async () => {
  db = await openAchievementsDb({
    [ana]: "Ana",
    [bo]: "Bo",
    [cy]: "Cy",
    [dee]: "Dee",
  });
}, 60_000);
beforeEach(async () => {
  await db.rows("delete from public.arena_matches");
  await db.rows("delete from public.arena_player_counters");
  await db.rows("delete from public.arena_match_pairs");
  await db.rows("delete from public.arena_friendships");
});

describe("a finished match", () => {
  it("adds what it was to each player's counters", async () => {
    await db.play({
      players: [
        { id: ana, team: 0, character: "voltkit", kos: 2, combos: 5 },
        { id: bo, team: 1, character: "lumoth" },
      ],
      winner: 0,
      rounds: [1, 1, 0, 0, 0],
      arena: "tide-pools",
    });
    expect(await db.facts(ana)).toMatchObject({
      matches: 1,
      "matches:duel": 1,
      wins: 1,
      "pvp-wins": 1,
      "pvp-wins:duel": 1,
      "pvp-wins-as:voltkit": 1,
      "pvp-wins-on:tide-pools": 1,
      comebacks: 1,
      "pvp-comebacks": 1,
      kos: 2,
      "combos-most": 5,
      "streak-best": 1,
      "same-person-most": 1,
      "play-days": 1,
      "mode:match": 1,
    });
    const losers = await db.facts(bo);
    expect(losers).toMatchObject({ matches: 1, "pvp-matches": 1 });
    expect(losers.wins).toBeUndefined();
    expect(losers.flawless).toBeUndefined();
  });

  it("against a bot is a win, but not one against people", async () => {
    await db.play({
      players: [
        { id: ana, team: 0 },
        { id: null, team: 1 },
      ],
      winner: 0,
      bot: "hard",
    });
    const facts = await db.facts(ana);
    expect(facts).toMatchObject({ wins: 1, flawless: 1, "bot-wins:hard": 1 });
    expect(facts["pvp-wins"]).toBeUndefined();
    expect(facts["streak-best"]).toBeUndefined();
  });

  it("is counted when each side reports it twice, once", async () => {
    await duel(ana, bo, 0);
    await db.rows(
      `insert into public.arena_match_players select * from public.arena_match_players on conflict do nothing`,
    );
    expect(await db.facts(ana)).toMatchObject({ matches: 1, "pvp-wins": 1 });
  });

  it("is saved even when it can't be counted", async () => {
    await db.db.exec(
      "alter table public.arena_match_pairs rename to arena_match_pairs_away",
    );
    try {
      const match = await duel(ana, bo, 0);
      expect(
        await db.rows(
          "select 1 from public.arena_match_players where match_id = $1",
          [match],
        ),
      ).toHaveLength(2);
    } finally {
      await db.db.exec(
        "alter table public.arena_match_pairs_away rename to arena_match_pairs",
      );
    }
  });
});

describe("three wins a day against the same person", () => {
  it("count; the fourth doesn't, nor does it end a streak", async () => {
    for (let i = 0; i < 6; i++) await duel(ana, bo, 0);
    expect(await db.facts(ana)).toMatchObject({
      wins: 6,
      "pvp-wins": 3,
      "pvp-wins-as:voltkit": 3,
      "pvp-flawless": 3,
      "streak-best": 3,
      "same-person-most": 6,
    });
    await duel(ana, cy, 0);
    expect(await db.facts(ana)).toMatchObject({
      "pvp-wins": 4,
      "streak-best": 4,
    });
  });
  it("starts again the next Pacific day", async () => {
    // 11:30 PM and 12:30 AM in Los Angeles.
    for (let i = 0; i < 4; i++) await duel(ana, bo, 0, "2026-12-02T07:30:00Z");
    for (let i = 0; i < 4; i++) await duel(ana, bo, 0, "2026-12-02T08:30:00Z");
    expect(await db.facts(ana)).toMatchObject({
      "pvp-wins": 6,
      "play-days": 2,
    });
  });
  it("lets a win over two people count while either is fresh", async () => {
    for (let i = 0; i < 3; i++) await duel(ana, bo, 0);
    await db.play({
      mode: "ffa",
      players: [
        { id: ana, team: 0 },
        { id: bo, team: 1 },
        { id: cy, team: 2 },
      ],
      winner: 0,
    });
    expect(await db.facts(ana)).toMatchObject({ "pvp-wins": 4 });
  });
  it("a teammate is nobody beaten", async () => {
    for (let i = 0; i < 4; i++)
      await db.play({
        mode: "teams",
        players: [
          { id: ana, team: 0 },
          { id: bo, team: 0 },
          { id: cy, team: 1 },
          { id: dee, team: 1 },
        ],
        winner: 0,
      });
    await duel(ana, bo, 0);
    expect(await db.facts(ana)).toMatchObject({
      "pvp-wins:teams": 3,
      "pvp-wins": 4,
      "same-person-most": 5,
    });
  });
  it("a loss ends the streak, and the best stays", async () => {
    await duel(ana, bo, 0);
    await duel(ana, cy, 0);
    await duel(ana, bo, 1);
    await duel(ana, bo, 0);
    expect(await db.facts(ana)).toMatchObject({ "streak-best": 2 });
  });
});

describe("how a match was won", () => {
  it("counts by mode, court and champion, and over one's own champion", async () => {
    // Golden Hour: a Friday, 7 PM in Los Angeles.
    await db.play({
      players: [
        { id: ana, team: 0, character: "glacelle", combos: 2 },
        { id: bo, team: 1, character: "glacelle" },
      ],
      winner: 0,
      arena: "frostbite-lake",
      at: "2026-12-05T03:00:00Z",
    });
    await db.play({
      mode: "ffa",
      players: [
        { id: ana, team: 0 },
        { id: null, team: 1 },
        { id: null, team: 2 },
      ],
      winner: 0,
    });
    expect(await db.facts(ana)).toMatchObject({
      "wins:duel": 1,
      "wins:ffa": 1,
      "wins-on:frostbite-lake": 1,
      "wins-as-on:glacelle:frostbite-lake": 1,
      "matches-as:glacelle": 1,
      "combos-as:glacelle": 2,
      "mirror-wins": 1,
      "golden-wins": 1,
      "ffa-wins-no-kos": 1,
    });
  });
  it("counts a feat over people or a Hard bot, three a day a person", async () => {
    const won = (foe: string | null, bot?: "easy" | "hard") =>
      db.play({
        players: [
          { id: ana, team: 0, feats: ["no-skill"] },
          { id: foe, team: 1 },
        ],
        winner: 0,
        bot,
      });
    await won(null, "easy");
    expect((await db.facts(ana))["wins-with:no-skill"]).toBeUndefined();
    await won(null, "hard");
    for (let i = 0; i < 5; i++) await won(bo);
    expect(await db.facts(ana)).toMatchObject({ "wins-with:no-skill": 4 });
  });
  it("counts a teammate for wins that count, and no opponent", async () => {
    for (let i = 0; i < 5; i++)
      await db.play({
        mode: "teams",
        players: [
          { id: ana, team: 0 },
          { id: bo, team: 0 },
          { id: cy, team: 1 },
          { id: dee, team: 1 },
        ],
        winner: 0,
      });
    await duel(ana, bo, 0);
    expect(await db.facts(ana)).toMatchObject({ "wins-with-one": 3 });
    expect((await db.facts(cy))["wins-with-one"]).toBeUndefined();
  });
});

describe("the past", () => {
  it("is counted as it would have been live, once", async () => {
    for (let i = 0; i < 5; i++) await duel(ana, bo, 0, "2026-12-02T20:00:00Z");
    await duel(ana, bo, 1, "2026-12-03T20:00:00Z");
    await duel(ana, cy, 0, "2026-12-04T20:00:00Z");
    const live = await db.facts(ana);
    await db.rows("delete from public.arena_player_counters");
    await db.rows("delete from public.arena_match_pairs");
    await db.rows("delete from public.arena_counted_deeds");
    await db.again();
    expect(await db.facts(ana)).toEqual(live);
    await db.again();
    expect(await db.facts(ana)).toEqual(live);
  });
});

describe("a count never goes down", () => {
  it("when a friend is removed", async () => {
    await db.rows(
      "insert into public.arena_friendships(a, b) values ($1, $2), ($1, $3)",
      [ana, bo, cy],
    );
    await db.rows("delete from public.arena_friendships");
    expect(await db.facts(ana)).toMatchObject({ "friends-most": 2 });
    expect(await db.facts(bo)).toMatchObject({ "friends-most": 1 });
  });
  it("when somebody they beat deletes the account", async () => {
    const gone = id(50);
    await db.rows("insert into auth.users values ($1, $2)", [
      gone,
      JSON.stringify({ display_name: "Gone" }),
    ]);
    await db.as(gone);
    await db.db.query("select public.arena_me()");
    await duel(ana, gone, 0);
    await db.rows(
      `insert into public.arena_rivals_beaten(player_id, rival, day) values ($1, $2, '2027-01-02')`,
      [ana, gone],
    );
    const before = await db.facts(ana);
    expect(before["rivals-beaten"]).toBe(1);
    await db.rows("select public.arena_forget_player($1)", [gone]);
    await db.rows("delete from public.arena_profiles where id = $1", [gone]);
    expect(await db.facts(ana)).toEqual(before);
  });
});

describe("what only the game server knows", () => {
  const receipt = (rid: string, players: object[]) =>
    db.service("arena_count_deeds", { p: { id: rid, players } });
  it("is added once a receipt", async () => {
    const played = [
      { accountId: ana, add: { ultimates: 3 }, most: { "ultimates-most": 3 } },
    ];
    await receipt("match:1", played);
    await receipt("match:1", played);
    await receipt("match:2", [
      { accountId: ana, add: { ultimates: 1 }, most: { "ultimates-most": 1 } },
    ]);
    expect(await db.facts(ana)).toMatchObject({
      ultimates: 4,
      "ultimates-most": 3,
    });
  });
  it("passes over somebody who is gone, and counts the others", async () => {
    await receipt("match:3", [
      { accountId: id(99), add: { ultimates: 1 } },
      { accountId: bo, add: { ultimates: 2 } },
    ]);
    expect(await db.facts(bo)).toMatchObject({ ultimates: 2 });
  });
  it("is refused when a number is out of bounds", async () => {
    await expect(
      receipt("match:4", [{ accountId: ana, add: { ultimates: -5 } }]),
    ).rejects.toThrow(/out of bounds/);
    await expect(
      receipt("match:5", [{ accountId: ana, add: { ultimates: 1e9 } }]),
    ).rejects.toThrow(/out of bounds/);
  });
});
