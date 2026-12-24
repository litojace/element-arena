import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import { afterAll, beforeAll, expect, it } from "vitest";
import type { CharacterId } from "../../packages/shared/src/index";
import {
  STORY_CHAPTERS,
  storyChapter,
} from "../../packages/shared/src/story/catalog";
import {
  storyStageReceipt,
  type StoryStageReceipt,
  type StoryStageRecorded,
} from "../../packages/shared/src/story/rewards";
import {
  chapterStamps,
  stampRefs,
} from "../../packages/shared/src/story/stamps";
import { storyProgressSchema } from "../../packages/shared/src/story/progress";
import type {
  StoryChapter,
  StoryReward,
} from "../../packages/shared/src/story/types";
import { C1_KEEPER_TITLE } from "../../packages/shared/src/story/chapters/c1";
import {
  FINALE_AURA,
  FINALE_ENTRANCE,
  FINALE_TITLE,
  JOURNEY_ITEM_BY_ID,
  KEEPER_KNOCKOUT,
  STORY_ENTRANCE,
  STORY_FRAMES,
  STORY_ITEMS,
} from "../../packages/shared/src/journey";
import { STICKER_PACKS, stickerPack } from "../../packages/shared/src/stickers";
import { RAID_BOSSES } from "../../packages/shared/src/raid-roster";
import { KEEPER_TITLES } from "../../packages/shared/src/story/keeper-titles";
import { FIRST_NOTE, STORY_PET_SKINS } from "../../packages/shared/src/pets";
import { titleKnown } from "../../packages/shared/src/title-tier";

// Story mode's progress (migration 20261218120000_story_progress.sql): a
// won stage keeps its stars (only ever more), and every reward, a first
// clear or a star chest, is paid once per account, however often the stage
// is won again, with whichever champion. Only the game server writes; a
// player reads only their own progress.
const MIGRATION = "20261218120000_story_progress.sql";
/** The last that writes arena_story_pay: it runs again after the first. */
const FINALE_PRIZES = "20261223220000_story_finale_prizes.sql";
let db: PGlite;
let mythic: CharacterId;
let other: CharacterId;
const ana = "00000000-0000-4000-8000-0000000057a1";
const bo = "00000000-0000-4000-8000-0000000057a2";
const cy = "00000000-0000-4000-8000-0000000057a3";
const c1 = storyChapter("c1")!;
const as = (id: string) =>
  db.exec(
    `reset role;select set_config('request.jwt.claim.sub','${id}',false);set role authenticated;`,
  );
const asServer = () => db.exec("reset role;set role service_role;");
const one = async <T>(sql: string, args: unknown[] = []) =>
  (await db.query<{ v: T }>(sql, args)).rows[0]?.v as T;
const record = async (receipt: StoryStageReceipt) => {
  await asServer();
  try {
    return await one<StoryStageRecorded>(
      "select public.arena_story_record_stage($1::jsonb) as v",
      [JSON.stringify(receipt)],
    );
  } finally {
    await db.exec("reset role");
  }
};
const won = (
  accountId: string,
  stageId: string,
  stars = 0b001,
  champion: CharacterId = mythic,
  chapter: StoryChapter = c1,
) =>
  storyStageReceipt(chapter, {
    accountId,
    stageId,
    stars,
    seconds: 75,
    champion,
    encore: false,
  });
/**
 * What the story paid an account (its coin ledger's "story" rows: XP's
 * level-ups pay their own coins too), its XP and its shards (of every
 * champion).
 */
