import type { CharacterId } from "@arena/shared";
import "../../apps/client/src/animation/rig-drawings";
import { afterEach, describe, expect, it } from "vitest";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { creatureLayers } from "../../apps/client/src/creature-design";

/** What hangs or reaches over a redesigned face ends in something: a gat's
 * string in its bead, a headset's boom in its mic, never a bare line. */
const ENDS: [id: CharacterId, skin: string, stroke: string, width: string][] = [
  ["halcyra", "arirang", "#e8d0a0", "1"],
  ["mystowl", "arirang", "#e8d0a0", "1"],
  ["shadopus", "grand-prix", "#2a2a36", "1.6"],
];
afterEach(() => {
  for (const [id] of ENDS) useRedesign(id, null);
});

/** Where the lines of one color and width end. */
const lineEnds = (svg: string, stroke: string, width: string) =>
  [...svg.matchAll(/<path [^>]*>/g)]
    .map(([tag]) => tag)
    .filter(
      (tag) =>
        tag.includes(`stroke="${stroke}"`) &&
        tag.includes(`stroke-width="${width}"`),
    )
    .map((tag) =>
      tag
        .match(/([\d.]+) ([\d.]+)"/)!
        .slice(1)
        .map(Number),
    );
const circles = (svg: string) =>
  [...svg.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)"/g)].map((m) => [
    Number(m[1]),
    Number(m[2]),
  ]);

describe("a line over a redesigned face ends in its bead or mic", () => {
  for (const [id, skin, stroke, width] of ENDS)
    it.each(["down", "left"] as const)(`${id} ${skin}, %s`, (dir) => {
      useRedesign(id, POLISHED[id]!);
      const flame = creatureLayers(id, dir, "normal", {
        skin: `${id}-${skin}`,
        stage: 1,
      }).layers.flame!;
      const ends = lineEnds(flame, stroke, width);
      expect(ends).toHaveLength(1);
      const [x, y] = ends[0];
      const gap = Math.min(
        ...circles(flame).map(([cx, cy]) => Math.hypot(cx - x, cy - y)),
      );
      expect(gap).toBeLessThan(0.5);
    });
});
