import { describe, expect, it } from "vitest";
import { DEN_IDS } from "../../packages/shared/src/lobby-dens";
import { INK, INK_LINE, thinInk } from "../../apps/client/src/lobby-dens/kit";

// The dens are drawn with a thin pen (owner, 5 Dec: 60% of the old ink
// lines): every ink line comes out at INK_LINE of the width its piece
// names, an outline under a coloured line keeps showing round it, and
// nothing else changes.
const dens = import.meta.glob<{ default: () => string }>(
  "../../apps/client/src/lobby-dens/dens/*.ts",
  { eager: true },
);
const tagsOf = (markup: string) =>
  [...markup.matchAll(/<[a-zA-Z][^>]*>/g)].map(([tag]) => tag);
const isInk = (tag: string) => tag.includes(`stroke="${INK}"`);
const width = (tag: string) =>
  Number(tag.match(/stroke-width="([\d.]+)"/)?.[1] ?? 1);
const GEOMETRY =
  /^(d|cx|cy|r|rx|ry|x|y|x1|y1|x2|y2|width|height|points|transform)$/;
const shape = (tag: string) =>
  `${tag.match(/^<(\w+)/)![1]} ${[...tag.matchAll(/ ([\w-]+)="([^"]*)"/g)]
    .filter(([, name]) => GEOMETRY.test(name))
    .map(([, name, value]) => `${name}=${value}`)
    .join(" ")}`;

describe("den ink lines", () => {
  it("thins ink lines only", () => {
    expect(INK_LINE).toBe(0.6);
    expect(
      thinInk(
        `<path d="M0 0" stroke="${INK}" stroke-width="5"/><path stroke-width="4" stroke="#fff"/><rect fill="${INK}" width="9"/>`,
      ),
    ).toBe(
      `<path d="M0 0" stroke="${INK}" stroke-width="3"/><path stroke-width="4" stroke="#fff"/><rect fill="${INK}" width="9"/>`,
    );
    // Either order of the attributes.
    expect(thinInk(`<circle stroke-width="2.5" stroke="${INK}"/>`)).toBe(
      `<circle stroke-width="1.5" stroke="${INK}"/>`,
    );
  });

  it("keeps an outline under a coloured line of the same shape", () => {
    // A rope: 12 of ink under 7 of rope showed 2.5 a side; now 1.5 a side.
    expect(
      thinInk(
        `<path d="M0 0L9 9" stroke="${INK}" stroke-width="12"/><path d="M0 0L9 9" stroke="#c9a" stroke-width="7"/>`,
      ),
    ).toBe(
      `<path d="M0 0L9 9" stroke="${INK}" stroke-width="10"/><path d="M0 0L9 9" stroke="#c9a" stroke-width="7"/>`,
    );
    // A wreath: a ring of ink under a ring of pine.
    expect(
      thinInk(
        `<circle cx="9" cy="9" r="30" fill="none" stroke="${INK}" stroke-width="26"/><circle cx="9" cy="9" r="30" fill="none" stroke="#2f6b3a" stroke-width="20"/>`,
      ),
    ).toContain(`stroke-width="23.6"`);
  });

  it("draws every den with the thin pen, outlines kept", () => {
    expect(Object.keys(dens)).toHaveLength(DEN_IDS.length);
    for (const [file, den] of Object.entries(dens)) {
      const tags = tagsOf(den.default());
      let lines = 0;
      tags.forEach((tag, i) => {
        if (!isInk(tag)) return;
        lines++;
        const next = tags[i + 1];
        const outline = next && shape(next) === shape(tag) && !isInk(next);
        if (outline && / stroke="/.test(next))
          // Still wider than the colour it rims.
          expect(width(tag), `${file}: ${tag}`).toBeGreaterThan(width(next));
      });
      // A den modeled in Blender draws only what stands in for its pictures.
      expect(lines, file).toBeGreaterThan(5);
      // The wall's foot (kit floorShade, named 8 wide) where a den has it.
      const foot = tags.find((t) => isInk(t) && t.includes('d="M0 460H1600"'));
      if (foot) expect(width(foot), file).toBe(8 * INK_LINE);
    }
  });
});
