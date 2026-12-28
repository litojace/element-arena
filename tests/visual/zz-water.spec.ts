// TEMP: clips and stills of the pond's water, today and two directions.
import { test, expect } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { openPlaza } from "./helpers";
import { PLAZA_SPOTS } from "../../packages/shared/src/plaza";
const env = process.env,
  OUT = env.OUT!,
  FPS = 30,
  SECS = Number(env.SECS ?? 7);
const list = (v: string | undefined, d: string) => (v ?? d).split(",");
const TODS: any = { day: 0.42, dusk: 0.75, night: 0.02 };
const [W, H] = (env.SIZE ?? "852x393").split("x").map(Number);
const fight = {
  rarity: "rare",
  tension: 0.55,
  progress: 0.5,
  thrash: false,
  strain: 0,
  lo: 0.4,
  hi: 0.72,
  holding: true,
  result: "going",
  t: 3,
};
for (const look of list(env.LOOKS, "now,a,b"))
  for (const tod of list(env.TODS, "day"))
    for (const gfx of list(env.GFXS, "high"))
      test(`${look} ${tod} ${gfx}`, async ({ browser }) => {
        test.setTimeout(900_000);
        const page = await (
          await browser.newContext({
            viewport: { width: W, height: H },
            isMobile: true,
            hasTouch: true,
            deviceScaleFactor: Number(env.SCALE ?? 2),
          })
        ).newPage();
        page.on(
          "console",
          (m) => m.type() === "error" && console.log(m.text()),
        );
        page.on("pageerror", (e) => console.log("PAGEERROR", e.message));
        await page.addInitScript((l) => {
          (window as any).__waterLook = l;
        }, look);
        if (gfx === "low")
          await page.addInitScript(() =>
            localStorage.setItem("ea-graphics", "low"),
          );
        else
          await page.addInitScript(() =>
            localStorage.setItem("ea-graphics", "high"),
          );
        if (gfx === "calm")
          await page.emulateMedia({ reducedMotion: "reduce" });
        await page.clock.install();
        await openPlaza(page);
        const spot = PLAZA_SPOTS.find((s) => s.id === "fish")!;
        await page.evaluate(
          ({ x, y, tod }) => {
            const w = window as any;
            w.__plazaBiteAfter = 600_000;
            w.__plazaBiteHold = true;
            w.__plaza.holdFishLanding(true);
            w.__plazaPosition(x, y);
            w.__plaza.setTod(tod);
          },
          { ...spot, tod: TODS[tod] },
        );
        await page.locator("#pz-interact").click();
        await page.locator("#pz-fish-act").click();
        await expect
          .poll(() =>
            page.evaluate(() => (window as any).__plaza.fishingMode.phase),
          )
          .toBe("wait");
        await page.waitForTimeout(6000);
        await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 500);
        for (const scene of list(env.SCENES, "pond,reel")) {
          if (scene === "reel") {
            await page.evaluate(() => (window as any).__plazaBiteNow());
            await page.clock.runFor(300);
            await page.locator("#pz-fish-act").dispatchEvent("pointerdown");
            await page.clock.runFor(1200);
            await page.evaluate(
              (v) => (window as any).__plaza.holdFight(v),
              fight as any,
            );
            await page.clock.runFor(900);
          }
          // Every film starts at one moment of the water's loop.
          await page.clock.runFor(
            await page.evaluate(() =>
              Math.round(7200 - (performance.now() % 7200)),
            ),
          );
          const id = `${scene}-${look}-${tod}-${gfx}`,
            dir = `${OUT}/${id}`;
          mkdirSync(dir, { recursive: true });
          const n = env.STILL ? 1 : SECS * FPS;
          for (let i = 0; i < n; i++) {
            await page.clock.runFor(i % 3 ? 33 : 34);
            writeFileSync(
              `${dir}/${String(i).padStart(4, "0")}.jpg`,
              await page.screenshot({
                animations: "allow",
                type: "jpeg",
                quality: 90,
              }),
            );
          }
          if (!env.STILL)
            execFileSync("ffmpeg", [
              "-y",
              "-loglevel",
              "error",
              "-framerate",
              "30",
              "-i",
              `${dir}/%04d.jpg`,
              "-c:v",
              "libx264",
              "-crf",
              "18",
              "-pix_fmt",
              "yuv420p",
              "-movflags",
              "+faststart",
              `${OUT}/${id}.mp4`,
            ]);
        }
      });
