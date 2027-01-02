import { expect, test, type Page } from "@playwright/test";
import { MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import { box, openLobby, settle, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { ISLAND, setInsets } from "./ui-measure";

/*
 * Golden Hour (golden-hour.ts): Friday to Sunday, 6 to 9 PM Pacific,
 * matches against people pay twice. The Lobby shows a tag beside the coins
 * from three hours before it starts to its end: it covers nothing.
 */
const CASES = [
  // Friday 7:10 PM Pacific: on, 1:50 left.
  {
    name: "on",
    at: "2026-12-04T19:10:00-08:00",
    text: "Golden Hour 2× · 1:50",
  },
  // Friday 4:30 PM Pacific: starts in 1:30.
  {
    name: "soon",
    at: "2026-12-04T16:30:00-08:00",
    text: "Golden Hour in 1:30",
  },
  // Tuesday noon: nothing.
  { name: "off", at: "2026-12-08T12:00:00-08:00", text: null },
];
const SIZES = [
  { name: "667x375", width: 667, height: 375 },
  { name: "844x390", width: 844, height: 390 },
  { name: "852x393-island", width: 852, height: 393, island: true },
  { name: "1440x900", width: 1440, height: 900 },
];
const overlaps = (
  a: { x: number; y: number; width: number; height: number },
  b: { x: number; y: number; width: number; height: number },
) =>
  a.x < b.x + b.width - 0.5 &&
  b.x < a.x + a.width - 0.5 &&
  a.y < b.y + b.height - 0.5 &&
  b.y < a.y + a.height - 0.5;

async function open(page: Page, at: string, size: (typeof SIZES)[number]) {
  await page.clock.setFixedTime(new Date(at));
  await page.setViewportSize(size);
  const errors = await openLobby(page);
  if (size.island) await setInsets(page, ISLAND);
  await expect(page.locator("#lobby-play")).toBeVisible();
  await settle(page);
  return errors;
}

for (const size of SIZES)
  for (const c of CASES)
    test(`Golden Hour on the Lobby: ${c.name} (${size.name})`, async ({
      page,
    }, info) => {
      const errors = await open(page, c.at, size);
      const strip = page.locator("#lobby-golden");
      if (!c.text) {
        await expect(strip).toBeHidden();
      } else {
        await expect(strip).toBeVisible();
        await expect(strip).toContainText(c.text);
        // Reads in full (no "…"), and covers nothing.
        expect(
          await strip
            .locator(".lobby-golden-words")
            .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
        ).toBe(true);
        const s = await box(page, "#lobby-golden");
        for (const other of [
          "#lobby-play",
          "#lobby-journey",
          "#hub-scenes",
          "#account-coins",
          "#account-profile",
        ]) {
          const o = await box(page, other);
          expect(overlaps(s, o), other).toBe(false);
        }
        // PLAY keeps its full size and word.
        expect((await box(page, "#lobby-play")).height).toBeGreaterThanOrEqual(
          44,
        );
        expect(
          await page
            .locator("#lobby-play span")
            .first()
            // Across: Anton stands taller than its line, which reads as
            // "taller than the box" though nothing is cut.
            .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
        ).toBe(true);
        const vw = size.width - (size.island ? ISLAND.right : 0);
        expect(s.x + s.width).toBeLessThanOrEqual(vw);
        expect(s.y).toBeGreaterThanOrEqual(0);
      }
      await snap(page, info, `golden-hour-${c.name}-${size.name}`);
      expect(errors).toEqual([]);
    });

/* Its words in every language, on the narrowest phone checked and one
 * narrower: whole, clear of the tabs and the coins, which move for it only
 * where they must. */
for (const lang of Object.keys(MESSAGES) as Locale[])
  for (const c of CASES.filter((c) => c.text))
    test(`Golden Hour's tag in ${lang}, ${c.name}`, async ({ page }, info) => {
      await page.addInitScript(
        (l) => localStorage.setItem("ea-locale", l),
        lang,
      );
      await open(page, c.at, SIZES[0]);
      for (const width of [667, 568]) {
        await page.setViewportSize({
          width,
          height: width === 667 ? 375 : 320,
        });
        await expect
          .poll(async () => {
            const [tag, tabs, coins] = await Promise.all(
              ["#lobby-golden", "#hub-scenes", "#account-coins"].map((s) =>
                box(page, s),
              ),
            );
            return (
              tag.x - (tabs.x + tabs.width) >= 6 &&
              coins.x - (tag.x + tag.width) >= 2 &&
              tag.x + tag.width <= width
            );
          })
          .toBe(true);
        await settle(page);
        await expectMarksWhole(page, `Golden Hour's tag ${lang} ${width}`);
        await snap(page, info, `golden-tag-${lang}-${c.name}-${width}`);
      }
    });

/* A tap on the tag opens its window: words whole in every language, both
 * buttons in sight, and gone with ✕. */
for (const lang of Object.keys(MESSAGES) as Locale[])
  for (const size of SIZES.filter(
    (s) => s.width === 667 || (lang === "en" && s.width !== 844),
  ))
    test(`Golden Hour's window in ${lang} (${size.name})`, async ({
      page,
    }, info) => {
      await page.addInitScript(
        (l) => localStorage.setItem("ea-locale", l),
        lang,
      );
      await open(page, CASES[0].at, size);
      if (size.island) await setInsets(page, ISLAND);
      await page.locator("#lobby-golden").click();
      const window = page.locator('.item-preview[data-variant="golden"]');
      await expect(window).toContainText("1:50");
      await expect(window.locator("[data-ip-action]")).toHaveClass(
        /is-primary/,
      );
      await settle(page);
      await expectMarksWhole(page, `Golden Hour's window ${lang}`);
      await snap(page, info, `golden-window-${lang}-${size.name}`);
      // All of it in sight, without scrolling.
      expect(
        await window
          .locator(".ip-body")
          .evaluate((el) => el.scrollHeight - el.clientHeight),
      ).toBeLessThanOrEqual(1);
      const frame = (await window.boundingBox())!;
      // The clock's ground and its gold line fill the window, edge to edge.
      expect(
        await window.evaluate(
          (el) =>
            el.clientHeight -
            el.querySelector<HTMLElement>(".ip-art")!.offsetHeight,
        ),
      ).toBe(0);
      for (const name of ["[data-ip-second]", "[data-ip-action]"]) {
        const b = (await window.locator(name).boundingBox())!;
        expect(b.height).toBeGreaterThanOrEqual(44);
        expect(b.y + b.height).toBeLessThanOrEqual(frame.y + frame.height);
      }
      await window.locator("[data-ip-close]").click();
      await expect(window).toHaveCount(0);
      await expect(page.locator("#lobby-golden")).toBeFocused();
    });

test("Golden Hour's window leads to PLAY and to the Cup's table", async ({
  page,
}) => {
  await open(page, CASES[0].at, SIZES[0]);
  await page.locator("#lobby-golden").click();
  await page.locator("[data-ip-second]").click();
  await expect(page.locator("[data-ranks-cup]")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-ranks-cup]")).toHaveCount(0);
  await page.locator("#lobby-golden").click();
  await page.locator("[data-ip-action]").click();
  await expect(page.locator(".play-modes")).toBeVisible();
});

test("a bar of light and a spark cross Golden Hour's tag, none with Reduce motion", async ({
  page,
}) => {
  const seen = () =>
    page
      .waitForFunction(
        () => document.querySelector("#lobby-golden.is-glinting"),
        undefined,
        { timeout: 12_000, polling: 50 },
      )
      .then(
        () => true,
        () => false,
      );
  await open(page, CASES[0].at, SIZES[0]);
  expect(await seen()).toBe(true);
  // The light stays inside the frame, first to last (31 Dec: it greyed it).
  expect(
    await page.locator("#lobby-golden").evaluate((tag) => {
      const light = getComputedStyle(tag, "::after");
      const width = parseFloat(light.width);
      return {
        top: light.top,
        bottom: light.bottom,
        left: light.left,
        // What is left on the right where its sweep ends.
        right: `${Math.round(tag.clientWidth - 2 - width * (1 + 5.25))}px`,
      };
    }),
  ).toEqual({ top: "2px", bottom: "2px", left: "2px", right: "2px" });
  await page.emulateMedia({ reducedMotion: "reduce" });
  // The sweep under way ends; none comes after it.
  await expect(page.locator("#lobby-golden")).not.toHaveClass(/is-glinting/);
  await page.waitForTimeout(1_000);
  expect(await seen()).toBe(false);
});

/*
 * Your win streak beside the rank (BOUNTY): from 2 wins in a row, in the
 * hot colour once there's a bounty on you (3 or more).
 */
for (const size of SIZES)
  test(`the streak chip beside the rank (${size.name})`, async ({
    page,
  }, info) => {
    await page.route(/\/fake-api\.ts(?:\?|$)/, async (route) => {
      const response = await route.fetch();
      await route.fulfill({
        response,
        body: `${await response.text()}
const streakFetch = window.fetch.bind(window);
window.fetch = async (input, init) => {
  const r = await streakFetch(input, init);
  if (!String(input).endsWith("/api/economy")) return r;
  const body = await r.clone().json();
  body.pvpStreak = { now: 4, best: 6 };
  return Response.json(body);
};`,
      });
    });
    // (A title worn takes the row under the name; PLAY says the streak too.)
    await page.addInitScript(() => {
      (window as any).__accountPatch = { title: null, titleColor: null };
    });
    const errors = await open(page, "2026-12-08T12:00:00-08:00", size);
    const chip = page.locator("#lobby-streak-chip");
    await expect(chip).toBeVisible();
    await expect(chip).toHaveText("Streak 4");
    await expect(chip).toHaveClass(/is-wanted/);
    await expect(chip).toHaveAttribute("title", /Bounty on you: 40 coins/);
    // On the nameplate's row, inside the screen, over nothing else.
    const c = await box(page, "#lobby-streak-chip");
    for (const other of ["#lobby-fighter-element", "#lobby-play"]) {
      if (!(await page.locator(other).isVisible())) continue;
      expect(overlaps(c, await box(page, other)), other).toBe(false);
    }
    expect(c.x + c.width).toBeLessThanOrEqual(size.width);
    await snap(page, info, `streak-chip-${size.name}`);
    expect(errors).toEqual([]);
  });
