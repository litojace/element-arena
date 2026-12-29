import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { BOSS_FRAMES } from "../../apps/client/src/boss-frames";

/** The hall card's picture area at 667x375, narrower than its 2:3 picture. */
const CARD = 163 / 290;
const PICTURE = 600 / 900;
/** What each boss holds out to one side, across its vertical picture. */
const PROPS = [
  { boss: "tidewyrm", what: "the spade's grip", at: 0.93 },
  { boss: "gloomshade", what: "the moon on the tail", at: 0.1 },
  { boss: "somnara", what: "the star on the rod", at: 0.97 },
  { boss: "emberwing", what: "the flame on the marshmallow", at: 0.9 },
  { boss: "storm-twins", what: "Crackle's outer wire", at: 0.97 },
] as const;

// The cards kept the older paintings' zoom, which cut these three off
// (28 Dec 2026).
it.each(PROPS)("shows $what whole on the hall's card", ({ boss, at }) => {
  const shown = CARD / PICTURE,
    left = BOSS_FRAMES[boss].card * (1 - shown);
  expect(at).toBeGreaterThan(left + 0.02);
  expect(at).toBeLessThan(left + shown - 0.02);
});

it("draws the hall's cards at their picture's own size", () => {
  const css = readFileSync(
    new URL("../../apps/client/src/screens/raid-hall.css", import.meta.url),
    "utf8",
  );
  const rest = [
    ...css.matchAll(/^\.rh-card[^{}]*\.rh-card-art\s+img[^{}]*\{([^}]*)\}/gm),
  ]
    .filter(([rule]) => !rule.includes(":hover"))
    .map(([, body]) => body);
  expect(rest.join("\n")).not.toMatch(/transform:\s*scale\(/);
  expect(css).not.toContain("--card-zoom");
});
