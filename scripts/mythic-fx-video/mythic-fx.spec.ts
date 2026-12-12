/**
 * Clips of a Mythical skin's effects for review: its entrance, victory,
 * Stage III idle and ultimate, played by the Shop's live preview
 * (mountShopPreview: the game's own rig, textures and skin effects), at a
 * close size and at battle size (the same frames scaled to a fighter about
 * as tall as on a phone's court).
 *
 *   SKINS=voltkit-goldmend,terradon-goldmend OUT=/tmp/clips \
 *     npx playwright test --config scripts/mythic-fx-video/playwright.config.ts --trace off
 *
 * Each frame is exactly 1/30 s of game time: once the preview's textures
 * have loaded (in real time), the page's requestAnimationFrame and
 * performance.now are taken over, and each step runs the frame callbacks
 * at the next 1/30 s. (Playwright's clock alone is not enough here: the
 * preview's clock followed the real time each screenshot took, about 130 ms
 * a step, and the clips ran four times too fast.) ffmpeg joins the frames at
 * 30 fps, so the clip shows the game as a phone at 30 fps would. A skin not in the Shop's
 * catalog yet (a proposal's) is added to the page's copy of it for the run.
 * Options: ACTIONS=entrance,victory,idle,ultimate; STAGE (default 3);
 * SECONDS per action (default 3.5, a preview cycle's moment); SHOTS=1 keeps the frames.
 */
import { test } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));
const SKINS = (process.env.SKINS ?? "voltkit-goldmend").split(",");
const ACTIONS = (process.env.ACTIONS ?? "entrance,victory,idle,ultimate").split(
  ",",
);
const STAGE = Number(process.env.STAGE) || 3;
const SECONDS = Number(process.env.SECONDS) || 3.5;
const OUT = resolve(process.env.OUT ?? "mythic-fx-video");
const FPS = 30;
const FFMPEG = process.env.FFMPEG ?? "ffmpeg";
/** The close stage, CSS px; the battle-size copy is scaled to BATTLE of its height. */
const STAGE_SIZE = { width: 520, height: 420 };
const BATTLE = 0.5;

const encode = (dir: string, clip: string, scale?: number) =>
  execFileSync(FFMPEG, [
    "-y",
    "-loglevel",
    "error",
    "-framerate",
    String(FPS),
    "-i",
    join(dir, "%04d.png"),
    ...(scale
      ? [
          "-vf",
          `scale=trunc(iw*${scale}/2)*2:trunc(ih*${scale}/2)*2:flags=lanczos`,
        ]
      : []),
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    "-crf",
    "18",
    "-movflags",
    "+faststart",
    clip,
  ]);

test("mythic effect clips", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 700, height: 520 },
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
    // Frame stepping: real frames until __fxManual(), then only __fxStep(ms).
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
    // Back to real frames (the next clip's textures load in real time).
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
    for (const action of ACTIONS) {
      await page.evaluate(
        async ({ root, skin, champion, action, stage, size }) => {
          const w = window as any;
          w.__fxAuto();
          w.__preview?.();
          document.getElementById("fx-clip")?.remove();
          const shop = await import(`/@fs${root}/packages/shared/src/shop.ts`);
          if (!shop.CHAMPION_SKIN_BY_ID[skin])
            shop.CHAMPION_SKIN_BY_ID[skin] = {
              id: skin,
              champion,
              name: skin,
              rarity: "mythical",
              description: "",
            };
          const { mountShopPreview } = await import(
            `/@fs${root}/apps/client/src/shop-preview.ts`
          );
          const panel = document.createElement("div");
          panel.id = "fx-clip";
          panel.style.cssText = `position:fixed;inset:0;z-index:99999;display:grid;place-items:center;background:radial-gradient(#5b6b86,#232a3a)`;
          panel.innerHTML = `<div class="shop-live-stage" style="position:relative;width:${size.width}px;height:${size.height}px" data-preview-champion="${champion}" data-preview-item="${skin}" data-preview-skin="${skin}" data-preview-stage="${stage}" data-preview-look="%7B%7D" data-preview-action="${action === "idle" ? "idle" : action}" role="img" aria-label="${skin}"></div>`;
          // Only the stage shows: the app behind it (its loading screen
          // is no part of the clip) is hidden.
          for (const el of Array.from(document.body.children) as HTMLElement[])
            el.style.display = "none";
          document
            .querySelectorAll("dialog[open]")
            .forEach((d) => (d as HTMLDialogElement).close());
          document.body.append(panel);
          w.__preview = mountShopPreview(panel, "shop");
        },
        { root: ROOT, skin, champion, action, stage: STAGE, size: STAGE_SIZE },
      );
      // Its textures load in real time (not filmed), then frames are stepped.
      await page.waitForTimeout(3000);
      await page.evaluate(() => (window as any).__fxManual());
      for (let i = 0; i < 10; i++)
        await page.evaluate((ms) => (window as any).__fxStep(ms), 1000 / FPS);
      const dir = join(OUT, `${skin}-${action}-frames`);
      rmSync(dir, { recursive: true, force: true });
      mkdirSync(dir, { recursive: true });
      // Start the preview's cycle over, so the moment plays from its start.
      await page.evaluate(() => (window as any).__preview.replay());
      const stage = page.locator("#fx-clip .shop-live-stage");
      for (let f = 0; f < Math.round(SECONDS * FPS); f++) {
        await page.evaluate((ms) => (window as any).__fxStep(ms), 1000 / FPS);
        writeFileSync(
          join(dir, `${String(f).padStart(4, "0")}.png`),
          await stage.screenshot({ animations: "allow" }),
        );
        if (process.env.DEBUG_TIME && f < 12)
          console.log(
            `frame ${f} preview clock ${await stage.getAttribute("data-animation-time")}`,
          );
      }
      encode(dir, join(OUT, `${skin}-${action}.mp4`));
      encode(dir, join(OUT, `${skin}-${action}-battle.mp4`), BATTLE);
      if (!process.env.SHOTS) rmSync(dir, { recursive: true, force: true });
      console.log(`clip ${skin} ${action}`);
    }
  }
  await context.close();
});
