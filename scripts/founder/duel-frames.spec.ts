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
 * The Founder aura worn in a duel, frame by frame and sharp (owner, 15 Dec:
 * 1x previews looked blurry). AURAS: "id:label,..." to compare others. 844x390 at 2x, the battle
 * canvas's own density on a phone (render-budget.ts rendererDensity: at most
 * 2, 1.5 on iPhones), High graphics. Once the duel runs, the page's clock is
 * taken over and stepped 1/30 s at a time, a screenshot after each step, so
 * the motion is smooth whatever this machine's frame rate. Cropped round the
 * fighter at native pixels; no upscaling.
 */
const OUT = process.env.OUT ?? "test-results/founder-duel-frames";
const FRAMES = Number(process.env.FRAMES ?? 150);
const CHAMPION = "cindrake";
const AURAS: [string, string][] = (
  process.env.AURAS ?? "founder-aura:Founder aura,solar-aura:Solar (Lv 80)"
)
  .split(",")
  .map((p) => p.split(":") as [string, string]);
const ONLY = process.env.ONLY;
const ff = (args: string[]) =>
  execFileSync("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", ...args]);

for (const [id, name] of AURAS.filter(([i]) => !ONLY || i === ONLY))
  test(`duel frames ${id}`, async ({ browser }) => {
    test.setTimeout(900_000);
    const context = await browser.newContext({
      viewport: { width: 844, height: 390 },
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 2,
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
          "{ const extra = globalThis.__sheetAuras?.[id]; if (extra) { extra({ g, front, x, y, t: reduced ? 0 : now, reduced, flat, lift }, now, true); return true; } }" +
            marker,
        ),
      });
    });
    await openHub(page);
    // A sheet-only variant registers itself (EXTRA: its module's path).
    if (process.env.EXTRA) {
      await page.addScriptTag({
        type: "module",
        url: "/@fs" + process.cwd() + "/" + process.env.EXTRA,
      });
      await page.waitForFunction(() => !!(globalThis as any).__sheetAuras);
    }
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
    await page.waitForTimeout(1500);
    const dir = `${OUT}/${id}`;
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    const cdp = await context.newCDPSession(page);
    const pad = (await page.locator(".touch-pad .joystick").boundingBox())!;
    const [cx, cy] = [pad.x + pad.width / 2, pad.y + pad.height / 2];
    const touch = (type: string, x: number) =>
      cdp.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: type === "touchEnd" ? [] : [{ x, y: cy, id: 1 }],
      } as any);
    // The court's middle on screen; the fighter starts 40 px left of it
    // and its feet 8 px below, so the crop is centred on the feet.
    const at = () =>
      page.evaluate(() => {
        const c = document
          .querySelector("#game canvas")!
          .getBoundingClientRect();
        return { x: c.x + c.width / 2, y: c.y + c.height / 2 };
      });
    const mid = await at();
    // Start walking right in real time, then take the page's time: from
    // here each step runs the game 1/30 s.
    await touch("touchStart", cx);
    for (let i = 1; i <= 4; i++) await touch("touchMove", cx + i * 10);
    await page.waitForTimeout(400);
    await page.clock.install();
    let held = 1;
    for (let f = 0; f < FRAMES; f++) {
      // Walk short steps so the fighter stays in the frame: right 0.6 s,
      // stand 0.4 s, left 1.2 s, stand 0.4 s, right 0.6 s, then stand.
      const want =
        f < 18 ? 1 : f < 30 ? 0 : f < 66 ? -1 : f < 78 ? 0 : f < 96 ? 1 : 0;
      if (want !== held) {
        if (held) await touch("touchEnd", cx);
        if (want) {
          await touch("touchStart", cx);
          for (let i = 1; i <= 4; i++)
            await touch("touchMove", cx + want * i * 10);
        }
        held = want;
      }
      await page.evaluate(() => (window as any).__push?.());
      await page.clock.runFor(33);
      await page.screenshot({
        path: `${dir}/${String(f).padStart(4, "0")}.png`,
        clip: { x: mid.x - 200, y: mid.y - 112, width: 320, height: 200 },
      });
    }
    if (held) await touch("touchEnd", cx);
    await context.close();
    ff([
      "-framerate",
      "30",
      "-i",
      `${dir}/%04d.png`,
      "-vf",
      `drawtext=text='${name}':x=10:y=h-40:fontsize=26:fontcolor=white:box=1:boxcolor=black@0.65:boxborderw=6`,
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      "-crf",
      "18",
      `${OUT}/duel-${id}.mp4`,
    ]);
    expect(FRAMES).toBeGreaterThan(0);
  });
