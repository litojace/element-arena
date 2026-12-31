import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { execSync } from "node:child_process";

/**
 * A player's title looks the same everywhere it shows (owner, 5 Dec 2026:
 * "title của tướng ... nên match 100%"): its tier's paint, effect and stars
 * from titleTag() (title-tag.ts, themes/poster/plaza.css), and on the
 * Plaza's canvas the same steps (plaza-title-art.ts). Only the size follows
 * where it sits. These checks fail when a place draws a title by hand.
 */
const read = (f: string) => readFileSync(f, "utf8");
const clientTs = execSync("git ls-files 'apps/client/src/*.ts'", {
  encoding: "utf8",
})
  .split("\n")
  .filter((f) => f && !f.includes("/i18n/"));

/** Every place a title shows, and what draws it there. */
const PLACES: [file: string, what: string][] = [
  ["apps/client/src/screens/profile-view.ts", "the Profile card and picker"],
  ["apps/client/src/plaza/plaza-scene.ts", "the Plaza's player card"],
  ["apps/client/src/item-preview.ts", "the Shop's and rewards' preview"],
  ["apps/client/src/screens/ranks-view.ts", "Ranks' rewards"],
  ["apps/client/src/screens/spire-view.ts", "the Spire's rewards"],
  ["apps/client/src/screens/journey-view.ts", "the Journey's level titles"],
  ["apps/client/src/screens/raid-hall-view.ts", "the raid hall's rewards"],
  ["apps/client/src/reward-reveal.ts", "a won title's reveal card"],
  ["apps/client/src/player-nameplate.ts", "a fighter's battle nameplate"],
  ["apps/client/src/admin-online.ts", "admin: who's online"],
  ["apps/client/src/admin-panel.ts", "admin: titles"],
];

/** Files that carry a title's colour on without drawing it. */
const PLUMBING = new Set([
  "apps/client/src/accounts.ts",
  "apps/client/src/main.ts",
  // ArenaScene, moved out of main.ts: hands it to the nameplate (player-nameplate.ts).
  "apps/client/src/battle/arena-scene.ts",
  // The Plaza scene's types (T3): a body's title colour, drawn by plazaTitleArt in plaza-scene.ts.
  "apps/client/src/plaza/plaza-scene-types.ts",
  "apps/client/src/title-colors.ts",
  // A title just put on, into the account the screens draw from.
  "apps/client/src/wearing/worn.ts",
  "apps/client/src/title-tag.ts",
  "apps/client/src/screens/friend-card.ts",
  "apps/client/src/plaza/plaza-title-art.ts",
]);

describe("a title's look, everywhere", () => {
  it.each(PLACES)("%s draws its titles with titleTag (%s)", (file) => {
    expect(read(file)).toMatch(/\btitleTag\(/);
  });

  it("every file that reads a title's colour draws it with titleTag or the Plaza's art", () => {
    const loose = clientTs.filter((f) => {
      if (PLUMBING.has(f)) return false;
      const s = read(f);
      return (
        /\btitleColor(Of)?\b/.test(s) &&
        !/\btitleTag\(|\bplazaTitleArt\(/.test(s)
      );
    });
    expect(loose).toEqual([]);
  });

  it("no place prints a title's name in its own markup", () => {
    const byHand = clientTs.flatMap((f) =>
      read(f)
        .split("\n")
        .map((line, i) => [f, i + 1, line] as const)
        .filter(
          ([file, , line]) =>
            // A title's words straight into a tag, in place of titleTag:
            // `<b>${esc(titleName(...))}</b>`, `>${escape(p.title)}<` (a
            // player's, a friend's, an account's), or a nameplate writing
            // its title as text.
            /<(b|span|strong|small)[^>]*>\$\{esc(ape)?\(\s*(titleName\(|(p|f|d|a|me|player|friend|account)\.title\))/.test(
              line,
            ) ||
            (file.endsWith("player-nameplate.ts") &&
              /textContent\s*=\s*title/.test(line)),
        )
        .map(([file, n]) => `${file}:${n}`),
    );
    expect(byHand).toEqual([]);
  });

  it("the old name-picked battle glow is gone", () => {
    const css = execSync("git ls-files 'apps/client/src/*.css'", {
      encoding: "utf8",
    })
      .split("\n")
      .filter(Boolean)
      .map(read)
      .join("\n");
    expect(css).not.toMatch(
      /\.title-(master|grandmaster|legendary)\b|@keyframes title-(glow|sparkle)/,
    );
    expect(read("apps/client/src/player-nameplate.ts")).not.toMatch(
      /titleTreatment/,
    );
  });

  it("the Plaza's canvas paints the tag's tier steps, in the tag's type", () => {
    const art = read("apps/client/src/plaza/plaza-title-art.ts");
    const css = read("apps/client/src/themes/poster/plaza.css");
    // The type: Poster's body font at 800, read from the page.
    expect(art).toMatch(/--font-body/);
    expect(art).toMatch(/`800 11px \$\{stack\}`/);
    expect(css).toMatch(
      /\.title-tag \{[^}]*font: 800 12px\/18px var\(--font-body\)/,
    );
    // Rare and Epic: light at the top, the title's colour from 60%.
    expect(art).toMatch(
      /lighten\(color, 0\.6\)[\s\S]{0,60}addColorStop\(0\.6, color\)/,
    );
    expect(css).toMatch(
      /color-mix\(in srgb, var\(--title\) 40%, #fff\),\s*var\(--title\) 60%/,
    );
    // Legendary: gold-lit letters.
    expect(art).toMatch(
      /addColorStop\(0, "#fff3c4"\);\s*gr\.addColorStop\(0\.45, TIER_COLORS\.legendary\)/,
    );
    expect(css).toMatch(
      /#fff3c4,\s*var\(--r-legendary\) 45%,\s*var\(--title\) 100%/,
    );
    // Mythical at rest: the title's colour, the tier's pink, a pale light.
    expect(art).toMatch(/\[color, TIER_COLORS\.mythic, "#fff3c4"\]/);
    expect(css).toMatch(
      /linear-gradient\(\s*90deg,\s*var\(--title\),\s*var\(--r-mythic\),\s*#fff3c4/,
    );
    // The stars' colours.
    expect(art).toMatch(/rank >= 4 \? "#fff3c4" : "#ffe08a"/);
    expect(css).toMatch(/\.title-tag > i \{[^}]*color: #ffe08a/);
  });

  it("Reduce motion holds titles still through the player's switch, never the media query", () => {
    const css = read("apps/client/src/themes/poster/plaza.css");
    expect(css).toMatch(
      /:root\[data-ui="poster"\]:where\(\[data-motion="reduced"\]\) \.title-tag > span/,
    );
    expect(css).not.toMatch(/prefers-reduced-motion/);
  });
});
