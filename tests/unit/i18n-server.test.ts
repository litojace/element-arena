import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import { describe, expect, it, vi } from "vitest";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import {
  isOperatorText,
  serverKey,
  serverText,
} from "../../apps/client/src/i18n/server-text";

// The server's messages in six languages (i18n/areas/server/, server-text.ts).
// The server words its replies in English and the app looks each one up by
// its exact words: so every message a player can see needs its line, word
// for word, or it reaches them in English.

const en = MESSAGES.en as Record<string, string>;
const root = join(__dirname, "../..");

/**
 * Where the server words what players read: `fail(cb, "…")`,
 * `new AccountError(status, "…")`, `new Error("…")`, `{ error | reason |
 * message: "…" }`, `x.error = "…"`, a `…MESSAGE` constant, a `reason = "…"`
 * default and a sentence returned from a function. Raids' and the Spire's
 * call-outs (raid*.ts, spire.ts) are their own lines, not here. The shared
 * chat rules the server answers with are read too.
 */
function messages(): { at: string; text: string }[] {
  // Subfolders too: handlers move out of server.ts into handlers/
  // (code-health plan, step S7), and their messages with them.
  const files = readdirSync(join(root, "apps/server/src"), { recursive: true })
    .map(String)
    .filter((f) => {
      const name = f.split("/").pop()!;
      // The raids' and the Spire's call-outs: their own files at the top.
      // A handler module (handlers/raid.ts) answers players: it is read.
      const callOuts =
        f === name && (name.startsWith("raid") || name.startsWith("spire"));
      return f.endsWith(".ts") && !name.includes(".test.") && !callOuts;
    })
    .map((f) => `apps/server/src/${f}`)
    .concat([
      // Why a climb or a weekly challenge can't start: answers, not call-outs.
      "apps/server/src/spire-start.ts",
      "apps/server/src/spire-weekly.ts",
      "packages/shared/src/chat.ts",
      "packages/shared/src/chat-filter.ts",
      "packages/shared/src/coin-packs.ts",
    ]);
  const found: { at: string; text: string }[] = [];
  for (const file of files) {
    const source = ts.createSourceFile(
      file,
      readFileSync(join(root, file), "utf8"),
      ts.ScriptTarget.Latest,
      true,
    );
    const visit = (node: ts.Node) => {
      if (
        ts.isStringLiteral(node) ||
        ts.isNoSubstitutionTemplateLiteral(node) ||
        ts.isTemplateExpression(node)
      ) {
        // Through `a ? "x" : "y"`, `(…)` and `x ?? "y"` to what takes it.
        let at: ts.Node = node;
        let up = node.parent;
        while (
          (ts.isConditionalExpression(up) && up.condition !== at) ||
          ts.isParenthesizedExpression(up) ||
          (ts.isBinaryExpression(up) &&
            ["??", "||"].includes(up.operatorToken.getText()) &&
            up.right === at)
        ) {
          at = up;
          up = up.parent;
        }
        const callee =
          ts.isCallExpression(up) || ts.isNewExpression(up)
            ? up.expression.getText()
            : "";
        const sentence = /^[A-Z].*[.!?…]$/s;
        const text = ts.isTemplateExpression(node)
          ? // A sample for each ${…}: a number fits a name too.
            node.head.text +
            node.templateSpans.map((s) => "7" + s.literal.text).join("")
          : node.text;
        const shown =
          (callee === "fail" &&
            (up as ts.CallExpression).arguments[1] === at) ||
          (callee === "AccountError" &&
            (up as ts.NewExpression).arguments?.[1] === at) ||
          (callee === "Error" &&
            (up as ts.NewExpression).arguments?.[0] === at) ||
          (ts.isPropertyAssignment(up) &&
            ["error", "reason", "message"].includes(up.name.getText())) ||
          (ts.isBinaryExpression(up) &&
            up.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
            /\.(error|reason|message)$/.test(up.left.getText())) ||
          (ts.isVariableDeclaration(up) &&
            /(MESSAGE|^CHAT_NO_\w+)$/.test(up.name.getText())) ||
          (ts.isParameter(up) &&
            ["reason", "message", "error"].includes(up.name.getText())) ||
          (ts.isReturnStatement(up) && sentence.test(text));
        if (shown && text) {
          const line = source.getLineAndCharacterOfPosition(node.getStart());
          found.push({ at: `${file}:${line.line + 1}`, text });
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
  return found;
}

/**
 * What stays English, and why: words for whoever runs the server (setup,
 * the database's migrations, admin tools), the server's own log, and
 * mistakes only a broken or altered app can make.
 */
const NOT_FOR_PLAYERS: readonly (string | RegExp)[] = [
  // Setting the server up.
  /^The database needs an update/,
  /^Shop appearance support needs a database update/,
  /^Your appearance couldn't be kept: the database's raid functions/,
  "Accounts are not configured yet.",
  "Server storage is not configured.",
  "Apple tokens are unavailable.",
  "Raid rewards require server storage configuration.",
  "Plaza rewards require server storage configuration.",
  "Coins require server storage configuration.",
  "Training rewards require server storage configuration.",
  "Account storage is unavailable. Check the Supabase migration.",
  "Friends' ratings and recent players need server storage configuration.",
  "Notifications aren't set up on the server.",
  "Raid rewards need server storage configuration.",
  "Spire progress needs server storage.",
  "Story progress needs server storage.",
  /^Story mode's release list: /,
  "This origin is not allowed.",
  "Unknown API endpoint.",
  // The owner's admin tools.
  "Admin access is required.",
  "Administrators cannot delete their own account here.",
  "Invalid report filter.",
  // The server's own log and errors it never sends.
  "unknown",
  "Apple's answer had no player id.",
  "Raids never enter the PvP match ledger.",
  "The party's win could not be stored.",
  "The training could not be stored.",
  "The weekly challenge could not be stored.",
  // A caller's mistake: only a challenge's room is asked (spire-start.ts).
  /^Room 7 plays no floor set\.$/,
  "Progress took too long",
  // A story stage's room passing a result that isn't a win (story/service.ts),
  // or a room the server can't build (story/story-room.ts, arcade.ts): the
  // stage's request is refused before either is reached.
  /^Story stage 7: not a win /,
  /^Story stage 7: (its 7 room isn't built yet|the player isn't seated)$/,
  /^Snoozaku's story needs its own raid room, not 7's /,
  /^Arcade 7: the court 7 has no court data for it$/,
  // A Keeper's phase started in another Keeper's room (story/keepers/).
  /^One Beat is the Storm Twins' phase, not /,
  /^lookup /,
  // Purchases (iap/): the stores' answers, for the log only (a 500 to players).
  "APPLE_APP_APPLE_ID is needed for Production receipts",
  /^Google token: /,
  /^Play (7|purchase|voided purchases): HTTP /,
  // A developer's mistake, at the server's start (achievements/metrics.ts).
  /^Achievements: the pond title 7 names no fish$/,
  // A developer's mistake: a Keeper's phase given another boss's room.
  /^Tidelotl's story needs its own raid room/,
  // Only an app out of step with the server sends these.
  "That isn't a coin pack.",
  "Instructions are not awaiting confirmation.",
];
const exempt = (text: string) =>
  NOT_FOR_PLAYERS.some((e) =>
    typeof e === "string" ? e === text : e.test(text),
  );

/** The English line a message matched, filled as the app would. */
function lineFor(text: string) {
  const found = serverKey(text);
  if (!found) return undefined;
  return en[found.key].replace(/\{(\w+)\}/g, (_, n) => found.params?.[n] ?? "");
}

describe("the server's messages", () => {
  const said = messages();

  it("finds the messages to check", () => {
    expect(said.length).toBeGreaterThan(150);
    expect(said.map((m) => m.text)).toContain("That party is full.");
  });

  it("each have a line, word for word", () => {
    const missing = said
      .filter((m) => !exempt(m.text) && lineFor(m.text) !== m.text)
      .map((m) => `${m.at}: ${m.text}`);
    expect(missing).toEqual([]);
  });

  it("has no line the server no longer says", () => {
    const keys = new Set(
      said.map((m) => serverKey(m.text)?.key).filter(Boolean),
    );
    const stale = Object.keys(en).filter(
      (k) =>
        k.startsWith("server.") &&
        !k.startsWith("server.db.") &&
        !keys.has(k as never),
    );
    expect(stale).toEqual([]);
  });

  it("has the database's refusals word for word", () => {
    const dir = join(root, "supabase/migrations");
    const raised = new Set<string>();
    for (const f of readdirSync(dir))
      for (const m of readFileSync(join(dir, f), "utf8").matchAll(
        /raise exception '((?:[^']|'')*)'/gi,
      ))
        raised.add(m[1].replace(/''/g, "'"));
    const missing = Object.entries(en)
      .filter(([k]) => k.startsWith("server.db."))
      .filter(([, line]) => !raised.has(line.replace(/\{\w+\}/g, "%")))
      .map(([k]) => k);
    expect(missing).toEqual([]);
  });
});

describe("serverText", () => {
  it("gives a known message's line, and an unknown one as sent", () => {
    expect(serverText("That party is full.")).toBe("That party is full.");
    expect(serverKey("That party is full.")?.key).toBe("server.party.full");
    expect(serverText("Something new from a newer server.")).toBe(
      "Something new from a newer server.",
    );
    expect(serverText(undefined)).toBeUndefined();
  });

  it("keeps notes for whoever runs the server in the console", () => {
    const log = vi.spyOn(console, "warn").mockImplementation(() => {});
    // Every note the server has about its own setup or database…
    const notes = messages()
      .map((m) => m.text)
      .filter((text) =>
        /database|migration|supabase|server storage|configur/i.test(text),
      );
    expect(notes.length).toBeGreaterThan(8);
    for (const note of notes) {
      expect(serverText(note), note).toBe(en["server.any.wentWrong"]);
      expect(log).toHaveBeenLastCalledWith(`[server] ${note}`);
    }
    log.mockRestore();
    // …and none of the game's own lines, in any language, nor a player's
    // name: toasts pass here too.
    const caught = Object.entries(MESSAGES).flatMap(([lang, lines]) =>
      Object.entries(lines as Record<string, string>)
        .filter(([, line]) => isOperatorText(line))
        .map(([key]) => `${lang} ${key}`),
    );
    expect(isOperatorText("Blocked Database.")).toBe(false);
    expect(isOperatorText("Revisa la configuración.")).toBe(false);
    expect(caught).toEqual([]);
  });

  it("carries a name or a number into the line", () => {
    expect(serverKey("Mochi Bun went offline.")).toEqual({
      key: "server.friends.wentOffline",
      params: { name: "Mochi Bun" },
    });
    expect(serverKey("A party has at most 4 players.")).toEqual({
      key: "server.party.max",
      params: { count: "4" },
    });
  });

  it("has every language's line for each", () => {
    for (const [id, lines] of Object.entries(MESSAGES))
      for (const key of Object.keys(en).filter((k) => k.startsWith("server.")))
        expect(
          (lines as Record<string, string>)[key],
          `${id} ${key}`,
        ).toBeTruthy();
  });
});
