import { expect, test, type Page } from "@playwright/test";
import { box, openLobby, settle, snap } from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";

/*
 * Golden Hour (golden-hour.ts): Friday to Sunday, 6 to 9 PM Pacific,
 * matches against people pay twice. The Lobby shows a strip over the mode
 * and PLAY from three hours before it starts to its end, in the stack: it
 * covers neither PLAY nor the cards.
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
          await strip.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
        ).toBe(true);
        const s = await box(page, "#lobby-golden");
        for (const other of [
          "#lobby-play",
          ...(await page
            .locator(".lobby-cards > .lobby-card:visible")
            .evaluateAll((els) =>
              els.map(
                (_, i) => `.lobby-cards > .lobby-card:visible >> nth=${i}`,
              ),
            )),
        ]) {
          const o = await box(page, other);
          expect(overlaps(s, o), other).toBe(false);
        }
        // PLAY keeps its full size and word (the strip is outside the
        // stack).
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
    const errors = await open(page, "2026-12-08T12:00:00-08:00", size);
    const chip = page.locator("#lobby-streak-chip");
    await expect(chip).toBeVisible();
    await expect(chip).toHaveText("Streak 4");
    await expect(chip).toHaveClass(/is-wanted/);
    await expect(chip).toHaveAttribute("title", /Bounty on you: 40 coins/);
    // On the nameplate's row, inside the screen, over nothing else.
    const c = await box(page, "#lobby-streak-chip");
    for (const other of ["#lobby-fighter-element", "#lobby-rank-chip"]) {
      if (!(await page.locator(other).isVisible())) continue;
      expect(overlaps(c, await box(page, other)), other).toBe(false);
    }
    expect(c.x + c.width).toBeLessThanOrEqual(size.width);
    await snap(page, info, `streak-chip-${size.name}`);
    expect(errors).toEqual([]);
  });
