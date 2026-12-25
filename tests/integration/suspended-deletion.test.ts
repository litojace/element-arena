import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, expect, it } from "vitest";
import { as, openDatabase } from "./player-trail";

// A suspended player deletes their account (migration 20261225210000).
// Everything of theirs goes, as for anybody; the suspension stays with the
// login, so a new account with the same one starts suspended, until an
// administrator lifts it. Runs every migration, with the columns of
// Supabase's auth tables that hold a login.
let db: PGlite;
const boss = "d2d2d2d2-0000-4000-8000-000000000001";
const APPLE = "001234.abcdef.0001";

beforeAll(async () => {
  db = await openDatabase();
  await db.exec(`
    alter table auth.users add column email text;
    create table auth.identities(provider text not null, provider_id text not null,
      user_id uuid not null references auth.users(id) on delete cascade);`);
  await join(boss, { email: "boss@example.com" });
  await sql("insert into public.arena_admins values($1)", [boss]);
}, 120000);
afterAll(async () => db.close());
beforeEach(async () => {
  await db.exec(
    `reset role;delete from public.arena_suspended_logins;delete from auth.users where id <> '${boss}'`,
  );
});

/** A query with no player's role: what the owner of the database sees. */
async function sql<T>(query: string, args: unknown[] = []) {
  await db.exec("reset role");
  return (await db.query<T>(query, args)).rows;
}
const id = (n: number) => `e${n}e${n}e${n}e${n}-0000-4000-8000-00000000000${n}`;

interface Login {
  email?: string;
  apple?: string;
}
/** The game's first look at an account: this is when its profile is made. */
async function me(player: string, guest = false) {
  await as(db, player);
  await db.query("select set_config('request.jwt.claims',$1,false)", [
    JSON.stringify({ is_anonymous: guest }),
  ]);
  const { rows } = await db.query<{ v: { suspended: boolean } }>(
    "select public.arena_me() as v",
  );
  return rows[0].v;
}
/** Sign up with a login and open the game. */
async function join(player: string, { email, apple }: Login) {
  await sql("insert into auth.users(id,email) values($1,$2)", [player, email]);
  if (apple)
    await sql("insert into auth.identities values('apple',$1,$2)", [
      apple,
      player,
    ]);
  return me(player, !email && !apple);
}
async function suspend(player: string, suspended = true) {
  await as(db, boss);
  await db.query("select public.arena_admin_set_suspended($1,$2)", [
    player,
    suspended,
  ]);
}
async function deleteOwn(player: string) {
  await as(db, player);
  await db.query("select public.arena_delete_my_account()");
}
const remembered = () => sql("select * from public.arena_suspended_logins");

it("deletes a suspended player's login and profile, like anybody's", async () => {
  await join(id(1), { email: "ana@example.com" });
  await suspend(id(1));
  await deleteOwn(id(1));
  expect(
    await sql(
      "select id from auth.users where id=$1 union all select id from public.arena_profiles where id=$1",
      [id(1)],
    ),
  ).toEqual([]);
});

it.each<[string, Login, Login]>([
  ["email", { email: "ana@example.com" }, { email: " Ana@Example.com" }],
  [
    "Sign in with Apple",
    { email: "relay@example.com", apple: APPLE },
    { email: "other@example.com", apple: APPLE },
  ],
])(
  "a new account with the same %s starts suspended",
  async (_, before, after) => {
    await join(id(1), before);
    await suspend(id(1));
    await deleteOwn(id(1));
    expect((await join(id(2), after)).suspended).toBe(true);
    // Everybody else is let in.
    expect(
      (await join(id(3), { email: "ben@example.com", apple: "002.b.2" }))
        .suspended,
    ).toBe(false);
  },
);

it("a guest who saves their progress with that login is suspended then", async () => {
  await join(id(1), { email: "ana@example.com" });
  await suspend(id(1));
  await deleteOwn(id(1));
  expect((await join(id(2), {})).suspended).toBe(false);
  await sql("update auth.users set email='ana@example.com' where id=$1", [
    id(2),
  ]);
  expect((await me(id(2))).suspended).toBe(true);
});

it("lifting the suspension forgets the login", async () => {
  const login = { email: "ana@example.com", apple: APPLE };
  await join(id(1), login);
  await suspend(id(1));
  await deleteOwn(id(1));
  await join(id(2), login);
  await suspend(id(2), false);
  expect(await remembered()).toEqual([]);
  expect((await me(id(2))).suspended).toBe(false);
  // Deleted again, now in good standing: the login is free.
  await deleteOwn(id(2));
  expect((await join(id(3), login)).suspended).toBe(false);
});

it("remembers a login once, however often it is deleted", async () => {
  const login = { email: "ana@example.com" };
  await join(id(1), login);
  await suspend(id(1));
  await deleteOwn(id(1));
  await join(id(2), login);
  await deleteOwn(id(2));
  expect(await remembered()).toHaveLength(1);
  expect((await join(id(3), login)).suspended).toBe(true);
});

it("keeps nothing of a player who wasn't suspended", async () => {
  await join(id(1), { email: "ana@example.com", apple: APPLE });
  await deleteOwn(id(1));
  expect(await remembered()).toEqual([]);
});

it("keeps no address, Apple id or account id, and no player can read it", async () => {
  await join(id(1), { email: "ana@example.com", apple: APPLE });
  await suspend(id(1));
  await deleteOwn(id(1));
  const kept = JSON.stringify(await remembered());
  for (const part of ["ana", "example", APPLE, id(1).slice(0, 8)])
    expect(kept).not.toContain(part);
  await join(id(2), { email: "ben@example.com" });
  await as(db, id(2));
  for (const query of [
    "select * from public.arena_suspended_logins",
    "delete from public.arena_suspended_logins",
    `select public.arena_login_suspended('${id(2)}')`,
    `select public.arena_remember_suspended_login('${id(2)}')`,
    `select public.arena_login_facts('${id(2)}')`,
  ])
    await expect(db.query(query), query).rejects.toThrow("permission denied");
});
