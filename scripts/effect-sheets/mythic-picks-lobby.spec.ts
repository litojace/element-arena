/**
 * The same films in the Lobby (mythic-picks.spec.ts): your fighter tapped so
 * it waves or cheers, its clock moving only in steps.
 */
import { expect, test } from "@playwright/test";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { openLobby } from "../../tests/visual/helpers";
import { shopServer } from "../../tests/visual/shop-server";

const OUT = resolve(process.env.OUT ?? "mythic-picks-lobby");
const SECONDS = Number(process.env.SECONDS) || 3.2;
/** Frames a second filmed: half the match's, for the sheets. */
const FPS = 15;
test.use({
  viewport: {
    width: Number(process.env.WIDTH) || 844,
    height: Number(process.env.HEIGHT) || 390,
  },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
});

for (const film of (process.env.FILMS ?? "").split(";").filter(Boolean)) {
  const [name, what] = film.split("="),
    [skin, slot, picked] = what.split(":"),
    champ = skin.split("-")[0];
  test(`film ${name}`, async ({ page }) => {
    await page.addInitScript(
      ([c, picked]) => {
        (window as any).__savedFighter = c;
        if (picked !== "today") (window as any).__mythicSketch = picked;
      },
      [champ, picked],
    );
    await shopServer(page, {
      looks: { [champ]: { skin, stage: 3 } },
      owned: [skin],
    });
    await page.clock.install();
    await openLobby(page);
    await expect(page.locator("#lobby-fighter-art")).toHaveClass(/is-ready/, {
      timeout: 60_000,
    });
    await page.waitForTimeout(1500);
    await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000);
    const dir = join(OUT, name),
      frames = join(dir, "frames");
    rmSync(frames, { recursive: true, force: true });
    mkdirSync(frames, { recursive: true });
    await page.evaluate((slot) => {
      // The line is picked at random (lobby-quips.ts): one waves, one cheers.
      const real = Math.random,
        picks = [0.99, slot === "entrance" ? 0.01 : 2.5 / 30];
      Math.random = () => picks.shift() ?? real();
      document.getElementById("lobby-fighter-tap")!.click();
      Math.random = real;
    }, slot);
    for (let f = 0; f < SECONDS * FPS; f++) {
      for (let i = 0; i < 4; i++) await page.clock.runFor(1000 / FPS / 4);
      // The browser moves the camera's step back on its own clock: hold it to
      // the page's.
      await page.evaluate(
        (ms) => {
          for (const a of document
            .getElementById("lobby-fighter")!
            .getAnimations())
            if (a.id === "step-back") {
              a.pause();
              a.currentTime = Math.min(
                ms,
                Number(a.effect!.getTiming().duration) - 1,
              );
            }
        },
        ((f + 1) * 1000) / FPS,
      );
      await page.screenshot({
        path: join(frames, `${String(f).padStart(4, "0")}.jpg`),
        type: "jpeg",
        quality: 92,
        animations: "allow",
      });
    }
    const box = (await page.locator("#lobby-fighter-tap").boundingBox())!;
    writeFileSync(join(dir, "box.json"), JSON.stringify(box));
  });
}
