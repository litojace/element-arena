import { expect, test, type Page } from "@playwright/test";
import { openLobby } from "./helpers";
import { GOLDMEND_LOOK } from "../../apps/client/src/skins/goldmend-look";

// A pet is never covered by its fighter's halo (owner, 15 Dec: "nhớ là vòng
// nằm sau pet nha"). In the Lobby the pet's canvas is drawn over the
// fighter's (themes/poster/lobby-pet.css), so every halo and glow the
// fighter's skin draws stays behind it; and it stands clear of the
// fighter's body, so lifting it over the fighter never covers the fighter.
// Every Goldmend, the halo at Stage III; the body at Stage II, which has no
// back halo, so what the pet must keep off is the fighter itself.
const CHAMPS = Object.keys(GOLDMEND_LOOK);
const PET = "sproutling";

/** The account wears `champ`'s Goldmend at `stage`, its pet taken along. */
async function wear(page: Page, champ: string, stage: number) {
  await page.addInitScript(
    ({ champ, stage, pet }) => {
      const w = window as any;
      const skin = `${champ}-goldmend`;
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
          if (url.pathname !== "/api/economy" && url.pathname !== "/api/pets")
            return res;
          const j = await res.clone().json();
          if (url.pathname === "/api/economy") {
            j.owned = [...(j.owned ?? []), skin];
            j.looks = { ...(j.looks ?? {}), [champ]: { skin, stage } };
            j.awakening = {
              ...(j.awakening ?? {}),
              [skin]: { wins: 999, peril3: true, stage },
            };
          } else {
            j.pets[pet] = { adopted: true, trialUsed: true, powerUntil: null };
            j.active = pet;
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
    { champ, stage, pet: PET },
  );
}

/**
 * The pet's inked pixels (a > 140, page px, every other pixel) and, at each,
 * whether the pet's canvas is the topmost canvas there and whether the
 * fighter's canvas has a solid pixel (a > 200) under it.
 */
const petOverFighter = (page: Page) =>
  page.evaluate(() => {
    const read = (c: HTMLCanvasElement) => {
      const copy = document.createElement("canvas");
      copy.width = c.width;
      copy.height = c.height;
      const g = copy.getContext("2d", { willReadFrequently: true })!;
      g.drawImage(c, 0, 0);
      return g.getImageData(0, 0, c.width, c.height).data;
    };
    const pet = document.querySelector<HTMLCanvasElement>(
      "#lobby-fighter > .lobby-pet",
    )!;
    const fighter = document.querySelector<HTMLCanvasElement>(
      "#lobby-fighter-art > canvas",
    )!;
    const pd = read(pet),
      fd = read(fighter);
    // Hit testing skips what takes no pointer: let both take it to ask
    // which is on top, then put them back.
    const was = [pet.style.pointerEvents, fighter.style.pointerEvents];
    pet.style.pointerEvents = fighter.style.pointerEvents = "auto";
    const pr = pet.getBoundingClientRect(),
      fr = fighter.getBoundingClientRect();
    const pk = pr.width / pet.width,
      fk = fighter.width / fr.width;
    let ink = 0,
      covered = 0,
      onBody = 0;
    for (let y = 0; y < pet.height; y += 2)
      for (let x = 0; x < pet.width; x += 2) {
        if (pd[(y * pet.width + x) * 4 + 3] <= 140) continue;
        ink++;
        const px = pr.left + (x + 0.5) * pk,
          py = pr.top + (y + 0.5) * pk;
        const top = document
          .elementsFromPoint(px, py)
          .find((e) => e instanceof HTMLCanvasElement);
        if (top !== pet) covered++;
        const fx = Math.floor((px - fr.left) * fk),
          fy = Math.floor((py - fr.top) * fk);
        if (fx < 0 || fy < 0 || fx >= fighter.width || fy >= fighter.height)
          continue;
        if (fd[(fy * fighter.width + fx) * 4 + 3] > 200) onBody++;
      }
    [pet.style.pointerEvents, fighter.style.pointerEvents] = was;
    return { ink, covered, onBody };
  });

async function lobbyWith(page: Page, champ: string, stage: number) {
  await wear(page, champ, stage);
  await openLobby(page);
  await expect(page.locator("#lobby-fighter-art")).toHaveClass(/is-ready/, {
    timeout: 30_000,
  });
  await expect(page.locator(".lobby-pet")).toHaveClass(/is-rigged/, {
    timeout: 20_000,
  });
  await page.waitForTimeout(800);
}

test.use({
  viewport: { width: 844, height: 390 },
  isMobile: true,
  hasTouch: true,
});

for (const champ of CHAMPS)
  test(`no halo covers the pet beside ${champ}'s Goldmend, and the pet keeps off it`, async ({
    browser,
  }) => {
    test.setTimeout(150_000);
    for (const stage of [3, 2]) {
      const context = await browser.newContext({
        viewport: { width: 844, height: 390 },
        isMobile: true,
        hasTouch: true,
      });
      try {
        const page = await context.newPage();
        await lobbyWith(page, champ, stage);
        // A few moments of the idle: the pet hops and the halo turns.
        for (let i = 0; i < 4; i++) {
          const r = await petOverFighter(page);
          expect(r.ink, "the pet is drawn").toBeGreaterThan(200);
          expect(
            r.covered,
            `stage ${stage}: halo or fighter over the pet`,
          ).toBe(0);
          // At most a touching edge: as it hovers, its leaves meet
          // Lumoth's wing tip and Tidefin's frond tip (5 of ~490 pixels).
          if (stage === 2)
            expect(r.onBody, "the pet over the fighter's body").toBeLessThan(
              r.ink * 0.02,
            );
          await page.waitForTimeout(700);
        }
      } finally {
        await context.close();
      }
    }
  });