const wealth = async (id: string) => {
  await db.exec("reset role");
  return {
    coins: await one<number>(
      `select coalesce((select sum(amount) from public.arena_coin_ledger where player_id=$1 and reason='story'),0)::int as v`,
      [id],
    ),
    xp: await one<number>(
      `select coalesce((select xp from public.arena_player_xp where player_id=$1),0)::int as v`,
      [id],
    ),
    shards: await one<number>(
      `select coalesce((select sum(shards) from public.arena_mythic_shards where player_id=$1),0)::int as v`,
      [id],
    ),
  };
};
const state = async (id: string) => {
  await as(id);
  return storyProgressSchema.parse(
    await one("select public.arena_story_state() as v"),
  );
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
  // Safe to run again.
  for (const f of [MIGRATION, FINALE_PRIZES])
    await db.exec(await readFile("supabase/migrations/" + f, "utf8"));
  await db.exec(
    `reset role;insert into auth.users values('${ana}','{"display_name":"Ana"}'),('${bo}','{"display_name":"Bo"}'),('${cy}','{"display_name":"Cy"}')`,
  );
  for (const id of [ana, bo, cy]) {
    await as(id);
    await db.query("select public.arena_me()");
  }
  await db.exec("reset role");
  // Shards go to a champion with a Mythical the player doesn't own.
  const champions = (
    await db.query<{ champion: CharacterId }>(
      `select distinct champion from public.arena_shop_items
        where kind='champion' and rarity='mythical' and active order by champion`,
    )
  ).rows.map((r) => r.champion);
  expect(champions.length).toBeGreaterThan(1);
  [mythic, other] = champions;
}, 120000);
afterAll(async () => db.close());

/** Every title and item any chapter's stages and chests give. */
function storyPrizes() {
  const rewards: StoryReward[] = STORY_CHAPTERS.flatMap((c) => [
    ...c.stages.map((s) => s.firstClear),
    ...c.chests.map((chest) => chest.reward),
  ]);
  return {
    titles: [
      ...new Set(rewards.flatMap((r) => (r.titles ?? []).map((t) => t.id))),
    ],
    items: [
      ...new Set(rewards.flatMap((r) => (r.items ?? []).map((t) => t.id))),
    ],
  };
}

it("starts every player with nothing", async () => {
  expect(await state(ana)).toEqual({ stages: [], claims: [] });
});

it("keeps players away from the tables and the server's calls", async () => {
  await as(ana);
  await expect(
    db.query("select public.arena_story_record_stage($1::jsonb)", [
      JSON.stringify(won(ana, "c1-t1")),
    ]),
  ).rejects.toThrow(/permission denied/);
  await expect(
    db.query(`select public.arena_story_progress_of('${bo}')`),
  ).rejects.toThrow(/permission denied/);
  await expect(
    db.query(
      `select public.arena_story_pay('${ana}','terradon','{"ref":"stage:c1-t1","coins":2000}'::jsonb,current_date)`,
    ),
  ).rejects.toThrow(/permission denied/);
  for (const table of ["arena_story_stages", "arena_story_claims"]) {
    await expect(db.query(`select * from public.${table}`)).rejects.toThrow(
      /permission denied/,
    );
    await expect(
      db.query(`delete from public.${table} where player_id='${ana}'`),
    ).rejects.toThrow(/permission denied/);
  }
  await expect(
    db.query(
      `insert into public.arena_story_claims(player_id,ref,paid) values('${ana}','stage:c1-t1','{}')`,
    ),
  ).rejects.toThrow(/permission denied/);
  // Signed out: no state at all, and none of the server's calls either.
  await db.exec("reset role;set role anon");
  await expect(db.query("select public.arena_story_state()")).rejects.toThrow(
    /permission denied/,
  );
  await expect(
    db.query("select public.arena_story_record_stage($1::jsonb)", [
      JSON.stringify(won(ana, "c1-t1")),
    ]),
  ).rejects.toThrow(/permission denied/);
  await expect(
    db.query(`select public.arena_story_progress_of('${ana}')`),
  ).rejects.toThrow(/permission denied/);
  for (const table of ["arena_story_stages", "arena_story_claims"])
    await expect(db.query(`select * from public.${table}`)).rejects.toThrow(
      /permission denied/,
    );
  await db.exec("reset role");
  // What the database grants, by role: only the service role (the game
  // server) may save a stage or read anyone's progress.
  const may = async (role: string, fn: string) =>
    one<boolean>(`select has_function_privilege($1, $2, 'execute') as v`, [
      role,
      fn,
    ]);
  for (const role of ["anon", "authenticated"]) {
    expect(await may(role, "public.arena_story_record_stage(jsonb)")).toBe(
      false,
    );
    expect(await may(role, "public.arena_story_progress_of(uuid)")).toBe(false);
    expect(
      await may(role, "public.arena_story_pay(uuid,text,jsonb,date)"),
    ).toBe(false);
  }
  expect(
    await may("service_role", "public.arena_story_record_stage(jsonb)"),
  ).toBe(true);
  expect(await may("authenticated", "public.arena_story_state()")).toBe(true);
  expect(await may("anon", "public.arena_story_state()")).toBe(false);
});

