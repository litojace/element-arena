import { describe, expect, it } from "vitest";
import { CHARACTERS, ULT_SLOT } from "@arena/shared";
import { fxFor } from "../../apps/client/src/fx-engine";
import { playCast } from "../../apps/client/src/skill-effects";
import { moonLands } from "../../apps/client/src/ultimate-fx/full-moon";
import { fakeScene } from "./ultimate-scene";

const MOVE = CHARACTERS.astrabun.skills[ULT_SLOT],
  COLOR = CHARACTERS.astrabun.color,
  AT = { x: 500, y: 400 };

/** The moon and the shadow under it, `k` of the way from its landing to gone. */
function lying(k: number) {
  const { scene, outlines, ellipses } = fakeScene();
  let draw: (k: number) => void = () => undefined;
  // It lands with the blow: no drop of its own to wait for.
  const landed = { ...MOVE, cast: MOVE.cast || 0.1 };
  moonLands(scene, landed, AT.x, AT.y, COLOR, (_ms, each) => (draw = each));
  outlines.length = ellipses.length = 0;
  fxFor(scene).time += 16;
  draw(k);
  // Its whole disc is the first shape it draws.
  return { disc: outlines[0], shadows: ellipses.slice(0, 2) };
}

describe("Full Moon", () => {
  it("leaves nothing lying where Astrabun was", () => {
    const { scene, outlines, ellipses } = fakeScene();
    playCast(scene, MOVE, ...([AT.x, AT.y, 0, COLOR, false] as const));
    expect([...outlines, ...ellipses]).toEqual([]);
  });

  it("is round from its landing until the floor has taken it", () => {
    let last = Infinity;
    for (const k of [0, 0.02, 0.08, 0.3, 0.5, 0.65, 0.78]) {
      const from = lying(k).disc.map((p) => Math.hypot(p.x - AT.x, p.y - AT.y)),
        near = Math.min(...from),
        far = Math.max(...from);
      expect(far - near, `at ${k}`).toBeLessThan(0.01);
      expect(far, `at ${k}`).toBeLessThan(MOVE.radius);
      // It fades as it sinks: it never ends as a ball under Astrabun's feet.
      if (k > 0.3) expect(far, `at ${k}`).toBeLessThanOrEqual(last);
      last = far;
    }

    expect(last).toBeLessThan(MOVE.radius * 0.6);
  });

  it("rests on the floor: its shadow shows below it, inside its ground", () => {
    const { disc, shadows } = lying(0.2),
      foot = Math.max(...disc.map((p) => p.y));
    expect(shadows).toHaveLength(2);
    for (const [, y, wide, high] of shadows) {
      expect(high).toBe(wide);
      expect(y + high / 2).toBeGreaterThan(foot + 6);
      expect(y + high / 2).toBeLessThanOrEqual(AT.y + MOVE.radius);
    }
  });
});
