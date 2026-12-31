import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { snap } from "./helpers";
import { SITE, openSite, siteErrors } from "./site-open";

// The website's words stay in their boxes on a phone in landscape: a
// move's name inside its panel (スパークダート ran past the edge), and the
// hero's news strip clear of the gallery's buttons.
const LANGS = ["vi", "es", "zh-Hans", "ja", "ko"] as const;

interface Move {
  name: string;
}
interface Champion {
  basic: Move;
  skills: Move[];
  ultimate: Move;
}
const moveNames = (lang: string) =>
  (
    JSON.parse(
      readFileSync(path.join(SITE, lang, "data/champions.json"), "utf8"),
    ) as Champion[]
  ).flatMap((c) => [c.basic, ...c.skills, c.ultimate].map((m) => m.name));

test.afterEach(() => expect(siteErrors()).toEqual([]));

for (const [width, height] of [
  [667, 375],
  [844, 390],
])
  for (const lang of LANGS)
    test(`website words stay in their boxes in ${lang}, ${width}x${height}`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width, height });
      await openSite(page, `${lang}/`);
      await page.evaluate(() => document.fonts.ready);

      // Every champion's every move, set in the panel's own heading.
      const past = await page
        .locator(".move-name")
        .first()
        .evaluate((el, names) => {
          const was = el.textContent;
          // The panel's edge: the heading's own box grows with its words.
          const panel = el.closest(".move")!;
          const edge =
            panel.getBoundingClientRect().right -
            parseFloat(getComputedStyle(panel).paddingRight) +
            0.5;
          const wide = names.filter((name) => {
            el.textContent = name;
            const words = document.createRange();
            words.selectNodeContents(el);
            return words.getBoundingClientRect().right > edge;
          });
          el.textContent = was;
          return wide;
        }, moveNames(lang));
      expect(past, `${lang}: names wider than the move's panel`).toEqual([]);
    });

// The news strip ends before the gallery's buttons, the pause and the steps
// both, however long its words: "Quay tướng" ran 15 px under the pause
// button at 844 px (23 Dec 2026).
const AIR = 8;
for (const [width, height] of [
  [640, 360],
  [667, 375],
  [740, 360],
  [759, 360],
  [780, 360],
  [812, 375],
  [844, 390],
  [852, 393],
  [932, 430],
])
  for (const lang of ["en", ...LANGS])
    test(`the news strip is clear of the gallery's buttons in ${lang}, ${width}x${height}`, async ({
      page,
    }, info) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width, height });
      await openSite(page, lang === "en" ? "" : `${lang}/`);
      await page.evaluate(() => document.fonts.ready);
      const strip = await page.evaluate(() => {
        const all = (sel: string) => [
          ...document.querySelectorAll<HTMLElement>(sel),
        ];
        const tags = all(".hero .new-tag, .hero .new-list a");
        const buttons = all(".hero-nav, .hero-art > .motion");
        return {
          tags: tags.length,
          buttons: buttons.filter((b) => b.getBoundingClientRect().width)
            .length,
          // Each tag's nearest button: the air beside it or above it.
          gaps: tags.map((tag) => {
            const t = tag.getBoundingClientRect();
            const air = buttons.map((button) => {
              const b = button.getBoundingClientRect();
              return Math.max(b.left - t.right, b.top - t.bottom);
            });
            return { word: tag.textContent!.trim(), air: Math.min(...air) };
          }),
          // Words whole: inside their tag.
          cut: tags
            .filter((tag) => {
              const words = document.createRange();
              words.selectNodeContents(tag);
              const w = words.getBoundingClientRect();
              const t = tag.getBoundingClientRect();
              return (
                w.left < t.left ||
                w.right > t.right ||
                w.top < t.top ||
                w.bottom > t.bottom
              );
            })
            .map((tag) => tag.textContent!.trim()),
        };
      });
      await snap(page, info, `news-strip-${lang}-${width}x${height}`);
      expect(strip.tags, "tags in the strip").toBeGreaterThan(1);
      expect(strip.buttons, "the gallery's buttons").toBe(2);
      expect(strip.gaps.filter((g) => g.air < AIR)).toEqual([]);
      expect(strip.cut, "words cut").toEqual([]);
    });

