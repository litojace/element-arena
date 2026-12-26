import { describe, expect, it, vi } from "vitest";
import type { PicturePlace } from "../../apps/client/src/battle/fx-pictures";
import {
  fireBed,
  fireColumn,
  flameAlone,
  flamesTogether,
  type Flame,
} from "../../apps/client/src/fire/burning";
import {
  fireRing,
  placesRound,
  type Ring,
} from "../../apps/client/src/fire/ring";
import {
  BEATS,
  BED_BEATS,
  SHAPES,
  type Burns,
} from "../../apps/client/src/fire/shapes";
import { COALS, FIRE, fireTones } from "../../apps/client/src/fire/tones";
import { fxFor } from "../../apps/client/src/fx-engine";
import {
  flameTail,
  flameTongue,
} from "../../apps/client/src/ultimate-fx/flames";
import { fireBox, FIRE_SHEETS } from "./fire-boxes";
import { fakeScene } from "./ultimate-scene";

/** The painted fire every skill burns with (apps/client/src/fire/). */

const KINDS = Object.keys(SHAPES) as Burns[];
/** What `draw` places, on a stage of its own. */
function placed(
  draw: (fx: ReturnType<typeof fxFor>, scene: any) => void,
  look: object = {},
) {
  const { scene } = fakeScene(),
    fx = fxFor(scene),
    all: PicturePlace[] = [];
  Object.assign(fx, look);
  vi.spyOn(fx, "picture").mockImplementation((p) => void all.push(p));
  draw(fx, scene);
  return all;
}
const flame = (more: Partial<Flame> = {}): Flame => ({
  ...{ x: 300, y: 300, wide: 40, tall: 50, seed: 1, time: 0 },
  ...{ tones: FIRE, depth: 2, ...more },
});

describe("the four painted fires", () => {
  it.each(KINDS)("%s has a picture for every beat of all it draws", (burns) => {
    const sheet = FIRE_SHEETS[burns],
      names = ["lick", "run", "clump-a", "clump-b"];
    // Nothing flies with candle fire.
    if (burns !== "candle") names.push("tail");
    if (SHAPES[burns].edged) names.push("clump-a-ink", "clump-b-ink");
    for (const name of names)
      for (let i = 0; i < BEATS; i++)
        expect(sheet[`${name}-${i}`], `${name}-${i}`).toBeDefined();
  });
  it("has a column of molten fire and a bed of coals", () => {
    for (let i = 0; i < BEATS; i++)
      for (const name of ["column", "footing", "breath"])
        expect(FIRE_SHEETS.molten[`${name}-${i}`]).toBeDefined();
    for (let i = 0; i < BED_BEATS; i++)
      expect(FIRE_SHEETS.coals[`bed-${i}`]).toBeDefined();
  });
  it("burns at any time, before 0 as well: a frame that throws ends the game", () => {
    for (const time of [-90_000, -350, -1, 0, 1, 123_456_789])
      expect(() =>
        placed((fx) => {
          for (const burns of KINDS) {
            const tones = { ...FIRE, burns };
            flameAlone(fx, flame({ time, tones }));
            flamesTogether(fx, [flame({ time, tones })]);
          }
          const at = { x: 0, y: 0, seed: 3, time };
          fireBed(fx, { ...at, r: 90, tones: COALS });
          fireColumn(fx, {
            ...{ x: 0, foot: 300, top: 0, half: 40, time, depth: 2 },
            tones: FIRE,
          });
        }),
      ).not.toThrow();
  });
});

