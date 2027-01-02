/**
 * What the heaviest board costs, on a made-up crowd in memory (PGlite, the
 * tests' database): reading the match history each time, against reading the
 * achievements' counters. Real numbers of ours are far smaller.
 *
 *   npx tsx scripts/ranking-drafts/board-cost.ts [players] [matches]
 */
import { PGlite } from "@electric-sql/pglite";

const PLAYERS = Number(process.argv[2] ?? 2000),
  MATCHES = Number(process.argv[3] ?? 100_000),
  ROUNDS = 15;
const db = new PGlite();
await db.exec(`
create table p(id uuid primary key, name text, avatar text, title text, guest boolean, suspended boolean);
create table m(id bigint primary key, played_at timestamptz, vs_bot boolean);
create table mp(match_id bigint, player_id uuid, character text, team int, won boolean, primary key(match_id, player_id));
create table counters(player_id uuid, name text, value bigint, day date, primary key(player_id, name));
insert into p select gen_random_uuid(), 'player ' || i, 'ea-avatar-001', 'Spark', i % 3 = 0, i % 200 = 1 from generate_series(1, ${PLAYERS}) i;
create temp table n as select id, row_number() over () as i from p;
create unique index on n(i);
insert into m select i, now() - random() * interval '300 days', i % 2 = 0 from generate_series(1, ${MATCHES}) i;
insert into mp select m.id, n.id, 'c' || (1 + floor(random() * 18))::int, t, random() < .5
  from m cross join generate_series(0, 1) t join n on n.i = 1 + (m.id * 7919 + t * 104729) % ${PLAYERS};
create index on mp(player_id);
insert into counters select player_id, 'pvp-wins-as:' || character, count(*) filter (where won), current_date from mp join m on m.id = match_id where not vs_bot group by 1, 2;
insert into counters select id, 'other-' || k, floor(random() * 500), current_date from p cross join generate_series(1, 60) k;
analyze;`);
const me = (
  await db.query<{ id: string }>(
    "select id from p where not guest and not suspended limit 1",
  )
).rows[0].id;

/** The board of one champion: ten on top, and the rows round `me`. */
const board = (counts: string) => `
with c as (${counts}),
 r as (select c.player_id, c.n, rank() over (order by c.n desc) as place, row_number() over (order by c.n desc, c.player_id) as line, count(*) over () as players
   from c join p on p.id = c.player_id where c.n > 0 and not p.guest and not p.suspended),
 mine as (select line from r where player_id = '${me}')
select r.place, r.n, r.players, p.name, p.avatar, p.title from r join p on p.id = r.player_id
 where r.line <= 10 or r.line between (select line from mine) - 2 and (select line from mine) + 2 order by r.line`;
const fromHistory = board(
  `select mp.player_id, count(*) as n from mp join m on m.id = mp.match_id where mp.character = 'c3' and mp.won and not m.vs_bot group by 1`,
);
const fromCounters = board(
  `select player_id, value as n from counters where name = 'pvp-wins-as:c3'`,
);
async function time(label: string, sql: string) {
  const ms: number[] = [];
  let bytes = 0;
  for (let i = 0; i < ROUNDS; i++) {
    const t = performance.now();
    const { rows } = await db.query(sql);
    ms.push(performance.now() - t);
    bytes = JSON.stringify(rows).length;
  }
  ms.sort((a, b) => a - b);
  console.log(
    `${label}: median ${ms[ROUNDS >> 1].toFixed(1)} ms, slowest ${ms.at(-1)!.toFixed(1)} ms, ${bytes} bytes`,
  );
}
const count = async (table: string) =>
  (await db.query<{ n: number }>(`select count(*)::int as n from ${table}`))
    .rows[0].n;
console.log(
  `${await count("p")} players, ${await count("m")} matches, ${await count("counters")} counters`,
);
await time("from the match history", fromHistory);
await time("from the counters, no index", fromCounters);
await db.exec(
  "create index counters_board on counters(name, value desc); analyze counters",
);
await time("from the counters, with (name, value desc)", fromCounters);
await db.close();
