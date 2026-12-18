// The website hero's paintings (docs/website.md, "Images"): each slide's
// bleed row (--bleed) is its own painting's row in img/gallery/bleed.webp
// (make-images.py writes the rows in bleed.json's order), every file its
// srcset names is there, and the sheet has the rows site.css stretches it
// to (--bleed-rows, 13 by default).
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const SITE = path.resolve(import.meta.dirname, "../../apps/site");
const html = readFileSync(path.join(SITE, "index.html"), "utf8");
const order: string[] = JSON.parse(
  readFileSync(path.join(SITE, "img/gallery/bleed.json"), "utf8"),
);
const css = readFileSync(path.join(SITE, "site.css"), "utf8");

/** Each slide's markup, in page order. */
const slides = [
  ...html.matchAll(/<picture\s+class="hero-slide[\s\S]*?<\/picture>/g),
].map((m) => m[0]);
/** The painting a slide shows: hero-dusk or a gallery name. */
const painting = (slide: string) =>
  /img\/(?:gallery\/)?([\w-]+)-960\.webp/.exec(slide)![1];

describe("the hero's slides", () => {
  it("each has its own painting's bleed row", () => {
    expect(slides.length).toBe(order.length);
    for (const [i, slide] of slides.entries()) {
      const row = Number(/--bleed:\s*(\d+)/.exec(slide)?.[1]);
      expect(order[row], `slide ${i + 1} (--bleed: ${row})`).toBe(
        painting(slide),
      );
    }
  });

  it("each says where its fighters are, left face before right end", () => {
    for (const slide of slides) {
      const face = Number(/--face:\s*([\d.]+)/.exec(slide)?.[1]);
      const right = Number(/--right:\s*([\d.]+)/.exec(slide)?.[1]);
      expect(face, painting(slide)).toBeGreaterThanOrEqual(0);
      expect(right, painting(slide)).toBeGreaterThan(face);
      expect(right, painting(slide)).toBeLessThanOrEqual(1);
    }
  });

  it("the stylesheet stretches the sheet to its number of rows", () => {
    const rows = Number(/var\(--bleed-rows,\s*(\d+)\)/.exec(css)?.[1]);
    expect(rows).toBe(order.length);
  });

  it("every picture a slide or the preload names is there", () => {
    const sets = [
      ...html.matchAll(/(?:data-)?srcset="([^"]*)"|imagesrcset="([^"]*)"/g),
    ]
      .map((m) => m[1] ?? m[2])
      .filter((set) => /hero-dusk|img\/gallery\//.test(set));
    const files = sets.flatMap((set) =>
      set
        .split(",")
        .map((c) => c.trim().split(/\s+/)[0])
        .filter(Boolean),
    );
    expect(files.length).toBeGreaterThan(order.length * 6);
    for (const f of new Set(files))
      expect(existsSync(path.join(SITE, f)), f).toBe(true);
  });

  it("each slide offers a copy wide enough for a 1920 px window on a 2x screen", () => {
    for (const slide of slides)
      expect(slide, painting(slide)).toMatch(/-3840\.avif 3840w/);
  });
});
