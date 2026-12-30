import { expect, test, type Page } from "@playwright/test";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import { askReducedMotion, openPlaza, settle, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { NO_SHOWER, startDateAt } from "./plaza-time";
import { ISLAND, setInsets } from "./ui-measure";

// A notice of coins shows the game's coin before the amount (owner, 30 Dec
// 2026: ui/coin-words.ts), in the Plaza's toast, on a catch's card and in any
// other toast that names coins.
const SIZES = [
  { width: 667, height: 375, inset: null },
  { width: 844, height: 390, inset: null },
  { width: 852, height: 393, inset: ISLAND },
  { width: 1440, height: 900, inset: null },
];
type Lang = keyof typeof MESSAGES;

/** A finished quest, paid by the server: +20 coins. */
const finishQuest = (page: Page) =>
  page.evaluate(() => {
    const w = window as any,
      before = structuredClone(w.__plaza.progress);
    before.quests.lap = { n: 0, done: false };
    w.__sock.fire("plaza-progress", before);
    const after = structuredClone(before);
    after.quests.lap = { n: 1, done: true };
    w.__sock.fire("plaza-progress", after);
  });
/** Any toast, as the game says it. */
const say = (page: Page, line: string, kind?: string) =>
  page.evaluate(
    async ([line, kind]) => {
      const url = performance
        .getEntriesByType("resource")
        .map((e) => e.name)
        .find((n) => n.includes("/src/app/toast.ts"))!;
      (await import(url)).toast(line, kind);
    },
    [line, kind] as const,
  );
/** The coin stands whole inside its notice, before the amount, on its line. */
async function expectCoinWhole(page: Page, notice: string, name: string) {
  const seen = await page.locator(notice).evaluate((el) => {
    const box = (r: DOMRect) => [r.left, r.top, r.right, r.bottom],
      words = el.querySelector(".coin-words")!,
      coin = words.querySelector("svg")!,
      amount = document.createRange();
    amount.selectNodeContents(
      [...words.childNodes].find((n) => n.nodeType === Node.TEXT_NODE)!,
    );
    return {
      notice: box(el.getBoundingClientRect()),
      coin: box(coin.getBoundingClientRect()),
      amount: box(amount.getBoundingClientRect()),
      size: parseFloat(getComputedStyle(words).fontSize),
    };
  });
  const [l, t, r, b] = seen.coin,
    [nl, nt, nr, nb] = seen.notice,
    [al, at, , ab] = seen.amount;
  expect(l - nl, `${name}: left`).toBeGreaterThan(4);
  expect(nr - r, `${name}: right`).toBeGreaterThan(4);
  expect(t - nt, `${name}: top`).toBeGreaterThanOrEqual(2);
  expect(nb - b, `${name}: bottom`).toBeGreaterThanOrEqual(2);
  expect(r - l, `${name}: round`).toBeCloseTo(b - t, 1);
  expect(r - l, `${name}: size`).toBeCloseTo(seen.size * 1.35, 0);
  expect(al - r, `${name}: before the amount`).toBeGreaterThan(1);
  expect(
    Math.abs((t + b) / 2 - (at + ab) / 2),
    `${name}: level with the amount`,
  ).toBeLessThan(1.2);
}

for (const size of SIZES)
  for (const lang of ["en", "es", "vi"] as Lang[]) {
    const name = `${size.width}x${size.height} (${lang})`;
    test(`notices of coins show the coin at ${name}`, async ({
      browser,
    }, info) => {
      const phone = size.width < 1000;
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: phone,
        hasTouch: phone,
      });
      try {
        const page = await context.newPage();
        await page.addInitScript(
          (lang) => localStorage.setItem("ea-locale", lang),
          lang,
        );
        await startDateAt(page, NO_SHOWER);
        const errors = await openPlaza(page);
        if (size.inset) await setInsets(page, size.inset);
        const words = MESSAGES[lang],
          toast = page.locator("#toast.show"),
          plain = (line: string) => line.replace(/\[\/?coins\]/g, "");
        await finishQuest(page);
        await expect(toast).toHaveText(
          plain(words["plaza.coins"].replace("{coins}", "20")),
        );
        await settle(page);
        await expectCoinWhole(page, "#toast", `quest ${name}`);
        await snap(page, info, `coin-quest-${size.width}-${lang}`);
        // The longest of them, with the mark of good news before it.
        const cup = words["welcome.cup.prizeChampion"]
          .replace("{coins}", "1,600")
          .replace("{shards}", "30");
        await say(page, cup, "ok");
        await expect(toast).toHaveText(plain(cup));
        await settle(page);
        await expectCoinWhole(page, "#toast", `cup ${name}`);
        await expectMarksWhole(page, `the coin notice at ${name}`);
        await snap(page, info, `coin-cup-${size.width}-${lang}`);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });
  }

test("the coin lands on a notice, and with Reduce motion it is simply there", async ({
  page,
}) => {
  await openPlaza(page);
  const coin = page.locator("#toast .coin-words svg"),
    landing = () => coin.evaluate((el) => getComputedStyle(el).animationName);
  await finishQuest(page);
  await expect(coin).toHaveCount(1);
  expect(await landing()).toBe("coin-land");
  await askReducedMotion(page, true);
  await finishQuest(page);
  expect(await landing()).toBe("none");
  await expect(coin).toHaveCSS("opacity", "1");
});