it("pays a first clear once, and a replay with any champion nothing", async () => {
  const start = await wealth(ana);
  const first = await record(won(ana, "c1-t1", 0b001));
  expect(first).toEqual({
    stars: 0b001,
    added: 0b001,
    encore: false,
    paid: [
      {
        ref: "stage:c1-t1",
        coins: 50,
        xp: 100,
        shards: 2,
        titles: [],
        items: [],
      },
    ],
  });
  const after = await wealth(ana);
  expect(after.coins).toBe(start.coins + 50);
  // 100 XP and the Daily Spark's bonus on a day's first XP (journey.ts).
  expect(after.xp).toBeGreaterThanOrEqual(start.xp + 100);
  expect(after.shards).toBe(start.shards + 2);
  // The same stage again, ten times, with the same champion and another:
  // stars may grow, nothing is paid.
  for (let i = 0; i < 5; i++) {
    expect((await record(won(ana, "c1-t1", 0b001, mythic))).paid).toEqual([]);
    expect((await record(won(ana, "c1-t1", 0b001, other))).paid).toEqual([]);
  }
  expect(await wealth(ana)).toEqual(after);
  // One claim row, one row in each ledger.
  await db.exec("reset role");
  expect(
    await one<number>(
      `select count(*)::int as v from public.arena_story_claims where player_id=$1`,
      [ana],
    ),
  ).toBe(1);
  for (const [table, column] of [
    ["arena_coin_ledger", "reason"],
    ["arena_xp_ledger", "source"],
    ["arena_mythic_shard_ledger", "reason"],
  ])
    expect(
      await one<number>(
        `select count(*)::int as v from public.${table} where player_id=$1 and ${column}='story'`,
        [ana],
      ),
    ).toBe(1);
  const row = (await state(ana)).stages[0];
  expect(row).toEqual({
    id: "c1-t1",
    stars: 1,
    bestSeconds: 75,
    clears: 11,
    encore: false,
  });
});

it("only ever adds stars, and keeps the best time", async () => {
  expect(await record(won(ana, "c1-t2", 0b011))).toMatchObject({
    stars: 0b011,
    added: 0b011,
  });
  expect(await record(won(ana, "c1-t2", 0b101))).toMatchObject({
    stars: 0b111,
    added: 0b100,
    paid: [],
  });
  // A worse run takes nothing away.
  expect(await record(won(ana, "c1-t2", 0b001))).toMatchObject({
    stars: 0b111,
    added: 0,
  });
  await asServer();
  await db.query("select public.arena_story_record_stage($1::jsonb)", [
    JSON.stringify({ ...won(ana, "c1-t2"), seconds: 42.5 }),
  ]);
  await db.query("select public.arena_story_record_stage($1::jsonb)", [
    JSON.stringify({ ...won(ana, "c1-t2"), seconds: 300 }),
  ]);
  const t2 = (await state(ana)).stages.find((s) => s.id === "c1-t2");
  expect(t2).toEqual({
    id: "c1-t2",
    stars: 7,
    bestSeconds: 42.5,
    clears: 5,
    encore: false,
  });
});

