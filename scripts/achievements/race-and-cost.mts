/**
 * The achievements on a real Postgres with many connections, which the tests'
 * in-memory database (one connection) can't show:
 *
 *  - the same claims asked at the same moment are paid once;
 *  - a match being counted and a claim don't block or break each other;
 *  - what opening the tab, a claim and a match cost for the heaviest account.
 *
 *   npx tsx scripts/achievements/race-and-cost.mts
 *
 * It starts its own empty Postgres in a temporary folder and removes it. All
 * players and matches are made up. Needs Postgres 16 or newer on the machine
 * (PG_BIN for another folder) and, as root, a `postgres` user to run it as.
 */
import { execFileSync } from "node:child_process";
import {
  chmodSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import pg from "pg";
import { achievementPlan } from "../../apps/server/src/achievements/plan.js";

const BIN = process.env.PG_BIN ?? "/usr/lib/postgresql/16/bin";
const PORT = 54_399;
const DIR = mkdtempSync(path.join(tmpdir(), "achievements-pg-"));
const asPostgres = (command: string, ...args: string[]) =>
  process.getuid?.() === 0
    ? execFileSync(
        "runuser",
        ["-u", "postgres", "--", `${BIN}/${command}`, ...args],
        { stdio: "pipe" },
      )
    : execFileSync(`${BIN}/${command}`, args, { stdio: "pipe" });

/** How much the heaviest account has done: far past anybody today. */
const HEAVY = {
  past: 1_000,
  matches: 3_000,
  raids: 2_000,
  ledger: 10_000,
  others: 60_000,
};
const id = (n: number) =>
  `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const hero = id(1);
const plan = JSON.stringify(achievementPlan());
const refs = [...achievementPlan().medals, ...achievementPlan().gifts].map(
  (g) => g.ref,
);

async function main() {
  if (process.getuid?.() === 0) execFileSync("chown", ["postgres", DIR]);
  chmodSync(DIR, 0o700);
  asPostgres("initdb", "-D", `${DIR}/data`, "-U", "postgres", "--auth=trust");
  asPostgres(
    "pg_ctl",
    "-D",
    `${DIR}/data`,
    "-w",
    "-l",
    `${DIR}/log`,
    "-o",
    `-p ${PORT} -k ${DIR} -c listen_addresses=127.0.0.1 -c fsync=off`,
    "start",
  );
  // No step may hang: a slow one fails with its own text.
  const pool = new pg.Pool({
    statement_timeout: 20_000,
    host: "127.0.0.1",
    port: PORT,
    user: "postgres",
    max: 20,
  });
  try {
    await schema(pool);
    await seed(pool);
    await races(pool);
    await cost(pool);
  } finally {
    await pool.end();
    asPostgres("pg_ctl", "-D", `${DIR}/data`, "-m", "immediate", "stop");
    rmSync(DIR, { recursive: true, force: true });
  }
}

async function schema(pool: pg.Pool) {
  await pool.query(
    `create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key,raw_user_meta_data jsonb);create function auth.uid()returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth,public to anon,authenticated,service_role;grant execute on function auth.uid() to anon,authenticated,service_role;`,
  );
  const files = readdirSync("supabase/migrations")
    .filter((f) => f.endsWith(".sql"))
    .sort();
  for (const f of files)
    await pool.query(readFileSync(`supabase/migrations/${f}`, "utf8"));
  console.log(`${files.length} migrations ran`);
}

/** Made-up duels `from`..`to`: the hero wins the first `heavy` of them. */
const DUELS = `
  with duel as (
    select n, ('00000000-0000-4000-8000-' || lpad((case when n <= $3 then 1 else 2 + n % 199 end)::text, 12, '0')) w,
           ('00000000-0000-4000-8000-' || lpad((2 + (n * 7 + 1) % 199)::text, 12, '0')) l
      from generate_series($1::int, $2::int) n
  ), played as (
    insert into public.arena_matches(id, mode, arena, vs_bot, summary, played_at)
    select 'match-' || n, 'duel', 'classic', false, jsonb_build_object('rounds', '[0,0]'::jsonb, 'winnerTeam', 0,
      'players', jsonb_build_array(
        jsonb_build_object('account', w, 'team', 0), jsonb_build_object('account', l, 'team', 1))),
      timestamptz '2026-01-01' + n * interval '5 minutes'
      from duel where w <> l returning id, summary
  ) select id, summary from played`;
const PLAYERS = `
  insert into public.arena_match_players(match_id, player_id, character, team, won, dealt, kos, combos)
  select m.id, (p.v->>'account')::uuid, 'voltkit', (p.v->>'team')::int, p.v->>'team' = '0', 100, 2, 1
    from public.arena_matches m, jsonb_array_elements(m.summary->'players') p(v)
   where m.id = any($1)`;

async function seed(pool: pg.Pool) {
  await pool.query(
    `insert into auth.users select ('00000000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid,
       jsonb_build_object('display_name', 'Made up ' || n) from generate_series(1, 200) n`,
  );
  await pool.query(
    `insert into public.arena_profiles(id, display_name)
     select id, raw_user_meta_data->>'display_name' from auth.users on conflict do nothing`,
  );
  const c = await pool.connect();
  const duels = async (from: number, to: number, heavy: number) => {
    const { rows } = await c.query(DUELS, [from, to, heavy]);
    await c.query(PLAYERS, [rows.map((r) => r.id)]);
  };
  // The past, as the migration finds it: saved before anything counted it.
  await c.query("set session_replication_role = replica");
  await duels(1, HEAVY.past, HEAVY.past / 2);
  await c.query("set session_replication_role = origin");
  await c.query("delete from public.arena_counted_deeds");
  const t0 = performance.now();
  await c.query(
    readFileSync(
      "supabase/migrations/20270102180000_achievements_2_0.sql",
      "utf8",
    ),
  );
  console.log(
    `the migration again, counting ${HEAVY.past} past matches: ${((performance.now() - t0) / 1000).toFixed(1)} s`,
  );
  // The heaviest account plays on, each batch counted by the trigger.
  const first = HEAVY.past + 1;
  for (let n = first; n < first + HEAVY.matches; n += 50)
    await duels(n, n + 49, first + HEAVY.matches);
  // Everybody else's matches only fill the tables.
  await c.query("set session_replication_role = replica");
  await duels(first + HEAVY.matches, HEAVY.others, 0);
  await c.query(
    `insert into public.arena_raid_runs(id, boss, peril, trait, gilded, party_size, seconds, downs, revives, receipt, created_at, result, phase_reached, down_causes, day, feat)
     select ('10000000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid,
       (array['grumblecrag','tidewyrm','gloomshade','somnara','prismatail','emberwing','storm-twins'])[1 + n % 7],
       3, 'none', false, 1, 200, 0, 0, '{"players":[]}', now(), 'victory', 3, '{}', current_date, n % 5 = 0
     from generate_series(1, $1::int) n`,
    [HEAVY.raids],
  );
  await c.query(
    `insert into public.arena_raid_players(run_id, player_id, character, damage, revives, pillars, downs)
     select id, $1, 'voltkit', 1000, 1, 1, 0 from public.arena_raid_runs`,
    [hero],
  );
  await c.query(
    `insert into public.arena_coin_ledger(player_id, amount, reason, ref, day)
     select $1, 5, 'pvp', 'row-' || n, current_date - n % 365 from generate_series(1, $2::int) n`,
    [hero, HEAVY.ledger],
  );
  await c.query(
    `insert into public.arena_plaza_days(player_id, day, goal, orbs, paid)
     select $1, current_date - n, 1, 10, '{goal}' from generate_series(0, 364) n`,
    [hero],
  );
  c.release(true);
  await pool.query("analyze");
}

const claim = (pool: pg.Pool, who = hero, which: string[] | null = refs) =>
  pool
    .query("select public.arena_claim_achievements($1, $2, $3) v", [
      who,
      which,
      plan,
    ])
    .then(
      (r) =>
        r.rows[0].v as {
          coins: number;
          claims: { ref: string; outcome: string }[];
        },
    );

/** A new duel between two players, as the game server's two reports. */
async function play(pool: pg.Pool, match: string, a: string, b: string) {
  const summary = JSON.stringify({
    v: 1,
    mode: "duel",
    arena: "classic",
    bot: null,
    winnerTeam: 0,
    rounds: [0, 0],
    players: [a, b].map((account, team) => ({
      account,
      name: "x",
      character: "voltkit",
      team,
      dealt: 1,
      kos: 1,
      combos: 0,
    })),
  });
  for (const who of [a, b])
    await pool.query("select public.arena_report_match_for($1, $2, $3)", [
      who,
      match,
      summary,
    ]);
}

/** CLAIM ALL, the same refs one by one in both orders, and a single tap. */
const WAYS = [null, refs, [...refs].reverse(), refs.slice(0, 1)];

async function races(pool: pg.Pool) {
  const ledger = async () =>
    (
      await pool.query(
        `select count(*)::int n, coalesce(sum(amount), 0)::int coins from public.arena_coin_ledger
        where player_id = $1 and reason = 'achievement'`,
        [hero],
      )
    ).rows[0];
  // Twelve phones claim at the same moment.
  const answers = await Promise.all(
    Array.from({ length: 12 }, (_, i) =>
      claim(pool, hero, WAYS[i % WAYS.length]),
    ),
  );
  const paid = answers.flatMap((a) =>
    a.claims.filter((c) => c.outcome === "paid").map((c) => c.ref),
  );
  const coins = answers.reduce((sum, a) => sum + a.coins, 0);
  const kept = await ledger();
  const fair =
    new Set(paid).size === paid.length &&
    paid.length > 0 &&
    kept.coins === coins;
  console.log(
    `12 claims at once (claim all, lists in both orders, one ref): ${paid.length} refs paid, ${coins} coins, ledger ${kept.coins}: ${fair ? "once each" : "WRONG"}`,
  );
  if (!fair) process.exitCode = 1;
  await evening(pool);
  await pileUp(pool);
  await opening(pool);
}

const counting = (pool: pg.Pool, on: boolean) =>
  pool.query(
    `alter table public.arena_match_players ${on ? "enable" : "disable"} trigger arena_achievements_after_match`,
  );
const matchesOf = async (pool: pg.Pool, who: string[]) =>
  (
    await pool.query(
      "select coalesce(sum(value), 0)::int v from public.arena_player_counters where player_id = any($1) and name = 'matches'",
      [who],
    )
  ).rows[0].v as number;

/** A busy evening: 30 pairs each play three matches in a row, while everybody claims. Nothing may fail or go missing. */
async function evening(pool: pg.Pool) {
  const pairs = Array.from({ length: 30 }, (_, i) => [
    id(100 + 2 * i),
    id(101 + 2 * i),
  ]);
  const before = await matchesOf(pool, pairs.flat());
  const done = await Promise.allSettled([
    ...pairs.map(async (pair, i) => {
      for (let n = 0; n < 3; n++)
        await Promise.all([
          play(pool, `evening-${i}-${n}`, pair[n % 2], pair[1 - (n % 2)]),
          pool.query("select public.arena_count_deeds($1)", [
            JSON.stringify({
              id: `match:evening-${i}-${n}`,
              players: [...pair]
                .reverse()
                .map((accountId) => ({ accountId, add: { skills: 9 } })),
            }),
          ]),
        ]);
    }),
    ...pairs.flat().map((who) => claim(pool, who)),
  ]);
  const failed = done.filter((d) => d.status === "rejected");
  const counted = (await matchesOf(pool, pairs.flat())) - before;
  console.log(
    `90 matches by 30 pairs while 60 players claim: ${failed.length} failed, ${counted} of 180 counted`,
  );
  for (const f of failed.slice(0, 3)) console.log(" ", f.reason.message);
  if (failed.length || counted !== 180) process.exitCode = 1;
}

/** The worst case for locks: the same two people in 12 matches saved at the
 * same moment, in both orders. */
async function pileUp(pool: pg.Pool) {
  const pair = [id(2), id(3)];
  const before = await matchesOf(pool, pair);
  const done = await Promise.allSettled(
    Array.from({ length: 12 }, (_, i) =>
      play(pool, `pile-up-${i}`, pair[i % 2], pair[1 - (i % 2)]),
    ),
  );
  const failed = done.filter((d) => d.status === "rejected");
  const counted = (await matchesOf(pool, pair)) - before;
  console.log(
    `12 matches of the same two people at once: ${failed.length} failed, ${counted} of 24 counted`,
  );
  for (const f of failed.slice(0, 3)) console.log(" ", f.reason.message);
  if (failed.length || counted !== 24) process.exitCode = 1;
}

/** An item's art lands (its row, then arena_achievement_open_item, in one
 * transaction) while 200 claims that give it come in: nobody misses it. */
async function opening(pool: pg.Pool) {
  const item = "race-frame";
  const gift = JSON.stringify({
    metrics: { matches: { name: "matches" } },
    medals: [],
    gifts: [
      {
        ref: "race:1",
        coins: 0,
        titles: [],
        items: [item],
        medals: 0,
        cards: [],
      },
    ],
  });
  const players = Array.from({ length: 200 }, (_, i) => id(1 + i));
  // Its own connection first, or it would wait behind every claim.
  const c = await pool.connect();
  let landed = 0;
  const claimed = Promise.allSettled(
    players.map((who) =>
      pool
        .query("select public.arena_claim_achievements($1, null, $2) v", [
          who,
          gift,
        ])
        .finally(() => landed++),
    ),
  );
  while (landed < 60) await new Promise((r) => setTimeout(r, 1));
  await c.query("begin");
  await c.query(
    `insert into public.arena_shop_items(id, kind, slot, name, rarity, price, active)
     values ($1, 'look', 'frame', 'Race', 'rare', 0, false)`,
    [item],
  );
  const owed = (
    await c.query("select public.arena_achievement_open_item($1) n", [item])
  ).rows[0].n as number;
  await c.query("commit");
  c.release();
  const failed = (await claimed).filter((d) => d.status === "rejected");
  const own = (
    await pool.query(
      "select count(*)::int n from public.arena_owned_items where item_id = $1",
      [item],
    )
  ).rows[0].n as number;
  console.log(
    `an item opens during 200 claims: ${failed.length} failed, ${owed} were owed it, ${own} of 200 have it`,
  );
  if (failed.length || own !== 200) process.exitCode = 1;
}

async function cost(pool: pg.Pool) {
  const time = async (
    what: string,
    run: (i: number) => Promise<unknown>,
    times = 15,
  ) => {
    const took: number[] = [];
    for (let i = 0; i < times; i++) {
      const t0 = performance.now();
      await run(i);
      took.push(performance.now() - t0);
    }
    took.sort((a, b) => a - b);
    console.log(
      `${what}: ${took[times >> 1].toFixed(1)} ms, slowest ${took[times - 1].toFixed(1)} ms`,
    );
  };
  console.log(
    `catalogue sent with each call: ${(plan.length / 1024).toFixed(1)} KB, ${refs.length} refs`,
  );
  const open = (who: string) => () =>
    pool.query("select public.arena_achievements($1, $2)", [who, plan]);
  await time(
    `the tab, heaviest account (${HEAVY.matches} matches, ${HEAVY.raids} raids)`,
    open(hero),
  );
  await time("the tab, an account with matches only", open(id(50)));
  await time("a claim of everything, heaviest account", () => claim(pool));
  await time("a match saved, counting included", (i) =>
    play(pool, `cost-match-${i}`, hero, id(60)),
  );
  await counting(pool, false);
  await time("a match saved, without counting", (i) =>
    play(pool, `bare-match-${i}`, hero, id(60)),
  );
}

await main();
