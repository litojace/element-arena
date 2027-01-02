import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { beforeAll, describe, expect, it } from "vitest";
import {
  catchDeeds,
  fightDeeds,
} from "../../apps/server/src/achievements/deeds";
import {
  ACHIEVEMENT_MILESTONES,
  ACHIEVEMENTS,
  ARENAS,
  FIGHTER_IDS,
  stepRef,
} from "../../packages/shared/src/index";
import { PLAZA_FISH } from "../../packages/shared/src/plaza-fish";
import { ACHIEVEMENT_ITEMS } from "../../packages/shared/src/achievements/items";
import { ARCADE_IDS } from "../../packages/shared/src/arcade";
import { RAID_BOSSES } from "../../packages/shared/src/raid";
import { SPIRE_BLESSING_IDS } from "../../packages/shared/src/spire";
import { friendRef } from "../../packages/shared/src/story/friendship";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { storyStageReceipt } from "../../packages/shared/src/story/rewards";
import {
  openAchievementsDb,
  type AchievementsDb,
} from "../helpers/achievements-db";

// One player does everything there is to do, each thing saved the way the
// game saves it. Then every card is finished, every ref pays once, what the
// rest of the game pays hasn't moved, and no deed is paid for twice.
const id = (n: number) =>
  `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const hero = id(1);
const friends = Array.from({ length: 20 }, (_, i) => id(30 + i));
/** People to beat: enough that three a day each never holds a win back. */
const people = Array.from({ length: 8 }, (_, i) => id(10 + i));
const day = (n: number) =>
  new Date(Date.UTC(2026, 8, 1 + n)).toISOString().slice(0, 10);
const COURTS = Object.keys(ARENAS);
const BOSSES = Object.keys(RAID_BOSSES);

let db: AchievementsDb;

async function playMatches() {
  let n = 0;
  const duel = (character: string, more: object = {}) => {
    const rival = people[n % people.length];
    const at = `${day(Math.floor(n / 8))}T20:00:${String(n % 60).padStart(2, "0")}Z`;
    n++;
    return db.play({
      players: [
        { id: hero, team: 0, character, kos: 6, combos: 50, dealt: 500 },
        { id: rival, team: 1 },
      ],
      winner: 0,
      arena: COURTS[n % COURTS.length],
      at,
      ...more,
    });
  };
  // Crystal mastery takes 60 matches, Bronze 5.
  for (const [i, fighter] of FIGHTER_IDS.entries())
    for (let k = 0; k < (i < 3 ? 60 : 5); k++) await duel(fighter);
  for (let i = 0; i < 3; i++)
    await duel("voltkit", { rounds: [1, 1, 0, 0, 0] });
  for (let i = 0; i < 60; i++)
    await db.play({
      mode: "teams",
      players: [
        { id: hero, team: 0 },
        { id: friends[0], team: 0 },
        { id: people[i % 8], team: 1 },
        { id: people[(i + 1) % 8], team: 1 },
      ],
      winner: 0,
      at: `${day(40 + Math.floor(i / 8))}T20:00:00Z`,
    });
  for (let i = 0; i < 10; i++)
    await db.play({
      mode: "ffa",
      players: [hero, ...people.slice(0, 2)].map((p, team) => ({
        id: p,
        team,
        ...(team
          ? {}
          : { feats: ["roulette", "no-skill", "no-ultimate", "low-health"] }),
      })),
      winner: 0,
      at: `${day(60 + i)}T20:00:00Z`,
    });
  for (const bot of [
    "easy",
    "normal",
    ...Array<"hard">(50).fill("hard"),
  ] as const)
    await db.play({
      players: [
        { id: hero, team: 0 },
        { id: null, team: 1 },
      ],
      winner: 0,
      bot,
    });
}

/** One raid and one climb beside a friend playing the same champion, and a
 * match in Golden Hour (a Friday, 7 PM in Los Angeles). */
async function playTogether() {
  for (const character of FIGHTER_IDS) {
    const party = [hero, friends[0]].map((accountId) => ({
      accountId,
      character,
    }));
    await db.service("arena_record_raid", {
      p_receipt: {
        ...raidReceipt(BOSSES[0], randomUUID(), 0),
        partySize: 2,
        players: party.map((p) => ({ ...p, damage: 1, revives: 0, downs: 0 })),
      },
    });
    await db.service("arena_record_spire_floor", {
      p: {
        runId: randomUUID(),
        season: 0,
        floor: 3,
        partySize: 2,
        seconds: 60,
        blessings: {
          [hero]: Object.fromEntries(SPIRE_BLESSING_IDS.map((b) => [b, 1])),
        },
        players: party,
      },
    });
  }
  for (let i = 0; i < 10; i++)
    await db.play({
      players: [
        { id: hero, team: 0 },
        { id: people[i % people.length], team: 1 },
      ],
      winner: 0,
      at: "2026-12-05T03:00:00Z",
    });
  for (let i = 0; i < 50; i++)
    await db.rows(
      "insert into public.arena_honors(match_id, from_player, to_player, day) values ($1, $2, $3, '2026-12-01')",
      [`given-${i}`, hero, friends[0]],
    );
  for (let month = 9; month <= 12; month++)
    await db.rows(
      "insert into public.arena_season_badges(player_id, season, tier, peak) values ($1, $2, 3, 1500)",
      [hero, `2026-${String(month).padStart(2, "0")}`],
    );
}

const raidReceipt = (
  boss: string,
  id: string,
  i: number,
  character = "voltkit",
) => ({
  id,
  boss,
  peril: 3,
  trait: "none",
  gilded: false,
  day: day(i),
  feat: true,
  seed: 1,
  partySize: 1,
  seconds: 60,
  downs: 0,
  revives: 20,
  result: "victory",
  phaseReached: 3,
  downCauses: {},
  players: [
    {
      accountId: hero,
      character,
      damage: 1000,
      revives: 20,
      pillars: 300,
      downs: 0,
    },
  ],
});

/** Every boss beaten alone as every champion. */
async function playRaids() {
  for (const boss of BOSSES)
    for (const [i, character] of FIGHTER_IDS.entries())
      await db.service("arena_record_raid", {
        p_receipt: raidReceipt(boss, randomUUID(), i, character),
      });
}

async function climb() {
  const runId = randomUUID();
  for (let floor = 1; floor <= 70; floor++)
    await db.service("arena_record_spire_floor", {
      p: {
        runId,
        season: 0,
        floor,
        startFloor: 1,
        partySize: 1,
        seconds: floor * 60,
        players: [{ accountId: hero, character: "voltkit" }],
      },
    });
  for (let week = 0; week < 4; week++) {
    await db.rows(
      `insert into public.arena_spire_weekly_claims(player_id, week, place, difficulty, run_id, party_size, seconds)
       select $1, date '2026-11-02' + 7 * $2::int, n, 'hard', gen_random_uuid(), 1, 60 from generate_series(1, 5) n`,
      [hero, week],
    );
    await db.rows(
      `insert into public.arena_spire_weekly_marks(player_id, week, run_id, party_size, seconds)
       values ($1, date '2026-11-02' + 7 * $2::int, gen_random_uuid(), 1, 60)`,
      [hero, week],
    );
  }
}

async function readTheStory() {
  let n = 0;
  for (const chapter of STORY_CHAPTERS)
    for (const stage of chapter.stages) {
      const won = {
        accountId: hero,
        stageId: stage.id,
        stars: 7,
        seconds: 60,
        champion: FIGHTER_IDS[n++ % FIGHTER_IDS.length],
      };
      for (const encore of [false, true])
        await db.service("arena_story_record_stage", {
          p: storyStageReceipt(chapter, { ...won, encore }),
        });
    }
  for (const fighter of FIGHTER_IDS)
    await db.rows(
      "insert into public.arena_story_claims(player_id, ref, paid) values ($1, $2, '{}')",
      [hero, friendRef(fighter, 3)],
    );
}

async function liveInThePlaza() {
  for (const fish of PLAZA_FISH)
    await db.rows(
      "insert into public.arena_plaza_fish_book(player_id, fish, caught, first_day) values ($1, $2, 20, '2026-12-01')",
      [hero, fish.id],
    );
  for (let i = 0; i < 100; i++)
    await db.rows(
      `insert into public.arena_plaza_days(player_id, day, goal, lap, cheers, orbs, photo, paid, gifts_thrown, gift_thanks, lucky)
       values ($1, $2, 1, 1, 15, 10, 1, '{goal,lap}', 1, 5, 1)`,
      [hero, day(i)],
    );
  for (let i = 0; i < 25; i++)
    await db.store.count(
      catchDeeds(hero, { kind: "fish", receipt: randomUUID(), perfect: true })!,
    );
}

async function makeFriends() {
  for (const friend of friends)
    await db.rows(
      "insert into public.arena_friendships(a, b) values ($1, $2)",
      [hero, friend],
    );
  for (let i = 0; i < 30; i++)
    await db.rows(
      `insert into public.arena_party_wins(player_id, run_id, day, kind, boss, floor, friends)
       values ($1, gen_random_uuid(), $2, $3, $4, $5, 2)`,
      [
        hero,
        day(i),
        ...(i < 7 ? ["raid", BOSSES[i], null] : ["spire", null, 10 + i]),
      ],
    );
  for (let i = 0; i < 50; i++)
    await db.service("arena_give_honor", {
      p_match: `match-${i}`,
      p_from: i % 2 ? friends[0] : friends[1],
      p_to: hero,
    });
}

async function walkTheRoad() {
  for (let i = 0; i < 30; i++)
    await db.rows(
      "insert into public.arena_mission_days(player_id, day, rerolled, bonus) values ($1, $2, false, true)",
      [hero, day(i)],
    );
  await db.rows(
    `insert into public.arena_daily_gifts(player_id, day, last_claim, weeks, total) values ($1, 7, '2026-12-01', 1, 7)`,
    [hero],
  );
  await db.rows(
    `insert into public.arena_ratings(player_id, rating, matches, peak) values ($1, 3000, 100, 3000)
     on conflict (player_id) do update set rating = 3000, matches = 100, peak = 3000`,
    [hero],
  );
  await db.rows("select public.arena_grant_rank_titles($1)", [hero]);
  await db.rows(
    `insert into public.arena_cup_results(week, player_id, place, points, coins, shards) values ('2026-12-04', $1, 1, 10, 600, 0)`,
    [hero],
  );
  await db.rows(
    "insert into public.arena_rivals_beaten(player_id, rival, day) values ($1, $2, '2026-12-01')",
    [hero, people[0]],
  );
  await db.rows(
    `insert into public.arena_player_titles(player_id, title_id)
     select $1, id from public.arena_titles where name = 'Twice Mythic'`,
    [hero],
  );
  await db.rows(
    `insert into public.arena_player_xp(player_id, xp) values ($1, 5000)
     on conflict (player_id) do update set xp = 5000`,
    [hero],
  );
  for (let i = 0; i < 25; i++)
    await db.store.count(
      fightDeeds({
        id: `match:fight-${i}`,
        kind: "match",
        day: day(0),
        players: [
          {
            accountId: hero,
            character: "voltkit",
            won: true,
            vsPeople: true,
            botLevel: null,
            mode: "duel",
            knockedOut: false,
            skillUses: 20,
            ults: 10,
            healed: 200,
            dashes: 40,
            orbs: 20,
            arcade: ARCADE_IDS[i % ARCADE_IDS.length],
            activeSeconds: 90,
          },
        ],
      }),
    );
}

const ledger = async () =>
  Object.fromEntries(
    (
      await db.rows<{ reason: string; n: number }>(
        `select reason, sum(amount)::int as n from public.arena_coin_ledger
          where player_id = $1 and reason <> 'achievement' group by reason`,
        [hero],
      )
    ).map((r) => [r.reason, r.n]),
  );

beforeAll(async () => {
  db = await openAchievementsDb(
    Object.fromEntries(
      [hero, ...friends, ...people].map((p, i) => [p, `Player ${i}`]),
    ),
  );
  await playMatches();
  await playRaids();
  await climb();
  await readTheStory();
  await liveInThePlaza();
  await makeFriends();
  await walkTheRoad();
  await playTogether();
}, 120_000);

describe("somebody who has done it all", () => {
  it("has finished every card, milestone and section", async () => {
    const { done, medals } = await db.standing(hero);
    const all = [...db.plan.medals, ...db.plan.gifts].map((g) => g.ref);
    expect(all.filter((ref) => !done.includes(ref))).toEqual([]);
    expect(medals).toBe(db.plan.medals.length);
  });

  it("has a number for every counter the page offers", async () => {
    const page = readFileSync("docs/achievements-server.md", "utf8");
    const tables = page.slice(
      page.indexOf("### Known for the whole past too"),
      page.indexOf("### Known at the end, not counted yet"),
    );
    // The first cell of each row: `name`, `name:<something>`.
    const names = tables
      .split("\n")
      .filter((line) => line.startsWith("| `"))
      .flatMap((line) =>
        [...line.split("|")[1].matchAll(/`([^`]+)`/g)].map((m) => m[1]),
      );
    expect(names.length).toBeGreaterThan(60);
    const facts = Object.keys(await db.facts(hero));
    const missing = names.filter((name) => {
      const prefix = name.split("<")[0];
      return prefix === name
        ? !facts.includes(name)
        : !facts.some((f) => f.startsWith(prefix));
    });
    expect(missing).toEqual([]);
  });

  it("claims all of it at once: each ref paid once, and nothing else moves", async () => {
    const before = await ledger();
    const refs = [...db.plan.medals, ...db.plan.gifts].map((g) => g.ref);
    const coins = [...db.plan.medals, ...db.plan.gifts].reduce(
      (sum, g) => sum + g.coins,
      0,
    );
    const answer = await db.claim(hero, refs);
    expect(answer.claims.filter((c) => c.outcome !== "paid")).toEqual([]);
    expect(answer.coins).toBe(coins);
    expect(await db.paid(hero, "achievement")).toBe(coins);
    expect(await ledger()).toEqual(before);
    const again = await db.claim(hero, refs);
    expect(again.claims.filter((c) => c.outcome !== "already")).toEqual([]);
    expect(await db.paid(hero, "achievement")).toBe(coins);
    const titles = await db.titles(hero);
    const owned = await db.owned(hero);
    for (const m of ACHIEVEMENT_MILESTONES) {
      expect(titles).toContain(m.title);
    }
    // What is drawn is theirs; what isn't is owed, and nothing is lost.
    const owed = answer.claims.flatMap((c) => c.owed);
    for (const item of ACHIEVEMENT_ITEMS)
      expect(item.drawn ? owned : owed, item.id).toContain(item.id);
  }, 30_000);

  it("is paid once for a deed the rest of the game pays coins for", async () => {
    // Each coin row kept under the very number a step asks for.
    const rows = await db.rows<{ reason: string; ref: string }>(
      `select reason, ref from public.arena_coin_ledger where player_id = $1
        and reason in ('honor', 'rank-tier', 'spire')`,
      [hero],
    );
    const number = (ref: string) => Number(/(\d+)$/.exec(ref)?.[1]);
    const paidAlready = new Set([
      ...rows.map((r) =>
        r.reason === "honor"
          ? `honors:${number(r.ref)}`
          : r.reason === "rank-tier"
            ? `rankTier:${number(r.ref) - 1}`
            : `spireFloor:${number(r.ref)}`,
      ),
      // One row a deed of its own, so its first is the step's first.
      "cupWins:1",
      "crystalChampions:1",
      "keepers:1",
      "goldChapters:1",
    ]);
    const twice = ACHIEVEMENTS.flatMap((c) =>
      c.steps
        .filter((s) => s.coins > 0 && paidAlready.has(`${c.metric}:${s.at}`))
        .map((s) => stepRef(c, s)),
    );
    expect(twice).toEqual([]);
  });
});
