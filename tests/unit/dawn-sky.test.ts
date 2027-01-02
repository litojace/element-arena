import { readFileSync } from "node:fs";
import postcss, { type Rule } from "postcss";
import { describe, expect, it } from "vitest";
import { offlinePage } from "../../apps/client/build-tools/offline-page";

// The first loading screen's sky (docs/loading-screens.md, "The dawn sky"):
// drawn in index.html alone, and the very sky the front door's airship flies
// through, so the curtain lifts from one onto the other.
const read = (path: string) =>
  readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");
const index = read("apps/client/index.html");
const harness = read("tests/visual/harness/index.html");
const deckCss = read("apps/client/src/themes/poster/welcome-deck.css");
const curtainCss = read("apps/client/src/server-connection.css");

const bootStyle = (html: string) =>
  html.match(/<style id="arena-boot-style">([\s\S]*?)<\/style>/)![1]!;
const bootMarkup = (html: string) =>
  html.match(/<section\s+id="app-boot"[\s\S]*?<\/section>/)![0];

/**
 * What the last rules for `target` (its class and tag, as the selectors end)
 * set, by property; `within`: the media query they are in.
 */
function declared(css: string, target: string, within = "") {
  const found: Record<string, string> = {};
  postcss.parse(css).walkRules((rule: Rule) => {
    const media =
      rule.parent?.type === "atrule" && "params" in rule.parent
        ? String(rule.parent.params)
        : "";
    if (media !== within) return;
    const selectors = rule.selectors.flatMap((selector) => {
      const list = selector.match(/^(.*):is\(([^)]*)\)(.*)$/);
      return list
        ? list[2]!.split(",").map((one) => `${list[1]}${one.trim()}${list[3]}`)
        : [selector];
    });
    if (
      !selectors.some(
        (selector) =>
          selector === target ||
          selector === `:root[data-ui="poster"] ${target}`,
      )
    )
      return;
    rule.walkDecls((decl) => void (found[decl.prop] = decl.value));
  });
  return found;
}

describe("the dawn sky", () => {
  const sky = bootStyle(index);

  for (const [name, dawn, deck, props] of [
    [
      "sky",
      ".dawn-heavens",
      ".deck-sky",
      [
        "left",
        "top",
        "block-size",
        "min-inline-size",
        "inline-size",
        "translate",
      ],
    ],
    ["sea", ".dawn-sea", ".deck-sea", ["left", "top", "inline-size"]],
    ["clouds", ".dawn-clouds", ".deck-clouds", ["left", "top", "inline-size"]],
    ["sea's picture", ".dawn-sea img", ".deck-sea img", ["block-size"]],
    ["clouds' picture", ".dawn-clouds img", ".deck-clouds img", ["block-size"]],
  ] as const)
    it(`places the ${name} as the airship does`, () => {
      const [mine, theirs] = [declared(sky, dawn), declared(deckCss, deck)];
      for (const prop of props) {
        expect(theirs[prop], `${deck} ${prop}`).toBeTruthy();
        expect(mine[prop], `${dawn} ${prop}`).toBe(theirs[prop]);
      }
    });

  it("drifts at the airship's pace, over the same way", () => {
    for (const [dawn, deck] of [
      [".dawn-heavens", ".deck-sky"],
      [".dawn-sea", ".deck-sea"],
      [".dawn-clouds", ".deck-clouds"],
    ] as const) {
      const mine = declared(sky, dawn);
      expect(
        mine["animation-duration"] ?? mine.animation!.match(/\d+s/)![0],
        dawn,
      ).toBe(declared(deckCss, deck)["animation-duration"]);
    }
    const frames = (css: string, name: string) => {
      let text = "";
      postcss.parse(css).walkAtRules("keyframes", (rule) => {
        if (rule.params === name)
          rule.walkDecls((decl) => void (text += `${decl.value};`));
      });
      expect(text, name).not.toBe("");
      return text;
    };
    expect(frames(sky, "dawn-turn")).toBe(frames(deckCss, "deck-sky"));
    expect(frames(sky, "dawn-drift")).toBe(frames(deckCss, "deck-strip"));
  });

  it("is the same in the visual harness's page", () => {
    expect(bootStyle(harness)).toBe(bootStyle(index));
    expect(bootMarkup(harness)).toBe(bootMarkup(index));
  });

  it("leaves no yellow cover behind, on the page or the curtain", () => {
    const top = declared(sky, ".dawn-sky")["--dawn"]!.match(/#\w{6}/)![0];
    expect(declared(sky, "#app-boot").background).toBe(top);
    expect(declared(curtainCss, ".server-startup").background).toBe(top);
  });
});

describe("offline.html", () => {
  const page = offlinePage(index, (source) => `/built${source}`);

  it("is the boot screen's failed page, with a way to try again", () => {
    expect(page).toContain(bootStyle(index));
    expect(page).toMatch(/id="app-boot" class="is-failed"/);
    expect(page).toMatch(/<a href="\/">Try again<\/a>/);
  });
  it("names the built pictures only, and runs no script", () => {
    const pictures = [...page.matchAll(/src="([^"]+\.webp)"/g)];
    expect(pictures).toHaveLength(5);
    for (const [, src] of pictures)
      expect(src).toMatch(/^\/built\/src\/welcome-deck\/painted\//);
    expect(page).not.toMatch(/<script/);
  });
  it("stops the build when index.html has lost a piece", () => {
    expect(() => offlinePage("<html></html>", String)).toThrow(/no style/);
  });
});
