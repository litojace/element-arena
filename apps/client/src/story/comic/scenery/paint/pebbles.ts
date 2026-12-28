/**
 * Loose pebbles on the road (chapter 1: the ground under them hums, and the
 * pebbles jump to it). Three little handfuls, each a thing of its own, so
 * they don't all leap as one.
 */
import { rng, type Ctx } from "./brush";
import type { ScenerySet } from "./scene-picture";
import { pebble } from "./vale-props";

const HANDFUL = { w: 300, h: 90 } as const;

const handful = (seed: number) => (c: Ctx) => {
  const r = rng(seed);
  const n = 9;
  for (let i = 0; i < n; i++)
    pebble(
      c,
      34 + ((i + r() * 0.6) / n) * (HANDFUL.w - 74),
      HANDFUL.h - 16 - r() * 42,
      6 + r() * 7,
      seed * 20 + i,
    );
};

export const PEBBLES_SET = {
  id: "pebbles",
  pictures: {
    "pebbles-a": { ...HANDFUL, paint: handful(3) },
    "pebbles-b": { ...HANDFUL, paint: handful(5) },
    "pebbles-c": { ...HANDFUL, paint: handful(8) },
  },
} satisfies ScenerySet;
