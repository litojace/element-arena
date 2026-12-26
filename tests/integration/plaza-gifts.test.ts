import { PGlite } from "@electric-sql/pglite";
import { randomUUID } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { afterAll, beforeAll, expect, it } from "vitest";
import {
  ORB_SHOWER,
  PLAZA_GIFT,
  plazaGiftsLeft,
  plazaThanksCoins,
} from "../../packages/shared/src/plaza";

// Migration 20261123120000_plaza_gifts: gift boxes in place of the treats.
// PLAZA_GIFT.freeDaily a Pacific day, one more per Plaza quest paid today,
// one per Rare or Legendary fish caught today (at most PLAZA_GIFT.fishDaily);
// each toss takes one, once per request.
let db: PGlite;
const ana = "00000000-0000-4000-8000-000000000461",
  ben = "00000000-0000-4000-8000-000000000462",
  banned = "00000000-0000-4000-8000-000000000463",
  cai = "00000000-0000-4000-8000-000000000464",
  dee = "00000000-0000-4000-8000-000000000465";
const coins = async (id: string, reason: string) => {
  await db.exec("reset role");
  return Number(
    (
      await db.query<{ n: string }>(
        "select coalesce(sum(amount),0) n from public.arena_coin_ledger where player_id=$1 and reason=$2",
        [id, reason],
      )
    ).rows[0].n,
  );
};
const login = (id: string) =>
  db.exec(
    `reset role;select set_config('request.jwt.claim.sub','${id}',false);set role authenticated`,
  );
const record = async (p: Record<string, unknown>) => {
  await db.exec("reset role;set role service_role");
  return (
    await db.query<{ v: any }>("select public.arena_plaza_record($1) v", [
      JSON.stringify(p),
    ])
  ).rows[0].v;
};
const toss = async (id: string, ref = randomUUID()) => {
  await login(id);
  return (
    await db.query<{ v: any }>("select public.arena_plaza_gift($1::uuid) v", [
      ref,
    ])
  ).rows[0].v;
};
const gifts = async (id: string) => {
  await login(id);
  return (await db.query<{ v: any }>("select public.arena_plaza() v")).rows[0].v
    .gifts as number;
};

beforeAll(async () => {
  db = new PGlite();
  await db.exec(
    `create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key,raw_user_meta_data jsonb);create function auth.uid()returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth,public to anon,authenticated,service_role;grant execute on function auth.uid() to anon,authenticated,service_role;`,
  );
  for (const f of (await readdir("supabase/migrations"))
    .filter((f) => f.endsWith(".sql"))
    .sort())
    await db.exec(await readFile("supabase/migrations/" + f, "utf8"));
  for (const [id, name] of [
    [ana, "Ana"],
    [ben, "Ben"],
    [banned, "Banned"],
    [cai, "Cai"],
    [dee, "Dee"],
  ]) {
    await db.exec(
      `reset role;insert into auth.users values('${id}','{"display_name":"${name}"}')`,
    );
    await login(id);
    await db.query("select public.arena_me()");
  }
  await db.exec(
    `reset role;update public.arena_profiles set suspended=true where id='${banned}'`,
  );
}, 60000);
afterAll(async () => db.close());

it("starts the day with the free boxes, as in the shared rules", async () => {
  expect(await gifts(ana)).toBe(PLAZA_GIFT.freeDaily);
  expect(plazaGiftsLeft(0, 0, 0)).toBe(PLAZA_GIFT.freeDaily);
});

it("takes one box a toss, once per request, and stops at none", async () => {
  const ref = randomUUID();
  expect(await toss(ana, ref)).toMatchObject({
    ok: true,
    left: PLAZA_GIFT.freeDaily - 1,
  });
  // The same request again (a retry) takes nothing more.
  expect(await toss(ana, ref)).toMatchObject({
    ok: true,
    left: PLAZA_GIFT.freeDaily - 1,
  });
  for (let i = 1; i < PLAZA_GIFT.freeDaily; i++)
    expect((await toss(ana)).ok).toBe(true);
  const none = await toss(ana);
  expect(none).toMatchObject({ ok: false, left: 0 });
  expect(none.error).toMatch(/No gift boxes left/);
  expect(await gifts(ana)).toBe(0);
});

