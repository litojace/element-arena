import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import { afterAll, beforeAll, expect, it } from "vitest";
import { AVATARS, RETIRED_AVATARS } from "../../packages/shared/src/avatars";
import type { CharacterId } from "../../packages/shared/src/index";
import {
  STORY_CHAPTERS,
  storyChapter,
} from "../../packages/shared/src/story/catalog";
import { friendPayoutsDue } from "../../packages/shared/src/story/friendship";
import {
  NO_STORY_PROGRESS,
  progressWith,
} from "../../packages/shared/src/story/progress";
import { storyStageReceipt } from "../../packages/shared/src/story/rewards";

// Player avatars (migration 20261119100000): a player sets their own avatar
// from the library, reads it back, and their friends see it.
let db: PGlite;
const ana = "00000000-0000-4000-8000-0000000022a1";
const ben = "00000000-0000-4000-8000-0000000022a2";
async function as(id: string) {
  await db.exec(
    `reset role;select set_config('request.jwt.claim.sub','${id}',false);set role authenticated;`,
  );
}

beforeAll(async () => {
  db = new PGlite();
  await db.exec(
    `create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key,raw_user_meta_data jsonb);create function auth.uid()returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth,public to anon,authenticated,service_role;grant execute on function auth.uid() to anon,authenticated,service_role;`,
  );
  for (const f of (await readdir("supabase/migrations"))
    .filter((f) => f.endsWith(".sql"))
    .sort())
    await db.exec(await readFile("supabase/migrations/" + f, "utf8"));
  await db.exec(
    `reset role;insert into auth.users values('${ana}','{"display_name":"Ana"}'),('${ben}','{"display_name":"Ben"}')`,
  );
  for (const id of [ana, ben]) {
    await as(id);
    await db.query("select public.arena_me()");
  }
  await db.exec(
    `reset role;insert into public.arena_friendships(a,b) values('${ana}','${ben}')`,
  );
}, 120000);
afterAll(async () => db.close());

const mine = async () =>
  (await db.query<{ v: string | null }>("select public.arena_my_avatar() v"))
    .rows[0].v;

it("starts with no avatar; a player sets and reads their own", async () => {
  await as(ana);
  expect(await mine()).toBeNull();
  await db.query("select public.arena_set_avatar('ea-avatar-027')");
  expect(await mine()).toBe("ea-avatar-027");
  await as(ben);
  expect(await mine()).toBeNull();
});

it("takes only library avatars (the same ids as avatars.ts)", async () => {
  // 52 first (20261119100000; retired, but apps 1.x still save them), the
  // second batch's 25 since 20261119160000: everyone's. The friends' 18 have
  // their own tests below.
  const free = [
    ...RETIRED_AVATARS.keys(),
    ...AVATARS.filter((a) => !a.friendOf).map((a) => a.id),
  ];
  expect(free).toHaveLength(77);
  await as(ana);
  for (const id of free)
    await db.query("select public.arena_set_avatar($1)", [id]);
  for (const bad of ["ea-avatar-096", "ea-avatar-000", "x", "", null])
    await expect(
      db.query("select public.arena_set_avatar($1)", [bad]),
    ).rejects.toThrow();
  await db.query("select public.arena_set_avatar('ea-avatar-012')");
});

it("shows a friend's avatar in the friends list", async () => {
  await as(ana);
  await db.query("select public.arena_set_avatar('ea-avatar-040')");
  await as(ben);
  const list = (
    await db.query<{
      v: { friends: { name: string; avatar: string | null }[] };
    }>("select public.arena_friends() v")
  ).rows[0].v;
  expect(list.friends.find((f) => f.name === "Ana")?.avatar).toBe(
    "ea-avatar-040",
  );
});

it("keeps the writes to the player's own row", async () => {
  await as(ben);
  await expect(
    db.query("update public.arena_profiles set avatar='ea-avatar-002'"),
  ).rejects.toThrow();
  await db.exec("reset role");
  const r = await db.query<{ avatar: string | null }>(
    "select avatar from public.arena_profiles where id=$1",
    [ana],
  );
  expect(r.rows[0].avatar).toBe("ea-avatar-040");
});

// The friends' portraits (migration 20261228110000): refused until the game
// server has saved that champion's second heart, whoever asks.
const c1 = storyChapter("c1")!;
const hero: CharacterId = "wombolder";
const deed = (n: 1 | 2) =>
  c1.friends.find((f) => f.champion === hero && f.deed === n)!.stage;
