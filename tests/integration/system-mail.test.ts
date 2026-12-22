import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import { afterAll, beforeAll, expect, it } from "vitest";
import { mailGivenSchema, mailboxSchema } from "../../packages/shared/src/mail";

// System mail (migration 20261217120000_system_mail.sql): who a mail is
// for, one claim per account through the ledgers, expiry, the gift's caps
// and catalog checks, and that players can't send or grant anything.
let db: PGlite;
const nova = "00000000-0000-4000-8000-00000000a1a1";
const ana = "00000000-0000-4000-8000-00000000a1a2";
const admin = "00000000-0000-4000-8000-00000000a1a3";
const late = "00000000-0000-4000-8000-00000000a1a4";
const MYTHIC = { champion: "pangrove", item: "pangrove-evergrove" };

async function as(id: string) {
  await db.exec(
    `reset role;select set_config('request.jwt.claim.sub','${id}',false);set role authenticated;`,
  );
}
async function call<T = any>(id: string, sql: string, args: unknown[] = []) {
  await as(id);
  try {
    const r = await db.query<{ r: T }>(`select ${sql} as r`, args);
    return r.rows[0].r;
  } finally {
    await db.exec("reset role");
  }
}
async function su<T = any>(sql: string, args: unknown[] = []) {
  await db.exec("reset role");
  return (await db.query<T>(sql, args)).rows;
}
const send = (
  gift: unknown,
  player: string | null = null,
  includeNew = false,
  hours = 24,
) =>
  call(
    admin,
    "public.arena_admin_send_mail($1, $2, $3::jsonb, $4::uuid, $5, $6)",
    [
      "Sorry for the wait!",
      "Maintenance ran long.\nHere's something for your trouble.",
      gift === null ? null : JSON.stringify(gift),
      player,
      hours,
      includeNew,
    ],
  );
const myMail = async (id: string) =>
  mailboxSchema.parse(await call(id, "public.arena_my_mail()")).mail;
const claim = async (id: string, mail: number) =>
  mailGivenSchema.parse(await call(id, "public.arena_mail_claim($1)", [mail]));
const coinsOf = async (id: string) =>
  (
    await su<{ balance: number }>(
      "select balance from public.arena_wallets where player_id = $1",
      [id],
    )
  )[0]?.balance ?? 0;
let titleId = "";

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
    `reset role;insert into auth.users values('${nova}','{"display_name":"Nova"}'),('${ana}','{"display_name":"Ana"}'),('${admin}','{"display_name":"Boss"}')`,
  );
  for (const id of [nova, ana, admin]) {
    await as(id);
    await db.query("select public.arena_me()");
  }
  await db.exec(
    `reset role;insert into public.arena_admins values('${admin}');update public.arena_profiles set created_at = now() - interval '1 day'`,
  );
  titleId = (
    await su<{ id: string }>(
      "select id from public.arena_titles where name = 'First Victory'",
    )
  )[0].id;
}, 120000);
afterAll(async () => db.close());

it("sends to everyone, and each account claims once, through the ledger", async () => {
  const sent = await send({ coins: 500, items: ["candy-aura"] });
  expect(sent).toMatchObject({ audience: "all", includeNew: false, reach: 3 });
  const [mail] = await myMail(nova);
  expect(mail).toMatchObject({
    id: sent.id,
    title: "Sorry for the wait!",
    read: false,
    claimedAt: null,
    gift: { coins: 500, items: [{ id: "candy-aura", owned: false }] },
  });
  const before = await coinsOf(nova);
  const given = await claim(nova, sent.id);
  expect(given).toMatchObject({
    coins: 500,
    items: [{ id: "candy-aura" }],
    alreadyOwned: [],
  });
  expect(await coinsOf(nova)).toBe(before + 500);
  // A second claim pays nothing and says why.
  await expect(claim(nova, sent.id)).rejects.toThrow(
    "You already claimed this gift.",
  );
  expect(await coinsOf(nova)).toBe(before + 500);
  const ledger = await su(
    "select amount from public.arena_coin_ledger where player_id = $1 and reason = 'mail' and ref = $2",
    [nova, String(sent.id)],
  );
  expect(ledger).toEqual([{ amount: 500 }]);
  const after = (await myMail(nova)).find((m) => m.id === sent.id)!;
  expect(after.claimedAt).not.toBeNull();
  expect(after.read).toBe(true);
  expect(after.given?.coins).toBe(500);
  // Ana's claim is her own.
  expect((await claim(ana, sent.id)).coins).toBe(500);
});

it("leaves an item you already own as it is, and says so", async () => {
  await su(
    "insert into public.arena_owned_items(player_id, item_id) values ($1, 'candy-frame') on conflict do nothing",
    [ana],
  );
  const sent = await send({ items: ["candy-frame"], titles: [titleId] });
  const mine = (await myMail(ana)).find((m) => m.id === sent.id)!;
  expect(mine.gift?.items?.[0]).toMatchObject({
    id: "candy-frame",
    owned: true,
  });
  const given = await claim(ana, sent.id);
  expect(given.items).toEqual([]);
  expect(given.titles).toMatchObject([{ id: titleId, name: "First Victory" }]);
  expect(given.alreadyOwned).toEqual([mine.gift!.items![0].name]);
});

