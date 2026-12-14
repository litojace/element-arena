import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, beforeEach, expect, it } from "vitest";
import {
  BOUNTY,
  MYTHIC_SHARDS,
  bountyFor,
} from "../../packages/shared/src/shop";
import { RAID_BOSSES } from "../../packages/shared/src/raid-roster";
import {
  GOLDEN_HOUR,
  goldenHourOn,
} from "../../packages/shared/src/golden-hour";

// Mythicals unlock with Void Shards (migration 20261202090000,
// docs/mythic-shards.md): a champion collects them from raids (by the
// boss's stars, more in a party), first Spire floor clears and matches
// against people, within daily caps, up to MYTHIC_SHARDS.need, which unlock its Mythical
// without coins.
let db: PGlite;
const ana = "00000000-0000-4000-8000-000000001301";
const bo = "00000000-0000-4000-8000-000000001302";
const VOLT_MYTHIC = "voltkit-stormcrown";
let serial = 0;
const today = async () =>
  (await db.query<{ d: string }>("select public.arena_today()::text d")).rows[0]
    .d;
const asServer = async <T>(sql: string, args: unknown[] = []) => {
  await db.exec("reset role;set role service_role");
  const r = await db.query<{ v: T }>(sql, args);
  await db.exec("reset role");
  return r.rows[0]?.v as T;
};
const record = (p: object) =>
  asServer("select public.arena_record_activity($1::jsonb) as v", [
    JSON.stringify(p),
  ]);
const raider = (accountId: string, fields: object = {}, raid: object = {}) => ({
  accountId,
  character: "voltkit",
  won: true,
  vsPeople: false,
  botLevel: null,
  mode: "raid",
  knockedOut: false,
  skillUses: 5,
  ults: 0,
  activeSeconds: 100,
  participated: true,
  abandoned: false,
  raid: {
    cleared: true,
    daily: false,
    peril: 3,
    flawless: false,
    feat: false,
    revives: 0,
    phaseReached: 3,
    boss: "grumblecrag",
    ...raid,
  },
  ...fields,
});
const raid = async (players: object[]) => ({
  id: `raid:shards-${++serial}`,
  kind: "raid",
  day: await today(),
  players,
});
const duel = async (won: boolean, fields: object = {}) => ({
  id: `pvp:shards-${++serial}`,
  kind: "match",
  day: await today(),
  players: [
    {
      ...raider(ana, { won, vsPeople: true, mode: "duel", ...fields }),
      raid: undefined,
    },
    {
      ...raider(bo, { won: !won, vsPeople: true, mode: "duel" }),
      raid: undefined,
    },
  ],
});
const shards = async (id = ana, champion = "voltkit") => {
  await db.exec("reset role");
  return (
    (
      await db.query<{ s: number }>(
        "select shards s from public.arena_mythic_shards where player_id=$1 and champion=$2",
        [id, champion],
      )
    ).rows[0]?.s ?? 0
  );
};
const as = async (id: string) =>
  db.exec(
    `reset role;select set_config('request.jwt.claim.sub','${id}',false);set role authenticated`,
  );
const economy = async (id = ana) => {
  await as(id);
  const e = (await db.query<{ e: any }>("select public.arena_economy() e"))
    .rows[0].e;
  await db.exec("reset role");
  return e;
};

/**
 * Own every active Mythical of a champion, as granted rows: the Void Knight,
 * and the Goldmend once it is in the Shop. A champion collects while one of
 * them is not yours, so "stops collecting" means owning all of them.
 */
const ownEveryMythical = async (champion: string, id = ana) => {
  await db.exec("reset role");
  await db.query(
    "insert into public.arena_owned_items(player_id, item_id) select $1, i.id from public.arena_shop_items i where i.kind = 'champion' and i.rarity = 'mythical' and i.champion = $2 and i.active on conflict do nothing",
    [id, champion],
  );
};

/**
 * Golden Hour on or off for this test's transaction only, whatever the clock
 * says. The tests of the usual pay pin it off: on a Friday, Saturday or
 * Sunday evening (Pacific) the real clock is in Golden Hour, a match pays
 * twice and their sums came out doubled (CI, 4 Dec, 6:28 PM PT).
 */
