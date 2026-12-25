/** Temporary: the wide stage opening and closing, frame by frame. */
import { test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { openLobby } from "../../tests/visual/helpers";
import { shopServer } from "../../tests/visual/shop-server";
const OUT = resolve(process.env.OUT ?? "wide");
const W = Number(process.env.WIDTH) || 667,
  H = Number(process.env.HEIGHT) || 375;
test.use({
  viewport: { width: W, height: H },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
});
const ALL: Record<string, [string, string, string]> = {
  gate: ["voltkit-stormcrown", "entrance", ""],
  sword: ["voltkit-stormcrown", "victory", ""],
  jar: ["voltkit-goldmend", "entrance", ""],
  plate: ["voltkit-goldmend", "victory", ""],
  fan: ["voltkit-stormcrown", "victory", "rainbow-fan"],
};
for (const name of (process.env.ONLY ?? "gate,jar,fan").split(","))
  test(`wide ${name}`, async ({ page }) => {
    const [skin, slot, worn] = ALL[name];
    mkdirSync(OUT, { recursive: true });
    await page.addInitScript(
      () => ((window as any).__savedFighter = "voltkit"),
    );
    if (process.env.REDUCED)
      await page.emulateMedia({ reducedMotion: "reduce" });
    await shopServer(page, {
      looks: { voltkit: { skin, stage: 3 } },
      owned: [skin, worn].filter(Boolean),
      raids: { cosmetics: [worn].filter(Boolean) },
      loadout: worn ? { [slot]: worn } : {},
    } as never);
    await page.clock.install();
    await openLobby(page);
    await page.click(`.lobby-rail [data-lobby-action="wardrobe"]`);
    await page.waitForTimeout(4000);
    await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 500);
    let t = 0;
    const shot = () =>
      page.screenshot({
        path: join(OUT, `${name}-${String(t).padStart(4, "0")}.jpg`),
        type: "jpeg",
        quality: 90,
        animations: "allow",
      });
    // The page's animations keep to its paused clock.
    const step = async (ms: number) => {
      for (let i = 0; i < ms / 20; i++) {
        await page.clock.runFor(20);
        await page.evaluate(() => {
          for (const a of document.getAnimations() as any[]) {
            a.pause();
            a.currentTime = a.__t = (a.__t ?? 0) + 20;
          }
        });
      }
      t += ms;
    };
    await shot();
    await page.evaluate(
      (s) =>
        document.querySelector<HTMLElement>(`[data-fit-play="${s}"]`)!.click(),
      slot,
    );
    const steps = (
      process.env.STEPS ??
      "40,60,100,100,300,400,500,500,200,200,100,100,100,100,100,100,100,100,300"
    )
      .split(",")
      .map(Number);
    for (const ms of steps) {
      await step(ms);
      await shot();
    }
    console.log(
      name,
      await page.evaluate(
        () =>
          (document.querySelector(".fit-room") as HTMLElement)?.dataset
            .wideStage,
      ),
    );
  });
