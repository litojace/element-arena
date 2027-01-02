import { afterEach, describe, expect, it } from "vitest";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import {
  FIGHTER_COLOUR_HOSTS,
  PAGE_ELEMENT_HOST,
  UI_THEME,
  UI_THEME_CSS,
  resetUiThemeForTests,
  setPageElementColour,
} from "../../apps/client/src/ui-theme";

// The game's look (ui-theme.ts): Poster, the only one, and the rules its
// folder keeps. In the page: tests/visual/ui-theme.spec.ts.
afterEach(() => resetUiThemeForTests());

describe("the look as shipped", () => {
  it("is Poster alone: Showcase, the picker and the look underneath are gone", () => {
    expect(UI_THEME).toBe("poster");
    // It ships in the game's own script: no chunk to wait for at startup.
    expect(typeof UI_THEME_CSS).toBe("string");
    for (const gone of [
      "themes/showcase/index.ts",
      "ui-theme-picker.ts",
      "lobby-raid.ts",
    ])
      expect(
        existsSync(new URL(`../../apps/client/src/${gone}`, import.meta.url)),
        gone,
      ).toBe(false);
    // Nothing reads ?ui= or a saved look any more, and the visual suite
    // has no look to pin.
    const src = readFileSync(
      new URL("../../apps/client/src/ui-theme.ts", import.meta.url),
      "utf8",
    );
    expect(src).not.toMatch(/classic|URLSearchParams|getItem/);
    for (const gone of [
      "../visual/harness/look-asked.ts",
      "../visual/players-look.ts",
    ])
      expect(existsSync(new URL(gone, import.meta.url)), gone).toBe(false);
  });

  const dir = (id: string) =>
    new URL(`../../apps/client/src/themes/${id}/`, import.meta.url);
  const cssFiles = (id: string) =>
    readdirSync(dir(id), { recursive: true })
      .map(String)
      .filter((f) => f.endsWith(".css"));
  /** A stylesheet without its comments and without what sits inside braces. */
  const selectors = (css: string) => {
    const bare = css.replace(/\/\*[\s\S]*?\*\//g, "");
    const out: string[] = [];
    let depth = 0,
      start = 0;
    // At-rules that hold rules (their own selectors are checked inside).
    const groups: boolean[] = [];
    for (let i = 0; i < bare.length; i++) {
      const c = bare[i];
      if (c === "{") {
        const head = bare.slice(start, i).trim();
        const group = /^@(media|supports|layer|container)\b/.test(head);
        if (!group && groups.every(Boolean) && !head.startsWith("@"))
          out.push(head);
        groups.push(group);
        depth++;
        start = i + 1;
      } else if (c === "}") {
        groups.pop();
        depth--;
        start = i + 1;
      } else if (c === ";" && groups.every(Boolean)) start = i + 1;
    }
    expect(depth).toBe(0);
    return out;
  };
  /** A blur behind a surface: any backdrop-filter but `none`. */
  const BLURS = /backdrop-filter\s*:(?!\s*none\b)/;
  it("a look may switch a blur off, never on", () => {
    expect("backdrop-filter: none;").not.toMatch(BLURS);
    expect("-webkit-backdrop-filter:none").not.toMatch(BLURS);
    expect("backdrop-filter: blur(2px)").toMatch(BLURS);
    expect("backdrop-filter:var(--x)").toMatch(BLURS);
  });
  it("the selector reader finds rules inside and outside media queries", () => {
    expect(
      selectors(
        `/* x */ @import "./a.css"; :root[data-ui="p"] .a, .b { c: d } @media (x) { .e { f: g } } @font-face { font-family: X } @keyframes k { from { a: b } }`,
      ),
    ).toEqual([':root[data-ui="p"] .a, .b', ".e"]);
  });
  for (const t of [{ id: UI_THEME }])
    it(`${t.id}: every selector sits under :root[data-ui="${t.id}"]`, () => {
      expect(cssFiles(t.id).length).toBeGreaterThan(0);
      const scope = `:root[data-ui="${t.id}"]`;
      for (const file of cssFiles(t.id)) {
        const css = readFileSync(new URL(file, dir(t.id)), "utf8");
        // No rule that runs for ever or blurs what is behind it (the
        // reference's rules for both looks). `none` is allowed: a look
        // turns off the blurs the look underneath writes by value.
        expect(css, file).not.toMatch(BLURS);
        // Seven sheets loop, by the owner's leave, each in one rule. The front
        // door's airship, crew and clouds (29 Dec 2026, docs/welcome-deck.md)
        // move on the title; it leaves the page before the Lobby and stops
        // with Reduce motion and on Low graphics.
        // The glint on PLAY and "Tap to start", the owner's second motion
        // that never ends, is not an exception here on purpose: glint.ts
        // times single 0.7 s sweeps, so none of its rules says `infinite`
        // (tests/unit/glint.test.ts), and this test goes on catching any
        // other animation that would.
        const endless = css.match(/animation[^;{}]*\binfinite\b[^;{}]*/g) ?? [];
        expect(css.match(/\binfinite\b/g) ?? [], file).toHaveLength(
          endless.length,
        );
        // A second, by the owner's ask (4 Dec 2026, docs/lobby-dens.md):
        // the Lobby's den moves for as long as it shows ("sinh động hơn",
        // livelier). One rule loops every moving piece of a den (.den-m),
        // on the Lobby only: it leaves the page for a match and the Plaza,
        // pauses under a screen, and stops with Reduce motion, Low graphics
        // and in the picker's thumbnails.
        // A third, by the owner's ask (21 Dec 2026, docs/story-trail.md):
        // the story trail's clouds, birds, token and next stop move while
        // it shows ("có hiệu ứng animation"), in one rule, stopped with
        // Reduce motion and Low graphics (.is-still).
        // A fourth: the story's painted world (docs/story-world-map.md), by
        // the owner's brief for it (29 Dec 2026): clouds and their shadows
        // drift, the water glints, smoke rises. Only transform and opacity,
        // while the map shows; still with Reduce motion and Low graphics.
        // A fifth, by the owner's ask for water that really moves in the
        // comics ("có làm chuyển động thật thay vì hình tĩnh được ko?",
        // 1 Jan 2027, docs/story-scenery.md): a wave that stands goes on
        // while its page is read; one still drawing with Reduce motion.
        // A sixth, by the owner's ask for a fire that burns ("lửa ko có
        // animation thích hợp", 1 Jan 2027, docs/story-introduction.md): the
        // light a comic's hearth throws, as long as its panel shows; steady
        // with Reduce motion.
        // The seventh and eighth, from the fifth's ask: the rain over Coilworks
        // and the Sky Terrace's great fires.
        const loops = [
          "welcome-deck.css",
          "lobby-dens.css",
          "story-scenery.css",
          "story-trail.css",
          "story-loops.css",
          "story-rain.css",
          "story-water.css",
          "story-world.css",
        ].some((name) => file.endsWith(name));
        for (const rule of endless)
          expect(rule, file).toMatch(/^animation-iteration-count: infinite$/);
        expect(endless.length, file).toBe(t.id === "poster" && loops ? 1 : 0);
        for (const rule of selectors(css))
          for (const one of rule.split(/,(?![^()]*\))/))
            expect(one.trim().startsWith(scope), `${file}: ${one.trim()}`).toBe(
              true,
            );
      }
    });
});