const goldenHour = (on: boolean) =>
  db.exec(
    `create or replace function public.arena_golden_hour(t timestamptz default now()) returns boolean language sql stable as $$ select ${on} $$`,
  );

beforeAll(async () => {
  db = new PGlite();
  await db.exec(
    `create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key,raw_user_meta_data jsonb);create function auth.uid()returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth,public to anon,authenticated,service_role;grant execute on function auth.uid() to anon,authenticated,service_role;`,
  );
  for (const f of (await readdir("supabase/migrations"))
    .filter((f) => f.endsWith(".sql"))
    .sort())
    await db.exec(await readFile(`supabase/migrations/${f}`, "utf8"));
  for (const id of [ana, bo]) {
    await db.query("insert into auth.users values($1,$2)", [
      id,
      { display_name: "Shard tester" },
    ]);
    await as(id);
    await db.query("select public.arena_me()");
    await db.exec("reset role");
  }
}, 120000);
beforeEach(async () => db.exec("begin"));
afterEach(async () => db.exec("rollback;reset role"));
afterAll(async () => db.close());

it("uses the numbers the client shows", async () => {
  const rule = async (k: string) =>
    (
      await db.query<{ v: number }>(
        "select public.arena_mythic_shard_rule($1) v",
        [k],
      )
    ).rows[0].v;
  expect(await rule("need")).toBe(MYTHIC_SHARDS.need);
  expect(await rule("goldenPerDay")).toBe(GOLDEN_HOUR.shardsPerDay);
  expect(await rule("bountyFrom")).toBe(BOUNTY.from);
  expect(await rule("bountyCoinsPerWin")).toBe(BOUNTY.coinsPerWin);
  expect(await rule("bountyCoinsMax")).toBe(BOUNTY.coinsMax);
  expect(await rule("bountyShardsMax")).toBe(BOUNTY.shardsMax);
  expect(await rule("bountyCoinsPerDay")).toBe(BOUNTY.coinsPerDay);
  expect(await rule("bountyShardsPerDay")).toBe(BOUNTY.shardsPerDay);
  for (const [i, n] of MYTHIC_SHARDS.raid.entries())
    expect(await rule(`raid${i + 1}`)).toBe(n);
  for (const k of [
    "party",
    "raidTry",
    "pvpWin",
    "pvpLoss",
    "spireFloor",
    "spireBoss",
    "raidPerDay",
    "pvpPerDay",
    "trialWin",
  ] as const)
    expect(await rule(k), k).toBe(MYTHIC_SHARDS[k]);
  // Every boss's stars, as the roster has them.
  for (const boss of Object.values(RAID_BOSSES))
    expect(
      (
        await db.query<{ v: number }>(
          "select public.arena_mythic_raid_stars($1) v",
          [boss.id],
        )
      ).rows[0].v,
      boss.id,
    ).toBe(boss.stars);
});

it("a raid clear pays by the boss's stars, once, and more in a party", async () => {
  const solo = await raid([raider(ana)]);
  await record(solo);
  await record(solo);
  expect(await shards()).toBe(MYTHIC_SHARDS.raid[0]);
  await record(await raid([raider(ana, {}, { boss: "storm-twins" })]));
  expect(await shards()).toBe(MYTHIC_SHARDS.raid[0] + MYTHIC_SHARDS.raid[2]);
  // Two raiders: each gets the party's extra, to the champion they played.
  await record(
    await raid([
      raider(ana, {}, { boss: "somnara" }),
      raider(bo, { character: "terradon" }, { boss: "somnara" }),
    ]),
  );
  expect(await shards()).toBe(
    MYTHIC_SHARDS.raid[0] +
      MYTHIC_SHARDS.raid[2] +
      MYTHIC_SHARDS.raid[1] +
      MYTHIC_SHARDS.party,
  );
  expect(await shards(bo, "terradon")).toBe(
    MYTHIC_SHARDS.raid[1] + MYTHIC_SHARDS.party,
  );
});