it("gives Void Shards to the named champion, up to what its Mythical needs", async () => {
  const sent = await send({
    shards: { champion: MYTHIC.champion, amount: 120 },
  });
  const given = await claim(nova, sent.id);
  expect(given.shards).toEqual({ champion: MYTHIC.champion, amount: 120 });
  const [row] = await su<{ shards: number }>(
    "select shards from public.arena_mythic_shards where player_id = $1 and champion = $2",
    [nova, MYTHIC.champion],
  );
  expect(row.shards).toBe(120);
});

it("keeps 'everyone' to accounts that exist when it is sent, unless it includes new ones", async () => {
  const forNow = await send({ coins: 10 });
  const forAll = await send({ coins: 20 }, null, true);
  await su(
    `insert into auth.users values('${late}','{"display_name":"Late"}')`,
  );
  await as(late);
  await db.query("select public.arena_me()");
  await db.exec("reset role");
  const ids = (await myMail(late)).map((m) => m.id);
  expect(ids).toContain(forAll.id);
  expect(ids).not.toContain(forNow.id);
  await expect(claim(late, forNow.id)).rejects.toThrow(
    "That mail is not in your mailbox.",
  );
  expect((await claim(late, forAll.id)).coins).toBe(20);
});

it("sends to one account only", async () => {
  const sent = await send({ coins: 30 }, ana);
  expect(sent).toMatchObject({ audience: "player", player: "Ana", reach: 1 });
  expect((await myMail(nova)).map((m) => m.id)).not.toContain(sent.id);
  await expect(claim(nova, sent.id)).rejects.toThrow(
    "That mail is not in your mailbox.",
  );
  expect((await claim(ana, sent.id)).coins).toBe(30);
});

it("shows expired and ended mail as such, with no claim", async () => {
  const old = await send({ coins: 40 });
  await su(
    "update public.arena_mail set expires_at = now() - interval '1 minute' where id = $1",
    [old.id],
  );
  await expect(claim(nova, old.id)).rejects.toThrow("This mail has expired.");
  const ended = await send({ coins: 40 });
  await call(admin, "public.arena_admin_end_mail($1)", [ended.id]);
  await expect(claim(nova, ended.id)).rejects.toThrow("This mail has expired.");
  const list = await myMail(nova);
  expect(list.find((m) => m.id === ended.id)?.ended).toBe(true);
  // Gone from the list 30 days after it ended.
  await su(
    "update public.arena_mail set expires_at = now() - interval '31 days' where id = $1",
    [old.id],
  );
  expect((await myMail(nova)).map((m) => m.id)).not.toContain(old.id);
});

it("keeps read state on the server, for your own mail only", async () => {
  const sent = await send(null);
  await call(nova, "public.arena_mail_read($1::bigint[])", [[sent.id]]);
  expect((await myMail(nova)).find((m) => m.id === sent.id)?.read).toBe(true);
  expect((await myMail(ana)).find((m) => m.id === sent.id)?.read).toBe(false);
  // A notice has nothing to claim.
  await expect(claim(nova, sent.id)).rejects.toThrow("This mail has no gift.");
  // Someone else's personal mail can't be marked.
  const hers = await send(null, ana);
  await call(nova, "public.arena_mail_read($1::bigint[])", [[hers.id]]);
  expect(
    await su(
      "select 1 from public.arena_mail_state where player_id = $1 and mail_id = $2",
      [nova, hers.id],
    ),
  ).toEqual([]);
});

it("carries the team's own words per language, English as the fallback", async () => {
  const sent = await call(
    admin,
    "public.arena_admin_send_mail($1, $2, null, null, 24, false, $3::jsonb)",
    [
      "Sorry for the wait!",
      "Maintenance ran long.",
      JSON.stringify({
        vi: {
          title: "  Xin lỗi vì bảo trì lâu!  ",
          body: "Cảm ơn bạn đã chờ.",
        },
        es: { title: "", body: "" },
      }),
    ],
  );
  // Trimmed, and an empty language left out (it reads the English).
  expect(sent.translations).toEqual({
    vi: { title: "Xin lỗi vì bảo trì lâu!", body: "Cảm ơn bạn đã chờ." },
  });
  const mine = (await myMail(nova)).find((m) => m.id === sent.id)!;
  expect(mine.title).toBe("Sorry for the wait!");
  expect(mine.translations.vi.title).toBe("Xin lỗi vì bảo trì lâu!");
  const [row] = await su<{ details: any }>(
    "select details from public.arena_admin_audit where action = 'send_mail' and (details->>'id')::bigint = $1",
    [sent.id],
  );
  expect(row.details.languages).toEqual(["vi"]);
  const bad = (translations: unknown) =>
    call(
      admin,
      "public.arena_admin_send_mail('Hello all', 'Hi.', null, null, 24, false, $1::jsonb)",
      [JSON.stringify(translations)],
    );
  await expect(
    bad({ fr: { title: "Bonjour", body: "Salut" } }),
  ).rejects.toThrow("Unknown language: fr");
  await expect(
    bad({ ja: { title: "x".repeat(61), body: "a" } }),
  ).rejects.toThrow("Title (ja): 3 to 60 characters");
  await expect(bad({ ko: { title: "안녕하세요", body: "" } })).rejects.toThrow(
    "Message (ko): 1 to 1,000 characters",
  );
});

