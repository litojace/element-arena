import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  byTurns,
  STORM_ROUND,
} from "../../apps/client/src/story/comic/backdrops/lightning";

/** Lightning in the comics' skies: it flares and fades, and never flickers. */
const css = readFileSync(
  new URL(
    "../../apps/client/src/themes/poster/story-storm.css",
    import.meta.url,
  ),
  "utf8",
);
/** The strike's stops: at which part of the round, how bright. */
const stops = [
  ...css
    .slice(css.indexOf("@keyframes sc-strikes"))
    .matchAll(/([\d.%,\s]+)\{\s*opacity: ([\d.]+);/g),
].flatMap(([, ats, opacity]) =>
  ats
    .split(",")
    .map((at) => ({ at: parseFloat(at) / 100, lit: Number(opacity) })),
);

describe("lightning", () => {
  it("starts and ends each round dark, so that no round cuts into the next", () => {
    expect(stops[0]).toEqual({ at: 0, lit: 0 });
    expect(stops.at(-1)).toEqual({ at: 1, lit: 0 });
  });

  it("ramps every flare over a tenth of a second or more", () => {
    for (let i = 1; i < stops.length; i++)
      expect((stops[i].at - stops[i - 1].at) * STORM_ROUND).toBeGreaterThan(
        100,
      );
  });

  it("flares at most three times in any second, all its bolts together", () => {
    const peaks = stops.filter(
      ({ lit }, i) =>
        lit > (stops[i - 1]?.lit ?? 1) && lit > (stops[i + 1]?.lit ?? 1),
    );
    const bolts = byTurns([{ picture: "west" }, { picture: "east" }]);
    const flares = [0, 1, 2]
      .flatMap((round) =>
        bolts.flatMap(({ strikes }) =>
          peaks.map(({ at }) => strikes!.at + (round + at) * strikes!.every),
        ),
      )
      .sort((a, b) => a - b);
    expect(flares.length).toBeGreaterThan(6);
    for (const from of flares)
      expect(
        flares.filter((at) => at >= from && at < from + 1000).length,
      ).toBeLessThanOrEqual(3);
  });
});
