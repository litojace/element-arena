import { afterAll, afterEach, beforeAll, beforeEach, expect, it } from "vitest";
import { readFile } from "node:fs/promises";
import { KINDNESS_RANKS } from "../../packages/shared/src/rankings/kindness";
import { rankingsSchema } from "../../packages/shared/src/rankings/api";
import { titleTier } from "../../packages/shared/src/title-tier";
import { openShopDb } from "../helpers/shop-db";

// What the Ranks screen counts (migration 20270102200000_rankings.sql).
type Db = Awaited<ReturnType<typeof openShopDb>>;
let s: Db;
const MIGRATION = "supabase/migrations/20270102200000_rankings.sql";
const id = (n: number) =>
  `00000000-0000-4000-8000-0000000170${String(n).padStart(2, "0")}`;
const ana = id(1),
  bo = id(2),
  cy = id(3);
/** Twenty more, to be kind. */
const crowd = Array.from({ length: 20 }, (_, i) => id(10 + i));

const counts = async (player: string) =>
  rankingsSchema.parse(
    (
      await s.rows<{ r: unknown }>("select public.arena_rankings($1) r", [
        player,
      ])
    )[0].r,
  );
const honor = (match: string, from: string, to: string) =>
  s.rows("select public.arena_give_honor($1,$2,$3)", [match, from, to]);
const titles = async (player: string) =>
  (
    await s.rows<{ name: string }>(
      `select t.name from public.arena_player_titles p join public.arena_titles t on t.id = p.title_id
        where p.player_id = $1 and t.name = any($2) order by t.name`,
      [player, KINDNESS_RANKS.map((r) => r.name)],
    )
  ).map((r) => r.name);
const befriend = (a: string, b: string) =>
  s.rows(
    "insert into public.arena_friendships(a, b) values (least($1::uuid,$2::uuid), greatest($1::uuid,$2::uuid))",
    [a, b],
  );
let match = 0;
/** One duel `winner` won against `loser`, as the server records it. */
async function duel(
  winner: string,
  loser: string | null,
  at: string,
  o: { bot?: boolean; champion?: string } = {},
) {
  const champion = o.champion ?? "voltkit",
    matchId = `rank-${++match}`;
  await s.rows(
    "insert into public.arena_matches(id, mode, vs_bot, played_at, summary) values ($1,'duel',$2,$3,$4)",
    [
      matchId,
      o.bot ?? false,
      at,
      JSON.stringify({
        players: [
          { account: winner, team: 0, character: champion },
          { account: loser, team: 1, character: "lumoth" },
        ],
      }),
    ],
  );
  await s.rows(
    "insert into public.arena_match_players(match_id, player_id, team, character, won) values ($1,$2,0,$3,true)",
    [matchId, winner, champion],
  );
}

beforeAll(async () => {
  s = await openShopDb(
    Object.fromEntries([
      [ana, "Ana"],
      [bo, "Bo"],
      [cy, "Cy"],
      ...crowd.map((p, i) => [p, `Crowd ${i}`]),
    ]),
  );
}, 120_000);
beforeEach(() => s.db.exec("begin"));
afterEach(() => s.db.exec("rollback;reset role"));
afterAll(() => s.db.close());

it("starts everyone at nothing", async () => {
  expect(await counts(ana)).toEqual({
    me: {
      spire: 0,
      fishing: 0,
      together: 0,
      wins: {},
      kindness: 0,
      mastery: {},
    },
    friends: [],
  });
});

it("counts the Spire, the book and the days won with a friend", async () => {
  await s.rows(
    "insert into public.arena_spire_progress(player_id, highest_floor) values ($1, 24)",
    [ana],
  );
  for (const fish of ["koi", "moon-carp"])
    await s.rows(
      "insert into public.arena_plaza_fish_book(player_id, fish, caught, first_day) values ($1,$2,5,'2027-01-01')",
      [ana, fish],
    );
  // Two wins on one day, one on another: two days.
  for (const [n, day] of [
    [1, "2027-01-01"],
    [2, "2027-01-01"],
    [3, "2027-01-02"],
  ] as const)
    await s.rows(
      "insert into public.arena_party_wins(player_id, run_id, day, kind, boss, friends) values ($1,$2,$3,'raid','gloomshade',1)",
      [ana, id(70 + n), day],
    );
  expect((await counts(ana)).me).toMatchObject({
    spire: 24,
    fishing: 2,
    together: 2,
  });
});

it("counts people who honored you, not honors, and no guests", async () => {
  for (let i = 0; i < 6; i++) await honor(`h${i}`, bo, ana);
  await honor("h1", cy, ana);
  expect((await counts(ana)).me.kindness).toBe(2);
  await s.rows("update public.arena_profiles set guest = true where id = $1", [
    cy,
  ]);
  expect((await counts(ana)).me.kindness).toBe(1);
});