it("checks a gift against its caps and the catalog", async () => {
  await expect(send({ coins: 50_001 })).rejects.toThrow(
    "Coins: 1 to 50000 a mail",
  );
  await expect(send({ coins: 2.5 })).rejects.toThrow("Coins: 1 to 50000");
  await expect(
    send({ shards: { champion: MYTHIC.champion, amount: 501 } }),
  ).rejects.toThrow("Void Shards: 1 to 500 a mail");
  await expect(
    send({ shards: { champion: "nobody", amount: 5 } }),
  ).rejects.toThrow("Unknown champion: nobody");
  await expect(send({ items: ["no-such-item"] })).rejects.toThrow(
    "Unknown item: no-such-item",
  );
  await expect(send({ gems: 5 })).rejects.toThrow("Unknown gift part: gems");
  // Nothing at all is a notice.
  expect((await send({})).gift).toBeNull();
});

it("writes every send and end to the admin log, with how many it reaches", async () => {
  const sent = await send({ coins: 5 });
  const [row] = await su<{ actor_id: string; details: any }>(
    "select actor_id, details from public.arena_admin_audit where action = 'send_mail' and (details->>'id')::bigint = $1",
    [sent.id],
  );
  expect(row.actor_id).toBe(admin);
  expect(row.details).toMatchObject({
    audience: "all",
    reach: 4,
    gift: { coins: 5 },
  });
  const catalog = await call(admin, "public.arena_admin_mail_catalog()");
  expect(catalog.champions).toContain("pangrove");
  expect(catalog.items.some((i: any) => i.id === "candy-aura")).toBe(true);
  expect(catalog.titles.some((t: any) => t.name === "First Victory")).toBe(
    true,
  );
  const list = await call(admin, "public.arena_admin_mail()");
  expect(list[0]).toMatchObject({ id: sent.id, by: "Boss", claimed: 0 });
});

it("lets no player send mail, grant gifts or touch the tables", async () => {
  await expect(
    call(
      nova,
      "public.arena_admin_send_mail('Free', 'Coins', '{\"coins\":50000}'::jsonb, null, 24, false)",
    ),
  ).rejects.toThrow("Admin access required");
  await expect(call(nova, "public.arena_admin_mail()")).rejects.toThrow(
    "Admin access required",
  );
  await expect(call(nova, "public.arena_admin_mail_catalog()")).rejects.toThrow(
    "Admin access required",
  );
  await expect(call(nova, "public.arena_admin_end_mail(1)")).rejects.toThrow(
    "Admin access required",
  );
  for (const sql of [
    `public.arena_server_send_mail('${nova}'::uuid, 'Free', 'Coins', '{"coins":5}'::jsonb, 'ref-1', 24)`,
    `public.arena_mail_insert('Free', 'Coins', '{"coins":5}'::jsonb, '${nova}'::uuid, 24, false, null, null, '{}'::jsonb)`,
    `public.arena_grant('${nova}'::uuid, 5, 'mail', 'x', current_date)`,
    `public.arena_grant_shards('${nova}'::uuid, 'pangrove', 5, 'mail', 'x', current_date)`,
  ])
    await expect(call(nova, sql)).rejects.toThrow("permission denied");
  for (const sql of [
    "(select count(*) from public.arena_mail)",
    "(select count(*) from public.arena_mail_state)",
  ])
    await expect(call(nova, sql)).rejects.toThrow("permission denied");
  await as(nova);
  try {
    await expect(
      db.query(
        `insert into public.arena_mail_state(player_id, mail_id, claimed_at) values ('${nova}', 1, now())`,
      ),
    ).rejects.toThrow("permission denied");
  } finally {
    await db.exec("reset role");
  }
});

it("lets the game server send one account a mail once per ref", async () => {
  await db.exec("reset role;set role service_role");
  try {
    const args = [
      ana,
      "Coins back",
      "The Colours are gone: here are your coins.",
      '{"coins":250}',
      "colours-refund:ana",
      720,
      '{"vi":{"title":"Trả lại xu","body":"Gửi bạn số xu của Colours."}}',
    ];
    const sql =
      "select public.arena_server_send_mail($1::uuid, $2, $3, $4::jsonb, $5, $6, $7::jsonb) as id";
    const first = (await db.query<{ id: number }>(sql, args)).rows[0].id;
    const again = (await db.query<{ id: number }>(sql, args)).rows[0].id;
    expect(again).toBe(first);
  } finally {
    await db.exec("reset role");
  }
  const refunds = (await myMail(ana)).filter((m) => m.title === "Coins back");
  expect(refunds).toHaveLength(1);
  expect(refunds[0].translations.vi.title).toBe("Trả lại xu");
  expect((await claim(ana, refunds[0].id)).coins).toBe(250);
});