it("a raid lost after a minute pays a little; a quick loss, an idle seat or a leaver nothing", async () => {
  await record(await raid([raider(ana, { won: false }, { cleared: false })]));
  expect(await shards()).toBe(MYTHIC_SHARDS.raidTry);
  await record(
    await raid([
      raider(ana, { won: false, activeSeconds: 40 }, { cleared: false }),
    ]),
  );
  await record(await raid([raider(ana, { participated: false })]));
  await record(await raid([raider(ana, { abandoned: true })]));
  expect(await shards()).toBe(MYTHIC_SHARDS.raidTry);
});

it("raids pay at most their daily cap", async () => {
  for (let i = 0; i < 9; i++)
    await record(await raid([raider(ana, {}, { boss: "emberwing" })]));
  expect(await shards()).toBe(MYTHIC_SHARDS.raidPerDay);
  expect((await economy()).shardsToday).toEqual({
    raid: MYTHIC_SHARDS.raidPerDay,
    pvp: 0,
    golden: 0,
  });
});

it("matches against people pay a win and a loss, up to their daily cap; bots nothing", async () => {
  await goldenHour(false);
  await record(await duel(true));
  await record(await duel(false));
  expect(await shards()).toBe(MYTHIC_SHARDS.pvpWin + MYTHIC_SHARDS.pvpLoss);
  expect(await shards(bo)).toBe(MYTHIC_SHARDS.pvpWin + MYTHIC_SHARDS.pvpLoss);
  for (let i = 0; i < 10; i++) await record(await duel(true));
  expect(await shards()).toBe(MYTHIC_SHARDS.pvpPerDay);
  // A bot match: none.
  await db.exec("rollback;begin");
  await goldenHour(false);
  await record({
    id: `bot:shards-${++serial}`,
    kind: "match",
    day: await today(),
    players: [
      {
        ...raider(ana, { won: true, vsPeople: false, botLevel: "hard" }),
        raid: undefined,
      },
    ],
  });
  expect(await shards()).toBe(0);
});

it("the Spire pays each floor once, a zone boss's floor more", async () => {
  const climb = (run: string, f: number) =>
    asServer("select public.arena_record_spire_floor($1::jsonb) as v", [
      JSON.stringify({
        runId: run,
        season: 0,
        floor: f,
        startFloor: 1,
        partySize: 1,
        seconds: 40 * f,
        blessings: {},
        players: [{ accountId: ana, character: "voltkit" }],
      }),
    ]);
  const run1 = "00000000-0000-4000-8000-00000000a001";
  const run2 = "00000000-0000-4000-8000-00000000a002";
  for (let f = 1; f <= 10; f++) await climb(run1, f);
  expect(await shards()).toBe(
    9 * MYTHIC_SHARDS.spireFloor + MYTHIC_SHARDS.spireBoss,
  );
  // Climbing the same floors again pays nothing more.
  for (let f = 1; f <= 10; f++) await climb(run2, f);
  expect(await shards()).toBe(
    9 * MYTHIC_SHARDS.spireFloor + MYTHIC_SHARDS.spireBoss,
  );
});

it("enough shards unlock the Mythical without coins; short of them it says so", async () => {
  const before = (await economy()).balance;
  // (In a savepoint: the refusal would end the test's transaction.)
  await as(ana);
  await db.exec("savepoint short");
  await expect(
    db.query("select public.arena_buy_item($1)", [VOLT_MYTHIC]),
  ).rejects.toThrow(new RegExp(`Collect ${MYTHIC_SHARDS.need} Void Shards`));
  await db.exec("rollback to savepoint short");
  await db.exec(
    `reset role;insert into public.arena_mythic_shards(player_id,champion,shards) values ('${ana}','voltkit',${MYTHIC_SHARDS.need})`,
  );
  await as(ana);
  await db.query("select public.arena_buy_item($1)", [VOLT_MYTHIC]);
  const e = await economy();
  expect(e.owned).toContain(VOLT_MYTHIC);
  expect(e.balance).toBe(before);
  expect(e.shards.voltkit ?? 0).toBe(0);
  // All its Mythicals owned: that champion collects no more.
  await ownEveryMythical("voltkit");
  await record(await raid([raider(ana)]));
  expect(await shards()).toBe(0);
  // Other champions still do.
  await record(await raid([raider(ana, { character: "cindrake" })]));
  expect(await shards(ana, "cindrake")).toBe(MYTHIC_SHARDS.raid[0]);
});

