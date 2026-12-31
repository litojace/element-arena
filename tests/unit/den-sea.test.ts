import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SEA_MOMENTS } from "../../apps/client/src/lobby-dens/dens/beach";
import { PAINTED_DIR } from "../../scripts/den-paint/inputs.mjs";

// The Beach Hut's sea (docs/water.md): moments of one swell, each fading in
// as the last fades out.
const CSS = readFileSync(
    "apps/client/src/themes/poster/lobby-dens.css",
    "utf8",
  ),
  ART = readFileSync(PAINTED_DIR + "beach.ts", "utf8");

/** The keyframes' opacity at 0..1 of the loop. */
const stops = [
  ...CSS.match(/@keyframes den-swell \{([\s\S]*?)\n\}/)![1].matchAll(
    /((?:\d+%[,\s]*)+)\{\s*opacity: ([\d.]+)/g,
  ),
]
  .flatMap(([, at, opacity]) =>
    [...at.matchAll(/(\d+)%/g)].map(([, p]) => [+p / 100, +opacity] as const),
  )
  .sort((a, b) => a[0] - b[0]);
function opacity(at: number) {
  const next = stops.findIndex(([p]) => p >= at);
  if (next <= 0) return stops[0][1];
  const [p0, a] = stops[next - 1],
    [p1, b] = stops[next];
  return a + ((b - a) * (at - p0)) / (p1 - p0);
}

describe("the Beach Hut's sea", () => {
  const starts = [...ART.matchAll(/den-swell[^>]*?--at:([\d.]+)/g)].map(
    ([, at]) => +at,
  );

  it("is every moment of the swell, evenly after one another", () => {
    expect(starts).toEqual(
      Array.from({ length: SEA_MOMENTS }, (_, i) => i / SEA_MOMENTS),
    );
  });

  it("melts: the moments' light always adds up to one", () => {
    for (let t = 0; t < 1; t += 0.01) {
      const sum = starts.reduce((s, at) => s + opacity((t - at + 1) % 1), 0);
      expect(sum, `at ${t.toFixed(2)} of the loop`).toBeCloseTo(1, 5);
    }
  });

  it("held still, shows one moment alone", () => {
    const shown = [...ART.matchAll(/den-swell[^>]*?opacity:([\d.]+)/g)].map(
      ([, o]) => +o,
    );
    expect(shown).toEqual([1, ...Array(SEA_MOMENTS - 1).fill(0)]);
  });
});