it("keeps an Encore only after three stars, and pays nothing for it", async () => {
  const encore = (stageId: string) => ({ ...won(ana, stageId), encore: true });
  const before = await wealth(ana);
  // c1-t1 has one star: no Encore yet, and nothing saved.
  await expect(record(encore("c1-t1"))).rejects.toThrow(
    /Encore opens with all three stars/,
  );
  // c1-t2 has all three (the test before): its Encore is kept, once and again.
  for (let i = 0; i < 3; i++)
    expect(await record(encore("c1-t2"))).toEqual({
      stars: 7,
      added: 0,
      encore: true,
      paid: [],
    });
  expect(await wealth(ana)).toEqual(before);
  const rows = (await state(ana)).stages;
  expect(rows.find((s) => s.id === "c1-t1")?.encore).toBe(false);
  expect(rows.find((s) => s.id === "c1-t2")).toMatchObject({
    encore: true,
    clears: 8,
  });
  // A plain win after it keeps the Encore.
  expect((await record(won(ana, "c1-t2", 0b111))).encore).toBe(true);
});

it("pays each star chest once, when the chapter's stars reach it", async () => {
  const ids = c1.stages.map((s) => s.id);
  const start = await wealth(bo);
  // Three stars and one: 4, two short of the first chest.
  await record(won(bo, ids[0], 0b111));
  await record(won(bo, ids[1], 0b001));
  const mid = await wealth(bo);
  expect(mid.coins).toBe(start.coins + 2 * 50);
  // Two more (6) open the 6-star chest with the stage's first clear.
  const sixth = await record(won(bo, ids[2], 0b011));
  expect(sixth.paid.map((p) => p.ref)).toEqual(["stage:c1-t3", "chest:c1:6"]);
  expect((await wealth(bo)).coins).toBe(mid.coins + 50 + 60);
  // Every stage at three stars: the other three chests, once each.
  const refs: string[] = [];
  for (const id of ids)
    refs.push(...(await record(won(bo, id, 0b111))).paid.map((p) => p.ref));
  expect([...refs].sort()).toEqual(
    [
      ...ids.slice(3).map((id) => `stage:${id}`),
      "chest:c1:12",
      "chest:c1:18",
      "chest:c1:24",
    ].sort(),
  );
  // Every stage again, every star: nothing more.
  for (const id of ids)
    expect((await record(won(bo, id, 0b111))).paid).toEqual([]);
  // The chapter in full after the trim: 1,000 coins (its eight stages and
  // four chests; the region's side quests and collectibles come with the
  // region).
  expect((await wealth(bo)).coins - start.coins).toBe(1000);
  const claims = (await state(bo)).claims;
  expect(claims).toHaveLength(ids.length + 4);
  // The chapter's own prizes came with them: its stickers, frame, entrance
  // and knockout finish, and the Keeper's title.
  await db.exec("reset role");
  const owned = (
    await db.query<{ item_id: string }>(
      "select item_id from public.arena_owned_items where player_id=$1 order by item_id",
      [bo],
    )
  ).rows.map((r) => r.item_id);
  const prizes = c1.chests.flatMap((c) => c.reward.items ?? []);
  expect(prizes.length).toBe(4);
  for (const { id } of prizes) expect(owned).toContain(id);
  for (const [chapter, { id }] of Object.entries(STORY_FRAMES))
    if (chapter !== "c1") expect(owned).not.toContain(id);
  // Never the finale's: only finishing the story gives those.
  for (const item of [FINALE_AURA, FINALE_ENTRANCE])
    expect(owned).not.toContain(item.id);
  // Its finish can be worn, in its own slot only; the next Keeper's can't.
  await as(bo);
  const equip = (slot: string, item: string | null) =>
    db.query("select public.arena_equip_raid_slot($1,$2)", [slot, item]);
  const loadout = () =>
    one<Record<string, unknown>>(
      "select public.arena_raid_progress()->'loadout' as v",
    );
  const { cragmuff, tidelotl } = KEEPER_KNOCKOUT;
  await equip("entrance", STORY_ENTRANCE.id);
  expect(await loadout()).toMatchObject({ knockout: null });
  await equip("knockout", cragmuff.id);
  // The rest of the loadout, as older apps read it, is untouched.
  expect(await loadout()).toMatchObject({
    entrance: STORY_ENTRANCE.id,
    knockout: cragmuff.id,
  });
  await expect(equip("victory", cragmuff.id)).rejects.toThrow("another slot");
  await expect(equip("knockout", tidelotl.id)).rejects.toThrow("not earned");
  await equip("knockout", null);
  expect(await loadout()).toMatchObject({ knockout: null });
  await db.exec("reset role");
  expect(
    await one<number>(
      `select count(*)::int as v from public.arena_player_titles pt join public.arena_titles t on t.id=pt.title_id where pt.player_id=$1 and t.name=$2`,
      [bo, C1_KEEPER_TITLE],
    ),
  ).toBe(1);
});

