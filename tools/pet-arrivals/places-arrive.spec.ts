import { expect, test, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { openLobby, settle } from "../../tests/visual/helpers";
import { shopServer } from "../../tests/visual/shop-server";

/**
 * The six Mythical pets arriving (pets/mythic-entrance.ts), in the Lobby and
 * on the Shop's stage. The page's clock moves only in steps, so every frame
 * is its true moment however slow this machine is.
 */
const OUT = process.env.PETS_OUT!;
const FPS = 20,
  SECONDS = Number(process.env.SECONDS ?? 2);
const PETS = [
  "pet-quillpup-cometking",
  "pet-sproutling-aurora",
  "pet-shellkin-leviathan",
  "pet-sproutling-worldseed",
  "pet-quillpup-voidhowler",
  "pet-shellkin-nebula",
];
const W = Number(process.env.WIDTH ?? 844),
  H = Number(process.env.HEIGHT ?? 390);
test.use({
  viewport: { width: W, height: H },
  deviceScaleFactor: Number(process.env.DSF ?? 2),
  isMobile: true,
  hasTouch: true,
});

const pause = async (page: Page) =>
  page.clock.pauseAt((await page.evaluate(() => Date.now())) + 200);

/** Films `clip` from the frame the pet's parts take over. */
async function film(
  page: Page,
  rigged: string,
  dir: string,
  clip: { x: number; y: number; width: number; height: number },
) {
  mkdirSync(dir, { recursive: true });
  for (let i = 0; i < 400; i++) {
    if (await page.locator(rigged).count()) break;
    await page.clock.runFor(1);
    await page.waitForTimeout(25);
  }
  expect(await page.locator(rigged).count()).toBe(1);
  for (let i = 0; i < SECONDS * FPS; i++) {
    await page.screenshot({
      path: `${dir}/${String(i).padStart(3, "0")}.png`,
      clip,
    });
    // As a phone draws it, about 60 frames a second.
    for (let n = 0; n < 3; n++) await page.clock.runFor(1000 / FPS / 3);
  }
}

/** A square of `side` round a box's middle, on the screen. */
function round(
  b: { x: number; y: number; width: number; height: number },
  grow: number,
) {
  const side = Math.min(H, Math.max(b.width, b.height) * grow);
  return {
    x: Math.max(0, Math.min(W - side, b.x + b.width / 2 - side / 2)),
    y: Math.max(0, Math.min(H - side, b.y + b.height / 2 - side / 2)),
    width: side,
    height: side,
  };
}

for (const pet of PETS) {
  const species = pet.split("-")[1];
  test(`lobby ${pet}`, async ({ page }) => {
    await page.clock.install();
    await shopServer(page, {
      pets: {
        pets: {
          [species]: { adopted: true, trialUsed: true, powerUntil: null },
        },
        skins: [pet],
        active: species,
        wearing: { [species]: pet },
      },
    } as never);
    await openLobby(page);
    const rigged = "#lobby-fighter > .lobby-pet.is-rigged";
    await expect(page.locator(rigged)).toHaveAttribute("data-pet", pet);
    await settle(page);
    const clip = round((await page.locator(rigged).boundingBox())!, 1.5);
    await pause(page);
    // Shown again from the start, with the clock held.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.clock.runFor(100);
    await expect(page.locator(rigged)).toHaveCount(0);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await film(page, rigged, `${OUT}/lobby/${pet}`, clip);
    await page.screenshot({ path: `${OUT}/lobby/${pet}-full.png` });
  });
  test(`shop ${pet}`, async ({ page }) => {
    await page.clock.install();
    await shopServer(page, { pets: { skins: [], active: null } } as never);
    await openLobby(page);
    await page.click('.lobby-rail [data-lobby-action="shop"]');
    await expect(page.locator(".fit-room")).toBeVisible();
    await page.click('[data-ui-section="pets"]');
    await page.click(`[data-pet-species="${species}"]`);
    await settle(page);
    if (process.env.TRY_CSS) await page.addStyleTag({ content: process.env.TRY_CSS });
    const stage = (await page.locator(".pet-stage-show").boundingBox())!;
    await pause(page);
    await page.evaluate(
      (id) =>
        document
          .querySelector<HTMLElement>(`.pet-grid [data-pet-skin="${id}"]`)!
          .click(),
      pet,
    );
    const rigged = `.pet-stage-show .pet-art.is-rigged[data-pet-skin="${pet}"]`;
    await film(page, rigged, `${OUT}/shop/${pet}`, round(stage, 1.05));
    await page.screenshot({ path: `${OUT}/shop/${pet}-full.png` });
  });
  /** The Wardrobe's My Pets: it wears another skin, then is dressed in this one. */
  test(`wardrobe ${pet}`, async ({ page }) => {
    await page.clock.install();
    await shopServer(page, {
      pets: {
        pets: {
          [species]: { adopted: true, trialUsed: true, powerUntil: null },
        },
        skins: [pet],
        active: species,
        wearing: {},
      },
    } as never);
    await openLobby(page);
    await page.click('.lobby-rail [data-lobby-action="wardrobe"]');
    await expect(page.locator(".fit-room")).toBeVisible();
    await page.click('.fit-room [data-ui-mode="pets"]');
    await settle(page);
    const stage = (await page.locator(".pet-stage-show").boundingBox())!;
    await pause(page);
    await page.evaluate(
      (id) =>
        document
          .querySelector<HTMLElement>(`.pet-grid button[data-pet-skin="${id}"]`)!
          .click(),
      pet,
    );
    const rigged = `.pet-stage-show .pet-art.is-rigged[data-pet-skin="${pet}"]`;
    await film(page, rigged, `${OUT}/wardrobe/${pet}`, round(stage, 1.05));
    await page.screenshot({ path: `${OUT}/wardrobe/${pet}-full.png` });
  });
  /** At Low its finished picture rises as it fades in; with Reduce motion it fades. */
  for (const how of ["low", "reduced"])
    test(`light ${how} ${pet}`, async ({ page }) => {
      if (how === "low")
        await page.addInitScript(() =>
          localStorage.setItem("ea-graphics", "low"),
        );
      else await page.emulateMedia({ reducedMotion: "reduce" });
      await shopServer(page, {
        pets: {
          pets: {
            [species]: { adopted: true, trialUsed: true, powerUntil: null },
          },
          skins: [pet],
          active: species,
          wearing: { [species]: pet },
        },
      } as never);
      await openLobby(page);
      const shown = page.locator("#lobby-fighter > .lobby-pet.is-ready");
      await expect(shown).toHaveCount(1, { timeout: 20_000 });
      await settle(page);
      const clip = round((await shown.boundingBox())!, 1.5);
      mkdirSync(`${OUT}/${how}/${pet}`, { recursive: true });
      // Its own motion and its shadow's, held at each moment by the
      // browser's animations.
      const both = page.locator(
        "#lobby-fighter > :is(.lobby-pet, .lobby-pet-shadow)",
      );
      await both.evaluateAll((els) => {
        for (const el of els as HTMLElement[]) {
          el.classList.remove("is-ready");
          el.style.transition = "none";
          void el.offsetWidth;
          el.style.transition = "";
          el.classList.add("is-ready");
          for (const a of el.getAnimations()) a.pause();
        }
      });
      for (const [i, ms] of [0, 60, 120, 200, 300, 460].entries()) {
        await both.evaluateAll((els, ms) => {
          for (const el of els)
            for (const a of el.getAnimations()) a.currentTime = ms;
        }, ms);
        await page.screenshot({
          path: `${OUT}/${how}/${pet}/${String(i).padStart(3, "0")}.png`,
          clip,
        });
      }
    });
}
