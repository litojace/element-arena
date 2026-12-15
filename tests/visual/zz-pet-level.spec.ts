import { mkdirSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { openLobby } from "./helpers";
import { shopServer } from "./shop-server";
import { ISLAND, setInsets } from "./ui-measure";
/**
 * SCRATCH, look only (owner, 15 Dec): the Lobby's pet standing level with the
 * fighter (its feet on the fighter's ground line), in front, with no cut-out,
 * next to today's layout (the pet a step behind, cut out of the halo).
 * Styles are set from here; the game's code is untouched.
 * OUT, SIZES, LOOKS, PETS, PETX (the mock's --pet-x), NUDGE=1.
 */
const E = process.env;
const OUT = E.OUT ?? ".";
const SIZES: Record<string, { w: number; h: number; dpr: number; phone: boolean; island?: boolean }> = {
  "844x390": { w: 844, h: 390, dpr: 3, phone: true },
  "852x393-island": { w: 852, h: 393, dpr: 3, phone: true, island: true },
  "932x430": { w: 932, h: 430, dpr: 3, phone: true },
  "1440x900": { w: 1440, h: 900, dpr: 2, phone: false },
  "3440x1440": { w: 3440, h: 1440, dpr: 1, phone: false },
  "667x375": { w: 667, h: 375, dpr: 2, phone: true },
};
const LOOKS: Record<string, string | null> = { goldmend: "voltkit-goldmend", void: "voltkit-stormcrown", plain: null };
const PETS: Record<string, [string, string]> = {
  mythic: ["quillpup", "pet-quillpup-voidhowler"],
  small: ["sproutling", "pet-sproutling-honeybee"],
  large: ["shellkin", "pet-shellkin-fortress"],
};
const pick = <T,>(all: Record<string, T>, env?: string) => (env ? env.split(",") : Object.keys(all)).map((k) => [k, all[k]] as const);
const PETX = E.PETX ?? "-9%";
for (const [sizeName, size] of pick(SIZES, E.SIZES))
  for (const [lookName, skin] of pick(LOOKS, E.LOOKS))
    for (const [petName, [species, petSkin]] of pick(PETS, E.PETS ?? "mythic"))
      for (const layout of ["today", "level"] as const)
        test(`${sizeName} ${lookName} ${petName} ${layout}`, async ({ browser }) => {
          test.setTimeout(240_000);
          mkdirSync(OUT, { recursive: true });
          const ctx = await browser.newContext({ viewport: { width: size.w, height: size.h }, deviceScaleFactor: size.dpr, isMobile: size.phone, hasTouch: size.phone });
          const page = await ctx.newPage();
          await page.addInitScript(() => ((window as any).__savedFighter = "voltkit"));
          await shopServer(page, {
            looks: skin ? { voltkit: { skin, stage: 3 } } : {},
            ...(skin ? { owned: [skin] } : { cleared: ["voltkit"] }),
            pets: { pets: { [species]: { adopted: true, trialUsed: true, powerUntil: null } }, skins: [petSkin], active: species, wearing: { [species]: petSkin } },
          } as any);
          await openLobby(page);
          if (size.island) await setInsets(page, ISLAND);
          await expect(page.locator("#lobby-fighter-art")).toHaveClass(/is-ready/, { timeout: 120_000 });
          await expect(page.locator(".lobby-pet")).toHaveClass(/is-rigged/, { timeout: 30_000 });
          await page.waitForTimeout(1500);
          if (layout === "level")
            await page.evaluate((petx) => {
              for (const el of document.querySelectorAll<HTMLElement>("#lobby-fighter > .lobby-pet, #lobby-fighter > .lobby-pet-shadow")) {
                // Feet on the fighter's ground line (its shadow's, 93% down the figure), clear of its body.
                el.style.setProperty("--pet-floor", "93%");
                el.style.setProperty("--pet-x", petx);
              }
              const pet = document.querySelector<HTMLElement>("#lobby-fighter > .lobby-pet")!;
              pet.style.zIndex = "2"; // in front of the fighter's canvas
              (window as any).__lobbyPreview.cutOut(null); // no cut-out
            }, PETX);
          if (E.NUDGE)
            await page.evaluate((layout) => {
              const pet = document.querySelector<HTMLElement>("#lobby-fighter > .lobby-pet")!;
              pet.style.translate = "34px -46px";
              const p = (window as any).__lobbyPreview;
              if (layout === "today") { p.cutOut(null); p.cutOut(pet); }
            }, layout);
          await page.waitForTimeout(900);
          const clip = await page.evaluate(() => {
            const r = document.querySelector("#lobby-fighter")!.getBoundingClientRect();
            const x = Math.max(0, r.left - r.width * 0.75), y = Math.max(0, r.top - r.height * 0.55);
            return { x, y, width: Math.min(innerWidth - x, r.width * 2.4), height: Math.min(innerHeight - y, r.height * 1.95) };
          });
          await page.screenshot({ path: `${OUT}/${sizeName}_${lookName}_${petName}${E.NUDGE ? "_nudged" : ""}_${layout}.png`, clip });
          await ctx.close();
        });