// Your fighter's colour on the page. A custom property changed on the body
// or a big screen restyles everything under it: at each Lobby switch that
// was the whole page and the whole Lobby layer (15 Dec 2026). Each goes
// only where it is read.
describe("the fighter's colour, written where it is read", () => {
  /** A page with a head and a body that records its own inline writes. */
  const page = () => {
    const sheets = new Map<string, { id: string; textContent: string }>();
    const bodyWrites: string[] = [];
    const doc = {
      getElementById: (id: string) => sheets.get(id) ?? null,
      createElement: () => ({ id: "", textContent: "" }),
      head: {
        append: (s: { id: string; textContent: string }) => sheets.set(s.id, s),
      },
      body: { style: { setProperty: (k: string) => bodyWrites.push(k) } },
    };
    (globalThis as { document?: unknown }).document = doc;
    return { sheets, bodyWrites };
  };
  afterEach(() => {
    delete (globalThis as { document?: unknown }).document;
  });
  it("the page's --element is a rule the hub (Lobby, Plaza) never matches", () => {
    const { sheets, bodyWrites } = page();
    setPageElementColour("#ffd65b");
    expect(PAGE_ELEMENT_HOST).toBe("body:not(.home-active)");
    expect([...sheets.values()].map((s) => s.textContent)).toEqual([
      "body:not(.home-active){--element:#ffd65b}",
    ]);
    setPageElementColour("#4fb3ff");
    expect([...sheets.values()].map((s) => s.textContent)).toEqual([
      "body:not(.home-active){--element:#4fb3ff}",
    ]);
    // Only a colour goes into the sheet.
    setPageElementColour("red}body{display:none");
    expect([...sheets.values()][0].textContent).toContain("#4fb3ff");
    expect(bodyWrites).toEqual([]);
  });
  it("the menu writes it through that rule, never on the body", () => {
    const src = readFileSync(
      new URL("../../apps/client/src/app/identity.ts", import.meta.url),
      "utf8",
    );
    expect(src).toContain("setPageElementColour(");
    expect(src).not.toMatch(/body\.style\.setProperty\(\s*"--element"/);
  });
  it("in the Lobby, --fighter sits on the name plate, the one thing there that reads it", () => {
    const hosts = FIGHTER_COLOUR_HOSTS.split(",").map((h) => h.trim());
    expect(hosts).toContain(".lobby-layer .lobby-name");
    expect(hosts).not.toContain(".lobby-layer");
  });
});
