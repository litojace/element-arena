import { expect, test, type Page } from "@playwright/test";
import { raid as en } from "../../apps/client/src/i18n/areas/raid/en";
import es from "../../apps/client/src/i18n/areas/raid/es";
import ja from "../../apps/client/src/i18n/areas/raid/ja";
import ko from "../../apps/client/src/i18n/areas/raid/ko";
import vi from "../../apps/client/src/i18n/areas/raid/vi";
import zhHans from "../../apps/client/src/i18n/areas/raid/zh-Hans";
import { createRoom, openHub, openPlayPanel, pushUntilBattle } from "./helpers";
import { decodePng } from "./png";
import { ISLAND, setInsets } from "./ui-measure";

// The raid's callout (the line under the boss bar that says what to do now)
// reads on every court, the palest and the darkest: its words were yellow
// with a soft shadow, 1.8:1 on Prismell's marble (measured 22 Dec). And a
// raider's name never runs through it: a plate that passes behind it fades.
// It is one row, cut with "…" where a line is too long: none may be.
const BOSSES = [
  "grumblecrag",
  "tidewyrm",
  "gloomshade",
  "somnara",
  "prismatail",
  "emberwing",
  "storm-twins",
] as const;
const CUE = "#raid-hud .raid-callout";
/** WCAG AA for small words. */
const AA = 4.5;

const channel = (v: number) =>
  v <= 10.31475 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4;
const luminance = (r: number, g: number, b: number) =>
  0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