it("has a reward-only row for every story prize, never sold", async () => {
  await db.exec("reset role");
  const things = storyPrizes();
  expect(things.items.length).toBeGreaterThan(0);
  // A later chapter's and the finale's rows are there before they open: a
  // missing one would stop its prize from paying.
  // (A pet's look is a row of the pets' own, below.)
  const petLooks = STORY_PET_SKINS.map((s) => s.id);
  for (const id of new Set([
    ...things.items.filter((id) => !petLooks.includes(id)),
    ...STORY_ITEMS.map((i) => i.id),
  ])) {
    // A sticker pack is worn in no slot; any other prize is a reward item.
    const slot = stickerPack(id) ? null : JOURNEY_ITEM_BY_ID[id]?.slot;
    expect(slot, `${id} is not a reward item (journey.ts)`).toBeDefined();
    const rows = (
      await db.query<{
        kind: string;
        slot: string | null;
        active: boolean;
        price: number;
      }>(
        "select kind,slot,active,price from public.arena_shop_items where id=$1",
        [id],
      )
    ).rows;
    expect(rows, id).toEqual([{ kind: "look", slot, active: false, price: 0 }]);
  }
  const keepers = Object.values(KEEPER_TITLES);
  for (const { title, keeper } of keepers)
    expect(
      await one<string>(
        "select color as v from public.arena_titles where name=$1",
        [title],
      ),
      `${title} is not in its Keeper's color`,
    ).toBe(RAID_BOSSES[keeper].color);
  for (const { id, species, rarity } of STORY_PET_SKINS)
    expect(
      (
        await db.query(
          "select species,rarity,active,price from public.arena_pet_skins where id=$1",
          [id],
        )
      ).rows,
      id,
    ).toEqual([{ species, rarity, active: false, price: 0 }]);
  for (const name of new Set([
    ...things.titles,
    ...keepers.map((k) => k.title),
    FINALE_TITLE,
  ])) {
    expect(titleKnown(name), `${name} has no tier (title-tier.ts)`).toBe(true);
    expect(
      await one<boolean>(
        "select active as v from public.arena_titles where name=$1",
        [name],
      ),
      name,
    ).toBe(true);
  }
});

it("gives the first chest's sticker pack, told to the game server only", async () => {
  await db.exec("reset role");
  const packs = (player: string) =>
    one<string[]>("select public.arena_sticker_packs($1) as v", [player]);
  // bo opened chapter 1's every chest above; cy has won nothing.
  expect(await packs(bo)).toEqual(["stickers-c1"]);
  expect(await packs(cy)).toEqual([]);
  // Every pack has its row, sold nowhere and worn in no slot.
  for (const { item, name } of STICKER_PACKS)
    expect(
      (
        await db.query(
          "select kind,slot,name,active,price from public.arena_shop_items where id=$1",
          [item],
        )
      ).rows,
      item,
    ).toEqual([{ kind: "look", slot: null, name, active: false, price: 0 }]);
  await as(bo);
  await expect(packs(bo)).rejects.toThrow(/permission denied/);
  await db.exec("reset role");
});

