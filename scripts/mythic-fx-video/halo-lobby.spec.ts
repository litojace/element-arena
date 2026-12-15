/**
 * The Lobby with a Goldmend at Stage III and a pet, in each halo style
 * (goldmend-fx.ts HaloStyle), for the owner to compare (proposal, 15 Dec):
 *
 *   CHAMPS=astrabun,sunbara OUT=/tmp/halo npx playwright test \
 *     --config scripts/mythic-fx-video/playwright.config.ts \
 *     scripts/mythic-fx-video/halo-lobby.spec.ts --trace off
 *
 * The visual harness's canned account (tests/visual/harness/fake-api.ts) is
 * given the skin, worn at Stage III, and an adopted, active pet.
 */
import { expect, test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { openLobby } from "../../tests/visual/helpers";

const CHAMPS = (
  process.env.CHAMPS ?? "astrabun,sunbara,duskveil,cindrake"
).split(",");
const STYLES = (process.env.STYLES ?? "gold,neon,neon-soft").split(",");
const OUT = resolve(process.env.OUT ?? "halo-lobby");

test("goldmend halo styles in the Lobby", async ({ browser }) => {
  test.setTimeout(60_000 + CHAMPS.length * STYLES.length * 40_000);
  mkdirSync(OUT, { recursive: true });
  for (const champ of CHAMPS)
    for (const style of STYLES) {
      const context = await browser.newContext({
        viewport: { width: 844, height: 390 },
        deviceScaleFactor: 3,
        isMobile: true,
        hasTouch: true,
      });
      const page = await context.newPage();
      await page.addInitScript(
        ({ champ, style }) => {
          const w = window as any;
          const skin = `${champ}-goldmend`;
          w.__haloStyle = style;
          w.__savedFighter = champ;
          const wrap =
            (f: typeof fetch): typeof fetch =>
            async (input, init) => {
              const res = await f(input, init);
              const url = new URL(
                typeof input === "string"
                  ? input
                  : input instanceof URL
                    ? input.href
                    : input.url,
                location.href,
              );
              if (
                url.pathname !== "/api/economy" &&
                url.pathname !== "/api/pets"
              )
                return res;
              const j = await res.clone().json();
              if (url.pathname === "/api/economy") {
                j.owned = [...(j.owned ?? []), skin];
                j.looks = { ...(j.looks ?? {}), [champ]: { skin, stage: 3 } };
                j.awakening = {
                  ...(j.awakening ?? {}),
                  [skin]: { wins: 999, peril3: true, stage: 3 },
                };
              } else {
                const pets = Object.values(j).find(
                  (v) =>
                    v && typeof v === "object" && "sproutling" in (v as object),
                ) as Record<string, { adopted: boolean }> | undefined;
                if (pets) pets.sproutling.adopted = true;
                j.active = "sproutling";
              }
              return Response.json(j);
            };
          let cur: typeof fetch = window.fetch;
          Object.defineProperty(window, "fetch", {
            configurable: true,
            get: () => cur,
            set: (f) => (cur = wrap(f)),
          });
        },
        { champ, style },
      );
      await openLobby(page);
      await expect(page.locator("#lobby-fighter-art")).toHaveClass(/is-ready/, {
        timeout: 30_000,
      });
      await page.waitForTimeout(2500);
      await page.screenshot({ path: join(OUT, `${champ}-${style}.png`) });
      console.log(`lobby ${champ} ${style}`);
      await context.close();
    }
});
