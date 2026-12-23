import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  SHEET_SHARE,
  spotOf,
} from "../../apps/client/src/boss-skills/kit/sheet-size";
import {
  type Cell,
  pictureOf,
  queueBossSkillSheet,
} from "../../apps/client/src/boss-skills/kit/sheets";
import { useBossSkills } from "../../apps/client/src/boss-skills/switch";

/*
 * A boss's sheet is held smaller on Medium and Low (kit/sheet-size.ts). Its
 * pictures must still lie apart there, or one shows a line of its neighbor.
 */
const sheets = import.meta.glob<Record<string, Cell>>(
  "../../apps/client/src/boss-skills/sheets/*.json",
  { eager: true, import: "default" },
);

it("holds a quarter of the memory on Low, a little over half on Medium", () => {
  expect(SHEET_SHARE.high).toBe(1);
  expect(SHEET_SHARE.medium ** 2).toBeCloseTo(0.56, 2);
  expect(SHEET_SHARE.low ** 2).toBe(0.25);
});
it.each(Object.entries(sheets))(
  "%s: pictures stay a clear px apart at every size",
  (_, cells) => {
    for (const share of Object.values(SHEET_SHARE)) {
      const spots = Object.entries(cells).map(
        ([name, cell]) => [name, spotOf(cell, share)] as const,
      );
      for (const [i, [name, [x, y, w, h]]] of spots.entries()) {
        for (const [other, [ox, oy, ow, oh]] of spots.slice(i + 1))
          expect(
            x + w < ox || ox + ow < x || y + h < oy || oy + oh < y,
            `${name} and ${other} at ${share}`,
          ).toBe(true);
      }
    }
  },
);
describe("a sheet as the fight loads it", () => {
  const boss = "prismatail",
    key = "boss-skills-prismell";
  /** Loads the boss's sheet at a level; what the scene holds after. */
  const load = (level: "high" | "medium" | "low") => {
    const held = new Map<string, { frames: Record<string, number[]> }>(),
      waits = new Map<string, () => void>(),
      add = (name: string) =>
        held.set(name, { frames: {} }) && {
          getSourceImage: () => ({ width: 384, height: 756 }),
          add: (frame: string, _: number, ...spot: number[]) => {
            held.get(name)!.frames[frame] = spot;
          },
        },
      textures = new Map<string, ReturnType<typeof add>>();
    queueBossSkillSheet(
      {
        textures: {
          exists: (name: string) => textures.has(name),
          get: (name: string) => textures.get(name),
          addCanvas: (name: string) => textures.set(name, add(name)),
          remove: (name: string) => held.delete(name),
        },
        load: {
          once: (event: string, then: () => void) => waits.set(event, then),
          image: (name: string) => {
            textures.set(name, add(name));
            waits.get(`filecomplete-image-${name}`)!();
          },
        },
      } as never,
      boss,
      level,
    );
    return held;
  };
  beforeEach(() => {
    useBossSkills(boss, true);
    vi.stubGlobal("document", {
      createElement: () => ({ getContext: () => ({ drawImage: () => {} }) }),
    });
  });
  afterEach(() => {
    load("high");
    useBossSkills(boss, false);
    vi.unstubAllGlobals();
  });
  it.each(["high", "medium", "low"] as const)(
    "on %s holds one sheet, with every picture where it now is",
    (level) => {
      const held = load(level),
        { cell, across, down } = pictureOf(boss, "gem-0"),
        [, , w, h] = held.get(key)!.frames["gem-0"];
      expect([...held.keys()]).toEqual([key]);
      // Drawn at this scale it is as large on the court as it was painted.
      expect(w / across).toBeCloseTo(cell[2]);
      expect(h / down).toBeCloseTo(cell[3]);
      expect(w / cell[2]).toBeCloseTo(SHEET_SHARE[level], 1);
    },
  );
});