it("a champion stops collecting at what a Mythical needs", async () => {
  await db.exec(
    `reset role;insert into public.arena_mythic_shards(player_id,champion,shards) values ('${ana}','voltkit',${MYTHIC_SHARDS.need - 3})`,
  );
  await record(await raid([raider(ana, {}, { boss: "emberwing" })]));
  expect(await shards()).toBe(MYTHIC_SHARDS.need);
});

// Two Mythicals per champion (migration 20261212120000; Goldmend,
// docs/goldmend/PROPOSAL.md): a champion collects while it has an active
// Mythical you don't own, and either one unlocks with MYTHIC_SHARDS.need.
const secondMythicOf = (champion: string) =>
  db.exec(
    `reset role;insert into public.arena_shop_items(id,kind,champion,name,rarity,collection,price,active) values ('${champion}-second-test','champion','${champion}','Second','mythical','goldmend',8000,true) on conflict (id) do nothing`,
  );
const unlockFor = async (item: string, champion: string, id = ana) => {
  await db.exec(
    `reset role;insert into public.arena_mythic_shards(player_id,champion,shards) values ('${id}','${champion}',${MYTHIC_SHARDS.need}) on conflict (player_id,champion) do update set shards = excluded.shards`,
  );
  await as(id);
  await db.query("select public.arena_buy_item($1)", [item]);
  await db.exec("reset role");
};
const secondMythic = () => secondMythicOf("voltkit");
const unlock = (item: string) => unlockFor(item, "voltkit");

it("keeps collecting after one Mythical while the champion has another you don't own", async () => {
  await secondMythic();
  // The one whose id sorts first: the old rule looked at that one only
  // (`limit 1`) and stopped once it was owned.
  await unlock("voltkit-second-test");
  expect(await shards()).toBe(0);
  await record(await raid([raider(ana)]));
  expect(await shards()).toBe(MYTHIC_SHARDS.raid[0]);
  // The bar still stops at one Mythical's worth: nothing banked past it.
  await db.exec(
    `reset role;update public.arena_mythic_shards set shards=${MYTHIC_SHARDS.need - 1} where player_id='${ana}' and champion='voltkit'`,
  );
  await record(await raid([raider(ana)]));
  expect(await shards()).toBe(MYTHIC_SHARDS.need);
});

it("unlocks either Mythical first, each for what one needs, and stops collecting once it owns them all", async () => {
  await secondMythic();
  await unlock("voltkit-second-test");
  await unlock(VOLT_MYTHIC);
  const e = await economy();
  expect(e.owned).toEqual(
    expect.arrayContaining([VOLT_MYTHIC, "voltkit-second-test"]),
  );
  expect(e.shards.voltkit ?? 0).toBe(0);
  // Both spends are on the record, apart.
  const spent = (
    await db.query<{ ref: string; amount: number }>(
      "select ref, amount from public.arena_mythic_shard_ledger where player_id=$1 and reason='unlock' order by ref",
      [ana],
    )
  ).rows;
  expect(spent).toEqual([
    { ref: "voltkit-second-test", amount: -MYTHIC_SHARDS.need },
    { ref: VOLT_MYTHIC, amount: -MYTHIC_SHARDS.need },
  ]);
  await ownEveryMythical("voltkit");
  await record(await raid([raider(ana)]));
  expect(await shards()).toBe(0);
});

// Twice Mythic (migration 20261214120000): owning both Mythicals of one
// champion earns the title, once an account. arena_buy_item gives it.
const CINDER_MYTHIC = "cindrake-sunforged";
const twiceMythic = async (id = ana) => {
  await db.exec("reset role");
  return (
    await db.query<{ n: number }>(
      "select count(*)::int n from public.arena_player_titles p join public.arena_titles t on t.id = p.title_id where p.player_id = $1 and t.name = 'Twice Mythic'",
      [id],
    )
  ).rows[0].n;
};

