import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import visualConfig from "../visual/playwright.config";

/*
 * No visual test gives itself less time than the suite gives every test
 * (tests/visual/playwright.config.ts, `timeout`). `test.setTimeout` is
 * there to give a long test more room; a number under the suite's own cuts
 * the test's time instead, and nobody reads it as a cut.
 *
 * Main went red on it (13 Dec, the issue #1234): "the daily gift in vi fits
 * on a desktop" had 60 s, written with the test (2e39edc0, 3 Dec) before
 * its screens had any language check. `expectMarksWhole`
 * (tests/visual/marks-cut.ts) then came to all three of its screens, and
 * grew for every language spec at once: the marks' screenshots (f916dc80,
 * 4 Dec; now five a screen), headings' clearance (#999, 5 Dec), the font
 * check (551d6617, 8 Dec). From 11 Dec the test took 39 to 60 s on CI, by
 * how fast the runner was: one timeout that day, passed on the retry in
 * 59.6 s (run 48750295128), then both tries on 13 Dec's slowest runner
 * (run 49093859188). Nobody had touched the budget.
 *
 * So a budget is the suite's or more. A test that needs longer says how
 * long CI took and leaves room for a slow runner: the shard that ran this
 * test took 23 to 37 minutes over those three days.
 */
const FLOOR = visualConfig.timeout!;

/**
 * Budgets under the suite's that were there on 13 Dec, by file: how many.
 * Their tests take 1 to 20 s on CI (main's full run 49007886549), far from
 * their 60 s. This list may only shrink: a file whose cut goes leaves it.
 */
const KNOWN_CUTS: Record<string, number> = {
  "tests/visual/lobby-dens.spec.ts": 4,
  "tests/visual/plaza-rubber-band.spec.ts": 1,
  "tests/visual/poster-glint.spec.ts": 1,
  "tests/visual/server-startup.spec.ts": 1,
};

/** A budget written as one number: `test.setTimeout(60_000)`. */
const BUDGET = /\b(?:test|info|testInfo)\.setTimeout\(\s*([\d_]+)\s*\)/g;

/** Each budget under `floor` in a spec's source: its line and its number. */
export function cutsIn(source: string, floor: number) {
  const cuts: { line: number; ms: number }[] = [];
  for (const m of source.matchAll(BUDGET)) {
    const ms = Number(m[1].replaceAll("_", ""));
    if (ms < floor)
      cuts.push({ line: source.slice(0, m.index).split("\n").length, ms });
  }
  return cuts;
}

const specs = execSync("git ls-files 'tests/visual/*.ts'", { encoding: "utf8" })
  .split("\n")
  .filter(Boolean);

describe("a visual test's time budget", () => {
  it("reads the suite's budget from its config", () => {
    expect(FLOOR).toBeGreaterThanOrEqual(90_000);
  });

  it("finds a budget under the floor, and none at or over it", () => {
    const source = [
      "test('a', async () => {",
      "  test.setTimeout(60_000);",
      "  test.setTimeout(90_000);",
      "  info.setTimeout(45000);",
      "  setTimeout(() => {}, 100);",
      "  test.setTimeout(60_000 + n * 1000);",
      "});",
    ].join("\n");
    expect(cutsIn(source, 90_000)).toEqual([
      { line: 2, ms: 60_000 },
      { line: 4, ms: 45_000 },
    ]);
  });

  it("is never under the suite's, outside the known list", () => {
    const found: Record<string, number> = {};
    const where: string[] = [];
    for (const file of specs) {
      const cuts = cutsIn(readFileSync(file, "utf8"), FLOOR);
      if (!cuts.length) continue;
      found[file] = cuts.length;
      if (cuts.length > (KNOWN_CUTS[file] ?? 0))
        where.push(
          ...cuts.map(
            (c) =>
              `${file}:${c.line} gives its test ${c.ms} ms, under the suite's ${FLOOR} ms: drop the line, or give the test more than the suite does`,
          ),
        );
    }
    expect(where).toEqual([]);
    // Exactly the list: a cut that went must leave KNOWN_CUTS too.
    expect(found).toEqual(KNOWN_CUTS);
  });
});
