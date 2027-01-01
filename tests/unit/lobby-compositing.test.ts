import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

// The Lobby's live fighter redraws every frame over its backdrop. A
// full-screen CSS filter and a blended glow under it made the aura stutter
// on an iPhone while the Shop (its panel covering both) stayed smooth
// (owner, iPhone 17 Pro Max, 17 Nov 2026): the backdrop is a plain field
// (themes/poster/lobby.css) and the glow is plain alpha.
const css = readFileSync("apps/client/src/lobby.css", "utf8");
const rule = (selector: string) => {
  const start = css.indexOf(`\n${selector} {`);
  expect(start, selector).toBeGreaterThan(-1);
  return css.slice(start, css.indexOf("\n}", start));
};

it("draws the Lobby's backdrop with no filter", () => {
  expect(rule(".lobby-backdrop")).not.toMatch(/^\s*filter:/m);
  const poster = readFileSync(
    "apps/client/src/themes/poster/lobby.css",
    "utf8",
  );
  const field = poster.match(/\.lobby-layer \.lobby-backdrop \{[^}]*\}/)?.[0];
  expect(field).toContain("var(--field)");
  expect(field).not.toMatch(/filter:|url\(/);
});

it("lays the fighter's glow without a blend mode", () => {
  expect(rule(".lobby-fighter::before")).not.toMatch(/mix-blend-mode/);
});

it("gives each of the Lobby stage's canvases its own compositing layer", () => {
  // The iPhone read-out: the page at 27 frames a second, our drawing 1 ms.
  const promoted = css.match(/([^{}]*)\{\s*will-change: transform;/)?.[1];
  const selectors = promoted
    ?.replace(/\/\*[\s\S]*?\*\//g, "")
    .split(",")
    .map((selector) => selector.trim());
  expect(selectors).toEqual(
    expect.arrayContaining([
      ".lobby-fighter-art > canvas",
      ".lobby-member-art > canvas",
      ".stage-scene-place > canvas",
    ]),
  );
});
