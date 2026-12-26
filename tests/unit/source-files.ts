import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

/*
 * The files `main.ts`'s code lives in, now and after the code-health moves
 * (docs/code-health-plan.md, sections 5 and 6). A guard test that reads
 * `main.ts` as text reads these instead: when a function moves to
 * `battle/` or `net/`, the rule follows it rather than passing on the file
 * it left (a rule like "the battle never reads innerWidth" would stay
 * true of `main.ts` while a moved `ArenaScene` read it next door).
 */

/** The repository's root, whatever folder the tests run from. */
const ROOT = fileURLToPath(new URL("../../", import.meta.url));

/** The client's sources. */
export const CLIENT_SRC = join(ROOT, "apps/client/src");

/**
 * The folders code moves to out of `main.ts` (section 6, "Where new code
 * goes"), and `networking/`, which `net/` joins. A folder that doesn't
 * exist yet is skipped; one that appears is read without a change here.
 */
export const MAIN_TS_FOLDERS = [
  "app",
  "net",
  "networking",
  "room",
  "battle",
  "results",
  "lobby",
  "party",
  "settings",
  "input",
  "raid",
  "spire",
] as const;

function tsFiles(dir: string): string[] {
  return readdirSync(dir)
    .sort()
    .flatMap((name) => {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) return tsFiles(path);
      return /\.ts$/.test(name) && !/\.d\.ts$/.test(name) ? [path] : [];
    });
}

/**
 * `main.ts` and every `.ts` file under the folders its code moves to, as
 * paths from `apps/client/src` (`main.ts`, `networking/client.ts`, …),
 * `main.ts` first.
 */
export function mainSourceFiles(): string[] {
  const moved = MAIN_TS_FOLDERS.map((folder) => join(CLIENT_SRC, folder))
    .filter((dir) => existsSync(dir))
    .flatMap(tsFiles)
    .map((path) => relative(CLIENT_SRC, path));
  return ["main.ts", ...moved];
}

/** Each of those files with its text. */
export function readMainSources(): { file: string; text: string }[] {
  return mainSourceFiles().map((file) => ({
    file,
    text: readFileSync(join(CLIENT_SRC, file), "utf8"),
  }));
}

/** All of them as one text, for "somewhere in the main code" checks. */
export function mainSourceText(): string {
  return readMainSources()
    .map(({ text }) => text)
    .join("\n");
}
