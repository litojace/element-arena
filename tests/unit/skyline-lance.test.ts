import { describe, expect, it, vi } from "vitest";
import { CHARACTERS, ULT_SLOT } from "@arena/shared";
import { playBeam, drawWindup } from "../../apps/client/src/skill-effects";
import { Fx } from "../../apps/client/src/fx-engine";
import {
  skylineLance,
  thrown,
} from "../../apps/client/src/ultimate-fx/skyline-lance";
import { fakeScene } from "./ultimate-scene";

const FRAME = 1 / 60;
const from = { x: 200, y: 400 },
  far = { x: 900, y: 440 };

describe("Skyline Lance", () => {
  const ability = CHARACTERS.halcyra.skills[ULT_SLOT];

  it("is thrown from where it was held, and never goes back", () => {
    let last = from.x + 60;
    for (let t = 0; t <= 0.05; t += FRAME / 4) {
      const { tip } = thrown(from, far, 0, t, false);
      expect(tip.x, `at ${t}`).toBeGreaterThanOrEqual(last - 1);
      last = tip.x;
    }
  });

  it("is in the floor within 0.04 s of the hit it shows", () => {
    expect(thrown(from, far, 0, 0, false).flown).toBeGreaterThan(0);
    expect(thrown(from, far, 0, 0.04, false).flown).toBe(1);
    expect(thrown(from, far, 0, 0, true).flown, "less motion").toBe(1);
  });

  it("goes into the floor only once its point is there, never cut before", () => {
    for (let t = 0; t <= 0.3; t += FRAME / 4) {
      const { tip, back, sunk } = thrown(from, far, 0, t, false),
        // Where its point is, whole.
        point = tip.y + back.y * sunk;
      if (sunk > 0.5) expect(far.y - point, `at ${t}`).toBeLessThan(1.5);
    }
    expect(thrown(from, far, 0, 0.3, false).sunk).toBeGreaterThan(10);
  });

  it("thrown down the court, stands where its point is, not where Halcyra does", () => {
    const { scene } = fakeScene(),
      stand = vi.spyOn(Fx.prototype, "stand"),
      [y, ty] = [300, 560];
    // Well after it struck: her wings are folded, only the lance is there.
    skylineLance(scene, ability, 200, y, 260, ty, 1, (_ms, draw) => draw(0.4));
    const rows = stand.mock.calls.map(([row]) => row);
    stand.mockRestore();
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) expect(Math.abs(row - ty)).toBeLessThan(20);
  });

  it("leaves the whole lane it warned of to fade: no cut end", () => {
    const longest = (made: ReturnType<typeof fakeScene>) =>
        Math.max(
          ...made.outlines.flat().map((p) => p.x),
          ...made.lines.map((l) => Math.max(l[0], l[2])),
        ),
      warned = fakeScene({ held: true }),
      struck = fakeScene({ moments: [0] });
    drawWindup(
      warned.graphics(),
      ability,
      ...([200, 400, 0, 900, 400, 0x88aaff, 1, 600] as const),
    );
    // Somebody stopped it half way.
    playBeam(struck.scene, ability, 200, 400, 800, 400, 0x88aaff, false);
    expect(longest(warned)).toBeGreaterThan(200 + ability.range - 5);
    expect(longest(struck)).toBeCloseTo(longest(warned), 0);
  });
});
