import { expect, test, type Page } from "@playwright/test";
import { openLobby, settle, skipTour } from "./helpers";
import { pauseClock } from "./paused-clock";
import { shopServer } from "./shop-server";
import { ISLAND, setInsets } from "./ui-measure";
import { PET_FX_FRAME } from "../../apps/client/src/pets/pet-frame";
import { PET_SKINS } from "../../packages/shared/src/pets";

/**
 * A pet on the preview stage, in the Shop and My Pets, is smaller than a
 * champion on the same stage (owner, 1 Jan 2027: "t thấy trên mobile size hơi
 * to"): every pet and skin in one size, whole inside its stage and clear of its
 * power's words, on a floor where the fighter's floor is
 * (themes/poster/pets.css, .pet-stage-pet).
 */
const PHONES = [
  { name: "667x375", width: 667, height: 375 },
  { name: "844x390", width: 844, height: 390 },
  { name: "852x393-island", width: 852, height: 393, inset: ISLAND },
] as const;
/** Clear of the stage's edges (px). */
const ROOM = 4;
/** A Mythical's arrival (1.4 s) and its hello, or a hello alone (ms). */
const HELLO = 3_700;

/** Where the champion on the stage is drawn (px from the stage's top), with
 *  the middle of its floor. */
const champion = (page: Page) =>
  page.evaluate(() => {
    const canvas = document.querySelector<HTMLCanvasElement>(
      ".fit-stage .shop-live-stage canvas",
    );
    // Not drawn yet: its art is still loading.
    if (!canvas?.width || !canvas.height) return { height: 0, floor: 0 };
    const { width, height } = canvas;
    const copy = document.createElement("canvas");
    Object.assign(copy, { width, height });
    const g = copy.getContext("2d", { willReadFrequently: true })!;
    g.drawImage(canvas, 0, 0);
    const { data } = g.getImageData(0, 0, width, height);
    const inked = (y: number) => {
      for (let x = 0; x < width; x++)
        if (data[(y * width + x) * 4 + 3]! > 110) return true;
      return false;
    };
    let top = 0;
    let bottom = height - 1;
    while (top < bottom && !inked(top)) top++;
    while (bottom > top && !inked(bottom)) bottom--;
    const px = canvas.getBoundingClientRect().height / height;
    const stage = canvas.closest(".fit-stage")!.getBoundingClientRect();
    const floor = document
      .querySelector(".fit-stage .stage-light-outer")!
      .getBoundingClientRect();
    return {
      height: (bottom - top) * px,
      floor: floor.top + floor.height / 2 - stage.top,
    };
  });

/** The pet as drawn this frame, in its stage (px). */
const petNow = (page: Page) =>
  page.evaluate((units) => {
    const canvas = document.querySelector<HTMLCanvasElement>(
      ".pet-stage-show .pet-stage-rig",
    )!;
    const n = units * 2;
    const copy = document.createElement("canvas");
    copy.width = copy.height = n;
    const g = copy.getContext("2d", { willReadFrequently: true })!;
    g.drawImage(canvas, 0, 0, n, n);
    const { data } = g.getImageData(0, 0, n, n);
    let [left, right, top, bottom] = [n, 0, n, 0];
    for (let p = 0; p < n * n; p++)
      // Solid art, not a light's fading edge.
      if (data[p * 4 + 3]! > 110) {
        const x = p % n;
        const y = (p / n) | 0;
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
      }
    const at = canvas.getBoundingClientRect();
    const px = at.width / n;
    const stage = canvas.closest(".pet-stage")!.getBoundingClientRect();
    const words = document
      .querySelector(".pet-stage-power")!
      .getBoundingClientRect();
    const box = document.querySelector<HTMLElement>(".pet-stage-pet")!;
    const floor = getComputedStyle(box, "::before");
    return {
      size: box.offsetWidth,
      left: at.left + left * px - stage.left,
      right: stage.right - at.left - right * px,
      top: at.top + top * px - stage.top,
      over: words.top - at.top - bottom * px,
      height: (bottom - top) * px,
      floor:
        box.getBoundingClientRect().top + parseFloat(floor.top) - stage.top,
    };
  }, PET_FX_FRAME.size);

for (const size of PHONES)
  test(`every pet and skin is smaller than a champion and whole on its stage at ${size.name}`, async ({
    browser,
  }) => {
    // Sixty skins, a few seconds each on a slow runner.
    test.setTimeout(300_000);
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      deviceScaleFactor: 1,
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      await page.clock.install();
      await skipTour(page);
      // Voltkit in its own look: the height to hold the pets to.
      await shopServer(page, { cleared: ["voltkit"] });
      await openLobby(page);
      if ("inset" in size) await setInsets(page, size.inset);
      await page.click('.lobby-rail [data-lobby-action="shop"]');
      await settle(page);
      await expect
        .poll(async () => (await champion(page)).height)
        .toBeGreaterThan(50);
      const fighter = await champion(page);
      await page.click('[data-ui-section="pets"]');
      await settle(page);
      await pauseClock(page);
      const wrong: string[] = [];
      let shown = "";
      let first: number | undefined;
      for (const skin of PET_SKINS) {
        if (skin.species !== shown) {
          shown = skin.species;
          await page
            .locator(`[data-pet-species="${shown}"]`)
            .evaluate((card) => (card as HTMLElement).click());
        }
        await page
          .locator(`.pet-grid button[data-pet-skin="${skin.id}"]`)
          .evaluate((tile) => (tile as HTMLElement).click());
        await expect
          .poll(
            async () => {
              await page.clock.runFor(16);
              return page
                .locator(
                  `.pet-stage-show .is-rigged[data-pet-skin="${skin.id}"]`,
                )
                .count();
            },
            { timeout: 30_000 },
          )
          .toBe(1);
        await page.clock.runFor(HELLO);
        const pet = await petNow(page);
        const say = (what: string, by: number) =>
          wrong.push(`${skin.id}: ${what} (${by.toFixed(1)})`);
        // One size for all: nothing jumps from one pet to the next.
        first ??= pet.size;
        if (pet.size !== first) say("another size", pet.size);
        if (pet.height >= fighter.height)
          say("as tall as a champion", pet.height);
        if (pet.left < ROOM) say("at the left edge", pet.left);
        if (pet.right < ROOM) say("at the right edge", pet.right);
        if (pet.top < ROOM) say("at the top edge", pet.top);
        if (pet.over < 0) say("on its power's words", pet.over);
        if (Math.abs(pet.floor - fighter.floor) > 8)
          say("its floor is not a champion's", pet.floor - fighter.floor);
      }
      expect(wrong).toEqual([]);
    } finally {
      await context.close();
    }
  });