const portraitOf = (champion: CharacterId) =>
  AVATARS.find((a) => a.friendOf === champion)!.id;
const wear = async (id: string) =>
  (await db.query<{ v: string }>("select public.arena_set_avatar($1) v", [id]))
    .rows[0].v;
const REFUSED = "Win two hearts from this champion in the story first.";

/** The game server saves these wins of `player`'s, one after the other. */
async function win(player: string, ...stages: string[]) {
  let progress = NO_STORY_PROGRESS;
  await db.exec("reset role;set role service_role");
  for (const stageId of stages) {
    const won = { stageId, stars: 1, champion: "voltkit" as CharacterId };
    const receipt = {
      ...storyStageReceipt(c1, {
        ...won,
        accountId: player,
        seconds: 75,
        encore: false,
      }),
      friends: friendPayoutsDue(progressWith(progress, won), STORY_CHAPTERS),
    };
    progress = progressWith(progress, won);
    await db.query("select public.arena_story_record_stage($1::jsonb)", [
      JSON.stringify(receipt),
    ]);
  }
}

it("refuses every friend's portrait to a player with no hearts", async () => {
  await as(ben);
  for (const a of AVATARS.filter((a) => a.friendOf))
    await expect(wear(a.id)).rejects.toThrow(REFUSED);
  expect(await mine()).toBeNull();
});

it("refuses it with one heart, and takes it with two, from that champion only", async () => {
  await win(ben, deed(1));
  await as(ben);
  await expect(wear(portraitOf(hero))).rejects.toThrow(REFUSED);
  await win(ben, deed(1), deed(2));
  await as(ben);
  expect(await wear(portraitOf(hero))).toBe(portraitOf(hero));
  expect(await mine()).toBe(portraitOf(hero));
  // Not another champion's, and not another player.
  await expect(wear(portraitOf("voltkit"))).rejects.toThrow(REFUSED);
  await as(ana);
  await expect(wear(portraitOf(hero))).rejects.toThrow(REFUSED);
});

it("a player can't write the heart that opens it", async () => {
  await as(ana);
  await expect(
    db.query(
      `insert into public.arena_story_claims(player_id, ref, paid) values ('${ana}', 'friend:${hero}:2', '{}')`,
    ),
  ).rejects.toThrow(/permission denied/);
});

it("asks for the same champion as avatars.ts, portrait by portrait", async () => {
  await db.exec("reset role");
  for (const { id, friendOf } of AVATARS) {
    const { rows } = await db.query<{ v: string | null }>(
      "select public.arena_avatar_friend($1) v",
      [id],
    );
    expect(rows[0].v, id).toBe(friendOf ?? null);
  }
});

it("has one road to a library avatar for a player: arena_set_avatar", async () => {
  // Asked of the finished database, so a later migration's function that
  // writes an avatar has to be weighed here too.
  await db.exec("reset role");
  const { rows } = await db.query<{ name: string; player: boolean }>(
    `select p.proname as name,
       has_function_privilege('authenticated', p.oid, 'execute')
         or has_function_privilege('anon', p.oid, 'execute') as player
     from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public'
       and p.prosrc ~* '(update|insert\\s+into)\\s+(public\\.)?arena_profiles'
       and p.prosrc ~* '\\mavatar\\s*=|arena_profiles\\s*\\([^)]*\\mavatar\\M'
     order by p.proname`,
  );
  expect(rows).toEqual([
    // An admin takes a picture away: the avatar goes back to none.
    { name: "arena_admin_avatar_photo", player: true },
    // The game server's, and only ever "photo:<id>".
    { name: "arena_save_avatar_photo", player: false },
    { name: "arena_set_avatar", player: true },
  ]);
});

it("refuses a portrait written straight to the profile, or taken as a new one", async () => {
  for (const player of [ana, ben]) {
    await as(player);
    for (const road of [
      `update public.arena_profiles set avatar='${portraitOf(hero)}' where id='${player}'`,
      `insert into public.arena_profiles(id, avatar) values ('${player}','${portraitOf(hero)}') on conflict (id) do update set avatar = excluded.avatar`,
    ])
      await expect(db.query(road)).rejects.toThrow(/permission denied/);
  }
});
