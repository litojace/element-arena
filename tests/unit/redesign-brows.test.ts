import { CHARACTERS, type CharacterId } from "@arena/shared";
import { afterEach, describe, expect, it } from "vitest";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { creatureSvgRenderer } from "../../apps/client/src/creature-design";

const IDS = Object.keys(CHARACTERS) as CharacterId[];

/** Its eyes are further apart, on a wider head. */
const WIDE_HEAD: readonly CharacterId[] = ["sunbara"];

afterEach(() => {
  for (const id of IDS) useRedesign(id, null);
});

/** The two ends of each fighting brow, in the face's own units, by weight. */
const brows = (id: CharacterId, dir: "down" | "left", weight: number) =>
  [
    ...creatureSvgRenderer(
      id,
      dir,
      "focus",
    )("eyes").matchAll(
      /M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)" stroke="([^"]+)" stroke-width="([\d.]+)" stroke-linecap="round" fill="none"/g,
    ),
  ]
    .filter((m) => Number(m[6]) === weight)
    .map((m) => ({ ends: m.slice(1, 5).map(Number), ink: m[5] }));
/** Today's brow, the new one, and the line of coat under the new one. */
const [TODAY, NEW, COAT] = [4.4, 3.4, 3.8];
/** The strip of coat today's Cindrake shows between brow and eye, at least. */
const STRIP = 3;
/** Eyes that glow, in a dark hood or mask: their brows glow too. */
const GLOWS: readonly CharacterId[] = ["duskveil", "shadopus"];

describe("a redesigned champion's fighting brows", () => {
  it.each(IDS)("%s: are short, so they stay on the face", (id) => {
    const today = brows(id, "down", TODAY);
    useRedesign(id, POLISHED[id]!);
    const front = brows(id, "down", NEW);
    expect(front).toHaveLength(2);
    const length = ({ ends: [x1, y1, x2, y2] }: { ends: number[] }) =>
      Math.hypot(x2 - x1, y2 - y1);
    for (const [i, brow] of front.entries())
      expect(length(brow)).toBeLessThan(length(today[i]) * 0.8);
    // The outer ends are clear of the ears and the edge of the head.
    const edge = WIDE_HEAD.includes(id) ? 66 : 71;
    expect(front[0].ends[0]).toBeGreaterThan(edge);
    expect(front[1].ends[0]).toBeLessThan(200 - edge);
  });

  it.each(IDS)("%s: a line of coat parts them from the eye's ring", (id) => {
    useRedesign(id, POLISHED[id]!);
    for (const dir of ["down", "left"] as const) {
      const dark = brows(id, dir, NEW),
        coat = brows(id, dir, COAT);
      if (GLOWS.includes(id)) {
        expect(coat).toHaveLength(0);
        continue;
      }
      expect(coat).toHaveLength(dark.length);
      for (const [i, { ends, ink }] of coat.entries()) {
        expect(ink).not.toBe(dark[i].ink);
        // It starts at the brow's own edge, and the strip shows at battle size.
        for (const end of [1, 3]) {
          const under = ends[end] - dark[i].ends[end];
          expect(under - (NEW + COAT) / 2).toBeLessThanOrEqual(0);
          expect(under + (COAT - NEW) / 2).toBeGreaterThanOrEqual(STRIP);
        }
      }
    }
  });
});
