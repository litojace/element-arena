import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const EPISODE = join(__dirname, "../../scripts/series/episodes/ep3");
/** Where things lie over a tail on purpose, and why. */
const MEANT: Readonly<Record<string, string>> = {
  "clips/three-clinks.ts": "seen from behind it: shot 15",
  "shots/asleep-on-tail.ts": "the tail goes round who sleeps on it: shot 47",
  "shots/second-visitor.ts": "a badge and keys on its very tip: 53 to 62",
  "clips/hides-behind-pipe.ts": "the same keys: shot 60",
};
const sources = ["clips", "shots", "props"].flatMap((folder) =>
  readdirSync(join(EPISODE, folder))
    .filter((file) => file.endsWith(".ts"))
    .map((file) => `${folder}/${file}`),
);
/** A tail, and after it in the same list what hangs on it. */
const UNDER_ITS_THINGS = /coilTail\([\w.]+\),\s*stuckOn\(/;

describe("episode 3: what hangs on Coilemur's tail", () => {
  it("is behind the tail, seen from in front (the owner, 1 Jan)", () => {
    const over = sources.filter((file) =>
      UNDER_ITS_THINGS.test(readFileSync(join(EPISODE, file), "utf8")),
    );
    expect(over.filter((file) => !(file in MEANT))).toEqual([]);
  });
  it("has no reason left over for a place that is mended", () => {
    for (const file of Object.keys(MEANT))
      expect(
        UNDER_ITS_THINGS.test(readFileSync(join(EPISODE, file), "utf8")),
        file,
      ).toBe(true);
  });
});
