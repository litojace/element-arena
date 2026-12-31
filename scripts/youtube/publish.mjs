// Runs the game's YouTube channel through Google's YouTube Data API, as the
// owner asked on 26 Dec 2026 (docs/youtube.md). It runs in GitHub Actions,
// started by hand from main (.github/workflows/youtube.yml), which holds the
// three codes; nothing here prints them.
//
//   node scripts/youtube/publish.mjs check               # which channel are we signed in to (reads only)
//   node scripts/youtube/publish.mjs list                # the plan and what is on the channel
//   node scripts/youtube/publish.mjs status <id>         # one video as YouTube has it
//   node scripts/youtube/publish.mjs upload <id>         # send an approved video, once
//   node scripts/youtube/publish.mjs hold <id>           # take the publish time off a private video
//   node scripts/youtube/publish.mjs schedule <id>       # give a private video the plan's publish time
//   node scripts/youtube/publish.mjs publish <id>        # private to public, on its own approval
//   node scripts/youtube/publish.mjs comments            # recent comments we haven't answered
//   node scripts/youtube/publish.mjs reply <comment-id> <text>
//
// It needs only Node 22 (fetch), no packages.
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { COMMANDS } from "./commands.mjs";
import { Stop, createLog } from "./safe-log.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");

/** In Actions only main may run it, whatever the workflow file on a branch says. */
function onlyMain(env) {
  if (env.GITHUB_ACTIONS === "true" && env.GITHUB_REF !== "refs/heads/main")
    throw new Stop("refused: this runs only from main");
}

/** Runs one command and returns the exit code: 0 done, 1 stopped, 2 misused. */
export async function main([command, id, text], given = {}) {
  const env = given.env ?? process.env;
  const log = createLog({
    write: given.write,
    inActions: env.GITHUB_ACTIONS === "true",
  });
  if (!Object.hasOwn(COMMANDS, command ?? "")) {
    log.say(
      "usage: publish.mjs check | list | status <id> | upload <id> | hold <id> | schedule <id> | publish <id> | comments | reply <comment-id> <text>",
    );
    return 2;
  }
  try {
    onlyMain(env);
    const plan =
      given.plan ??
      JSON.parse(readFileSync(path.join(HERE, "plan.json"), "utf8"));
    const context = {
      fetch: given.fetch ?? fetch,
      env,
      log,
      plan,
      readFile:
        given.readFile ??
        ((file) => readFileSync(path.join(ROOT, plan.mediaDir, file))),
      now: given.now ?? Date.now,
      wait: given.wait ?? ((ms) => new Promise((r) => setTimeout(r, ms))),
    };
    await COMMANDS[command](context, id, text);
    return 0;
  } catch (e) {
    // Only our own words are printed whole. Anything else could quote an
    // address or a header, so it says what broke and where in our code.
    const where =
      /[\w-]+\.mjs:\d+/.exec(e?.stack ?? "")?.[0] ?? "unknown place";
    log.say(
      e instanceof Stop
        ? `${command}: ${e.message}`
        : `${command}: unexpected ${e?.name} (${e?.code ?? "no code"}) at ${where}`,
    );
    return 1;
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href)
  process.exitCode = await main(process.argv.slice(2));
