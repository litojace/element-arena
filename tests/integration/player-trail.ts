import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import type { ChatLine } from "../../packages/shared/src/chat";
import type { MatchSummary } from "../../packages/shared/src/accounts";
import { reportContext } from "../../apps/server/src/chat-moderation";

// A database with every migration, and players who leave a trail in every
// record other players keep: what delete-my-account.test.ts deletes.

export interface Player {
  id: string;
  name: string;
}
/** The shared records `leaveTrail` made (all but `waiting` are complete). */
export interface Trail {
  matches: string[];
  /** A match only the witness has reported: it waits for the other report. */
  waiting: string;
  raid: string;
  climb: string;
  /** A climb the player left before its first cleared floor: only the
   *  blessings they had picked name them. */
  climbLeft: string;
}

export async function openDatabase() {
  const db = new PGlite();
  await db.exec(
    `create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key,raw_user_meta_data jsonb);create function auth.uid()returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth,public to anon,authenticated,service_role;grant execute on function auth.uid() to anon,authenticated,service_role;`,
  );
  for (const f of (await readdir("supabase/migrations"))
    .filter((f) => f.endsWith(".sql"))
    .sort())
    await db.exec(await readFile("supabase/migrations/" + f, "utf8"));
  await db.exec("reset role");
  return db;
}
/** The next queries run as this signed-in player. */
export const as = (db: PGlite, id: string) =>
  db.exec(
    `reset role;select set_config('request.jwt.claim.sub','${id}',false);set role authenticated;`,
  );
/** One call as the game server (the service role). */
export async function asServer(db: PGlite, sql: string, args: unknown[]) {
  await db.exec("reset role;set role service_role");
  await db.query(sql, args);
  await db.exec("reset role");
}
export async function signUp(db: PGlite, { id, name }: Player) {
  await db.exec("reset role");
  await db.query("insert into auth.users values($1,$2)", [
    id,
    { display_name: name },
  ]);
  await as(db, id);
  await db.query("select public.arena_me()");
  await db.exec("reset role");
}

/** A match the first player won: a duel, or free-for-all for three or more. */
export const matchSummary = (players: Player[]): MatchSummary => ({
  v: 1,
  mode: players.length > 2 ? "ffa" : "duel",
  arena: "classic",
  bot: null,
  winnerTeam: 0,
  rounds: [0, 0, 0],
  players: players.map((p, team) => ({
    account: p.id,
    name: p.name,
    character: team ? "tidefin" : "voltkit",
    team,
    dealt: team ? 400 : 900,
    kos: team ? 0 : 3,
    combos: 0,
  })),
});
const chatLine = (from: Player, text: string, id: number): ChatLine => ({
  id,
  channel: "room",
  from,
  text,
  at: Date.UTC(2026, 11, 22, 3, 4, 5),
});
/** A climb's receipt for one cleared floor, as saveSpireFloors writes it. */
export const spireFloor = (climb: string, floor: number, party: Player[]) => ({
  runId: climb,
  season: 0,
  floor,
  startFloor: 1,
  partySize: party.length,
  seconds: 40 * floor,
  blessings: Object.fromEntries(party.map((p) => [p.id, { keen: 1 }])),
  players: party.map((p) => ({ accountId: p.id, character: "terradon" })),
});
export const saveSpireFloor = (
  db: PGlite,
  floor: ReturnType<typeof spireFloor>,
) =>
  asServer(db, "select public.arena_record_spire_floor($1::jsonb)", [
    JSON.stringify(floor),
  ]);

/**
 * `player` befriends, reports, fights, raids and climbs with `witness`, who
 * keeps the matches, the raid, the climb, a Weekend Cup seat and the coins
 * for beating a rival. `n` keeps two trails' record ids apart.
 */
export async function leaveTrail(
  db: PGlite,
  player: Player,
  witness: Player,
  n: number,
): Promise<Trail> {
  const trail: Trail = {
    matches: [1, 2, 3].map((i) => `trail-${n}-match-${i}`),
    waiting: `trail-${n}-waiting`,
    raid: `10000000-0000-4000-8000-00000000000${n}`,
    climb: `20000000-0000-4000-8000-00000000000${n}`,
    climbLeft: `20000000-0000-4000-8000-00000000001${n}`,
  };
  await as(db, player.id);
  await db.query("select public.arena_friend_request(null,$1)", [witness.id]);
  await as(db, witness.id);
  await db.query("select public.arena_friend_respond($1,true)", [player.id]);
  await as(db, player.id);
  await db.query("select public.arena_save_fighter('voltkit')");
  await db.query(
    "select public.arena_submit_report('player','A rude line',$1)",
    [
      reportContext("room:ABCD", witness, [
        chatLine(player, "good luck", 1),
        chatLine(witness, "something rude", 2),
      ]),
    ],
  );
  // Three wins over the witness: `player` is now the witness's rival.
  const report = (by: Player, match: string) =>
    asServer(db, "select public.arena_report_match_for($1,$2,$3::jsonb)", [
      by.id,
      match,
      JSON.stringify(matchSummary([player, witness])),
    ]);
  for (const match of trail.matches)
    for (const by of [player, witness]) await report(by, match);
  await report(witness, trail.waiting);
  // The witness wins one back, in a Weekend Cup's Golden Hour.
  await db.query(
    "insert into public.arena_player_xp(player_id, xp) values ($1, public.arena_level_threshold(8)) on conflict (player_id) do update set xp = excluded.xp",
    [witness.id],
  );
  const receipt = JSON.stringify({
    id: `match:trail-${n}`,
    kind: "match",
    day: "2026-12-05",
    players: [witness, player].map((p, i) => ({
      accountId: p.id,
      character: "voltkit",
      won: i === 0,
      vsPeople: true,
      mode: "duel",
      activeSeconds: 100,
      participated: true,
      abandoned: false,
    })),
  });
  await db.query("select public.arena_rival_step($1::jsonb)", [receipt]);
  await db.query("select public.arena_cup_step($1::jsonb, $2::timestamptz)", [
    receipt,
    "2026-12-06T03:00:00Z", // Saturday 7 PM Pacific
  ]);
  await asServer(db, "select public.arena_record_raid($1::jsonb)", [
    JSON.stringify({
      id: trail.raid,
      boss: "grumblecrag",
      peril: 1,
      trait: "ancient",
      gilded: false,
      partySize: 2,
      seconds: 300,
      downs: 0,
      revives: 0,
      players: [
        { accountId: player.id, character: "voltkit" },
        { accountId: witness.id, character: "tidefin" },
      ],
    }),
  ]);
  const both = spireFloor(trail.climb, 2, [player, witness]);
  await saveSpireFloor(db, both);
  await saveSpireFloor(db, {
    ...both,
    runId: trail.climbLeft,
    players: both.players.slice(1),
  });
  return trail;
}
