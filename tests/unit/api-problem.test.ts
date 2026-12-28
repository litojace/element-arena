import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { setLocale } from "../../apps/client/src/i18n";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import { ApiProblem, problemLine } from "../../apps/client/src/net/api-problem";
import { askApi } from "../../apps/client/src/net/api-request";

// A failed request never shows a player its raw reason: the browser's
// "Failed to fetch", a proxy's page, or a note about the database (the
// Shop, the Journey and Missions once said "needs the latest database
// update (migration 010)" in every language). They read a line in their
// language; the reason is in the console, without a player's id.

const vi_ = MESSAGES.vi as Record<string, string>;
const DATABASE_NOTE =
  "The database needs an update (missing arena_economy). In Supabase's SQL Editor, run the files in supabase/migrations you haven't run yet.";
let logged: ReturnType<typeof vi.spyOn>;
/** The next request's answer. */
const answers = (reply: () => Response | Promise<Response>) =>
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => reply()),
  );
const failure = async (path = "/api/economy", body?: unknown) =>
  (await askApi(path, "token", body).then(
    () => undefined,
    (e: unknown) => e,
  )) as ApiProblem;

beforeEach(async () => {
  vi.stubGlobal("location", { origin: "https://game.test" });
  logged = vi.spyOn(console, "warn").mockImplementation(() => {});
  await setLocale("vi");
});
afterEach(async () => {
  vi.unstubAllGlobals();
  logged.mockRestore();
  await setLocale("en");
});

describe("a request to the server that fails", () => {
  it("offline: says to check the connection, in the player's language", async () => {
    answers(() => Promise.reject(new TypeError("Failed to fetch")));
    const problem = await failure();
    expect(problem).toBeInstanceOf(ApiProblem);
    expect(problem.message).toBe(vi_["hub.toast.noResponse"]);
    expect(problem.status).toBeUndefined();
    expect(problemLine(problem, "loading", "fallback")).toBe(problem.message);
    expect(logged.mock.calls[0][0]).toContain("Failed to fetch");
  });

  it("refused for a reason a player can act on: that reason, translated", async () => {
    answers(() =>
      Response.json({ error: "That party is full." }, { status: 409 }),
    );
    const problem = await failure();
    expect(problem.message).toBe(vi_["server.party.full"]);
    expect(problem.status).toBe(409);
    expect(problemLine(problem, "loading", "fallback")).toBe(problem.message);
  });

  it("a note about the database: the screen's own line, the note logged", async () => {
    answers(() => Response.json({ error: DATABASE_NOTE }, { status: 503 }));
    const problem = await failure();
    expect(problem.message).toBe(vi_["server.any.wentWrong"]);
    expect(problem.status).toBe(503);
    expect(problemLine(problem, "loading", "Shop kẹt cửa")).toBe(
      "Shop kẹt cửa",
    );
    expect(logged.mock.calls[0][0]).toContain(DATABASE_NOTE);
  });

  it("a page that isn't the server's: no status, so no one acts on it", async () => {
    answers(() => new Response("<html>Bad gateway</html>", { status: 502 }));
    const problem = await failure();
    expect(problem.message).toBe(vi_["server.any.wentWrong"]);
    expect(problem.status).toBeUndefined();
    expect(problemLine(problem, "loading", "fallback")).toBe("fallback");
  });

  it("logs the path without a player's id or the query", async () => {
    answers(() => Response.json({}, { status: 500 }));
    await failure("/api/avatar/of/00000000-0000-4000-8000-0000000000a1?at=9");
    const line = String(logged.mock.calls[0][0]);
    expect(line).toContain("/api/avatar/of/:id: HTTP 500");
    expect(line).not.toMatch(/0000000000a1|at=9/);
  });
});

it("an answer: JSON is posted as JSON, a picture as it is", async () => {
  answers(() => Response.json({ ok: 1 }));
  expect(await askApi("/api/raids", "token")).toEqual({ ok: 1 });
  await askApi("/api/gift/claim", "token", {});
  const picture = new Blob(["x"], { type: "image/webp" });
  await askApi("/api/account/avatar-photo", "token", picture);
  const sent = vi.mocked(fetch).mock.calls.map(([, init]) => init!);
  expect(sent.map((i) => i.method)).toEqual(["GET", "POST", "POST"]);
  expect(sent[1].body).toBe("{}");
  expect(sent[2].body).toBe(picture);
  expect((sent[2].headers as Record<string, string>)["Content-Type"]).toBe(
    "image/webp",
  );
});

it("a reply of the wrong shape: the fallback, and the console gets where, not what", () => {
  const { error } = z
    .object({ name: z.enum(["a"]) })
    .safeParse({ name: "Mochi" });
  expect(problemLine(error, "loading friends", "fallback")).toBe("fallback");
  const line = String(logged.mock.calls[0][0]);
  expect(line).toContain("loading friends");
  expect(line).toContain("name");
  expect(line).not.toContain("Mochi");
});

describe("no words about the database for players", () => {
  const TECHNICAL =
    /database|\bmigrations?\b(?!")|supabase|base de datos|migraci[oó]n|cơ sở dữ liệu|数据库|迁移|データベース|マイグレーション|데이터베이스|마이그레이션/i;

  it("in any line, in any language", () => {
    const found = Object.entries(MESSAGES).flatMap(([lang, lines]) =>
      Object.entries(lines as Record<string, string>)
        .filter(([, line]) => TECHNICAL.test(line))
        .map(([key, line]) => `${lang} ${key}: ${line}`),
    );
    expect(found).toEqual([]);
  });

  it("in any sentence written straight into the client's code", () => {
    const src = join(__dirname, "../../apps/client/src");
    const found: string[] = [];
    for (const file of readdirSync(src, { recursive: true }).map(String)) {
      // The owner's admin tools may name a migration.
      if (!file.endsWith(".ts") || /(^|\/)admin/.test(file)) continue;
      const code = readFileSync(join(src, file), "utf8");
      // Parsing every file took a slow runner most of the test's ten
      // seconds, and longer with each new one: only these can have one.
      if (!TECHNICAL.test(code)) continue;
      const source = ts.createSourceFile(
        file,
        code,
        ts.ScriptTarget.Latest,
        true,
      );
      const visit = (node: ts.Node) => {
        if (
          (ts.isStringLiteralLike(node) || ts.isTemplateExpression(node)) &&
          /\b(needs?|run|update|installed)\b/i.test(node.getText()) &&
          TECHNICAL.test(node.getText())
        )
          found.push(`${file}: ${node.getText().slice(0, 120)}`);
        ts.forEachChild(node, visit);
      };
      visit(source);
    }
    expect(found).toEqual([]);
  });
});
