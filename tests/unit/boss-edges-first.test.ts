/**
 * What a hit leaves on the floor must not look as if it could still hurt: the
 * bright line at the edge of its area is gone before the rest of it.
 */
import { describe, expect, it } from "vitest";
import type { BossCast } from "../../apps/client/src/boss-performance";
import { drawPulse } from "../../apps/client/src/boss-skills/inkpurr/pulse";
import { drawSnuff } from "../../apps/client/src/boss-skills/inkpurr/snuff";
import type { Landing } from "../../apps/client/src/boss-skills/kit/landings";
import type { Stage } from "../../apps/client/src/boss-skills/kit/stage";
import { drawSet } from "../../apps/client/src/boss-skills/lumiwick/wax";
import { drawSnap } from "../../apps/client/src/boss-skills/lumiwick/wicks";
import { drawChain } from "../../apps/client/src/boss-skills/storm-twins/chain";
import type { RedrawnBoss } from "../../apps/client/src/boss-skills/switch";
import { cast, pictured, type Flat } from "./boss-skills-stage";

const REACH = 240;
const HITS: {
  kind: BossCast["kind"];
  boss: RedrawnBoss;
  draw: (stage: Stage, hit: Landing) => void;
  /** What else its raid has. */
  raid?: object;
  /** Seconds after the hit at which its edge is read, and gone. */
  read: number;
  gone: number;
}[] = [
  {
    ...{ kind: "snuff", boss: "gloomshade", draw: drawSnuff },
    ...{ read: 0.1, gone: 0.33 },
  },
  {
    ...{ kind: "pulse", boss: "gloomshade" },
    draw: (stage, hit) => drawPulse(stage, hit, []),
    // It rolls out to there first.
    ...{ read: 0.42, gone: 0.58 },
  },
  {
    ...{ kind: "chain-lightning", boss: "storm-twins", draw: drawChain },
    ...{ read: 0.1, gone: 0.33 },
  },
  {
    ...{ kind: "bound-wicks", boss: "emberwing" },
    raid: { braziers: [{ x: 0, y: 0 }] },
    draw: (stage, hit) =>
      drawSnap(stage, {
        ...hit,
        warning: { braziers: [0] } as never,
        kept: {},
      }),
    ...{ read: 0.1, gone: 0.33 },
  },
];

describe("the line at the edge of a boss's hit", () => {
  it.each(HITS)(
    "is read as $kind lands, and the first thing to go",
    ({ kind, boss, draw, raid, read, gone }) => {
      /** How strong the line at the hit's reach is, `age` s after it. */
      const edgeAt = (age: number) => {
        const flat: Flat = { circles: [], boxes: [], pens: [] };
        pictured(
          false,
          { boss, flat, raid: { revealUntil: 99, ...raid } },
          (stage) =>
            draw(stage, {
              cast: cast(kind, { radius: REACH }),
              age,
              landed: 10 - age,
              kept: {},
            }),
        );
        return Math.max(
          0,
          ...flat
            .pens!.filter((p) => Math.abs(p.r - REACH) < 6)
            .map((p) => p.alpha),
        );
      };
      expect(edgeAt(read)).toBeGreaterThan(0.5);
      for (let age = gone; age < 1; age += 0.05) expect(edgeAt(age)).toBe(0);
    },
  );
});

describe("wax that has burnt out", () => {
  it("loses its bright edge first, with a fade", () => {
    const edgeAt = (age: number) => {
      const flat: Flat = { circles: [], boxes: [], pens: [] };
      pictured(false, { boss: "emberwing", flat }, (stage) =>
        drawSet(stage, {
          ...{ key: "pool-1", kind: "pool", x: 800, y: 450, radius: 120 },
          ...{ before: 0, ran: 9, age, seed: 1 },
        }),
      );
      return Math.max(0, ...flat.pens!.map((p) => p.alpha));
    };
    expect(edgeAt(0)).toBe(1);
    expect(edgeAt(0.08)).toBeGreaterThan(0.2);
    expect(edgeAt(0.08)).toBeLessThan(0.8);
    expect(edgeAt(0.2)).toBe(0);
  });
});
