/**
 * A Mythical skin's rig from the front, the side and behind, side by side,
 * as the battle draws it (rigAssets, FighterRig: its textures, layers and
 * skin effects), for review: the stages one above another as stills, and a
 * clip of each stage's idle (the Goldmend halo turning behind the back).
 * The Shop's preview only faces the camera; this shows the other views.
 *
 *   SKINS=voltkit-goldmend OUT=/tmp/views \
 *     npx playwright test --config scripts/mythic-fx-video/playwright.config.ts \
 *     scripts/mythic-fx-video/mythic-views.spec.ts --trace off
 *
 * Frames are stepped as in mythic-fx.spec.ts (requestAnimationFrame and
 * performance.now taken over): exactly 1/30 s of game time each. Options:
 * STAGES=1,2,3; SECONDS (default 2) for each stage's clip; ZOOM (default 2);
 * STYLE=A..F, a Goldmend wing style (goldmend-wing-styles.ts); SHELL_WINGS=gild or
 * tucked, how shell champions take wings (goldmend-backs.ts).
 */
import { test } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));
const SKINS = (process.env.SKINS ?? "voltkit-goldmend").split(",");
const STAGES = (process.env.STAGES ?? "1,2,3").split(",").map(Number);
const SECONDS = Number(process.env.SECONDS) || 2;
const ZOOM = Number(process.env.ZOOM) || 2;
const OUT = resolve(process.env.OUT ?? "mythic-views");
/** A Goldmend wing style to draw (goldmend-wing-styles.ts), for comparing them. */
const STYLE = process.env.STYLE ?? "";
/** How shell champions take wings (goldmend-backs.ts: gild or tucked). */
const SHELL = process.env.SHELL_WINGS ?? "";
const FPS = 30;
const FFMPEG = process.env.FFMPEG ?? "ffmpeg";
/** Front, side, behind: the angles the rig turns to (x across, y toward the camera). */
const VIEWS = [
  ["front", Math.PI / 2],
  ["side", Math.PI],
  ["back", -Math.PI / 2],
] as const;

test("mythic rig views", async ({ browser }) => {
  test.setTimeout(60_000 + SKINS.length * STAGES.length * 90_000);
  const context = await browser.newContext({
    viewport: { width: 1000, height: 420 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  page.on("pageerror", (e) => console.log(`[page error] ${e.message}`));
  page.on(
    "console",
    (m) => m.type() === "error" && console.log(`[console error] ${m.text()}`),
  );
  await page.addInitScript(() => {
    try {
      localStorage.setItem("ea-graphics", "high");
    } catch {}
    const w = window as any;
    const realRaf = window.requestAnimationFrame.bind(window),
      realNow = performance.now.bind(performance);
    let manual = false,
      t = 0,
      queue: FrameRequestCallback[] = [];
    window.requestAnimationFrame = (cb) =>
      manual ? queue.push(cb) : realRaf(cb);
    performance.now = () => (manual ? t : realNow());
    w.__fxManual = () => {
      t = realNow();
      manual = true;
    };
    w.__fxAuto = () => {
      manual = false;
      const q = queue;
      queue = [];
      for (const cb of q) realRaf(cb);
    };
    w.__fxStep = (ms: number) => {
      t += ms;
      const q = queue;
      queue = [];
      for (const cb of q) cb(t);
    };
  });
  await page.goto("/");
  mkdirSync(OUT, { recursive: true });
  for (const skin of SKINS) {
    const champion = skin.split("-")[0];
    for (const stage of STAGES) {
      await page.evaluate(
        async ({ root, skin, champion, stage, views, zoom, style, shell }) => {
          const w = window as any;
          w.__fxAuto();
          w.__views?.destroy(true);
          document.getElementById("fx-views")?.remove();
          for (const el of Array.from(document.body.children) as HTMLElement[])
            el.style.display = "none";
          const host = document.createElement("div");
          host.id = "fx-views";
          host.style.cssText =
            "position:fixed;inset:0;z-index:99999;background:#232a3a";
          document.body.append(host);
          const shop = await import(`/@fs${root}/packages/shared/src/shop.ts`);
          if (!shop.CHAMPION_SKIN_BY_ID[skin])
            shop.CHAMPION_SKIN_BY_ID[skin] = {
              id: skin,
              champion,
              name: skin,
              rarity: "mythical",
              description: "",
            };
          if (style)
            (
              await import(
                `/@fs${root}/apps/client/src/skins/goldmend-wing-styles.ts`
              )
            ).selectWingStyle(style);
          if (shell)
            (
              await import(
                `/@fs${root}/apps/client/src/skins/goldmend-backs.ts`
              )
            ).selectShellWings(shell);
          const Phaser = (await import("/@id/phaser")).default;
          const { rigAssets } = await import(
            `/@fs${root}/apps/client/src/animation/assets.ts`
          );
          const { loadRigTextures } = await import(
            `/@fs${root}/apps/client/src/animation/rig-textures.ts`
          );
          const { FighterRig } = await import(
            `/@fs${root}/apps/client/src/animation/rig.ts`
          );
          const look = { skin, stage };
          const assets = rigAssets(champion, look, [
            "down",
            "left",
            "right",
            "up",
          ]);
          await new Promise<void>((done) => {
            class Views extends Phaser.Scene {
              rigs: any[] = [];
              clock = 0;
              preload() {
                loadRigTextures(this, assets);
              }
              create() {
                this.cameras.main.setZoom(zoom).centerOn(250, 105);
                for (let i = 0; i < views.length; i++)
                  this.rigs.push(new FighterRig(this, champion, assets));
                w.__clock = 0;
                done();
              }
              update(_t: number, delta: number) {
                this.clock += delta;
                views.forEach(([, angle]: [string, number], i: number) =>
                  this.rigs[i].render(
                    {
                      hp: 100,
                      speed: 0,
                      angle,
                      dash: false,
                      jump: false,
                      skin: look,
                      look: {},
                      ambient: true,
                    },
                    80 + i * 170,
                    150,
                    this.clock,
                  ),
                );
              }
            }
            w.__views = new Phaser.Game({
              type: Phaser.CANVAS,
              parent: host,
              width: 1000,
              height: 420,
              transparent: true,
              scene: Views,
              banner: false,
            });
          });
        },
        {
          root: ROOT,
          skin,
          champion,
          stage,
          views: VIEWS,
          zoom: ZOOM,
          style: STYLE,
          shell: SHELL,
        },
      );
      await page.waitForTimeout(1500);
      await page.evaluate(() => (window as any).__fxManual());
      for (let i = 0; i < 15; i++)
        await page.evaluate((ms) => (window as any).__fxStep(ms), 1000 / FPS);
      const dir = join(OUT, `${skin}-stage${stage}-frames`);
      rmSync(dir, { recursive: true, force: true });
      mkdirSync(dir, { recursive: true });
      const canvas = page.locator("#fx-views canvas");
      for (let f = 0; f < SECONDS * FPS; f++) {
        await page.evaluate((ms) => (window as any).__fxStep(ms), 1000 / FPS);
        writeFileSync(
          join(dir, `${String(f).padStart(4, "0")}.png`),
          await canvas.screenshot(),
        );
      }
      execFileSync(FFMPEG, [
        "-y",
        "-loglevel",
        "error",
        "-framerate",
        String(FPS),
        "-i",
        join(dir, "%04d.png"),
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-crf",
        "18",
        "-movflags",
        "+faststart",
        join(OUT, `${skin}-stage${stage}-views.mp4`),
      ]);
      console.log(`views ${skin} stage ${stage}`);
    }
  }
  await context.close();
});
