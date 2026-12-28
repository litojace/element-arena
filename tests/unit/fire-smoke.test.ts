/** The smoke of a fire (fire/smoke.ts): one soft trail, never a string of beads. */
import { describe, expect, it, vi } from "vitest";
import { CHARACTERS } from "@arena/shared";
import { HANGS, smokeTrail } from "../../apps/client/src/fire/smoke";
import { fxFor, type Fx } from "../../apps/client/src/fx-engine";
import { playCast } from "../../apps/client/src/skill-effects";
import { fakeScene } from "./ultimate-scene";

const FALLS = 0.6,
  FRAME = 1 / 60;
/** Chestnut Storm's burr: slow at first, then faster and faster. */
const at = (seconds: number) => {
  const k = seconds / FALLS;
  return { x: 500 + 58 * (1 - k), y: 388 - 500 * (1 - k ** 2.1) };
};

interface Puff {
  x: number;
  y: number;
  alpha: number;
  /** Half its height. */
  tall: number;
}
/** The puffs of one frame, `since` seconds into the fall, the newest first. */
function puffs(
  since: number,
  { lavish = true, fighters = [] as object[] } = {},
) {
  const drawn: Puff[] = [],
    fx = {
      lavish,
      fighters: () => fighters,
      soft: (
        x: number,
        y: number,
        radius: number,
        _color: number,
        alpha: number,
        stretch: number,
      ) => drawn.push({ x, y, alpha, tall: radius * stretch }),
    };
  smokeTrail(fx as unknown as Fx, {
    at,
    since,
    falls: FALLS,
    seed: 3,
    depth: 0,
  });
  return drawn;
}
const frames = (to: number) =>
  Array.from({ length: Math.floor(to / FRAME) }, (_, i) => (i + 1) * FRAME);

describe("the smoke behind a falling fire", () => {
  it.each([
    ["High", true],
    ["Low", false],
  ])("is one trail on %s: each puff runs into the next", (_, lavish) => {
    for (const since of frames(FALLS + HANGS)) {
      const seen = puffs(since, { lavish });
      for (let i = 1; i < seen.length; i++) {
        const [below, above] = [seen[i - 1], seen[i]];
        // A soft puff is at half its strength a third of the way out.
        expect(
          below.y - above.y,
          `${since.toFixed(2)} s, puff ${i}`,
        ).toBeLessThan((below.tall + above.tall) * 0.36);
      }
    }
  });
  it("hangs where it was left, down to the floor and no further", () => {
    const [early] = puffs(0.5),
      later = puffs(0.55);
    expect(
      later.some((p) => Math.hypot(p.x - early.x, p.y - early.y) < 8),
    ).toBe(true);
    for (const since of frames(FALLS + HANGS))
      for (const p of puffs(since)) expect(p.y).toBeLessThan(388);
  });
  it("fades in and out, also once the fire is down: nothing blinks", () => {
    const near = (p: Puff, all: Puff[]) =>
      all.find((q) => Math.hypot(p.x - q.x, p.y - q.y) < 6);
    let before: Puff[] = [];
    for (const since of frames(FALLS + HANGS + 2 * FRAME)) {
      const now = puffs(since);
      for (const p of now)
        expect(Math.abs(p.alpha - (near(p, before)?.alpha ?? 0))).toBeLessThan(
          0.2,
        );
      for (const p of before)
        if (!near(p, now)) expect(p.alpha).toBeLessThan(0.02);
      before = now;
    }
    expect(before).toEqual([]);
  });
  it("is lighter on Low, and few puffs on both", () => {
    const most = (lavish: boolean) =>
      Math.max(
        ...frames(FALLS + HANGS).map((s) => puffs(s, { lavish }).length),
      );
    expect(most(true)).toBeLessThanOrEqual(7);
    expect(most(false)).toBeLessThanOrEqual(4);
  });
  it("thins out over a fighter", () => {
    const [clear] = puffs(0.54),
      [over] = puffs(0.54, { fighters: [{ x: clear.x, y: clear.y }] });
    expect(clear.alpha).toBeGreaterThan(0);
    expect(over.alpha).toBe(0);
  });
});

describe("Pyranda's throws", () => {
  it("puff soft smoke off her tail, no hard-edged discs", () => {
    const { scene, circles } = fakeScene({ held: true }),
      soft = vi.spyOn(fxFor(scene), "soft"),
      { basic, color } = CHARACTERS.pyranda;
    playCast(scene, basic, 300, 300, 0, color, false);
    expect(soft).toHaveBeenCalled();
    expect(circles).toEqual([]);
  });
});