it("has the Twice Mythic title, Legendary", async () => {
  const row = (
    await db.query<{ tier: string; active: boolean }>(
      "select tier, active from public.arena_titles where name = 'Twice Mythic'",
    )
  ).rows;
  expect(row).toEqual([{ tier: "legendary", active: true }]);
});

it("owning both Mythicals of one champion earns Twice Mythic, once", async () => {
  await secondMythicOf("voltkit");
  await unlockFor(VOLT_MYTHIC, "voltkit");
  expect(await twiceMythic()).toBe(0);
  await unlockFor("voltkit-second-test", "voltkit");
  expect(await twiceMythic()).toBe(1);
  // A second champion's pair adds no second title.
  await secondMythicOf("cindrake");
  await unlockFor("cindrake-second-test", "cindrake");
  await unlockFor(CINDER_MYTHIC, "cindrake");
  expect(await twiceMythic()).toBe(1);
  // The other player has none of it.
  expect(await twiceMythic(bo)).toBe(0);
});

it("one Mythical, or one each of two champions, earns no title and pays as before", async () => {
  await secondMythicOf("voltkit");
  const before = (await economy()).balance;
  await unlockFor(VOLT_MYTHIC, "voltkit");
  await unlockFor(CINDER_MYTHIC, "cindrake");
  expect(await twiceMythic()).toBe(0);
  const e = await economy();
  expect(e.owned).toEqual(expect.arrayContaining([VOLT_MYTHIC, CINDER_MYTHIC]));
  expect(e.owned).not.toContain("voltkit-second-test");
  expect(e.balance).toBe(before);
  // A coin purchase gives no title either.
  await db.exec(
    `reset role;insert into public.arena_wallets(player_id,balance) values ('${ana}',100000) on conflict (player_id) do update set balance = 100000`,
  );
  await as(ana);
  await db.query("select public.arena_buy_item($1)", ["voltkit-midnight"]);
  expect(await twiceMythic()).toBe(0);
});

it("a tester unlocking both free gets the title too, on the record", async () => {
  await db.exec(`reset role;insert into public.arena_admins values ('${bo}')`);
  await secondMythicOf("voltkit");
  for (const item of [VOLT_MYTHIC, "voltkit-second-test"]) {
    await as(bo);
    await db.query("select public.arena_buy_item($1)", [item]);
  }
  expect(await twiceMythic(bo)).toBe(1);
  const audit = (
    await db.query<{ n: number }>(
      "select count(*)::int n from public.arena_admin_audit where actor_id = $1 and action = 'shop_test_purchase'",
      [bo],
    )
  ).rows[0].n;
  expect(audit).toBe(2);
});

it("a Mythical taken out of the Shop doesn't keep its champion collecting", async () => {
  await secondMythic();
  await db.exec(
    `reset role;update public.arena_shop_items set active=false where kind='champion' and rarity='mythical' and champion='voltkit' and id<>'${VOLT_MYTHIC}'`,
  );
  await unlock(VOLT_MYTHIC);
  await record(await raid([raider(ana)]));
  expect(await shards()).toBe(0);
});

it("tops a bar at the old 300 up to the new need, once, and leaves the rest", async () => {
  // Migration 20261212120000: nobody who had enough under the old rule
  // loses the unlock. Its top-up runs again here on rows made for the test.
  const sql = await readFile(
    join(
      __dirname,
      "../../supabase/migrations/20261212120000_mythic_pace_two_mythicals.sql",
    ),
    "utf8",
  );
  const topUp = sql.slice(
    sql.indexOf("with topped as"),
    sql.lastIndexOf("commit;"),
  );
  await db.exec(
    `reset role;insert into public.arena_mythic_shards(player_id,champion,shards) values ('${ana}','voltkit',320),('${ana}','cindrake',299),('${bo}','voltkit',300)`,
  );
  await db.exec(topUp);
  expect(await shards(ana)).toBe(MYTHIC_SHARDS.need);
  expect(await shards(bo)).toBe(MYTHIC_SHARDS.need);
  expect(await shards(ana, "cindrake")).toBe(299);
  // Once: a second run finds the record and gives nothing more.
  await db.exec(
    `reset role;update public.arena_mythic_shards set shards=400 where player_id='${ana}' and champion='voltkit'`,
  );
  await db.exec(topUp);
  expect(await shards(ana)).toBe(400);
  const rows = (
    await db.query<{ n: number }>(
      "select count(*)::int n from public.arena_mythic_shard_ledger where reason='migration' and ref='need-750'",
    )
  ).rows[0].n;
  expect(rows).toBe(2);
});