const contrast = (a: number, b: number) =>
  (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

/**
 * The callout's words against what is right behind their strokes: the
 * letters are made clear, their shadows kept, and the pixels under each
 * letter are read. The middle one, and the worst tenth.
 */
async function calloutContrast(page: Page) {
  const cue = page.locator(CUE);
  const { words, box } = await cue.evaluate((el) => {
    const c = document.createElement("canvas").getContext("2d")!;
    c.fillStyle = getComputedStyle(el).color;
    c.fillRect(0, 0, 1, 1);
    const range = document.createRange();
    range.selectNodeContents(el);
    const r = range.getBoundingClientRect();
    return {
      words: [...c.getImageData(0, 0, 1, 1).data].slice(0, 3),
      box: { x: r.x, y: r.y, width: r.width, height: r.height },
    };
  });
  const shot = async () =>
    decodePng(await page.screenshot({ clip: box, scale: "css" }));
  const paint = (on: boolean) =>
    cue.evaluate((el: HTMLElement, on) => {
      el.style.setProperty(
        "-webkit-text-fill-color",
        on ? "#00ff00" : "transparent",
        "important",
      );
    }, on);
  await paint(true);
  const letters = await shot();
  await paint(false);
  const behind = await shot();
  await cue.evaluate((el: HTMLElement) =>
    el.style.removeProperty("-webkit-text-fill-color"),
  );
  const ink = luminance(words[0], words[1], words[2]);
  const found: number[] = [];
  for (let i = 0; i < letters.data.length; i += 4) {
    const [r, g, b] = letters.data.subarray(i, i + 3);
    if (!(g > 190 && r < 110 && b < 110)) continue; // a letter's stroke
    const at = behind.data;
    found.push(contrast(ink, luminance(at[i], at[i + 1], at[i + 2])));
  }
  found.sort((a, b) => a - b);
  return {
    strokes: found.length,
    middle: found[found.length >> 1] ?? 0,
    worst: found[Math.floor(found.length / 10)] ?? 0,
  };
}

/** Put a raider somewhere in the snapshot. */
const move = (page: Page, id: string, x: number, y: number) =>
  page.evaluate(
    ([id, x, y]) => {
      const w = window as any;
      const p = w.__snap.players.find((p: any) => p.id === id);
      Object.assign(p, { x, y });
      w.__snap.time += 1;
      w.__push();
    },
    [id, x, y] as const,
  );

for (const view of [
  { name: "667x375", width: 667, height: 375, lang: "vi", touch: true },
  {
    name: "852x393-island",
    width: 852,
    height: 393,
    lang: "es",
    touch: true,
    island: true,
  },
  { name: "1440x900", width: 1440, height: 900, lang: "vi", touch: false },
] as const)
  test(`the callout reads on all seven raid courts, and a name fades behind it (${view.name}, ${view.lang})`, async ({
    browser,
  }) => {
    test.setTimeout(240_000);
    const context = await browser.newContext({
      viewport: { width: view.width, height: view.height },
      isMobile: view.touch,
      hasTouch: view.touch,
    });
    try {
      const page = await context.newPage();
      await page.addInitScript(
        (lang) => localStorage.setItem("ea-locale", lang),
        view.lang,
      );
      const errors = await openHub(page);
      if ("island" in view) await setInsets(page, ISLAND);
      await page.evaluate(() =>
        (window as any).__room("raid", { boss: "grumblecrag" }),
      );
      await openPlayPanel(page);
      await createRoom(page);
      await pushUntilBattle(page);
      const faint: string[] = [];
      for (const boss of BOSSES) {
        await page.evaluate((boss) => {
          const w = window as any;
          w.__room("raid", { boss });
          w.__push();
        }, boss);
        await expect(page.locator(CUE)).not.toBeEmpty();
        await page.waitForTimeout(600); // the court and the camera settle
        expect(
          await page
            .locator(CUE)
            .evaluate((el) => el.scrollWidth <= el.clientWidth),
          `${boss}: the whole line fits`,
        ).toBe(true);
        const c = await calloutContrast(page);
        expect(c.strokes, `${boss}: letters found`).toBeGreaterThan(60);
        if (c.middle < AA || c.worst < 3)
          faint.push(
            `${boss}: ${c.middle.toFixed(1)}:1, worst tenth ${c.worst.toFixed(1)}:1`,
          );
        if (process.env.VISUAL_SHOTS)
          await page.screenshot({
            path: `${process.env.VISUAL_SHOTS}/callout-${boss}-${view.name}-${view.lang}.png`,
          });
      }
      expect(faint, "callouts too faint to read").toEqual([]);

      // Your friend walks up the court until its plate is behind the line.
      const plate = page.locator('.battle-nameplate[data-fighter="p2"]');
      const covered = async () => {
        const cue = await page.locator(CUE).boundingBox();
        const name = await plate.boundingBox();
        return (
          !!cue &&
          !!name &&
          name.x < cue.x + cue.width &&
          name.x + name.width > cue.x &&
          name.y < cue.y + cue.height &&
          name.y + name.height > cue.y
        );
      };
      const shown = () =>
        plate.evaluate((el) => Number(getComputedStyle(el).opacity));
      let y = 460;
      await move(page, "p2", 800, y);
      await expect.poll(shown).toBe(1);
      for (; y > 0 && !(await covered()); y -= 20) {
        await move(page, "p2", 800, y);
        await page.waitForTimeout(250);
      }
      expect(await covered(), "a place where the plate meets the line").toBe(
        true,
      );
      if (process.env.VISUAL_SHOTS)
        await page.screenshot({
          path: `${process.env.VISUAL_SHOTS}/callout-plate-${view.name}.png`,
        });
      await expect.poll(shown).toBeLessThanOrEqual(0.3);
      await move(page, "p2", 800, 460);
      await expect.poll(shown).toBe(1);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

const LANGUAGES: Record<string, Record<string, unknown>> = {
  en,
  vi,
  es,
  "zh-Hans": zhHans,
  ja,
  ko,
};
/** What stands in a line's blanks: the longest name a player can have. */
const FILLED: Record<string, string> = {
  name: "Wombolder The Twenty",
  boss: "Ascendant Storm Twins",
  twin: "Thunder",
  rune: "Crescent",
};
/** Every line a raid can put in the callout, in one language. */
const calloutLines = (lines: Record<string, unknown>) =>
  Object.entries(lines)
    .filter(([key]) => /^raid\.(cue\.|chapter\..*\.objective$)/.test(key))
    .map(([key, line]) => ({
      key,
      text: String(line).replace(
        /\{(\w+)\}/g,
        (_, blank) => FILLED[blank] ?? "88",
      ),
    }));

for (const [lang, lines] of Object.entries(LANGUAGES))
  for (const view of [
    { name: "667x375", width: 667, height: 375, island: false },
    { name: "852x393-island", width: 852, height: 393, island: true },
  ])
    test(`every callout is read whole, clear of the edges and the boss bar (${view.name}, ${lang})`, async ({
      browser,
    }) => {
      const context = await browser.newContext({
        viewport: { width: view.width, height: view.height },
        isMobile: true,
        hasTouch: true,
      });
      try {
        const page = await context.newPage();
        await page.addInitScript(
          (lang) => localStorage.setItem("ea-locale", lang),
          lang,
        );
        await openHub(page);
        if (view.island) await setInsets(page, ISLAND);
        await page.evaluate(() =>
          (window as any).__room("raid", { boss: "prismatail" }),
        );
        await openPlayPanel(page);
        await createRoom(page);
        await pushUntilBattle(page);
        await expect(page.locator(CUE)).not.toBeEmpty();
        const said = calloutLines(lines);
        expect(said.length, "the raids' callouts").toBeGreaterThan(150);
        const wrong = await page.locator(CUE).evaluate(
          (el, { said, side }) => {
            const bar = document
              .querySelector("#raid-hud .raid-boss-health")!
              .getBoundingClientRect();
            const shown = el.textContent;
            const found = said.flatMap(({ key, text }) => {
              el.textContent = text;
              const b = el.getBoundingClientRect();
              const wrong = [
                el.scrollWidth > el.clientWidth &&
                  `cut: ${el.scrollWidth} px of words in ${el.clientWidth}`,
                b.left < side && `starts at ${b.left}`,
                b.right > innerWidth - side && `ends at ${b.right}`,
                b.top < bar.bottom && `${bar.bottom - b.top} px on the bar`,
              ].filter(Boolean);
              return wrong.length
                ? [`${key}: ${wrong.join(", ")}: ${text}`]
                : [];
            });
            el.textContent = shown;
            return found;
          },
          { said, side: view.island ? ISLAND.left : 0 },
        );
        expect(wrong).toEqual([]);
      } finally {
        await context.close();
      }
    });
