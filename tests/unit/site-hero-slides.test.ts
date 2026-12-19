// The website hero's paintings (docs/website.md, "Images"): each slide
// says where its fighters are (--left, --right: site.css keeps them whole
// right of the words), every file its srcset names is there, and each
// offers a copy wide enough for a large 2x screen.
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const SITE = path.resolve(import.meta.dirname, "../../apps/site");
const html = readFileSync(path.join(SITE, "index.html"), "utf8");

/** Each slide's markup, in page order. */
const slides = [
  ...html.matchAll(/<picture\s+class="hero-slide[\s\S]*?<\/picture>/g),
].map((m) => m[0]);
/** The painting a slide shows: hero-dusk or a gallery name. */
const painting = (slide: string) =>
  /img\/(?:gallery\/)?([\w-]+)-960\.webp/.exec(slide)![1];
const share = (slide: string, key: string) =>
  Number(new RegExp(`${key}:\\s*([\\d.]+)`).exec(slide)?.[1]);

describe("the hero's slides", () => {
  it("are the thirteen paintings, each once", () => {
    expect(slides.length).toBe(13);
    expect(new Set(slides.map(painting)).size).toBe(13);
  });

  it("each says where its fighters are, left start before right end", () => {
    for (const slide of slides) {
      const left = share(slide, "--left");
      const right = share(slide, "--right");
      expect(left, painting(slide)).toBeGreaterThanOrEqual(0);
      expect(right, painting(slide)).toBeGreaterThan(left);
      expect(right, painting(slide)).toBeLessThanOrEqual(1);
    }
  });

  it("a mirrored slide says so with --flip: 1, nothing else", () => {
    for (const slide of slides) {
      const flip = /--flip:\s*([^;"]+)/.exec(slide)?.[1].trim();
      if (flip !== undefined) expect(flip, painting(slide)).toBe("1");
    }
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
    expect(files.length).toBeGreaterThan(slides.length * 6);
    for (const f of new Set(files))
      expect(existsSync(path.join(SITE, f)), f).toBe(true);
  });

  it("each slide offers a copy wide enough for a 1920 px window on a 2x screen", () => {
    for (const slide of slides)
      expect(slide, painting(slide)).toMatch(/-3840\.avif 3840w/);
  });
});