describe("a flame that moves and swells", () => {
  /** Whether it shows a mirrored picture, and which one. */
  const look = (p: PicturePlace) => `${p.frame} ${Math.sign(p.scaleX)}`;
  it("is the same flame all the way, never another one", () => {
    const g = (scene: any) => ({ scene, depth: 2 }) as any,
      seen = { tongue: new Set<string>(), tail: new Set<string>() };
    for (let i = 0; i < 40; i++) {
      const [tongue] = placed((_, s) =>
          flameTongue(g(s), 300 + i * 2.6, 300, 6 + i * 0.2, 40, 5),
        ),
        [tail] = placed((_, s) =>
          flameTail(g(s), 300 + i * 2.6, 300, 6 + i * 0.2, 40, 0, 5),
        );
      seen.tongue.add(look(tongue));
      seen.tail.add(look(tail));
    }
    expect([...seen.tongue]).toHaveLength(1);
    expect([...seen.tail]).toHaveLength(1);
  });
});

describe("a ring of fire", () => {
  const ring = (more: Partial<Ring> = {}): Ring => ({
    ...{ x: 800, y: 450, r: 220, squash: 1, tall: 80, apart: 60 },
    ...{ seed: 5, time: 1000, tones: FIRE, people: [], ...more },
  });
  const isLow = (p: PicturePlace) => p.frame.startsWith("run");

  it("keeps every flame it has as it grows, and brings new ones in from nothing", () => {
    let last = placesRound(20, 60).spots;
    for (let r = 21; r < 700; r++) {
      const now = placesRound(r, 60).spots;
      for (const s of last) {
        const same = now.find((n) => Math.abs(n.a - s.a) < 1e-9);
        expect(same?.seed, `at ${r}`).toBe(s.seed);
        expect(Math.abs(same!.grown - s.grown)).toBeLessThan(0.25);
      }
      for (const n of now)
        if (!last.some((s) => Math.abs(n.a - s.a) < 1e-9))
          expect(n.grown).toBeLessThan(0.25);
      last = now;
    }
  });
  it.each([80, 160, 220, 340, 460])(
    "burns all the way round, with no bare stretch as long as a flame, %d wide",
    (r) => {
      const boxes = placed((fx) => fireRing(fx, ring({ r })))
        .filter((p) => (p.alpha ?? 1) > 0.3)
        .map((p) => fireBox(p)!.corners);
      let bare = 0,
        longest = 0;
      const step = 4 / r;
      for (let a = 0; a < Math.PI * 4; a += step) {
        const x = 800 + (r - 12) * Math.cos(a),
          y = 450 + (r - 12) * Math.sin(a),
          burns = boxes.some((all) => {
            const xs = all.map((c) => c.x),
              ys = all.map((c) => c.y);
            return (
              Math.min(...xs) < x &&
              Math.max(...xs) > x &&
              Math.min(...ys) < y &&
              // The flames of its front stand a little further out.
              Math.max(...ys) + 8 > y
            );
          });
        bare = burns ? 0 : bare + 4;
        longest = Math.max(longest, bare);
      }
      expect(longest).toBeLessThan(56);
    },
  );
  it("stands inside of its edge, so the edge reads", () => {
    for (const p of placed((fx) => fireRing(fx, ring())))
      expect(
        Math.hypot(p.x - 800, p.y - (isLow(p) ? 2 : 0) - 450),
      ).toBeLessThan(220 - 4);
  });
  it.each([160, 220, 340])(
    "has every flame's foot on the wall, never in the air inside of it, %d wide",
    (r) => {
      for (let seed = 0; seed < 12; seed++)
        for (const p of placed((fx) => fireRing(fx, ring({ r, seed })))) {
          if (isLow(p)) continue;
          const [, , , , , , density] = FIRE_SHEETS.molten[p.frame],
            [half] =
              SHAPES.molten.clumps[p.frame.startsWith("clump-a") ? 0 : 1],
            wide = 2 * half * Math.abs(p.scaleX) * density,
            // Either end of its foot, on the wall's own slope.
            ends = [-wide / 2, wide / 2].map((along) =>
              Math.hypot(
                p.x + along * Math.cos(p.rotation ?? 0) - 800,
                p.y + along * Math.sin(p.rotation ?? 0) - 450,
              ),
            );
          expect(r - Math.min(...ends), `${seed}`).toBeLessThan(36);
        }
    },
  );
  it("has flames of every height: tall ones, low ones, bare stretches", () => {
    const tall = placed((fx) => fireRing(fx, ring()))
      .filter((p) => /^clump-.-\d/.test(p.frame))
      .map((p) => p.scaleY);
    expect(Math.max(...tall) / Math.min(...tall)).toBeGreaterThan(2);
  });
  it("draws what is nearer over what is further", () => {
    // One with no dark edge: that lies behind them all.
    const tones = { ...FIRE, burns: "candle" as const },
      { scene } = fakeScene();
    for (const p of placed((fx) => fireRing(fx, ring({ tones }))))
      expect(p.depth).toBeCloseTo(fxFor(scene).standDepth(p.y), 6);
  });
  it("dies down where it has no room, and goes out by a fade", () => {
    const at = (left: number) =>
      placed((fx) => fireRing(fx, ring({ room: () => left })));
    expect(at(0)).toEqual([]);
    const alphas = [0.05, 0.2, 0.4, 0.6].map((left) =>
      Math.max(...at(left).map((p) => p.alpha ?? 1)),
    );
    expect(alphas[0]).toBeLessThan(0.05);
    expect(alphas).toEqual([...alphas].sort((a, b) => a - b));
    expect(alphas.at(-1)).toBe(1);
  });
  it("stands without its low fire where the floor burns itself", () => {
    const bare = placed((fx) => fireRing(fx, ring({ bare: true })));
    expect(bare.filter(isLow)).toEqual([]);
    // The flames that rise out of it are the same ones, none missing.
    const joined = placed((fx) => fireRing(fx, ring()));
    expect(bare.length).toBeGreaterThan(4);
    expect(joined).toEqual(expect.arrayContaining(bare));
  });
  it("goes out by a fade, its low fire never a flat streak", () => {
    const last = [0.4, 0.3, 0.2, 0.1, 0.02].map((high) => {
      const all = placed((fx) => fireRing(fx, ring({ high }))),
        low = all.filter((p) => p.frame.startsWith("run"));
      for (const p of low)
        expect(Math.abs(p.scaleX / p.scaleY), `${high}`).toBeLessThan(5);
      return Math.max(0, ...all.map((p) => p.alpha ?? 1));
    });
    expect(last).toEqual([...last].sort((a, b) => b - a));
    expect(last.at(-1)).toBeLessThan(0.05);
  });
  it("lets whoever stands behind it be seen", () => {
    // Right behind its front, where a fighter's body is.
    const who = { x: 800, y: 450 + 180 },
      alpha = (people: { x: number; y: number }[]) =>
        Math.min(
          ...placed((fx) => fireRing(fx, ring({ people })))
            .filter((p) => Math.abs(p.x - who.x) < 25 && p.y > who.y)
            .map((p) => p.alpha ?? 1),
        );
    expect(alpha([])).toBe(1);
    expect(alpha([who])).toBeLessThan(0.7);
  });
  it("is lighter on Low, never gone", () => {
    const area = (look: object) =>
        placed((fx) => fireRing(fx, ring()), look).reduce(
          (sum, p) => sum + fireBox(p)!.area,
          0,
        ),
      low = area({ density: 0.35 });
    expect(low).toBeGreaterThan(0);
    expect(low).toBeLessThan(area({}));
  });
});

describe("a fire's colours", () => {
  it("are its fighter's: warm ones burn as fire does, cold ones in their own", () => {
    expect(fireTones(0xff6a2b, "molten")).toEqual(FIRE);
    expect(fireTones(0xff6a2b, "coals")).toEqual(COALS);
    const cold = fireTones(0x3060ff, "molten");
    expect(cold.body & 255).toBeGreaterThan(cold.body >> 16);
    expect(cold.burns).toBe("molten");
    // Looked up for every flame of a frame: made once.
    expect(fireTones(0x3060ff, "molten")).toBe(cold);
  });
});
