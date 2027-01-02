import { expect, test, type Page } from "@playwright/test";
import { openLobby, settle, skipTour, snap } from "./helpers";
import { settled, spills } from "./ui-checks";
import { ISLAND, setInsets } from "./ui-measure";
import { expectNoFontFallback } from "./font-fallback";
import { KAI, KAI_FRIEND, kaiHistory, myHistory } from "./history-fixture";

// The highest Spire floor as a small violet mark (spire/badge.ts): in the
// Lobby's tag row under your fighter, on your player card and on a friend's.
const SIZES = [
  { name: "667x375", width: 667, height: 375 },
  { name: "844x390", width: 844, height: 390 },
  { name: "852x393-island", width: 852, height: 393, island: true },
  { name: "1440x900", width: 1440, height: 900, desktop: true },
];

async function open(
  page: Page,
  o: { lang?: string; floor: number; friend?: number; island?: boolean },
) {
  await skipTour(page);
  await page.addInitScript(
    ({ lang, floor, me, kai, friend, KAI }) => {
      localStorage.setItem("ea-locale", lang);
      const w = window as any;
      w.__spire = {
        season: 0,
        highestFloor: floor,
        checkpoint: 1,
        attempts: 3,
        claimed: [],
        clears: {},
      };
      // No title worn, so the floor and a win streak stand under the name.
      w.__accountPatch = { title: null, titleColor: null };
      w.__economyPatch = { pvpStreak: { now: 3, best: 3 } };
      w.__history = { me, [KAI]: kai };
      w.__friends = {
        code: "ABCDEF12",
        friends: [friend],
        incoming: [],
        outgoing: [],
      };
    },
    {
      lang: o.lang ?? "en",
      floor: o.floor,
      me: myHistory(),
      kai: kaiHistory(),
      friend: { ...KAI_FRIEND, spireFloor: o.friend ?? 0 },
      KAI,
    },
  );
  const errors = await openLobby(page);
  if (o.island) await setInsets(page, ISLAND);
  return errors;
}
/** The mark's icon and number are whole, centred, and in the Spire's violet. */
const measure = (page: Page, selector: string) =>
  page.locator(selector).evaluate((el) => {
    const b = el.getBoundingClientRect(),
      kids = Array.from(el.children, (k) => k.getBoundingClientRect()),
      left = Math.min(...kids.map((k) => k.left)),
      right = Math.max(...kids.map((k) => k.right));
    const probe = document.createElement("i");
    probe.style.color = "var(--mode-spire)";
    el.append(probe);
    const violet = getComputedStyle(probe).color;
    probe.remove();
    return {
      inside: left >= b.left && right <= b.right,
      offCentre: Math.abs((left + right - b.left - b.right) / 2),
      violet: [el, ...Array.from(el.querySelectorAll("svg, b"))].every(
        (part) => getComputedStyle(part).color === violet,
      ),
    };
  });
const WHOLE = { inside: true, violet: true };

for (const lang of ["en", "es", "vi"])
  for (const size of SIZES)
    test(`the Lobby's tag row holds your Spire floor (${lang}, ${size.name})`, async ({
      browser,
    }, info) => {
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: !size.desktop,
        hasTouch: !size.desktop,
      });
      try {
        const page = await context.newPage();
        const errors = await open(page, { lang, floor: 70, ...size });
        const badge = page.locator("#lobby-spire-badge");
        await expect(badge).toHaveText("70");
        await expect(page.locator("#lobby-streak-chip")).toBeVisible();
        await settle(page);
        await snap(page, info, `spire-badge-lobby-${lang}-${size.name}`);
        const m = await measure(page, "#lobby-spire-badge");
        expect(m).toMatchObject(WHOLE);
        expect(m.offCentre).toBeLessThanOrEqual(1);
        const row = await page.evaluate(() => {
          const r = (s: string) =>
            document.querySelector(s)!.getBoundingClientRect();
          const tags = r(".lobby-name-tags"),
            heights = Array.from(
              document.querySelectorAll(".lobby-name-tags > :not([hidden])"),
              (e) => Math.round(e.getBoundingClientRect().height),
            ).filter(Boolean);
          const apart = (a: DOMRect, b: DOMRect) =>
            a.right <= b.left ||
            b.right <= a.left ||
            a.bottom <= b.top ||
            b.bottom <= a.top;
          return {
            heights: [...new Set(heights)],
            clear: [
              ...Array.from(document.querySelectorAll(".lobby-step"), (e) =>
                e.getBoundingClientRect(),
              ),
              r(".lobby-play"),
              r(".lobby-rail"),
            ].every((other) => apart(other, tags)),
            whole: tags.left >= 0 && tags.bottom <= innerHeight,
          };
        });
        expect(row.clear, JSON.stringify(row)).toBe(true);
        expect(row.whole, JSON.stringify(row)).toBe(true);
        await expectNoFontFallback(page, `lobby ${lang}`);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });

test("no mark before a first floor", async ({ page }) => {
  await open(page, { floor: 0 });
  await expect(page.locator("#lobby-fighter-element")).toBeVisible();
  await expect(page.locator("#lobby-spire-badge")).toBeHidden();
  await page.click("#account-profile");
  await expect(page.locator(".profile-panel .pf-card")).toBeVisible();
  await expect(page.locator(".profile-panel .spire-badge")).toHaveCount(0);
});

for (const size of SIZES)
  test(`a player card shows the floor, yours and a friend's (${size.name})`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: !size.desktop,
      hasTouch: !size.desktop,
    });
    try {
      const page = await context.newPage();
      await open(page, { lang: "vi", floor: 27, friend: 41, ...size });
      await page.click("#account-profile");
      const mine = page.locator(".profile-panel .spire-badge");
      await expect(mine).toHaveText("27");
      await expect(mine).toHaveAttribute("aria-label", /27$/);
      await settled(page, ".profile-panel");
      expect(await measure(page, ".profile-panel .spire-badge")).toMatchObject(
        WHOLE,
      );
      expect(await spills(page, ".profile-panel")).toEqual([]);
      await snap(page, info, `spire-badge-card-${size.name}`);
      await page.keyboard.press("Escape");
      await page.click('.lobby-rail [data-lobby-action="friends"]');
      const sheet = page.locator(".friends-sheet");
      await sheet.locator(`[data-friend-menu="${KAI}"]`).click();
      await sheet.locator(`[data-friend-card="${KAI}"]`).click();
      await expect(page.locator(".friend-card-panel .spire-badge")).toHaveText(
        "41",
      );
      await settled(page, ".friend-card-panel");
      expect(await spills(page, ".friend-card-panel")).toEqual([]);
      await snap(page, info, `spire-badge-friend-${size.name}`);
    } finally {
      await context.close();
    }
  });
