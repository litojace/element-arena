import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import { expect, test } from "@playwright/test";
import {
  createRoom,
  openHub,
  openPlayPanel,
  pickRoomMode,
  pushUntilBattle,
} from "../../tests/visual/helpers";

/**
 * Short clips of the Founder aura options for the owner (round 2): the four
 * side by side at Lobby size, the fighter turning, and each worn in a duel
 * at 1x while walking. Frames to OUT, then ffmpeg to MP4 and animated WebP.
 */
const OUT = process.env.OUT ?? "test-results/founder-clips";
mkdirSync(OUT, { recursive: true });
const CHAMPION = "cindrake";
const AURAS: [string, string][] = [
  ["founder-aura", "Today"],
  ["founder-aura-a", "A · Keystone & runes"],
  ["founder-aura-b", "B · Gem crown"],
  ["founder-aura-c", "C · Rising halo"],
];
const ff = (args: string[]) =>
  execFileSync("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", ...args]);

test("side by side at Lobby size, turning", async ({ page }) => {
  test.setTimeout(900_000);
  await page.setViewportSize({ width: 1200, height: 420 });
  await page.goto("/favicon.svg").catch(() => {});
  await page.setContent(
    `<!doctype html><html><head><style>body{margin:0;padding:12px;background:#14161f;color:#f4ecd8;font:700 20px Archivo,system-ui,sans-serif;width:max-content}.strip{display:flex;gap:12px}.cell{background:radial-gradient(ellipse at 50% 80%,#3a4152,#262b37 70%);border-radius:8px}.clip-label{text-align:center;margin-bottom:6px}</style></head><body></body></html>`,
  );
  await page.addScriptTag({
    type: "module",
    url: "/@fs" + process.cwd() + "/scripts/founder/aura-sheet-page.ts",
  });
  await page.waitForFunction(() => (window as any).sheetReady === true);
  const dir = `${OUT}/lobby`;
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  // 6 s at 30 fps: front, side, back, other side, 1.5 s each.
  const views = ["down", "left", "up", "right"] as const;
  for (let f = 0; f < 180; f++) {
    const now = (f / 30) * 1000;
    await page.evaluate(
      ([a, c, v, n]) => (window as any).renderClipFrame(a, c, v, n),
      [AURAS, CHAMPION, views[Math.floor(f / 45)], now] as const,
    );
    await page.waitForFunction(() =>
      [...document.images].every((i) => i.complete && i.naturalWidth > 0),
    );
    await page
      .locator("body > .strip")
      .screenshot({ path: `${dir}/${String(f).padStart(4, "0")}.png` });
  }
  ff([
    "-framerate",
    "30",
    "-i",
    `${dir}/%04d.png`,
    "-vf",
    "scale=trunc(iw/2)*2:trunc(ih/2)*2",
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    "-crf",
    "23",
    `${OUT}/founder-aura-options-lobby.mp4`,
  ]);
  ff([
    "-framerate",
    "30",
    "-i",
    `${dir}/%04d.png`,
    "-vf",
    "scale=960:-1",
    "-c:v",
    "libwebp_anim",
    "-loop",
    "0",
    "-quality",
    "70",
    `${OUT}/founder-aura-options-lobby.webp`,
  ]);
});

// Each aura in a duel at 1x, the fighter walking left and right; recorded,
// then cropped round the fighter and put side by side.
for (const [id, name] of AURAS)
  test(`duel clip ${id}`, async ({ browser }) => {
    test.setTimeout(300_000);
    const context = await browser.newContext({
      viewport: { width: 667, height: 375 },
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 1,
      recordVideo: {
        dir: `${OUT}/raw-${id}`,
        size: { width: 667, height: 375 },
      },
    });
    const page = await context.newPage();
    await page.route(/\/skins\/collection-fx\.ts(?:\?|$)/, async (route) => {
      const response = await route.fetch();
      const marker =
        "if (drawRaidAura(g, id, x, y, now, reduced, front, flat, lift)) return true;";
      await route.fulfill({
        response,
        body: (await response.text()).replace(
          marker,
          "if (globalThis.__founderConcept?.(g, id, now, reduced, front, flat)) return true;" +
            marker,
        ),
      });
    });
    await openHub(page);
    await page.addScriptTag({
      type: "module",
      url: "/@fs" + process.cwd() + "/scripts/founder/concept-battle-hook.ts",
    });
    await page.waitForFunction(
      () => (globalThis as any).__founderConceptReady === true,
    );
    await page.evaluate(
      ({ aura, champion }) => {
        const w = window as any;
        w.__room("pvp", { mode: "duel", phase: "lobby" });
        const me = w.__snap.players.find((p: any) => p.id === "me");
        me.raidLook = { aura };
        me.character = champion;
      },
      { aura: id, champion: CHAMPION },
    );
    await openPlayPanel(page);
    await pickRoomMode(page, "duel");
    await createRoom(page);
    await page.evaluate(() => {
      const w = window as any;
      w.__snap.phase = "playing";
      w.__snap.remaining = 90;
      w.__push();
    });
    await pushUntilBattle(page);
    // Walk: the joystick held right, then left, as a thumb does.
    const cdp = await context.newCDPSession(page);
    const pad = (await page.locator(".touch-pad .joystick").boundingBox())!;
    const [cx, cy] = [pad.x + pad.width / 2, pad.y + pad.height / 2];
    const touch = (type: string, x: number) =>
      cdp.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: type === "touchEnd" ? [] : [{ x, y: cy, id: 1 }],
      } as any);
    const mark = Date.now();
    for (const dir of [1, -1, 1]) {
      await touch("touchStart", cx);
      for (let i = 1; i <= 4; i++) await touch("touchMove", cx + dir * i * 10);
      await page.waitForTimeout(1300);
      await touch("touchEnd", cx);
      await page.waitForTimeout(500);
    }
    const length = (Date.now() - mark) / 1000;
    const video = page.video()!;
    await context.close();
    const raw = await video.path();
    // The walk's last 5 s round the fighter (the camera follows them),
    // zoomed 3x and labelled (the clip's length, measured, as a check).
    expect(length).toBeGreaterThan(5.6);
    ff([
      "-sseof",
      "-5.6",
      "-i",
      raw,
      "-t",
      "5",
      "-vf",
      `crop=200:134:232:118,scale=600:402:flags=neighbor,drawtext=text='${name.replace(/[^A-Za-z ]/g, "")}':x=10:y=370:fontsize=24:fontcolor=white:box=1:boxcolor=black@0.65:boxborderw=6`,
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      "-r",
      "30",
      `${OUT}/duel-${id}.mp4`,
    ]);
  });

test("duel clips side by side", async () => {
  const ins = AURAS.flatMap(([id]) => ["-i", `${OUT}/duel-${id}.mp4`]);
  ff([
    ...ins,
    "-filter_complex",
    "[0:v][1:v][2:v][3:v]hstack=inputs=4,scale=1600:-2[v]",
    "-map",
    "[v]",
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    "-crf",
    "24",
    "-t",
    "5",
    `${OUT}/founder-aura-options-duel.mp4`,
  ]);
  ff([
    "-i",
    `${OUT}/founder-aura-options-duel.mp4`,
    "-vf",
    "fps=20,scale=1200:-1",
    "-c:v",
    "libwebp_anim",
    "-loop",
    "0",
    "-quality",
    "65",
    `${OUT}/founder-aura-options-duel.webp`,
  ]);
});
