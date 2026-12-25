import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it } from "vitest";
import { pacificDate } from "../../packages/shared/src/raid";
import {
  as,
  matchSummary,
  openDatabase,
  saveSpireFloor,
  signUp,
  spireFloor,
  type Player,
} from "./player-trail";

// An account deleted in the middle of a fight (migration 20261223130000):
// the game server still names it in the raid, the climb or the match it
// saves at the end. That player is skipped; everyone else is saved and paid.
let db: PGlite;
const gone: Player = {
  id: "a2a2a2a2-0000-4000-8000-000000000a02",
  name: "Goneaway",
};
const ben: Player = {
  id: "b2b2b2b2-0000-4000-8000-000000000b02",
  name: "Benito",
};
const cy: Player = {
  id: "c2c2c2c2-0000-4000-8000-000000000c02",
  name: "Cyrano",
};

beforeAll(async () => {
  db = await openDatabase();
  for (const p of [gone, ben, cy]) await signUp(db, p);
  await as(db, gone.id);
  await db.query("select public.arena_delete_my_account()");
}, 120000);
afterAll(async () => db.close());

const server = async <T>(sql: string, args: unknown[]) => {
  await db.exec("reset role;set role service_role");
  try {
    return (await db.query<{ v: T }>(sql, args)).rows[0]?.v;
  } finally {
    await db.exec("reset role");
  }
};
const rows = async <T>(sql: string, args: unknown[] = []) =>
  (await db.query<{ v: T }>(sql, args)).rows.map((r) => r.v);
const coins = (player: Player, reason: string) =>
  rows<number>(
    "select amount as v from public.arena_coin_ledger where player_id=$1 and reason=$2",
    [player.id, reason],
  );

const raidId = (n: number) => `30000000-0000-4000-8000-00000000000${n}`;
const saveRaid = (n: number, party: Player[]) =>
  server("select public.arena_record_raid($1::jsonb) as v", [
    JSON.stringify({
      id: raidId(n),
      boss: "grumblecrag",
      peril: 1,
      trait: "ancient",
      gilded: false,
      partySize: party.length,
      seconds: 300,
      downs: 0,
      revives: 0,
      players: party.map((p) => ({ accountId: p.id, character: "voltkit" })),
    }),
  ]);
const report = (by: Player, match: string, players: Player[]) =>
  server<{ confirmed: boolean; records: { id: string }[] }>(
    "select public.arena_report_match_for($1,$2,$3::jsonb) as v",
    [by.id, match, JSON.stringify(matchSummary(players))],
  );
const savedMatch = async (id: string) =>
  (
    await rows<{
      vsBot: boolean;
      accounts: (string | null)[];
      names: string[];
    }>(
      `select jsonb_build_object('vsBot', vs_bot,
         'accounts', jsonb_path_query_array(summary, '$.players[*].account'),
         'names', jsonb_path_query_array(summary, '$.players[*].name')) as v
         from public.arena_matches where id=$1`,
      [id],
    )
  )[0];

it("saves a raid's clear for the raiders still here, with its rewards", async () => {
  await saveRaid(1, [gone, ben, cy]);
  expect(
    await rows(
      "select player_id as v from public.arena_raid_players where run_id=$1 order by 1",
      [raidId(1)],
    ),
  ).toEqual([ben.id, cy.id]);
  // The party was three; the seat stays, without its account.
  expect(
    await rows(
      "select jsonb_build_object('size', party_size, 'seats', jsonb_path_query_array(receipt, '$.players[*].accountId')) as v from public.arena_raid_runs where id=$1",
      [raidId(1)],
    ),
  ).toEqual([{ size: 3, seats: [null, ben.id, cy.id] }]);
  for (const p of [ben, cy])
    expect(
      await rows(
        "select t.name as v from public.arena_player_titles o join public.arena_titles t on t.id = o.title_id where o.player_id=$1",
        [p.id],
      ),
    ).toContain("Cragbreaker");
});

it("saves no raid when nobody in it is left", async () => {
  await saveRaid(2, [gone]);
  expect(
    await rows("select id as v from public.arena_raid_runs where id=$1", [
      raidId(2),
    ]),
  ).toEqual([]);
});

it("pays the others the raid's coins", async () => {
  await server("select public.arena_record_activity($1::jsonb) as v", [
    JSON.stringify({
      id: `raid:${raidId(1)}`,
      kind: "raid",
      day: pacificDate(),
      players: [gone, ben].map((p) => ({
        accountId: p.id,
        character: "voltkit",
        won: true,
        vsPeople: false,
        botLevel: null,
        mode: "raid",
        activeSeconds: 300,
        participated: true,
        abandoned: false,
        raid: { cleared: true, peril: 1, boss: "grumblecrag" },
      })),
    }),
  ]);
  expect(await coins(ben, "raid")).toEqual([30]);
});

it("saves a Spire floor and its first-clear coins for the others", async () => {
  const climb = "40000000-0000-4000-8000-000000000001";
  await saveSpireFloor(db, spireFloor(climb, 1, [gone, ben]));
  expect(
    await rows(
      "select highest_floor as v from public.arena_spire_progress where player_id=$1",
      [ben.id],
    ),
  ).toEqual([1]);
  expect(await coins(ben, "spire")).toEqual([20]);
});

it("keeps a duel's result for the player still here, with no rating change", async () => {
  const answer = await report(ben, "mid-fight-duel", [ben, gone]);
  expect(answer).toMatchObject({ confirmed: true, records: [] });
  // A person left, not a bot: the match still counts as one against people.
  expect(await savedMatch("mid-fight-duel")).toEqual({
    vsBot: false,
    accounts: [ben.id, null],
    names: [ben.name, "Deleted player"],
  });
  expect(
    await rows(
      "select jsonb_build_array(player_id, won) as v from public.arena_match_players where match_id='mid-fight-duel'",
    ),
  ).toEqual([[ben.id, true]]);
  // Their rating went with them, so there is nothing to measure against.
  expect(
    await rows(
      "select player_id as v from public.arena_rating_changes where match_id='mid-fight-duel'",
    ),
  ).toEqual([]);
});

it("still waits for everyone else's report", async () => {
  const players = [ben, gone, cy];
  expect(await report(ben, "mid-fight-ffa", players)).toMatchObject({
    confirmed: false,
  });
  expect(await report(cy, "mid-fight-ffa", players)).toMatchObject({
    confirmed: true,
    records: [{ id: ben.id }],
  });
  expect((await savedMatch("mid-fight-ffa")).accounts).toEqual([
    ben.id,
    null,
    cy.id,
  ]);
});

it("confirms a match someone reported before the account was deleted", async () => {
  const dee: Player = {
    id: "d2d2d2d2-0000-4000-8000-000000000d02",
    name: "Deedee",
  };
  await signUp(db, dee);
  const players = [ben, dee, cy];
  await report(ben, "mid-fight-late", players);
  await as(db, dee.id);
  await db.query("select public.arena_delete_my_account()");
  expect(await report(cy, "mid-fight-late", players)).toMatchObject({
    confirmed: true,
  });
});

it("still refuses a report from someone who wasn't in the match", async () => {
  await expect(report(cy, "mid-fight-forged", [ben, gone])).rejects.toThrow(
    "did not play",
  );
  await expect(report(gone, "mid-fight-gone", [ben, gone])).rejects.toThrow(
    "Login required",
  );
});
