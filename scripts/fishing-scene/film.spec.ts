// A whole catch filmed from the game at 30 frames a second: the cast, the
// bite, the fight, the leap and the card (film.config.ts says how to run
// it). Time moves only in frame steps, as in scripts/ult-video, so the
// clip shows what a phone at 30 fps would, whatever this machine's speed.
// The film "sounds" is three casts in a row, for the ear: beside it, what the
// game would have sounded (heard.json, for scripts/game-sfx/plaza.spec.ts).
import { test, type Page } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { openPlaza } from "../../tests/visual/helpers";
import { PLAZA_SPOTS } from "../../packages/shared/src/plaza";

const OUT = process.env.OUT ?? "test-results/fishing-film";
const FPS = 30;
/** One cast, and how it goes. */
interface Cast {
  /** Seconds waited for the bite, and shown once it is over. */
  wait: number;
  after: number;
  /** The fish on the line (a PLAZA_FISH id); the server's pick without. */
  fish?: string;
  /** Reeled on through everything after this long (s): the line snaps. */
  snapsAfter?: number;
}
const ONE: Cast[] = [{ wait: 1.5, after: 1.5 }];
const FILMS: Record<string, { tod: number; casts: Cast[] }> = {
  day: { tod: 0.42, casts: ONE },
  night: { tod: 0.02, casts: ONE },
  sounds: {
    tod: 0.42,
    casts: [
      { wait: 3, after: 2, fish: "pebble-carp" },
      { wait: 3, after: 1, snapsAfter: 1.6 },
      { wait: 3, after: 3.5, fish: "solar-marlin" },
    ],
  },
};
/** Give up after this long (seconds). */
const LONGEST = 75;

/** When a frame is (ms): whole, as the page's clock counts, so the film never
 * drifts from what was heard. */
const frameAt = (frame: number) => Math.round((frame * 1000) / FPS);
const SRC = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "../../apps/client/src",
);
/** Keeps what the Plaza tells its audio from now on (window.__heard), timed
 * by the page's own clock. */
const listen = (page: Page) =>
  page.evaluate(async (src) => {
    const w = window as any;
    w.__heard = [];
    const load = (file: string) =>
      import(/* @vite-ignore */ `/@fs${src}/${file}`);
    const { FishingAudio } = await load("game-audio/fishing-audio.ts"),
      { AudioManager } = await load("audio.ts"),
      { observe } = FishingAudio.prototype,
      { cue } = AudioManager.prototype;
    FishingAudio.prototype.observe = function (moment: unknown) {
      w.__heard.push({ t: Date.now(), fn: "fishing", moment });
      return observe.call(this, moment);
    };
    AudioManager.prototype.cue = function (id: string) {
      if (id === "ui") w.__heard.push({ t: Date.now(), fn: "tap" });
      return cue.call(this, id);
    };
  }, SRC);

for (const [name, { tod, casts }] of Object.entries(FILMS))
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
    await listen(page);
    await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 500);
    const act = page.locator("#pz-fish-act"),
      from = await page.evaluate(() => Date.now());
    let frame = 0,
      phase = "",
      since = 0,
      held = false,
      turn = 0;
    const log: string[] = [];
    const press = async (down: boolean) => {
      if (down === held) return;
      held = down;
      await (down ? page.mouse.down() : page.mouse.up());
    };
    const tap = async () => {
      await press(true);
      await press(false);
    };
    const at = (await act.boundingBox())!;
    await page.mouse.move(at.x + at.width / 2, at.y + at.height / 2);
    await tap();
    while (frame < LONGEST * FPS) {
      await page.clock.runFor(frameAt(frame + 1) - frameAt(frame));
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
      const secs = (frame - since) / FPS,
        cast = casts[turn];
      if (phase === "wait" && Math.abs(secs - cast.wait) < 0.5 / FPS)
        await page.evaluate((fish) => {
          const w = window as any;
          if (fish) w.__plazaWorld.visitors.get("local").line.fish = fish;
          w.__plazaBiteNow();
        }, cast.fish);
      if (phase === "bite" && secs > 0.3) await tap();
      // Reel as a player does: hold until the line is near the band's top,
      // then ease it to near its bottom.
      if (phase === "fight" && now.fight) {
        const { lo, hi, tension } = now.fight,
          edge = (hi - lo) * 0.22;
        await press(
          secs >= (cast.snapsAfter ?? Infinity) ||
            tension < (held ? hi - edge : lo + edge),
        );
      }
      if (phase === "leap" || phase === "miss") await press(false);
      if (since > 1 && phase === "idle") {
        await press(false);
        if (secs < cast.after) continue;
        if (!casts[++turn]) break;
        await tap();
      }
    }
    writeFileSync(`${dir}/phases.txt`, log.join("\n") + "\n");
    const heard = await page.evaluate(() => (window as any).__heard);
    writeFileSync(
      `${dir}/heard.json`,
      JSON.stringify(
        heard.map((h: { t: number }) => ({ ...h, t: h.t - from })),
      ),
    );
    console.log(`${name}: ${frame} frames\n${log.join("\n")}`);
    execFileSync("ffmpeg", [
      ...["-y", "-loglevel", "error", "-framerate", String(FPS)],
      ...["-i", `${dir}/%04d.jpg`, "-c:v", "libx264", "-crf", "20"],
      ...["-pix_fmt", "yuv420p", `${OUT}/${name}.mp4`],
    ]);
  });
