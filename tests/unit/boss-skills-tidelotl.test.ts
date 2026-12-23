import { expect, it } from "vitest";
import {
  standsAt,
  swellOf,
} from "../../apps/client/src/boss-skills/tidelotl/bubbles";
import { TIDEWYRM } from "../../packages/shared/src/raid";

/** A barrage as the server fires it, this far from Tidelotl. */
function barrage(count: number, far: number) {
  const { radius, spread } = TIDEWYRM.bubbles;
  return Array.from({ length: count }, (_, i) => {
    const a = -spread / 2 + (spread * i) / (count - 1);
    return {
      key: `bubble-${40 + i}`,
      kind: "bubble",
      x: Math.cos(a) * far,
      y: Math.sin(a) * far,
      radius,
    };
  });
}

it("a barrage is big and small bubbles, not one long string", () => {
  for (const count of [7, 9, 11])
    for (const far of [80, 140]) {
      const all = barrage(count, far),
        sizes = all.map((b) => swellOf(b, all));
      for (let i = 1; i < sizes.length; i++)
        expect(Math.abs(sizes[i] - sizes[i - 1])).toBeGreaterThan(0.2);
    }
});

it("leaves no hole a raider could take for a way through", () => {
  for (const count of [7, 9, 11])
    for (let far = 60; far < 620; far += 20) {
      const all = barrage(count, far);
      for (let i = 1; i < all.length; i++) {
        const [a, b] = [all[i - 1], all[i]],
          hole =
            Math.hypot(a.x - b.x, a.y - b.y) -
            a.radius * swellOf(a, all) -
            b.radius * swellOf(b, all),
          real = Math.hypot(a.x - b.x, a.y - b.y) - a.radius - b.radius;
        expect(hole).toBeLessThanOrEqual(Math.max(1, real));
      }
    }
});

it("is drawn nearly as big as it hits from the start, and as big once two only touch", () => {
  for (const count of [7, 9, 11])
    for (let far = 40; far < 620; far += 20) {
      const all = barrage(count, far),
        apart = Math.hypot(all[1].x - all[0].x, all[1].y - all[0].y);
      for (const b of all) {
        expect(swellOf(b, all)).toBeGreaterThan(0.7);
        if (apart >= 2 * b.radius) expect(swellOf(b, all)).toBe(1);
      }
    }
});

it("a bubble with room round it is drawn at the size it hits", () => {
  const all = barrage(7, 560);
  for (const b of all) expect(swellOf(b, all)).toBe(1);
});

it("each big bubble is whole: the small ones beside it stand behind it", () => {
  for (const count of [7, 9, 11])
    for (const far of [80, 140, 240]) {
      const all = barrage(count, far);
      all.forEach((b, i) => {
        const small = Number(b.key.slice(7)) % 2 === 1;
        if (!small) return expect(standsAt(b, all)).toBe(b.y);
        for (const o of [all[i - 1], all[i + 1]])
          if (o && Math.hypot(o.x - b.x, o.y - b.y) < 2 * b.radius)
            expect(standsAt(b, all)).toBeLessThanOrEqual(o.y);
      });
    }
});
