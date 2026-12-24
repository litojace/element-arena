import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  PARTY_WIN,
  PARTY_WIN_OUTCOMES,
  PARTY_WIN_REWARDS,
  partyRewardDone,
  type PartyProgress,
  type PartyWinAward,
} from "../../packages/shared/src/party-wins";
import { RAID_BOSSES } from "../../packages/shared/src/raid";

// Wins with a friend (migration 20261223150000): who is paid and why, once a
// day, what the wins unlock, and the wins from before it.
const MIGRATION = "20261223150000_party_wins.sql";
const migration = (f: string) => readFile(`supabase/migrations/${f}`, "utf8");
const id = (n: number) =>
  `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const run = (n: number) =>
  `20000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
/** Ana, Bo and Cy are friends of each other; Dee is nobody's; Gus is Ana's guest friend. */
const [ana, bo, cy, dee, gus] = [1, 2, 3, 4, 5].map(id);
/** Old friends with raids from before the migration; Oz plays beside Pia. */
const [pia, quin, oz] = [6, 7, 8].map(id);

let db: PGlite;
const sql = async <T>(text: string, args: unknown[] = []) => {
  await db.exec("reset role");
  return (await db.query<T>(text, args)).rows;
};
const as = (who: string) =>
  db.exec(
    `reset role;select set_config('request.jwt.claim.sub','${who}',false);set role authenticated;`,
  );
type Answer = Record<string, PartyWinAward>;
/** Save a win as the game server does; who sat out is marked. */
const win = async (
  n: number,
  players: string[],
  what: object = { kind: "raid", boss: "grumblecrag" },
  satOut: string[] = [],
): Promise<Answer> => {
  await db.exec("reset role;set role service_role");
  const r = await db.query<{
    v: { players: (PartyWinAward & { accountId: string })[] };
  }>("select public.arena_record_party_win($1::jsonb) as v", [
    JSON.stringify({
      runId: run(n),
      ...what,
      players: players.map((accountId) => ({
        accountId,
        tookPart: !satOut.includes(accountId),
      })),
    }),
  ]);
  return Object.fromEntries(
    r.rows[0].v.players.map(({ accountId, ...award }) => [accountId, award]),
  );
};
const balance = async (who: string) =>
  (
    await sql<{ balance: number }>(
      "select balance from public.arena_wallets where player_id=$1",
      [who],
    )
  )[0]?.balance ?? 0;
const state = async (who: string) => {
  await as(who);
  return (
    await db.query<{ v: PartyProgress }>(
      "select public.arena_party_state() as v",
    )
  ).rows[0].v;
};
const titles = async (who: string) =>
  (
    await sql<{ name: string }>(
      `select t.name from public.arena_player_titles p
         join public.arena_titles t on t.id = p.title_id where p.player_id=$1`,
      [who],
    )
  ).map((r) => r.name);
/** As if today's wins had happened `days` ago, so today is new again. */
const daysPass = (days: number) =>
  db.exec(`reset role;
    update public.arena_party_wins set day = day - ${days};
    update public.arena_coin_ledger set day = day - ${days},
      ref = 'moved:' || (ref::date - ${days})::text where reason = 'party-win';
    update public.arena_coin_ledger set ref = replace(ref, 'moved:', '')
     where reason = 'party-win';`);
const befriend = (a: string, b: string) =>
  sql(
    "insert into public.arena_friendships(a,b) values(least($1::uuid,$2::uuid),greatest($1::uuid,$2::uuid))",
    [a, b],
  );