/** Every look the select screen names: the Classic look by its champion. */
const lookNames = (lang: string) =>
  (
    JSON.parse(
      readFileSync(
        path.join(SITE, lang === "en" ? "" : lang, "data/champions.json"),
        "utf8",
      ),
    ) as { name: string; skins: { name: string }[] }[]
  ).flatMap((c) => [c.name, ...c.skins.map((s) => s.name)]);

// The look's name takes one line at every size: on two it covered the masts
// of Sky Pirates' ship at 667x375 (25 Dec). On a small frame it stands on the
// frame, not in it, where it hid the top of a Void Knight's sword (27 Dec).
for (const [width, height] of [
  [320, 568],
  [390, 844],
  [667, 375],
  [844, 390],
  [1280, 800],
])
  test(`a look's name takes one line in its frame, ${width}x${height}`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height });
    for (const lang of ["en", ...LANGS]) {
      await openSite(page, lang === "en" ? "" : `${lang}/`);
      await page.evaluate(() => document.fonts.ready);
      const looks = page.locator("#champ-skins button"),
        rarities = new Set<string>();
      for (let i = 0; i < (await looks.count()); i++) {
        await looks.nth(i).click();
        rarities.add((await page.locator("#champ-look b").textContent())!);
        // Its rarity is the colour its thumbnail wears, not the element's.
        expect(
          await page.evaluate(() => {
            const r = (s: string) =>
              getComputedStyle(document.querySelector(s)!)
                .getPropertyValue("--r")
                .trim();
            return (
              r("#champ-look") === r('#champ-skins button[aria-pressed="true"]')
            );
          }),
          `${lang}, look ${i}`,
        ).toBe(true);
      }
      const bad = await page.evaluate(
        ({ names, rarities }) => {
          const tag = document.querySelector<HTMLElement>("#champ-look")!,
            edge = document
              .querySelector("#champ-show")!
              .getBoundingClientRect().right;
          return names.flatMap((name) =>
            rarities.flatMap((rarity) => {
              tag.querySelector("b")!.textContent = rarity;
              tag.lastChild!.textContent = name;
              const words = document.createRange();
              words.selectNodeContents(tag.lastChild!);
              const lines = new Set(
                [...words.getClientRects()].map((r) => Math.round(r.top)),
              );
              const past = words.getBoundingClientRect().right - edge;
              return lines.size > 1 || past > -4
                ? [`${rarity} ${name}: ${lines.size} lines, ${past} px past`]
                : [];
            }),
          );
        },
        { names: lookNames(lang), rarities: [...rarities] },
      );
      expect(bad, lang).toEqual([]);
    }
    const [tag, picture, section] = await Promise.all(
      ["#champ-look", "#champ-show", ".champ-stage"].map(
        async (s) => (await page.locator(s).boundingBox())!,
      ),
    );
    expect(tag.y).toBeGreaterThanOrEqual(section.y);
    if (picture.width <= 300)
      expect(tag.y + tag.height).toBeLessThanOrEqual(picture.y);
    // The stage's corner tick would stick out under the name.
    expect(
      await page
        .locator("#champ-show")
        .evaluate((s) => getComputedStyle(s, "::after").backgroundSize),
    ).toMatch(/^0px 3px, 3px 0px,/);
    await snap(page, info, `website-look-name-${width}`);
  });

// The spotlight's stage is as tall as the words beside it. Its square loop
// was cut to fill it, and a victory lost both its sides (27 Dec).
for (const [width, height] of [
  [390, 844],
  [667, 375],
  [844, 390],
  [1280, 800],
])
  test(`the Shop spotlight shows its whole loop, ${width}x${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await openSite(page);
    const loop = page.locator(".spot:visible .stage video").first();
    await loop.scrollIntoViewIfNeeded();
    const { fit, w, h } = await loop.evaluate((v: HTMLElement) => ({
      fit: getComputedStyle(v).objectFit,
      w: v.clientWidth,
      h: v.clientHeight,
    }));
    expect(w).toBeGreaterThan(100);
    // Filling a box taller than the square loop cuts its sides.
    if (fit === "cover") expect(h).toBeLessThanOrEqual(w + 1);
  });