it("refuses a receipt that is not a won stage, saving nothing", async () => {
  const before = await state(cy);
  const bad: [string, StoryStageReceipt][] = [
    ["no first star", { ...won(cy, "c1-t1"), stars: 0b010 }],
    ["no stars", { ...won(cy, "c1-t1"), stars: 0 }],
    ["too many stars", { ...won(cy, "c1-t1"), stars: 8 }],
    ["no time", { ...won(cy, "c1-t1"), seconds: 0 }],
    ["a stage of another chapter", { ...won(cy, "c1-t1"), chapterId: "c2" }],
    [
      "another stage's first clear",
      { ...won(cy, "c1-t1"), firstClear: won(cy, "c1-t8").firstClear },
    ],
    [
      "a chest paid under another ref",
      {
        ...won(cy, "c1-t1"),
        chests: [{ ...won(cy, "c1-t1").chests[2], stars: 1 }],
      },
    ],
    [
      "coins out of bounds",
      {
        ...won(cy, "c1-t1"),
        firstClear: { ...won(cy, "c1-t1").firstClear, coins: 1_000_000 },
      },
    ],
    ["no such player", won("00000000-0000-4000-8000-0000000057ff", "c1-t1")],
  ];
  for (const [what, receipt] of bad)
    await expect(record(receipt), what).rejects.toThrow(/Story (stage|reward)/);
  expect(await state(cy)).toEqual(before);
});

it("pays a title or an item once, and saves nothing when one is missing", async () => {
  const withTitle = (title: string) => ({
    ...won(cy, "c1-t1"),
    firstClear: { ...won(cy, "c1-t1").firstClear, titles: [title] },
  });
  // A title that doesn't exist: the whole stage is refused, not half paid.
  const start = await wealth(cy);
  await expect(record(withTitle("No Such Title"))).rejects.toThrow(
    /no active title/,
  );
  expect(await state(cy)).toEqual({ stages: [], claims: [] });
  expect(await wealth(cy)).toEqual(start);
  await db.exec(
    `reset role;insert into public.arena_titles(name,description) values('Story Test Title','A test.')`,
  );
  expect((await record(withTitle("Story Test Title"))).paid[0]).toMatchObject({
    ref: "stage:c1-t1",
    titles: ["Story Test Title"],
  });
  expect((await record(withTitle("Story Test Title"))).paid).toEqual([]);
  await as(cy);
  const me = await one<{ ownedTitles: { name: string }[] }>(
    "select public.arena_me() as v",
  );
  expect(me.ownedTitles.map((t) => t.name)).toContain("Story Test Title");
});

it("gives the finale's prizes: worn pieces, the title and a pet's look", async () => {
  const last = {
    ...won(cy, "c1-t2"),
    firstClear: {
      ...won(cy, "c1-t2").firstClear,
      titles: [FINALE_TITLE],
      items: [FINALE_AURA.id, FINALE_ENTRANCE.id, FIRST_NOTE.id],
    },
  };
  expect((await record(last)).paid[0]).toMatchObject({
    ref: "stage:c1-t2",
    items: last.firstClear.items,
  });
  expect((await record(last)).paid).toEqual([]);
  await db.exec("reset role");
  const has = async (table: string, column: string) =>
    (
      await db.query<{ v: string }>(
        `select ${column} as v from public.${table} where player_id=$1 order by 1`,
        [cy],
      )
    ).rows.map((r) => r.v);
  expect(await has("arena_owned_items", "item_id")).toEqual(
    [FINALE_AURA.id, FINALE_ENTRANCE.id].sort(),
  );
  // The Sproutling's look goes with the pets' looks, not the worn pieces.
  expect(await has("arena_pet_skins_owned", "skin_id")).toEqual([
    FIRST_NOTE.id,
  ]);
});