beforeAll(async () => {
  db = new PGlite();
  await db.exec(
    `create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key,raw_user_meta_data jsonb);create function auth.uid()returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth,public to anon,authenticated,service_role;grant execute on function auth.uid() to anon,authenticated,service_role;`,
  );
  const files = (await readdir("supabase/migrations"))
    .filter((f) => f.endsWith(".sql"))
    .sort();
  for (const f of files.filter((f) => f < MIGRATION))
    await db.exec(await migration(f));
  for (const who of [ana, bo, cy, dee, gus, pia, quin, oz]) {
    await sql("insert into auth.users values($1,$2)", [
      who,
      { display_name: `P${who.slice(-2)}` },
    ]);
    await as(who);
    await db.query("select public.arena_me()");
  }
  await sql("update public.arena_profiles set guest=true where id=$1", [gus]);
  for (const [a, b] of [
    [ana, bo],
    [ana, cy],
    [bo, cy],
    [ana, gus],
    [pia, quin],
  ])
    await befriend(a, b);
  // Before the migration: Pia and Quin won twice and lost once; then Pia won
  // beside Oz, who is no friend, and Quin won one where Pia only stood by.
  const raid = async (
    n: number,
    day: string,
    result: string,
    damage: Record<string, number>,
    boss = "tidewyrm",
  ) => {
    await sql(
      `insert into public.arena_raid_runs(id,boss,peril,trait,gilded,party_size,seconds,downs,revives,receipt,created_at,result)
       values($1,$2,3,'x',false,2,100,0,0,$3,$4,$5)`,
      [
        run(n),
        boss,
        {
          players: Object.entries(damage).map(([accountId, d]) => ({
            accountId,
            damage: d,
            revives: 0,
          })),
        },
        `${day}T20:00:00Z`,
        result,
      ],
    );
    for (const who of Object.keys(damage))
      await sql(
        "insert into public.arena_raid_players values($1,$2,'voltkit')",
        [run(n), who],
      );
  };
  await raid(901, "2026-11-01", "victory", { [pia]: 500, [quin]: 500 });
  await raid(
    902,
    "2026-11-02",
    "victory",
    { [pia]: 700, [quin]: 300 },
    "somnara",
  );
  await raid(903, "2026-11-03", "defeat", { [pia]: 500, [quin]: 500 });
  await raid(904, "2026-11-04", "victory", { [pia]: 500, [oz]: 500 });
  await raid(905, "2026-11-05", "victory", { [pia]: 10, [quin]: 990 });
  for (const f of files.filter((f) => f >= MIGRATION))
    await db.exec(await migration(f));
  // Safe to run again.
  await db.exec(await migration(MIGRATION));
}, 120000);
afterAll(async () => db.close());

describe("the wins from before", () => {
  it("count towards titles and days, between friends who both played, with no coins", async () => {
    expect(await state(quin)).toEqual({
      wonToday: false,
      days: 2,
      bosses: ["somnara", "tidewyrm"],
      floor: 0,
      friends: 1,
    });
    expect(await titles(quin)).toEqual(["Better Together"]);
    expect(await balance(quin)).toBe(0);
    expect(await titles(oz)).toEqual([]);
  });
});

describe("the first win of the day with a friend", () => {
  it("pays both friends 60 coins and their first title, once", async () => {
    const first = await win(1, [ana, bo]);
    const paid = {
      outcome: "paid",
      coins: PARTY_WIN.coins,
      titles: ["Better Together"],
      items: [],
    };
    expect(first).toEqual({ [ana]: paid, [bo]: paid });
    expect(await balance(ana)).toBe(60);
    // The same receipt again (a retry), and another win the same day.
    const none = { outcome: "already", coins: 0, titles: [], items: [] };
    expect(await win(1, [ana, bo])).toEqual({ [ana]: none, [bo]: none });
    expect(await win(2, [ana, bo])).toEqual({ [ana]: none, [bo]: none });
    expect(await balance(ana)).toBe(60);
    expect(await state(ana)).toMatchObject({ wonToday: true, days: 1 });
  });
  it("pays again the next day", async () => {
    await daysPass(1);
    expect(await state(ana)).toMatchObject({ wonToday: false, days: 1 });
    expect((await win(3, [ana, bo]))[ana].outcome).toBe("paid");
    expect(await balance(ana)).toBe(120);
    expect(await state(ana)).toMatchObject({ wonToday: true, days: 2 });
  });
  it("says why nothing was paid, and pays nothing", async () => {
    await daysPass(1);
    const outcomes = async (...args: Parameters<typeof win>) =>
      Object.fromEntries(
        Object.entries(await win(...args)).map(([who, a]) => [who, a.outcome]),
      );
    const raid = { kind: "raid", boss: "grumblecrag" };
    expect(await outcomes(10, [ana, dee])).toEqual({
      [ana]: "no-friend",
      [dee]: "no-friend",
    });
    expect(await outcomes(11, [ana, gus])).toEqual({
      [ana]: "friend-guest",
      [gus]: "guest",
    });
    expect(await outcomes(12, [ana, bo], raid, [bo])).toEqual({
      [ana]: "friend-sat-out",
      [bo]: "sat-out",
    });
    expect(await balance(ana)).toBe(120);
    expect(await state(ana)).toMatchObject({ wonToday: false, days: 2 });
  });
  it("leaves a suspended account out, as a player and as a friend", async () => {
    await sql("update public.arena_profiles set suspended=true where id=$1", [
      bo,
    ]);
    const answer = await win(13, [ana, bo]);
    await sql("update public.arena_profiles set suspended=false where id=$1", [
      bo,
    ]);
    expect(Object.keys(answer)).toEqual([ana]);
    expect(answer[ana].outcome).toBe("no-friend");
  });
  it("skips an account deleted mid-fight and pays the friends who stay", async () => {
    await daysPass(1);
    const deleted = "99999999-0000-4000-8000-000000000099";
    const answer = await win(14, [ana, bo, deleted]);
    expect(Object.keys(answer).sort()).toEqual([ana, bo].sort());
    expect(answer[ana].outcome).toBe("paid");
    expect(answer[bo].outcome).toBe("paid");
  });
  it("holds everyone's account until the win is saved", async () => {
    // Ana and Dee are no friends, so nothing else locks their profiles.
    await db.exec("reset role;begin");
    try {
      await db.query("select public.arena_record_party_win($1::jsonb)", [
        JSON.stringify({
          runId: "15151515-0000-4000-8000-000000000015",
          kind: "raid",
          boss: "tidewyrm",
          players: [ana, dee].map((accountId) => ({
            accountId,
            tookPart: true,
          })),
        }),
      ]);
      const held = await db.query(
        `select id from public.arena_profiles
          where xmax = pg_current_xact_id()::xid order by id`,
      );
      expect(held.rows).toEqual([ana, dee].sort().map((id) => ({ id })));
    } finally {
      await db.exec("rollback");
    }
  });
  it("gives every outcome a name the client knows", async () => {
    const source = await migration(MIGRATION);
    for (const o of PARTY_WIN_OUTCOMES) expect(source).toContain(`'${o}'`);
  });
});

