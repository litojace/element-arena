import { readdirSync, readFileSync } from "node:fs";
import { basename, resolve } from "node:path";
import { describe, expect, it } from "vitest";

/*
 * A visual test closes the pages it opens itself. Playwright closes only its
 * own `page`; one from `browser.newContext()` stays open, still drawing, for
 * every later test on that worker's browser. battle-trial.spec.ts left a whole
 * battle running this way, and beside it the panels' sweep lost its touches on
 * CI: six of seven full runs with the two on one runner hung for 15 minutes,
 * none of ten without (27 and 28 Dec 2026).
 *
 * It reads each file's source, so it finds a spec that opens pages (itself,
 * or through a helper) and closes none; one that forgets a single page of
 * several is not seen.
 */
const DIR = resolve("tests/visual");
const OPENS = /\bbrowser\s*\.new(?:Context|Page)\(/;
const CLOSES = /\.close\(\)|\bcloseContexts?\(/;

/** The spec files that open pages of their own and close none. */
export function leavers(files: Record<string, string>) {
  const opening = Object.keys(files).filter((name) => OPENS.test(files[name]));
  const helpers = opening.filter((name) => !name.endsWith(".spec.ts"));
  return Object.keys(files).filter((name) => {
    if (!name.endsWith(".spec.ts") || CLOSES.test(files[name])) return false;
    return (
      opening.includes(name) ||
      helpers.some((h) => files[name].includes(`"./${basename(h, ".ts")}"`))
    );
  });
}

describe("visual tests close the pages they open", () => {
  it("no spec leaves its pages open", () => {
    const files = Object.fromEntries(
      readdirSync(DIR)
        .filter((name) => name.endsWith(".ts"))
        .map((name) => [name, readFileSync(resolve(DIR, name), "utf8")]),
    );
    expect(Object.keys(files).length).toBeGreaterThan(100);
    expect(
      leavers(files),
      "close them: closeContext, or closeContexts in a test.afterEach (tests/visual/close-context.ts)",
    ).toEqual([]);
  });

  it("finds one that opens its page itself or through a helper", () => {
    expect(
      leavers({
        "helper.ts": "export const open = (browser) => browser.newContext();",
        "own.spec.ts": "const page = await browser.newPage();",
        "through.spec.ts": 'import { open } from "./helper";',
        "closed.spec.ts":
          "const c = await browser.newContext(); await closeContext(c);",
        "fixture.spec.ts": "test('t', async ({ page }) => {});",
      }),
    ).toEqual(["own.spec.ts", "through.spec.ts"]);
  });
});
