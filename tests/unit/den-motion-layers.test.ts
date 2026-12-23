import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DEN_IDS } from "../../packages/shared/src/lobby-dens";
import { PAINTED_DIR } from "../../scripts/den-paint/inputs.mjs";

// A den's moving pieces move outside its SVG (docs/lobby-dens.md, "Moving
// pieces, composited"; lobby-dens/motion-layers.ts). Inside one <svg>, a
// moving piece made Chrome repaint the whole Lobby backdrop at every
// refresh: about 80 paints a second at 3440×1440 (15 Dec 2026). Each is
// now a box of its own that the compositor moves by transform and opacity.

const CSS = readFileSync(
  new URL(
    "../../apps/client/src/themes/poster/lobby-dens.css",
    import.meta.url,
  ),
  "utf8",
);

/** A painted den's markup, as its module (made by scripts/den-paint) holds it. */
function markupOf(id: string): string {
  const module = readFileSync(`${PAINTED_DIR}${id}.ts`, "utf8");
  const literal = module.match(
    /const markup: string =\s*((['"])(?:\\.|(?!\2)[^\\])*\2);/,
  );
  if (!literal) throw new Error(`No markup found in painted/${id}.ts`);
  return new Function(`return ${literal[1]};`)() as string;
}

/** Every <svg>…</svg> in the markup, the den's own and each run. */
function svgsOf(markup: string) {
  const found: string[] = [];
  const tag = /<(\/?)svg\b[^>]*>/g;
  let depth = 0;
  let start = 0;
  for (const m of markup.matchAll(tag)) {
    if (m[1]) {
      depth--;
      if (depth === 0) found.push(markup.slice(start, m.index! + m[0].length));
    } else {
      if (depth === 0) start = m.index!;
      depth++;
    }
  }
  return found;
}

describe("a den's moving pieces", () => {
  it.each(DEN_IDS)("%s: none moves inside an <svg>", (id) => {
    const markup = markupOf(id);
    expect(markup.startsWith("<svg"), `${id}: the den's own <svg> first`).toBe(
      true,
    );
    const svgs = svgsOf(markup);
    expect(svgs.length).toBeGreaterThan(0);
    for (const svg of svgs)
      expect(svg, `${id}: a moving piece (.den-m) inside an <svg>`).not.toMatch(
        /class="[^"]*\bden-m\b/,
      );
    // Every one is a box of its own in the plane.
    const pieces = [...markup.matchAll(/<(\w+)[^>]*class="den-m\b/g)];
    expect(pieces.length, `${id}: no moving piece`).toBeGreaterThan(0);
    for (const [, tag] of pieces) expect(tag).toBe("div");
    expect(markup).toContain('<div class="den-plane"');
  });

  it("animate only transform and opacity, which the compositor runs", () => {
    const keyframes = [...CSS.matchAll(/@keyframes (den-[\w-]+) \{/g)];
    expect(keyframes.length).toBeGreaterThan(20);
    for (const m of keyframes) {
      let depth = 0;
      let end = m.index! + m[0].length - 1;
      for (; end < CSS.length; end++) {
        if (CSS[end] === "{") depth++;
        else if (CSS[end] === "}" && --depth === 0) break;
      }
      const body = CSS.slice(m.index! + m[0].length, end);
      const props = [...body.matchAll(/(?:^|[;{\s])([a-z-]+)\s*:/g)].map(
        (p) => p[1],
      );
      for (const prop of props)
        expect(
          ["transform", "opacity", "animation-timing-function"],
          `${m[1]} animates ${prop}`,
        ).toContain(prop);
    }
  });

  it("are moved only where they are boxes of their own", () => {
    // A rule that names an animation reaches the den's plane, never a
    // piece still inside an <svg> (the ink drawing shown until the painted
    // one is in stands still).
    const rules = [...CSS.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(
      ([, , body]) => /animation-name\s*:/.test(body),
    );
    expect(rules.length).toBeGreaterThan(20);
    for (const [, selector] of rules)
      for (const one of selector.split(/,(?![^()]*\))/))
        expect(one.trim(), "an animated den rule").toMatch(/\.den-plane\b/);
  });
});
