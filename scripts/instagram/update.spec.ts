/**
 * The 4 Dec update's pictures (docs/instagram.md, posts 17 and 19): as a
 * phone shows them, the whole screen, in Poster, on the owner's iPhone size
 * held sideways (956 × 440 at 3×, with its Dynamic Island's safe areas).
 * The player is "Blaze" with Pyranda (as the App Store scenes); everyone
 * else is the visual harness's made-up players. Every coin amount is
 * blurred where it stands (no amounts of the game's money outside the
 * game).
 *
 * - pets: the Shop's Pets tab, Quillpup in its Comet King skin.
 * - plaza-pet-N: the Plaza, your Comet King Quillpup trotting after you
 *   (frames a moment apart: pick one by eye).
 * - den-<id>: the Lobby standing in a den (the Beach Hut, the Dojo).
 * - cup: Ranks → Cup on a Golden Hour Saturday, a made-up table.
 *
 * Writes instagram-clips/update/<name>.png.
 *
 *   npx playwright test --config scripts/instagram/playwright.config.ts update
 *   SHOT=pets,cup ... update   # some
 */
import { expect, test, type Page } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import {
  lookShown,
  openLobby,
  openPlaza,
  settle,
  skipTour,
} from "../../tests/visual/helpers";
import { shopServer } from "../../tests/visual/shop-server";
import { player } from "../app-store/scenes";

const OUT = "instagram-clips/update";
const INSET = { left: 62, right: 62, bottom: 21, top: 0 };
const QUIET = `
  .coin-chip > b, .ui-coin + b, .coin-chip span, .ui-price > span, .ui-price s { filter: blur(10px) !important; }
  /* The Cup's own line and its prizes name coin amounts: the table alone. */
  .rk-cup-you, .rk-cup-prizes { display: none !important; }
  #toast { display: none !important; }
`;
const phone = async (page: Page) => {
  await page.evaluate((inset) => {
    for (const [key, value] of Object.entries(inset))
      document.documentElement.style.setProperty(`--safe-${key}`, `${value}px`);
  }, INSET);
  await page.addStyleTag({ content: QUIET });
};
const PET = {
  pets: {
    quillpup: {
      adopted: true,
      trialUsed: true,
      powerUntil: new Date(Date.now() + 6 * 86_400_000).toISOString(),
    },
  },
  skins: ["pet-quillpup-cometking"],
  active: "quillpup",
  wearing: { quillpup: "pet-quillpup-cometking" },
};
/** Saturday 5 Dec 2026, 7 PM Pacific: Golden Hour, the Cup on. */
const SAT_7PM = Date.parse("2026-12-06T03:00:00Z");
const CUP = {
  week: "2026-12-04",
  rows: [
    {
      place: 1,
      name: "Maximiliano",
      avatar: null,
      points: 21,
      wins: 6,
      matches: 9,
    },
    {
      place: 2,
      name: "Blaze",
      avatar: null,
      points: 13,
      wins: 3,
      matches: 7,
      me: true,
    },
    { place: 3, name: "Kai", avatar: null, points: 9, wins: 2, matches: 5 },
    { place: 4, name: "Mina", avatar: null, points: 5, wins: 1, matches: 3 },
    { place: null, name: "Rae", avatar: null, points: 3, wins: 1, matches: 1 },
  ],
  me: { place: 2, points: 13, wins: 3, matches: 7 },
  last: null,
};

const SHOTS = ["pets", "plaza-pet", "den-beach", "den-dojo", "cup"] as const;
for (const name of SHOTS.filter(
  (s) => !process.env.SHOT || process.env.SHOT.split(",").includes(s),
))
  test(`update ${name}`, async ({ browser }) => {
    test.setTimeout(180_000);
    const context = await browser.newContext({
      viewport: { width: 956, height: 440 },
      deviceScaleFactor: 3,
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      await player(page);
      mkdirSync(OUT, { recursive: true });
      if (name === "pets") {
        await shopServer(page, { balance: 5000, pets: PET });
        await openLobby(page);
        expect(await lookShown(page)).toBe("poster");
        await phone(page);
        await page.click('.lobby-rail [data-lobby-action="shop"]');
        await expect(page.locator(".fit-room")).toBeVisible();
        await page.click('[data-ui-section="pets"]');
        await expect(page.locator(".pet-grid .ui-tile")).toHaveCount(21);
        await settle(page);
        // Pets blink: a few frames a moment apart, to pick one with eyes open.
        for (let f = 0; f < 6; f++) {
          await page.waitForTimeout(f ? 700 : 900);
          writeFileSync(`${OUT}/${name}-${f}.png`, await page.screenshot());
        }
      } else if (name === "plaza-pet") {
        await openPlaza(page);
        expect(await lookShown(page)).toBe("poster");
        await phone(page);
        await page.evaluate(() => {
          const w = window as any;
          w.__plazaPosition(1260, 1000);
          w.__plazaWorld.updateProfile("local", {
            pet: { species: "quillpup", skin: "pet-quillpup-cometking" },
          });
        });
        await expect
          .poll(
            () =>
              page.evaluate(
                () => (window as any).__plaza.P.pet?.ready === true,
              ),
            { timeout: 15_000 },
          )
          .toBe(true);
        for (let f = 0; f < 4; f++) {
          await page.waitForTimeout(f ? 500 : 1500);
          writeFileSync(`${OUT}/${name}-${f}.png`, await page.screenshot());
        }
        return;
      } else if (name.startsWith("den-")) {
        const den = name.slice(4);
        await page.addInitScript((den) => {
          (window as any).__dens = { den, owned: [den] };
        }, den);
        await skipTour(page);
        await openLobby(page);
        expect(await lookShown(page)).toBe("poster");
        await phone(page);
        await expect
          .poll(() =>
            page.evaluate(() => {
              const d = document.getElementById("lobby-den");
              return d?.querySelector(":scope > svg") ? d.dataset.den : null;
            }),
          )
          .toBe(den);
        await page.waitForTimeout(1500);
      } else {
        await skipTour(page);
        await page.addInitScript((now) => {
          (window as any).__serverTime = now;
          try {
            localStorage.setItem(
              "arena-unlocks:11111111-1111-4111-8111-111111111111",
              "99",
            );
          } catch {
            /* No storage. */
          }
        }, SAT_7PM);
        await page.clock.setFixedTime(new Date(SAT_7PM));
        await openLobby(page);
        expect(await lookShown(page)).toBe("poster");
        await phone(page);
        await page.evaluate((cup) => {
          const before = window.fetch;
          window.fetch = (input, init) => {
            const url = String(input instanceof Request ? input.url : input);
            return /\/api\/cup(\?|$)/.test(new URL(url, location.href).pathname)
              ? Promise.resolve(
                  new Response(JSON.stringify(cup), {
                    status: 200,
                    headers: { "Content-Type": "application/json" },
                  }),
                )
              : before(input, init);
          };
        }, CUP);
        await page.click('.lobby-rail [data-lobby-action="ranks"]');
        await page.click('.rnk-rail [data-ranking-page="pvp"]');
        const panel = page.locator(".ranks-panel");
        await expect(panel).toBeVisible();
        await panel.locator('[data-ui-scope="cup"]').click();
        await expect(panel.locator("[data-ranks-cup]")).toBeVisible();
        await settle(page);
      }
      await page.waitForTimeout(600);
      writeFileSync(`${OUT}/${name}.png`, await page.screenshot());
    } finally {
      await context.close();
    }
  });
