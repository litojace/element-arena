import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it } from "vitest";
import type { MatchSummary } from "../../packages/shared/src/accounts";
import {
  as,
  leaveTrail,
  openDatabase,
  saveSpireFloor,
  signUp,
  spireFloor,
  type Player,
  type Trail,
} from "./player-trail";

// A deleted account (migrations 109 and 20261222150000): the player deletes
// their own (App Store 5.1.1(v)), or an admin does. Either way everything of
// theirs goes, and every record other players keep forgets them. Runs every
// migration, so a table added later that keeps a player's data without
// letting it go on delete fails here.
let db: PGlite;
// Ids and names no other text in the database could hold by chance.
const ana: Player = {
  id: "a1a1a1a1-0000-4000-8000-000000000a01",
  name: "Anazul",
};
const cy: Player = {
  id: "c1c1c1c1-0000-4000-8000-000000000c01",
  name: "Cyrano",
};
const ben: Player = {
  id: "b1b1b1b1-0000-4000-8000-000000000b01",
  name: "Benito",
};
const boss: Player = {
  id: "d1d1d1d1-0000-4000-8000-000000000d01",
  name: "Bossy",
};
let anasTrail: Trail;
let cysTrail: Trail;

beforeAll(async () => {
  db = await openDatabase();
  for (const p of [ana, ben, cy, boss]) await signUp(db, p);
  await db.query("insert into public.arena_admins values($1)", [boss.id]);
  anasTrail = await leaveTrail(db, ana, ben, 1);
  cysTrail = await leaveTrail(db, cy, ben, 2);
}, 120000);
afterAll(async () => db.close());

interface Column {
  tbl: string;
  col: string;
  type: string;
  /** A foreign key: the row it points at decides (playerKeys, for players). */
  key: boolean;
}
/** Every column of every table. */
async function columns() {
  await db.exec("reset role");
  return (
    await db.query<Column>(`
      select n.nspname || '.' || t.relname as tbl, a.attname as col,
             format_type(a.atttypid, null) as type,
             exists (select 1 from pg_constraint c
                      where c.contype = 'f' and c.conrelid = t.oid and a.attnum = any(c.conkey)) as key
        from pg_class t
        join pg_namespace n on n.oid = t.relnamespace
        join pg_attribute a on a.attrelid = t.oid and a.attnum > 0 and not a.attisdropped
       where t.relkind in ('r', 'p') and n.nspname in ('auth', 'public')
       order by 1, 2`)
  ).rows;
}
/** The columns, of any type, where the player's id, its start or name is. */
async function columnsNaming({ id, name }: Player) {
  const found: string[] = [];
  for (const { tbl, col } of await columns()) {
    const { rows } = await db.query(
      `select 1 from ${tbl} where "${col}"::text like any($1) limit 1`,
      [[`%${id.slice(0, 8)}%`, `%${name}%`]],
    );
    if (rows.length) found.push(`${tbl}.${col}`);
  }
  return found;
}
/** Every foreign key that points at a player's login or profile. */
async function playerKeys() {
  await db.exec("reset role");
  return (
    await db.query<{ tbl: string; col: string; action: string }>(`
      select c.conrelid::regclass::text as tbl, a.attname as col, c.confdeltype as action
      from pg_constraint c
      join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
      where c.contype = 'f' and array_length(c.conkey, 1) = 1
        and c.confrelid in ('auth.users'::regclass, 'public.arena_profiles'::regclass)
      order by 1, 2`)
  ).rows;
}
const count = async (sql: string) =>
  (await db.query<{ n: number }>(`select count(*)::int as n from ${sql}`))
    .rows[0].n;
const value = async <T>(sql: string, args: unknown[]) =>
  (await db.query<{ v: T }>(sql, args)).rows[0].v;

/** Records of other players that name a player outside a foreign key:
 *  arena_forget_player (migration 20261222150000) rewrites each one. */
const FORGOTTEN = [
  "public.arena_coin_ledger.ref",
  "public.arena_cup_seats.opponents",
  "public.arena_match_reports.summary",
  "public.arena_matches.summary",
  "public.arena_raid_runs.receipt",
  "public.arena_reports.context",
  "public.arena_reports.reporter_name",
  "public.arena_spire_runs.blessings",
  "public.arena_spire_runs.receipt",
];
/** In the player's own rows, which go with them. */
const OWN_ROW = [
  "auth.users.id",
  "auth.users.raw_user_meta_data",
  "public.arena_achievement_claims.items",
  "public.arena_achievement_claims.owed",
  "public.arena_achievement_claims.titles",
  "public.arena_iap_accounts.account_token",
  "public.arena_mail_state.given",
  "public.arena_party_wins.run_id",
  "public.arena_pet_choice.wearing",
  "public.arena_plaza_catches.prize",
  "public.arena_plaza_catches.receipt",
  "public.arena_plaza_days.gift_request",
  "public.arena_plaza_treat_days.last_request",
  "public.arena_profiles.display_name",
  "public.arena_profiles.equipped_title",
  "public.arena_spire_claims.run_id",
  "public.arena_spire_weekly_claims.run_id",
  "public.arena_spire_weekly_marks.run_id",
  "public.arena_story_claims.paid",
];
/** Hold no player: game content, a run's or a picture's own id, counts. */
const NO_PLAYER = [
  "public.arena_avatar_photos.id",
  "public.arena_mail.gift",
  "public.arena_mail.translations",
  "public.arena_perf_reports.report",
  "public.arena_raid_rewards.rule",
  "public.arena_raid_runs.down_causes",
  "public.arena_raid_runs.id",
  "public.arena_spire_runs.id",
  "public.arena_titles.id",
  "public.arena_new_marks.seen",
];
/** The administrators' own log: what was done to whom stays on record. */
const ADMIN_LOG = [
  "public.arena_admin_audit.details",
  "public.arena_admin_audit.target_id",
];

