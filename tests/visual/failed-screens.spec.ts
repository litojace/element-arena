import { expect, test, type Page } from "@playwright/test";
import { MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import { leaveRaids, openLobby, openRaidHall, snap } from "./helpers";
import { settled, spills } from "./ui-checks";
import { layoutProblems } from "./ui-measure";
import { expectMarksWhole } from "./marks-cut";

// The Shop, Pets, the Journey, Missions and the raid hall when the server
// can't answer them (net/api-problem.ts): each says so in the player's
// language with what to do, never the raw error or a word about the
// database, and fits the smallest phone in the two longest languages.
const LANGS: Locale[] = ["es", "vi"];
const DOWN = ["/api/economy", "/api/pets", "/api/raids"];
const NOTE =
  "The database needs an update (missing arena_economy). In Supabase's SQL Editor, run the files in supabase/migrations you haven't run yet.";

/** What the server has once it is back: Cragmuff cleared. */
const RECORDS = {
  clears: 1,
  highestPeril: 1,
  bosses: { grumblecrag: { clears: 1, highestPeril: 1 } },
  titles: [],
  cosmetics: [],
  earned: [],
  loadout: {},
};

/** Wins with friends come from a call of their own, so their card still shows. */
const PARTY = {
  wonToday: false,
  days: 3,
  bosses: ["grumblecrag"],
  floor: 4,
  friends: 1,
};

/** The fake server answers `DOWN` with the real one's note about its database. */
async function serverDown(page: Page) {
  await page.route(/\/fake-api\.ts(?:\?|$)/, async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      body: `${await response.text()}
const upFetch = window.fetch.bind(window);
window.fetch = async (input, init) => {
  const path = new URL(String(input instanceof Request ? input.url : input), location.href).pathname;
  return ${JSON.stringify(DOWN)}.includes(path) && !window.__serverUp
    ? Response.json({ error: ${JSON.stringify(NOTE)} }, { status: 503 })
    : upFetch(input, init);
};`,
    });
  });
}

for (const lang of LANGS)
  test(`screens that couldn't load say so in ${lang}`, async ({
    browser,
  }, info) => {
    // Seven openings of the Lobby's screens: 31 s here, and CI is slower.
    test.setTimeout(180_000);
    const context = await browser.newContext({
      viewport: { width: 667, height: 375 },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      const m = MESSAGES[lang];
      await serverDown(page);
      await page.addInitScript(
        ({ lang, raids, party }) => {
          localStorage.setItem("ea-locale", lang);
          (window as any).__raids = raids;
          (window as any).__party = party;
        },
        { lang, raids: RECORDS, party: PARTY },
      );
      const errors = await openLobby(page);
      const says = async (root: string, line: string, name: string) => {
        const panel = page.locator(root);
        await expect(panel).toContainText(line);
        await settled(page, root);
        const shot = `failed-${lang}-${name}`;
        await expectMarksWhole(page, shot);
        await snap(page, info, shot);
        await expect(panel).not.toContainText(/database|supabase|migration/i);
        expect(await layoutProblems(page, { phone: true }), name).toEqual([]);
        expect(await spills(page, `${root} .ui-panel-body`), name).toEqual([]);
      };
      const close = async (root: string) => {
        await page.locator(`${root} [data-ui-close]`).first().click();
        await expect(page.locator(root)).toBeHidden();
      };

      await page.click('.lobby-rail [data-lobby-action="missions"]');
      await says(
        ".missions-sheet",
        m["welcome.missions.unavailable"],
        "missions",
      );
      // The friends card is over the line, and both are read without a scroll.
      await expect(page.locator(".missions-sheet .party-card")).toBeInViewport({
        ratio: 1,
      });
      await expect(
        page
          .locator(".missions-sheet")
          .getByRole("button", { name: m["progress.pets.retry"] }),
      ).toBeInViewport({ ratio: 1 });
      await close(".missions-sheet");

      await page.click("#lobby-journey");
      await says(".journey-room", m["welcome.journey.unavailable"], "journey");
      await close(".journey-room");

      await page.click('.lobby-rail [data-lobby-action="shop"]');
      await says(".fit-room", m["welcome.fit.shopFailed"], "shop");
      await page.click('[data-ui-section="pets"]');
      await says(".fit-room", m["progress.pets.unavailable.text"], "pets");
      await close(".fit-room");

      await openRaidHall(page);
      await says(".rh-room", m["welcome.raids.unavailable"], "raids");
      await leaveRaids(page);

      // The server is back: what each line says to do works.
      await page.evaluate(() => ((window as any).__serverUp = true));
      await openRaidHall(page);
      await expect(page.locator(".rh-room")).toBeVisible();
      await expect(page.locator(".rh-room .is-problem")).toHaveCount(0);
      await leaveRaids(page);
      // Missions and the Journey: a tap while it is still down says so
      // again; the next one, with the server back, loads them.
      const tryAgain = m["progress.pets.retry"];
      for (const screen of [
        {
          open: '.lobby-rail [data-lobby-action="missions"]',
          root: ".missions-sheet",
          line: m["welcome.missions.unavailable"],
        },
        {
          open: "#lobby-journey",
          root: ".journey-room",
          line: m["welcome.journey.unavailable"],
        },
      ]) {
        // A fresh start, with the server down again.
        await openLobby(page);
        await page.click(screen.open);
        const panel = page.locator(screen.root);
        const retry = panel.getByRole("button", { name: tryAgain });
        await retry.click();
        await expect(panel).toContainText(screen.line);
        await page.evaluate(() => ((window as any).__serverUp = true));
        await retry.click();
        await expect(retry).toHaveCount(0);
        await expect(panel).not.toContainText(screen.line);
      }
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
