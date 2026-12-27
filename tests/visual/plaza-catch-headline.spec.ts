import { expect, test, type Page } from "@playwright/test";
import { openPlaza, snap } from "./helpers";
import {
  ORB_SHOWER,
  PLAZA_FISH,
  PLAZA_SPOTS,
} from "../../packages/shared/src/plaza";

// A catch's card stands where the Orb Shower's headline does. They take
// turns (plaza-headline.ts): a shower that starts as a fish comes in steps
// aside for the leap and the card, and comes back when the card has gone.
// A real catch at the pond, from the cast to the card; the server's clock is
// moved to a shower's start, and the fish comes in whatever the fight said.
const SPOT = PLAZA_SPOTS.find((s) => s.id === "fish")!;
const FISH = PLAZA_FISH.find((f) => f.id === "solar-marlin")!;
const phase = (page: Page) =>
  page.evaluate(() => (window as any).__plaza.fishingMode.phase);

for (const [width, height] of [
  [667, 375],
  [1440, 900],
] as const)
  test(`a catch's card and the Orb Shower's headline take turns (${width}x${height})`, async ({
    browser,
  }, info) => {
    const phone = width < 1000,
      context = await browser.newContext({
        viewport: { width, height },
        isMobile: phone,
        hasTouch: phone,
      });
    try {
      const page = await context.newPage(),
        errors = await openPlaza(page);
      await page.evaluate(
        ({ fish, every }) => {
          const w = window as any,
            fire = w.__sock.fire.bind(w.__sock);
          w.__plazaBiteAfter = 600_000;
          w.__plazaBiteHold = true;
          w.__plazaPrize = { kind: "shard", amount: 1, champion: "voltkit" };
          w.__plazaWorld.land = (id: string) => {
            w.__plazaWorld.stopFishing(id, Date.now());
            return { ok: true, fish };
          };
          // How far the server's clock is moved: ten minutes from a shower,
          // then to one's start.
          const toShower = (ms: number) => every - (Date.now() % every) - ms;
          w.__skew = toShower(600_000);
          w.__showerNow = () => (w.__skew = toShower(0) + 500);
          w.__sock.fire = (ev: string, data: any) =>
            fire(
              ev,
              ev === "plaza-state"
                ? { ...data, now: data.now + w.__skew }
                : data,
            );
          // Which of the two shows, frame by frame, from the leap on.
          w.__seen = [];
          const look = () => {
            const [banner, card] = ["pz-banner", "pz-catch"].map((id) =>
              document.getElementById(id)!,
            );
            w.__seen.push([
              +getComputedStyle(banner).opacity,
              card.hidden || card.classList.contains("going") ? 0 : 1,
            ]);
            requestAnimationFrame(look);
          };
          requestAnimationFrame(look);
        },
        { fish: FISH.id, every: ORB_SHOWER.everyMs },
      );
      await page.evaluate(
        ([x, y]) => (window as any).__plazaPosition(x, y),
        [SPOT.x, SPOT.y],
      );
      await page.click("#pz-interact");
      await expect(page.locator("#pz-fishhud")).toBeVisible();
      const banner = page.locator("#pz-banner"),
        card = page.locator("#pz-catch");
      await page.click("#pz-fish-act");
      await expect.poll(() => phase(page)).toBe("wait");
      await expect(banner).not.toHaveClass(/\bon\b/);
      await page.evaluate(() => {
        (window as any).__plaza.holdFishLanding(true);
        (window as any).__plazaBiteNow();
      });
      await expect.poll(() => phase(page)).toBe("bite");
      await page.click("#pz-fish-act", { force: true });
      await expect.poll(() => phase(page)).toBe("fight");
      // The shower starts, and its headline is up as the fish comes in.
      // What the page shows when the headline comes back is read in the
      // page, the moment it is back: it stays 2.8 s, and on a slow runner
      // three looks from here took longer than that (main's full run
      // 52087530298, shard 1).
      await page.evaluate(() => {
        const w = window as any;
        w.__showerNow();
        const box = document.getElementById("pz-banner")!,
          card = document.getElementById("pz-catch")!;
        let ups = 0;
        new MutationObserver((_, seen) => {
          if (!box.classList.contains("on")) return;
          if (++ups === 1)
            return setTimeout(() => {
              w.__headlineWasUp = box.classList.contains("on");
              w.__plaza.holdFishLanding(false);
            }, 600);
          seen.disconnect();
          // Where its fade ends, whatever frames the runner draws.
          for (const fade of box.getAnimations()) fade.finish();
          w.__headlineBack = {
            opacity: getComputedStyle(box).opacity,
            card: !(card.hidden || card.classList.contains("going")),
          };
        }).observe(box, { attributes: true, attributeFilter: ["class"] });
      });
      await expect(card).toBeVisible();
      await expect(card.locator('.prize[data-kind="shard"]')).toBeVisible();
      expect(await page.evaluate(() => (window as any).__headlineWasUp)).toBe(
        true,
      );
      await expect(banner).not.toHaveClass(/\bon\b/);
      await expect(banner).toHaveCSS("opacity", "0");
      await snap(page, info, `catch-over-headline-${width}`);
      // The card goes, and the headline is back.
      await expect
        .poll(() => page.evaluate(() => (window as any).__headlineBack), {
          timeout: 15_000,
        })
        .toEqual({ opacity: "1", card: false });
      await expect(card).toBeHidden();
      await snap(page, info, `headline-after-catch-${width}`);
      const both = await page.evaluate(() =>
        (window as any).__seen.filter(
          ([headline, card]: [number, number]) => card && headline > 0.05,
        ),
      );
      expect(both, "frames with the headline under the card").toEqual([]);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