describe("what only winning with friends gives", () => {
  it("comes exactly when its progress is reached (PARTY_WIN_REWARDS)", async () => {
    const [a, b, c] = [21, 22, 23].map(id);
    for (const who of [a, b, c]) {
      await sql("insert into auth.users values($1,$2)", [
        who,
        { display_name: "X" },
      ]);
      await as(who);
      await db.query("select public.arena_me()");
    }
    await befriend(a, b);
    await befriend(a, c);
    const owned = new Set<string>();
    const check = async (award: PartyWinAward) => {
      const p = await state(a);
      for (const got of [...award.titles, ...award.items]) {
        expect(owned.has(got), `${got} given twice`).toBe(false);
        owned.add(got);
      }
      expect([...owned].sort()).toEqual(
        PARTY_WIN_REWARDS.filter((r) => partyRewardDone(r, p) >= r.need.count)
          .map((r) => (r.kind === "title" ? r.name : r.id))
          .sort(),
      );
    };
    let n = 100;
    const bosses = Object.keys(RAID_BOSSES);
    for (let day = 1; day <= 30; day++) {
      const what =
        day <= bosses.length
          ? { kind: "raid", boss: bosses[day - 1] }
          : { kind: "spire", floor: day - bosses.length };
      await check((await win(n++, day === 5 ? [a, b, c] : [a, b], what))[a]);
      await daysPass(1);
    }
    expect(owned.size).toBe(PARTY_WIN_REWARDS.length);
    // Never sold.
    expect(
      await sql(
        "select id from public.arena_shop_items where id in ('besties-frame','high-five-finale') and (active or price > 0)",
      ),
    ).toEqual([]);
  });
  it("counts a climb once, by its highest floor", async () => {
    await daysPass(1);
    const before = await state(cy);
    for (const floor of [1, 2, 3])
      await win(300, [ana, cy], { kind: "spire", floor });
    await win(300, [ana, cy], { kind: "spire", floor: 2 });
    expect(await state(cy)).toMatchObject({ days: before.days + 1, floor: 3 });
  });
});

describe("who may call it", () => {
  it("only the game server records; a player reads only their own", async () => {
    await as(ana);
    await expect(
      db.query("select public.arena_record_party_win('{}'::jsonb)"),
    ).rejects.toThrow(/permission denied/);
    await expect(
      db.query("select * from public.arena_party_wins"),
    ).rejects.toThrow(/permission denied/);
    await expect(
      db.query("select public.arena_party_progress_of($1)", [bo]),
    ).rejects.toThrow(/permission denied/);
  });
  it("refuses a receipt that isn't a party's win", async () => {
    await expect(win(400, [ana])).rejects.toThrow(/invalid party/);
    await expect(win(401, [ana, bo], { kind: "duel" })).rejects.toThrow(
      /invalid run or kind/,
    );
    await expect(win(402, [ana, bo], { kind: "spire" })).rejects.toThrow(
      /invalid boss or floor/,
    );
  });
});
