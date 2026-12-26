// A whole catch filmed from the game at 30 frames a second: the cast, the
// bite, the fight, the leap and the card (film.config.ts says how to run
// it). Time moves only in frame steps, as in scripts/ult-video, so the
// clip shows what a phone at 30 fps would, whatever this machine's speed.
import { test } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { openPlaza } from "../../tests/visual/helpers";
import { PLAZA_SPOTS } from "../../packages/shared/src/plaza";

const OUT = process.env.OUT ?? "test-results/fishing-film";
const FPS = 30;
/** Seconds waited for the bite, and shown of the card at the end. */
const WAIT = 1.5,
  CARD = 1.5;
/** Give up after this long (seconds). */
const LONGEST = 45;

for (const [name, tod] of [
  ["day", 0.42],
  ["night", 0.02],
] as const)
  test(name, async ({ browser }) => {
    const dir = `${OUT}/${name}`;
    mkdirSync(dir, { recursive: true });
    const page = await (
      await browser.newContext({
        viewport: { width: 844, height: 390 },
        isMobile: true,
        hasTouch: true,
      })
    ).newPage();
    await page.clock.install();
    await openPlaza(page);
    const spot = PLAZA_SPOTS.find((s) => s.id === "fish")!;
    await page.evaluate(
      ({ x, y, tod }) => {
        const w = window as any;
        w.__plazaBiteAfter = 600_000;
        w.__plazaBiteHold = true;
        w.__plazaPosition(x, y);
        w.__plaza.setTod(tod);
      },
      { ...spot, tod },
    );
    await page.locator("#pz-interact").click();
    await page.waitForTimeout(1500);
    await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 500);
    const act = page.locator("#pz-fish-act");
    let frame = 0,
      phase = "",
      since = 0,
      held = false;
    const log: string[] = [];
    const press = async (down: boolean) => {
      if (down === held) return;
      held = down;
      await (down ? page.mouse.down() : page.mouse.up());
    };
    const at = (await act.boundingBox())!;
    await page.mouse.move(at.x + at.width / 2, at.y + at.height / 2);
    await press(true);
    await press(false);
    while (frame < LONGEST * FPS) {
      await page.clock.runFor(1000 / FPS);
      const now = await page.evaluate(() => {
        const m = (window as any).__plaza.fishingMode;
        return { phase: m.phase as string, fight: m.fight };
      });
      writeFileSync(
        `${dir}/${String(frame).padStart(4, "0")}.jpg`,
        await page.screenshot({
          animations: "allow",
          type: "jpeg",
          quality: 88,
        }),
      );
      frame++;
      if (now.phase !== phase) {
        log.push(`${(frame / FPS).toFixed(2)} s: ${phase} -> ${now.phase}`);
        phase = now.phase;
        since = frame;
      }
      const secs = (frame - since) / FPS;
      if (phase === "wait" && Math.abs(secs - WAIT) < 0.5 / FPS)
        await page.evaluate(() => (window as any).__plazaBiteNow());
      if (phase === "bite" && secs > 0.3) {
        await press(true);
        await press(false);
      }
      // Reel as a player does: hold below the band's middle, ease above it.
      if (phase === "fight" && now.fight)
        await press(now.fight.tension < (now.fight.lo + now.fight.hi) / 2);
      if (log.length > 4 && (phase === "idle" || phase === "miss")) {
        await press(false);
        if (secs >= CARD) break;
      }
    }
    writeFileSync(`${dir}/phases.txt`, log.join("\n") + "\n");
    console.log(`${name}: ${frame} frames\n${log.join("\n")}`);
    execFileSync("ffmpeg", [
      ...["-y", "-loglevel", "error", "-framerate", String(FPS)],
      ...["-i", `${dir}/%04d.jpg`, "-c:v", "libx264", "-crf", "20"],
      ...["-pix_fmt", "yuv420p", `${OUT}/${name}.mp4`],
    ]);
  });
