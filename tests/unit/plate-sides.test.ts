import { expect, it } from "vitest";
import { PlateSides } from "../../apps/client/src/battle/plate-sides";

it("a plate changes sides by fading out on one and in on the other", () => {
  const sides = new PlateSides();
  expect(sides.follow("me", false, 0)).toEqual({ below: false, shown: 1 });
  const seen = Array.from({ length: 30 }, (_, i) =>
    sides.follow("me", true, i * 16),
  );
  // It never shows on the other side before it has gone from the first.
  const first = seen.findIndex((s) => s.below);
  expect(seen[first - 1].shown).toBeLessThan(0.15);
  expect(seen[first].shown).toBeLessThan(0.15);
  expect(seen.at(-1)).toEqual({ below: true, shown: 1 });
  const jumps = seen.slice(1).map((s, i) => Math.abs(s.shown - seen[i].shown));
  expect(Math.max(...jumps)).toBeLessThan(0.2);
});

it("a change of mind during the fade still ends where it is wanted", () => {
  const sides = new PlateSides();
  sides.follow("me", false, 0);
  sides.follow("me", true, 10);
  let last;
  for (let t = 20; t < 900; t += 16) last = sides.follow("me", false, t);
  expect(last).toEqual({ below: false, shown: 1 });
});
