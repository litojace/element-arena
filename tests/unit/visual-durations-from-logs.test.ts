import { describe, expect, it } from "vitest";
import {
  attemptIn,
  durationsInLogs,
} from "../../scripts/visual-durations-from-logs.mjs";

// Each visual test's time, read from the shards' job logs
// (scripts/visual-durations-from-logs.mjs): the same keys and rules as the
// durations reporter's.
const at = "2026-12-28T17:36:24.0747098Z ";
const line = (mark: string, test: string) =>
  `${at}  ${mark}  12 tests/visual/${test}`;

describe("visual times from the job logs", () => {
  it("reads a test's key and time, whatever unit it is printed in", () => {
    const time = (printed: string) =>
      attemptIn(line("✓", `a.spec.ts:3:1 › on a phone › opens (${printed})`));
    expect(time("14.8s")).toEqual({
      key: "a.spec.ts › on a phone › opens",
      result: { status: "passed", duration: 14_800 },
    });
    expect(time("812ms")?.result.duration).toBe(812);
    expect(time("1.2m")?.result.duration).toBe(72_000);
  });

  it("keeps brackets that belong to the title", () => {
    expect(
      attemptIn(line("✓", "a.spec.ts:3:1 › ch6 (1 of 6) at 844x390 (9.0s)"))
        ?.key,
    ).toBe("a.spec.ts › ch6 (1 of 6) at 844x390");
  });

  it("sees through the log's colours", () => {
    const coloured = `${at}  \x1b[32m✓\x1b[39m  12 tests/visual/a.spec.ts:3:1 › opens\x1b[2m (2.0s)\x1b[22m`;
    expect(attemptIn(coloured)?.result.duration).toBe(2000);
  });

  it("passes over every other line", () => {
    for (const other of [
      `${at}##[group]Run npx playwright test`,
      `${at}  1) tests/visual/a.spec.ts:3:1 › opens ─────`,
      `${at}  12 passed (1.2m)`,
      "",
    ])
      expect(attemptIn(other), other).toBeNull();
  });

  it("keeps a retried test's passing time, and counts a skipped one as none", () => {
    const shard1 = [
      line("✘", "b.spec.ts:3:1 › wins (6.7s)"),
      line("✓", "b.spec.ts:3:1 › wins (retry #1) (13.2s)"),
    ].join("\n");
    const shard2 = [
      line("-", "a.spec.ts:9:1 › measures"),
      line("✓", "a.spec.ts:3:1 › opens (800ms)"),
    ].join("\n");
    const times = durationsInLogs([shard1, shard2]);
    expect(times).toEqual({
      "a.spec.ts › measures": 0,
      "a.spec.ts › opens": 0.8,
      "b.spec.ts › wins": 13.2,
    });
    expect(Object.keys(times)).toEqual(Object.keys(times).sort());
  });
});