it("turned trial wins into shards once: 10 a win, a finished trial in full", async () => {
  const sql = await readFile(
    "supabase/migrations/20261202090000_rewards_shards_golden_streaks.sql",
    "utf8",
  );
  await db.exec(
    `reset role;insert into public.arena_champion_wins(player_id,champion,wins) values ('${ana}','tidefin',4),('${ana}','cindrake',41) on conflict (player_id,champion) do update set wins=excluded.wins`,
  );
  // The migration again (it is safe to run again: it runs in a transaction
  // of its own, so leave ours first).
  await db.exec("commit");
  await db.exec(sql);
  await db.exec(sql);
  // It also put back its own versions of functions later migrations
  // replaced (the shard numbers, the streak step): run those again, so the
  // tests after this one see the database production has.
  for (const f of (await readdir("supabase/migrations"))
    .filter(
      (f) =>
        f.endsWith(".sql") &&
        f > "20261202090000_rewards_shards_golden_streaks.sql",
    )
    .sort())
    await db.exec(await readFile(`supabase/migrations/${f}`, "utf8"));
  expect(await shards(ana, "tidefin")).toBe(40);
  expect(await shards(ana, "cindrake")).toBe(MYTHIC_SHARDS.need);
  await db.exec(
    `begin;delete from public.arena_mythic_shard_ledger where player_id='${ana}';delete from public.arena_mythic_shards where player_id='${ana}';delete from public.arena_champion_wins where player_id='${ana}';commit;begin`,
  );
});

it("Golden Hour is Friday to Sunday, 6 to 9 PM Pacific, as the Lobby shows it", async () => {
  // Around both clock changes, weekdays and the hour's edges.
  const at = [
    "2026-12-04T17:59:00-08:00", // Fri 5:59 PM: no
    "2026-12-04T18:00:00-08:00", // Fri 6 PM: yes
    "2026-12-05T20:59:00-08:00", // Sat 8:59 PM: yes
    "2026-12-05T21:00:00-08:00", // Sat 9 PM: no
    "2026-12-06T19:30:00-08:00", // Sun: yes
    "2026-12-07T19:30:00-08:00", // Mon: no
    "2026-12-03T19:30:00-08:00", // Thu: no
    "2027-03-14T18:30:00-07:00", // Sun, daylight time: yes
    "2027-03-12T18:30:00-08:00", // Fri, before the change: yes
    "2027-11-07T20:30:00-08:00", // Sun, back to standard time: yes
    "2026-12-05T02:30:00Z", // Fri 6:30 PM Pacific, as UTC: yes
  ];
  for (const t of at) {
    const db0 = (
      await db.query<{ v: boolean }>(
        "select public.arena_golden_hour($1::timestamptz) v",
        [t],
      )
    ).rows[0].v;
    expect(db0, t).toBe(goldenHourOn(Date.parse(t)));
  }
});

it("in Golden Hour a match against people pays twice the coins and shards", async () => {
  await goldenHour(true);
  const m = await duel(true);
  await record(m);
  await record(m);
  expect(await shards()).toBe(MYTHIC_SHARDS.pvpWin * GOLDEN_HOUR.shards);
  const coins = (
    await db.query<{ reason: string; amount: number }>(
      "select reason, amount from public.arena_coin_ledger where player_id=$1 and reason in ('pvp','golden') order by reason",
      [ana],
    )
  ).rows;
  expect(coins).toEqual([
    { reason: "golden", amount: 20 },
    { reason: "pvp", amount: 20 },
  ]);
  // Golden Hour's own shard cap, on top of the usual one.
  for (let i = 0; i < 12; i++) await record(await duel(true));
  expect(await shards()).toBe(
    MYTHIC_SHARDS.pvpPerDay + GOLDEN_HOUR.shardsPerDay,
  );
  expect((await economy()).goldenHour).toBe(true);
  // Raids are the same as any time.
  await record(await raid([raider(bo, { character: "cindrake" })]));
  expect(await shards(bo, "cindrake")).toBe(MYTHIC_SHARDS.raid[0]);
});