it("gives a kindness title when its number of people is reached, once", async () => {
  const [, sunshine, favorite] = KINDNESS_RANKS;
  for (const [i, from] of crowd.entries()) {
    await honor(`k${i}`, from, ana);
    const people = i + 1;
    expect(await titles(ana), `${people} people`).toEqual(
      [favorite, sunshine].filter((r) => people >= r.at).map((r) => r.name),
    );
  }
  const tiers = await s.rows<{ name: string; tier: string }>(
    "select name, tier from public.arena_titles where name = any($1)",
    [[sunshine.name, favorite.name]],
  );
  for (const t of tiers) expect(t.tier).toBe(titleTier(t.name));
  expect(tiers).toHaveLength(2);
});

it("gives the titles for honors from before, and runs again safely", async () => {
  await s.db.exec(
    "alter table public.arena_honors disable trigger arena_kindness_after_honor",
  );
  for (const [i, from] of crowd.slice(0, 8).entries())
    await honor(`old${i}`, from, bo);
  await s.db.exec(
    "alter table public.arena_honors enable trigger arena_kindness_after_honor",
  );
  expect(await titles(bo)).toEqual([]);
  const sql = (await readFile(MIGRATION, "utf8"))
    .replace(/^begin;$/m, "")
    .replace(/^commit;$/m, "");
  await s.db.exec(sql);
  await s.db.exec(sql);
  expect(await titles(bo)).toEqual(["Ray of Sunshine"]);
});

it("keeps an honor whose title can't be given", async () => {
  await s.db.exec(
    "create or replace function public.arena_kindness_titles(pid uuid) returns void language plpgsql as $$ begin raise exception 'broken'; end $$",
  );
  await honor("safe", bo, ana);
  expect((await counts(ana)).me.kindness).toBe(1);
});

it("counts three wins a Pacific day against one person, and none against bots", async () => {
  // 7:00 to 7:40 AM UTC is still the day before in Los Angeles.
  for (let i = 0; i < 5; i++) await duel(ana, bo, `2027-01-02T07:${i}0:00Z`);
  expect((await counts(ana)).me.wins).toEqual({ voltkit: 3 });
  // Midnight in Los Angeles: a new day, a new three.
  await duel(ana, bo, "2027-01-02T08:00:00Z");
  await duel(ana, cy, "2027-01-02T07:50:00Z", { champion: "tidefin" });
  await duel(ana, null, "2027-01-02T07:55:00Z", { bot: true });
  expect((await counts(ana)).me.wins).toEqual({ voltkit: 4, tidefin: 1 });
});

it("turns the day at Los Angeles' midnight in summer too", async () => {
  // 7:00 AM UTC is midnight in summer, 11 PM in winter.
  for (let i = 0; i < 4; i++) await duel(ana, bo, `2027-07-02T06:${i}0:00Z`);
  await duel(ana, bo, "2027-07-02T07:00:00Z");
  expect((await counts(ana)).me.wins).toEqual({ voltkit: 4 });
});

it("sends friends' names, rank and counts, and nothing else about them", async () => {
  await befriend(ana, bo);
  await befriend(ana, cy);
  await s.rows(
    "insert into public.arena_spire_progress(player_id, highest_floor) values ($1, 31)",
    [bo],
  );
  await honor("f1", cy, bo);
  await s.rows(
    "update public.arena_profiles set suspended = true where id = $1",
    [cy],
  );
  const raw = (
    await s.rows<{ r: { friends: object[] } }>(
      "select public.arena_rankings($1) r",
      [ana],
    )
  )[0].r;
  expect(raw.friends).toHaveLength(1);
  expect(Object.keys(raw.friends[0]).sort()).toEqual([
    "avatar",
    "fishing",
    "id",
    "name",
    "rank",
    "spire",
    "together",
    "wins",
  ]);
  expect((await counts(ana)).friends[0]).toMatchObject({
    id: bo,
    spire: 31,
    rank: null,
  });
  // A rank once placement is over; while placing there is none to tell.
  const rated = (matches: number) =>
    s.rows(
      "insert into public.arena_ratings(player_id, rating, matches) values ($1, 1110, $2) on conflict (player_id) do update set matches = excluded.matches",
      [bo, matches],
    );
  await rated(4);
  expect((await counts(ana)).friends[0].rank).toBeNull();
  await rated(5);
  expect((await counts(ana)).friends[0].rank).toBe("Flare III");
  // Somebody who isn't a friend is never there.
  expect((await counts(crowd[0])).friends).toEqual([]);
});

it("is the game server's to call", async () => {
  for (const role of ["anon", "authenticated"]) {
    await s.db.exec(`savepoint p;set role ${role}`);
    await expect(
      s.db.query("select public.arena_rankings($1)", [ana]),
    ).rejects.toThrow(/permission denied/);
    await s.db.exec("rollback to savepoint p;reset role");
  }
  await s.db.exec("set role service_role");
  await s.db.query("select public.arena_rankings($1)", [ana]);
  for (const call of [
    "arena_ranking_counts(array[$1::uuid])",
    "arena_ranking_wins(array[$1::uuid])",
    "arena_kindness_titles($1)",
    "arena_kind_people($1)",
  ]) {
    await s.db.exec("savepoint p");
    await expect(
      s.db.query(`select public.${call}`, [ana]),
      call,
    ).rejects.toThrow(/permission denied/);
    await s.db.exec("rollback to savepoint p");
  }
});
