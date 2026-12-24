/**
 * Trial only: a local stand-in for Supabase, in front of the game's real
 * migrations on an in-memory database (PGlite): sign-in for the accounts a
 * run makes, and the RPCs the server and client call, as PostgREST runs them
 * (role and claims set, named arguments, one transaction each).
 */
import { PGlite } from "@electric-sql/pglite";
import { createServer, type IncomingMessage } from "node:http";
import { readFile, readdir } from "node:fs/promises";
import { randomUUID } from "node:crypto";

const DIR = "supabase/migrations";
export const SERVICE_KEY = "service";
export const ANON_KEY = "anon";
const token = (id: string) =>
  [
    { alg: "HS256", typ: "JWT" },
    { sub: id, exp: 4102444800, role: "authenticated" },
  ]
    .map((part) => Buffer.from(JSON.stringify(part)).toString("base64url"))
    .concat("x")
    .join(".");
const idOf = (jwt: string): string | undefined => {
  try {
    return JSON.parse(Buffer.from(jwt.split(".")[1]!, "base64url").toString())
      .sub;
  } catch {
    return undefined;
  }
};
const userOf = (id: string, email = "tester@example.test") => ({
  id,
  aud: "authenticated",
  role: "authenticated",
  email,
  email_confirmed_at: "2026-01-01T00:00:00Z",
  app_metadata: { provider: "email", providers: ["email"] },
  user_metadata: {},
  identities: [],
  is_anonymous: false,
  created_at: "2026-01-01T00:00:00Z",
});
export const sessionOf = (id: string) => ({
  access_token: token(id),
  refresh_token: `r-${id}`,
  token_type: "bearer",
  expires_in: 86400 * 365,
  expires_at: 4102444800,
  user: userOf(id),
});

export async function startSupabase(port: number, log: (line: string) => void) {
  const db = new PGlite();
  const setup = (await readFile("scripts/check-migrations.mjs", "utf8")).match(
    /`(create role[^`]*)`/,
  )![1]!;
  await db.exec(setup);
  for (const f of (await readdir(DIR)).filter((f) => f.endsWith(".sql")).sort())
    await db.exec(await readFile(`${DIR}/${f}`, "utf8"));

  let queue: Promise<unknown> = Promise.resolve();
  const inTurn = <T>(work: () => Promise<T>): Promise<T> => {
    const next = queue.then(work, work);
    queue = next.catch(() => undefined);
    return next;
  };

  type Fn = { names: string[]; types: string[]; ret: string; set: boolean };
  const known = new Map<string, Fn[]>();
  const functions = async (name: string) => {
    if (!known.has(name)) {
      const r = await db.query<{
        names: string[] | null;
        types: string[];
        ret: string;
        set: boolean;
      }>(
        `select coalesce(p.proargnames[1:p.pronargs], '{}') names,
           array(select format_type(t, null) from unnest(p.proargtypes) t) types,
           format_type(p.prorettype, null) ret, p.proretset "set"
         from pg_proc p join pg_namespace n on n.oid = p.pronamespace
         where n.nspname = 'public' and p.proname = $1`,
        [name],
      );
      known.set(
        name,
        r.rows.map((x) => ({ ...x, names: x.names ?? [] })),
      );
    }
    return known.get(name)!;
  };

  const rpc = (name: string, args: Record<string, unknown>, jwt: string) =>
    inTurn(async () => {
      const given = Object.keys(args);
      const fn = (await functions(name)).find((f) =>
        given.every((a) => f.names.includes(a)),
      );
      if (!fn)
        throw Object.assign(new Error(`no function ${name}(${given})`), {
          code: "PGRST202",
        });
      const role =
        jwt === SERVICE_KEY
          ? "service_role"
          : idOf(jwt)
            ? "authenticated"
            : "anon";
      const typed = given.map((a) => `"${a}" ${fn.types[fn.names.indexOf(a)]}`);
      const call = `public."${name}"(${given.map((a) => `"${a}" => a."${a}"`).join(", ")})`;
      const from = given.length
        ? `from json_to_record($1::json) as a(${typed.join(", ")})`
        : "";
      return db.transaction(async (tx) => {
        await tx.query("select set_config('request.jwt.claim.sub',$1,true)", [
          idOf(jwt) ?? "",
        ]);
        await tx.exec(`set local role ${role}`);
        const values = given.length ? [JSON.stringify(args)] : [];
        if (fn.set || fn.ret === "record") {
          const r = await tx.query<{ v: unknown }>(
            `select to_json(x) v from (select f.* ${from ? `${from}, lateral ${call} f` : `from ${call} f`}) x`,
            values,
          );
          return fn.set ? r.rows.map((x) => x.v) : r.rows[0]?.v;
        }
        const r = await tx.query<{ v: unknown }>(
          `select ${call} v ${from}`,
          values,
        );
        return fn.ret === "void" ? null : r.rows[0]?.v;
      });
    });

  const body = async (req: IncomingMessage) => {
    const parts: Buffer[] = [];
    for await (const part of req) parts.push(part as Buffer);
    const text = Buffer.concat(parts).toString();
    return text ? (JSON.parse(text) as Record<string, unknown>) : {};
  };
  createServer(async (req, res) => {
    res.setHeader("access-control-allow-origin", "*");
    res.setHeader("access-control-allow-headers", "*");
    res.setHeader("access-control-allow-methods", "*");
    const send = (status: number, value: unknown) => {
      res.writeHead(status, { "content-type": "application/json" });
      res.end(JSON.stringify(value));
    };
    if (req.method === "OPTIONS") return void res.writeHead(204).end();
    const url = new URL(req.url!, "http://x");
    const jwt = (req.headers.authorization ?? "").replace("Bearer ", "");
    try {
      if (url.pathname === "/auth/v1/user")
        return send(200, userOf(idOf(jwt)!));
      if (url.pathname === "/auth/v1/token") {
        const { refresh_token } = await body(req);
        return send(200, sessionOf(String(refresh_token).slice(2)));
      }
      if (url.pathname.startsWith("/auth/v1/")) return send(200, {});
      if (url.pathname.startsWith("/rest/v1/rpc/")) {
        const name = url.pathname.split("/").pop()!;
        const args = await body(req);
        try {
          return send(200, await rpc(name, args, jwt));
        } catch (error) {
          const e = error as {
            code?: string;
            message: string;
            detail?: string;
            hint?: string;
          };
          log(`rpc ${name}: ${e.code ?? ""} ${e.message}`);
          return send(e.code === "PGRST202" ? 404 : 400, {
            code: e.code ?? "XX000",
            message: e.message,
            details: e.detail ?? null,
            hint: e.hint ?? null,
          });
        }
      }
      // The few plain reads (titles' colours, the social pages): nothing there yet.
      if (url.pathname.startsWith("/rest/v1/")) return send(200, []);
      send(404, {});
    } catch (error) {
      log(`supabase ${url.pathname}: ${(error as Error).message}`);
      send(500, { message: (error as Error).message });
    }
  }).listen(port, "127.0.0.1");

  return {
    sql: <T>(text: string, args: unknown[] = []) =>
      inTurn(() => db.query<T>(text, args)),
    /** A signed-up player (the migration's trigger makes the profile). */
    async signUp(name: string) {
      const id = randomUUID();
      await inTurn(() =>
        db.query(
          "insert into auth.users(id, raw_user_meta_data) values($1, $2)",
          [id, JSON.stringify({ display_name: name, username: name })],
        ),
      );
      return id;
    },
  };
}