it("wins in a row make a streak; beating someone on 3 or more collects the bounty", async () => {
  await goldenHour(false);
  const streak = async (id: string) =>
    (
      await db.query<{ streak: number; best: number }>(
        "select streak, best from public.arena_pvp_streaks where player_id=$1",
        [id],
      )
    ).rows[0] ?? { streak: 0, best: 0 };
  const bounty = async (id: string) =>
    (
      await db.query<{ amount: number }>(
        "select amount from public.arena_coin_ledger where player_id=$1 and reason='bounty' order by id",
        [id],
      )
    ).rows.map((r) => r.amount);
  // Bo wins 4 in a row (a receipt sent twice counts once).
  for (let i = 0; i < 4; i++) {
    const m = await duel(false);
    await record(m);
    await record(m);
  }
  expect(await streak(bo)).toEqual({ streak: 4, best: 4 });
  expect(await streak(ana)).toEqual({ streak: 0, best: 0 });
  expect((await economy(bo)).pvpStreak).toEqual({ now: 4, best: 4 });
  // Ana ends it: Bo's bounty (4 wins: 40 coins, 4 shards) is hers.
  const before = await shards();
  const end = await duel(true);
  await record(end);
  await record(end);
  expect(await bounty(ana)).toEqual([bountyFor(4).coins]);
  expect(await shards()).toBe(
    before + MYTHIC_SHARDS.pvpWin + bountyFor(4).shards,
  );
  expect(await streak(bo)).toEqual({ streak: 0, best: 4 });
  expect(await streak(ana)).toEqual({ streak: 1, best: 1 });
  expect((await economy()).bountyToday).toBe(40);
  // Two wins in a row are no bounty yet.
  await record(await duel(false));
  await record(await duel(false));
  await record(await duel(true));
  expect(await bounty(ana)).toEqual([40]);
});

it("bounties are capped: 50 a match, 150 a day", async () => {
  await db.exec(
    `reset role;insert into public.arena_pvp_streaks(player_id,streak,best) values ('${bo}',9,9)`,
  );
  const paid: number[] = [];
  for (let i = 0; i < 4; i++) {
    await db.exec(
      `reset role;update public.arena_pvp_streaks set streak=9 where player_id='${bo}'`,
    );
    await record(await duel(true));
  }
  paid.push(
    ...(
      await db.query<{ amount: number }>(
        "select amount from public.arena_coin_ledger where player_id=$1 and reason='bounty' order by id",
        [ana],
      )
    ).rows.map((r) => r.amount),
  );
  expect(paid).toEqual([
    BOUNTY.coinsMax,
    BOUNTY.coinsMax,
    BOUNTY.coinsPerDay - 2 * BOUNTY.coinsMax,
  ]);
});

it("bounty shards are capped too: 5 a match, 15 a day", async () => {
  await goldenHour(false);
  // Before migration 20261206090000 the shards had no daily cap: two
  // accounts taking turns could collect them without end.
  await db.exec(
    `reset role;insert into public.arena_pvp_streaks(player_id,streak,best) values ('${bo}',9,9)`,
  );
  for (let i = 0; i < 5; i++) {
    await db.exec(
      `reset role;update public.arena_pvp_streaks set streak=9 where player_id='${bo}'`,
    );
    await record(await duel(true));
  }
  const given = (
    await db.query<{ amount: number }>(
      "select amount from public.arena_mythic_shard_ledger where player_id=$1 and reason='bounty' order by id",
      [ana],
    )
  ).rows.map((r) => r.amount);
  expect(BOUNTY.shardsPerDay).toBe(3 * BOUNTY.shardsMax);
  expect(given).toEqual([BOUNTY.shardsMax, BOUNTY.shardsMax, BOUNTY.shardsMax]);
  // The match's own shards still come, under their own cap.
  expect(await shards()).toBe(BOUNTY.shardsPerDay + 5 * MYTHIC_SHARDS.pvpWin);
});