it("lets only those who finished the story wear its prizes, and sells them to nobody", async () => {
  const title = await one<string>(
    "select id as v from public.arena_titles where name=$1",
    [FINALE_TITLE],
  );
  /** Every way to put a prize on, as the player's own app asks for it. */
  const wear: [what: string, sql: string, args: string[]][] = [
    ...[FINALE_AURA, FINALE_ENTRANCE].map((i): [string, string, string[]] => [
      i.id,
      "select public.arena_equip_raid_slot($1,$2)",
      [i.slot, i.id],
    ]),
    [
      FIRST_NOTE.id,
      "select public.arena_pet_choose($1,$2)",
      [FIRST_NOTE.species, FIRST_NOTE.id],
    ],
    [FINALE_TITLE, "select public.arena_equip_title($1::uuid)", [title]],
  ];
  for (const id of [bo, cy]) {
    await as(id);
    await db.query("select public.arena_pet_try($1)", [FIRST_NOTE.species]);
  }
  // Bo hasn't finished the story, and has coins enough for anything.
  await db.exec("reset role");
  await db.query("select public.arena_grant($1,100000,'test','test',$2)", [
    bo,
    "2026-12-23",
  ]);
  await as(bo);
  for (const [what, sql, args] of wear)
    await expect(db.query(sql, args), what).rejects.toThrow(
      /not earned|don't own|do not own/,
    );
  for (const item of [FINALE_AURA, FINALE_ENTRANCE])
    await expect(
      db.query("select public.arena_buy_item($1)", [item.id]),
      item.id,
    ).rejects.toThrow(/not for sale/);
  await expect(
    db.query("select public.arena_pet_buy_skin($1)", [FIRST_NOTE.id]),
  ).rejects.toThrow(/not for sale/);
  // Cy has (the test above).
  await as(cy);
  for (const [, sql, args] of wear) await db.query(sql, args);
  await db.exec("reset role");
});

it("shows each player only their own progress", async () => {
  const mine = await state(ana);
  expect(mine.stages.map((s) => s.id)).toEqual(["c1-t1", "c1-t2"]);
  expect((await state(bo)).stages).toHaveLength(c1.stages.length);
  expect(mine.claims.every((c) => !c.startsWith("chest:"))).toBe(true);
});

it("tells the game server a player's claims, for them and their friends only", async () => {
  const claimed = async (viewer: string, player: string, refs: string[]) => {
    await asServer();
    try {
      return await one<string[]>(
        "select public.arena_story_claimed($1,$2,$3) as v",
        [viewer, player, refs],
      );
    } finally {
      await db.exec("reset role");
    }
  };
  // Bo has the Keeper and every star; only what was asked about comes back.
  const refs = stampRefs([c1]);
  expect(refs).toEqual(["stage:c1-t8", "chest:c1:24"]);
  const mine = await claimed(bo, bo, [...refs, "stage:c9-t9"]);
  expect(chapterStamps(mine, [c1])).toEqual([{ order: 1, gold: true }]);
  expect(await claimed(ana, ana, refs)).toEqual([]);

  await expect(claimed(ana, bo, refs)).rejects.toThrow(/Only friends/);
  await db.exec(
    `insert into public.arena_friendships(a,b) values(least('${ana}'::uuid,'${bo}'::uuid),greatest('${ana}'::uuid,'${bo}'::uuid))`,
  );
  expect(await claimed(ana, bo, refs)).toEqual(mine);
  await db.exec(
    `update public.arena_profiles set suspended=true where id='${bo}'`,
  );
  await expect(claimed(ana, bo, refs)).rejects.toThrow(/Only friends/);
  await db.exec(
    `update public.arena_profiles set suspended=false where id='${bo}';delete from public.arena_friendships`,
  );

  // No player can call it, not even about themselves.
  await as(bo);
  await expect(
    db.query("select public.arena_story_claimed($1,$1,$2)", [bo, refs]),
  ).rejects.toThrow(/permission denied/);
  await db.exec("reset role");
});

it("goes with the account when the player deletes it", async () => {
  await as(bo);
  await db.query("select public.arena_delete_my_account()");
  await db.exec("reset role");
  for (const table of ["arena_story_stages", "arena_story_claims"])
    expect(
      await one<number>(
        `select count(*)::int as v from public.${table} where player_id=$1`,
        [bo],
      ),
    ).toBe(0);
  // Others keep theirs.
  expect((await state(ana)).stages).toHaveLength(2);
});