it("lets every player's row go when the player does (cascade or set null)", async () => {
  const keys = await playerKeys();
  expect(keys.length).toBeGreaterThan(50);
  expect(keys.filter((k) => k.action !== "c" && k.action !== "n")).toEqual([]);
});

it("knows every JSON or uuid column that could name a player without a key", async () => {
  const known = [...FORGOTTEN, ...OWN_ROW, ...NO_PLAYER, ...ADMIN_LOG];
  const open = (await columns())
    .filter((c) => !c.key && /^(jsonb?|uuid)(\[\])?$/.test(c.type))
    .map((c) => `${c.tbl}.${c.col}`);
  expect(open.length).toBeGreaterThan(20);
  expect(
    open.filter((c) => !known.includes(c)),
    "New columns: can they hold an account id or a name? Then rewrite them in arena_forget_player, write them in leaveTrail (player-trail.ts) and list them in FORGOTTEN. If not, list them where they belong.",
  ).toEqual([]);
});

it("leaves a trail in every record that has to forget the player", async () => {
  const keys = (await columns())
    .filter((c) => c.key)
    .map((c) => `${c.tbl}.${c.col}`);
  for (const player of [ana, cy])
    expect(
      (await columnsNaming(player)).filter(
        (c) => !keys.includes(c) && !OWN_ROW.includes(c),
      ),
    ).toEqual(FORGOTTEN);
});

it("is only for signed-in players, and never deletes an administrator", async () => {
  await db.exec("reset role;set role anon");
  await expect(
    db.query("select public.arena_delete_my_account()"),
  ).rejects.toThrow();
  await as(db, boss.id);
  await expect(
    db.query("select public.arena_delete_my_account()"),
  ).rejects.toThrow("Administrators");
  // The helpers that rewrite shared records are not callable by players.
  for (const call of [
    "arena_forget_player_in('[]'::jsonb,'account',$1)",
    "arena_forget_sender_in('{}'::jsonb,$1)",
    "arena_forget_player($1)",
  ])
    await expect(db.query(`select public.${call}`, [ana.id])).rejects.toThrow(
      "permission denied",
    );
});

/** Ben keeps his records of a player who is gone, whole but for them. */
async function expectBensRecordsWhole(trail: Trail) {
  const match = await value<MatchSummary>(
    "select summary as v from public.arena_matches where id=$1",
    [trail.matches[0]],
  );
  expect(match.players[0]).toMatchObject({
    account: null,
    name: "Deleted player",
    kos: 3,
  });
  expect(match.players[1]).toMatchObject({ account: ben.id, name: ben.name });
  // His waiting report stays too.
  const waiting = await value<MatchSummary>(
    "select summary as v from public.arena_match_reports where match_id=$1",
    [trail.waiting],
  );
  expect(waiting.players.map((p) => p.account)).toEqual([null, ben.id]);
  const raid = await value<{ players: { accountId: string | null }[] }>(
    "select receipt as v from public.arena_raid_runs where id=$1",
    [trail.raid],
  );
  expect(raid.players.map((p) => p.accountId)).toEqual([null, ben.id]);
  // The climb: his seat and blessings as they were, the other seat's
  // fighter without its account.
  const climb = await value<Record<string, unknown>>(
    "select jsonb_build_object('blessings', blessings, 'receipt', receipt, 'floor', floor_reached, 'party', party_size) as v from public.arena_spire_runs where id=$1",
    [trail.climb],
  );
  const his = { [ben.id]: { keen: 1 } };
  expect(climb).toMatchObject({ floor: 2, party: 2, blessings: his });
  expect(climb.receipt).toEqual({
    ...spireFloor(trail.climb, 2, [ben]),
    partySize: 2,
    players: [
      { accountId: null, character: "terradon" },
      { accountId: ben.id, character: "terradon" },
    ],
  });
  // The climb they left early keeps his blessings only.
  expect(
    await value(
      "select jsonb_build_array(blessings, receipt->'blessings') as v from public.arena_spire_runs where id=$1",
      [trail.climbLeft],
    ),
  ).toEqual([his, his]);
  for (const [table, run] of [
    ["arena_match_players where match_id", trail.matches[0]],
    ["arena_raid_players where run_id", trail.raid],
    ["arena_spire_players where run_id", trail.climb],
  ])
    expect(
      await count(`public.${table}='${run}' and player_id='${ben.id}'`),
    ).toBe(1);
}
/** Ben's Cup points and rival coins, which no deletion may change. */
const bensEarnings = async () => {
  await db.exec("reset role");
  return {
    cup: await count(
      `public.arena_cup_seats where player_id='${ben.id}' and points = 3`,
    ),
    rival: await value<number[]>(
      "select array_agg(amount) as v from public.arena_coin_ledger where player_id=$1 and reason='rival'",
      [ben.id],
    ),
  };
};

