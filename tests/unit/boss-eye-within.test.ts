import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Ctx } from "../../apps/client/src/boss-redesign/kit/brush";
import { SNOOZAKU_A } from "../../apps/client/src/boss-redesign/snoozaku/design-a";

// Turned three-quarter, Snoozaku's far eye reaches past the edge of the head.
// Its lid and ball stop at that edge (Eye.within, boss-redesign/kit/eye.ts):
// a pale sliver of lid stuck out there. Only the lashes may stand out.

const g = globalThis as Record<string, unknown>;
const saved = g.Path2D;
beforeEach(() => {
  g.Path2D = class {
    moveTo() {}
    lineTo() {}
    quadraticCurveTo() {}
    bezierCurveTo() {}
    closePath() {}
  };
});
afterEach(() => {
  g.Path2D = saved;
});

/** A canvas that only notes, for each fill and stroke, how many clips hold it. */
function clipsCounted() {
  const held: { what: "fill" | "stroke"; clips: number }[] = [];
  const stack: number[] = [];
  let clips = 0;
  const own: Record<string, unknown> = {
    save: () => stack.push(clips),
    restore: () => (clips = stack.pop() ?? 0),
    clip: () => clips++,
    fill: () => held.push({ what: "fill", clips }),
    fillRect: () => held.push({ what: "fill", clips }),
    stroke: () => held.push({ what: "stroke", clips }),
    createLinearGradient: () => ({ addColorStop() {} }),
    createRadialGradient: () => ({ addColorStop() {} }),
  };
  const ctx = new Proxy(own, {
    get: (to, key: string) => to[key] ?? (() => undefined),
  });
  return { ctx: ctx as unknown as Ctx, held };
}

describe("Snoozaku's far eye", () => {
  it.each([0, 1, 2])("stays on the head but for its lashes (view %i)", (v) => {
    const eyes = SNOOZAKU_A.pieces().find((p) => p.name === `eyes_${v}_idle`)!;
    const { ctx, held } = clipsCounted();
    eyes.paint(ctx);
    const loose = held.filter(({ clips }) => clips === 0);
    // The lid, the ball and its light: every one inside the head's outline.
    expect(held.filter(({ clips }) => clips > 0).length).toBeGreaterThan(20);
    // Past it: the brows' one fill each, no more than two eyes have.
    expect(loose.filter(({ what }) => what === "fill").length).toBeLessThan(3);
  });
});
