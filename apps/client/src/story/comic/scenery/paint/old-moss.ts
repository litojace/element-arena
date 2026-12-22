/**
 * Moss grown over someone who has sat still for longer than anybody
 * remembers (the finale's panel 3): thick over a shoulder, thinning down the
 * back, a few strands hanging, a small fern. One for each of the two, never
 * the same twice. Lit as the bed they sit on is (roots-burrow.ts).
 */
import { css, rng, type Ctx } from "./brush";
import { cushion, moss } from "./roots-burrow";
import { fern } from "./roots-props";
import { OLD_SEATS } from "./roots-tunnel-seats";

export const OLD_MOSS_SIZE = { w: 420, h: 380 } as const;
/** Where on the floor its light is taken from. */
const LIT_AT = { x: OLD_SEATS[0], y: 560 };

/** `patches`: middle, half width and height, how many tufts. */
interface Growth {
  seed: number;
  patches: readonly (readonly [number, number, number, number, number])[];
  strands: readonly (readonly [x: number, y: number, long: number])[];
  fern: readonly [x: number, y: number, s: number];
}
const GROWTHS = {
  shoulder: {
    seed: 211,
    patches: [
      [130, 130, 92, 44, 90],
      [215, 172, 84, 30, 56],
      [96, 196, 40, 46, 38],
      [286, 252, 46, 24, 26],
    ],
    strands: [
      [84, 220, 84],
      [112, 212, 52],
      [178, 186, 66],
      [238, 190, 40],
    ],
    fern: [136, 116, 74],
  },
  crown: {
    seed: 223,
    patches: [
      [270, 122, 78, 38, 72],
      [330, 178, 44, 52, 44],
      [196, 214, 62, 26, 40],
      [128, 286, 40, 22, 22],
    ],
    strands: [
      [344, 214, 96],
      [316, 206, 58],
      [206, 228, 46],
    ],
    fern: [300, 112, 60],
  },
} as const satisfies Record<string, Growth>;

export const oldMoss = (which: keyof typeof GROWTHS) => (c: Ctx) => {
  const grown: Growth = GROWTHS[which];
  const r = rng(grown.seed);
  const tufts = grown.patches.flatMap(([x, y, wide, tall, n]) =>
    Array.from({ length: n }, () => {
      const a = r() * Math.PI * 2,
        d = Math.sqrt(r());
      return {
        x: x + Math.cos(a) * d * wide,
        y: y + Math.sin(a) * d * tall,
        s: 11 + r() * 11 * (1.2 - d * 0.7),
        k: r(),
      };
    }),
  );
  for (const [x, y, long] of grown.strands)
    for (let k = 0; k < long; k += 7)
      tufts.push({
        x: x + Math.sin(k / 17 + x) * 4,
        y: y + k,
        s: 8.5 - (k / long) * 5,
        k: r(),
      });
  tufts.sort((p, q) => p.y - q.y);
  // One line round it all, as round its bed.
  c.fillStyle = css([52, 44, 30], 0.85);
  for (const t of tufts) cushion(c, t.x, t.y, t.s + 3);
  for (const t of tufts) {
    const k = (t.k - 0.5) * 1.1 + 0.15;
    c.fillStyle = css(moss(k, LIT_AT.x, LIT_AT.y));
    cushion(c, t.x, t.y, t.s);
    c.fillStyle = css(moss(k + 0.55, LIT_AT.x, LIT_AT.y), 0.75);
    cushion(c, t.x - t.s * 0.1, t.y - t.s * 0.24, t.s * 0.55);
  }
  const [x, y, s] = grown.fern;
  fern(c, x, y, s, grown.seed);
};