it("deletes the player and everything that is theirs, and keeps Ben's records", async () => {
  const before = await bensEarnings();
  expect(before).toEqual({ cup: 2, rival: [50, 50] });
  await as(db, ana.id);
  await db.query("select public.arena_delete_my_account()");
  // Nowhere, in any column of any table.
  expect(await columnsNaming(ana)).toEqual([]);
  await expectBensRecordsWhole(anasTrail);
  expect(await bensEarnings()).toEqual(before);
  // Her report stays for the admins, without her, with who she reported.
  const report = await value<Record<string, string>>(
    "select context as v from public.arena_reports where reporter_id is null",
    [],
  );
  expect(report).toMatchObject({
    reported: `${ben.name} (${ben.id})`,
    line1: "03:04:05 Deleted player: good luck",
    line2: `03:04:05 ${ben.name} (${ben.id.slice(0, 8)}): something rude`,
  });
  // Ben's profile is untouched; Ana is no longer his friend.
  await as(db, ben.id);
  expect(
    JSON.stringify(await value("select public.arena_friends() as v", [])),
  ).not.toContain(ana.id);
  // Cy, still here, is in every record as before.
  await db.exec("reset role");
  expect(await columnsNaming(cy)).toEqual(expect.arrayContaining(FORGOTTEN));
});

it("deletes a suspended player who asks, and keeps the report about them", async () => {
  const dana: Player = {
    id: "da1a1a1a-0000-4000-8000-000000000d02",
    name: "Danaide",
  };
  await signUp(db, dana);
  const reported = `${dana.name} (${dana.id})`;
  await as(db, ben.id);
  await db.query(
    "select public.arena_submit_report('player','A rude name',$1)",
    [{ reported }],
  );
  await as(db, boss.id);
  await db.query("select public.arena_admin_set_suspended($1,true)", [dana.id]);
  await as(db, dana.id);
  await db.query("select public.arena_delete_my_account()");
  // What names her still is what moderation keeps after any deletion.
  expect((await columnsNaming(dana)).sort()).toEqual([
    "public.arena_admin_audit.target_id",
    "public.arena_reports.context",
  ]);
  expect(
    await value(
      "select context as v from public.arena_reports where message='A rude name'",
      [],
    ),
  ).toEqual({ reported });
});

it("changes only the sender's own lines in a chat report", async () => {
  await db.exec("reset role");
  const short = (p: Player) => `${p.name} (${p.id.slice(0, 8)})`;
  const context = {
    // Ben's words, even when they look like a line of hers.
    line1: `03:04:05 ${short(ben)}: ${short(ana)}: hi`,
    line2: `03:04:06 Ana (x) (${ana.id.slice(0, 8)}): ${short(ben)}: no`,
    screen: "lobby",
    fps: 60,
  };
  expect(
    await value("select public.arena_forget_sender_in($1, $2) as v", [
      context,
      ana.id,
    ]),
  ).toEqual({
    ...context,
    line2: `03:04:06 Deleted player: ${short(ben)}: no`,
  });
});

it("doesn't write a deleted player back when their climb goes on", async () => {
  await saveSpireFloor(db, spireFloor(anasTrail.climb, 3, [ana, ben]));
  expect(await columnsNaming(ana)).toEqual([]);
  // Ben's floor counts, with his blessings.
  expect(
    await value(
      "select floor_reached as v from public.arena_spire_runs where id=$1",
      [anasTrail.climb],
    ),
  ).toBe(3);
  expect(
    await value(
      "select blessings as v from public.arena_spire_runs where id=$1",
      [anasTrail.climb],
    ),
  ).toEqual({ [ben.id]: { keen: 1 } });
  expect(
    await value(
      "select highest_floor as v from public.arena_spire_progress where player_id=$1",
      [ben.id],
    ),
  ).toBe(3);
});

it("forgets a player an administrator deletes in the same records", async () => {
  await as(db, boss.id);
  await db.query("select public.arena_admin_delete_player($1)", [cy.id]);
  // Only the administrators' log says who was deleted.
  expect(await columnsNaming(cy)).toEqual(ADMIN_LOG);
  await expectBensRecordsWhole(cysTrail);
  expect(await bensEarnings()).toEqual({ cup: 2, rival: [50, 50] });
});