it("earns a box for each Plaza quest done and each rare fish, rare fish capped", async () => {
  // A quest done (the photo): one more box.
  await record({ player: ben, kind: "photo" });
  expect(await gifts(ben)).toBe(PLAZA_GIFT.freeDaily + 1);
  // A common fish: none. Rare and Legendary ones: one each, at most fishDaily.
  await record({ player: ben, kind: "fish", ref: "reed-perch" });
  expect(await gifts(ben)).toBe(PLAZA_GIFT.freeDaily + 1);
  for (let i = 0; i < PLAZA_GIFT.fishDaily + 2; i++)
    await record({ player: ben, kind: "fish", ref: "volt-shiner", gift: true });
  expect(await gifts(ben)).toBe(
    PLAZA_GIFT.freeDaily + 1 + PLAZA_GIFT.fishDaily,
  );
  expect(plazaGiftsLeft(1, PLAZA_GIFT.fishDaily + 2, 0)).toBe(
    PLAZA_GIFT.freeDaily + 1 + PLAZA_GIFT.fishDaily,
  );
});

it("starts fresh the next day", async () => {
  await db.exec(
    `reset role;update public.arena_plaza_days set day = day - 1 where player_id = '${ana}'`,
  );
  expect(await gifts(ana)).toBe(PLAZA_GIFT.freeDaily);
});

it("refuses players who are suspended or signed out", async () => {
  await expect(toss(banned)).rejects.toThrow(/Not signed in/);
  await db.exec("reset role;set role authenticated");
  await db.exec("select set_config('request.jwt.claim.sub','',false)");
  await expect(
    db.query("select public.arena_plaza_gift($1::uuid)", [randomUUID()]),
  ).rejects.toThrow(/Not signed in/);
});

// Migration 20261201150000_plaza_gift_fun: thanks, lucky coin orbs, and a
// box for a whole Orb Shower.
it("thanks the thrower: coins for every few orbs others catch, capped a day", async () => {
  let state: any;
  for (let i = 1; i <= 60; i++)
    state = await record({ player: cai, kind: "thanks" });
  expect(state.giftThanks).toBe(60);
  expect(await coins(cai, "plaza-gift-thanks")).toBe(
    PLAZA_GIFT.thanksCoinsDaily,
  );
  expect(plazaThanksCoins(60)).toBe(PLAZA_GIFT.thanksCoinsDaily);
  expect(plazaThanksCoins(PLAZA_GIFT.thanksEvery * 2 - 1)).toBe(
    PLAZA_GIFT.thanksCoins,
  );
});

it("pays a lucky coin orb once per orb, a few a day", async () => {
  const ref = (n: number) => `1764000000-${n}`;
  await record({ player: dee, kind: "orb", ref: ref(11), lucky: true });
  // The same orb again pays nothing more.
  let state = await record({
    player: dee,
    kind: "orb",
    ref: ref(11),
    lucky: true,
  });
  expect(state.lucky).toBe(1);
  for (let i = 2; i <= PLAZA_GIFT.luckyDaily + 2; i++)
    state = await record({
      player: dee,
      kind: "orb",
      ref: `17640000${10 + i}-${i}1`,
      lucky: true,
    });
  expect(state.lucky).toBe(PLAZA_GIFT.luckyDaily);
  expect(await coins(dee, "plaza-lucky-orb")).toBe(
    PLAZA_GIFT.luckyCoins * PLAZA_GIFT.luckyDaily,
  );
  // An orb that isn't lucky pays no coins.
  await record({ player: dee, kind: "orb", ref: "1764000099-1" });
  expect(await coins(dee, "plaza-lucky-orb")).toBe(
    PLAZA_GIFT.luckyCoins * PLAZA_GIFT.luckyDaily,
  );
});

it("gives a box for catching a whole Orb Shower, at most a few a day", async () => {
  // Gift orbs from one toss never earn it, even ten of them (they finish
  // the orbs quest, whose own box comes with it).
  let state: any;
  for (let i = 1; i <= ORB_SHOWER.perShower; i++)
    state = await record({ player: cai, kind: "orb", ref: `1764000500-${i}` });
  expect(state.showerGifts).toBe(0);
  const start = await gifts(cai);
  for (let s = 0; s < PLAZA_GIFT.showerDaily + 1; s++)
    for (let i = 1; i <= ORB_SHOWER.perShower + 1; i++)
      state = await record({
        player: cai,
        kind: "orb",
        ref: `2940000${s}-${i}`,
        shower: true,
      });
  expect(state.showerGifts).toBe(PLAZA_GIFT.showerDaily);
  expect(await gifts(cai)).toBe(start + PLAZA_GIFT.showerDaily);
  expect(plazaGiftsLeft(0, 0, 0, 5)).toBe(
    PLAZA_GIFT.freeDaily + PLAZA_GIFT.showerDaily,
  );
});
