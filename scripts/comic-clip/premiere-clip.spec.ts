/**
 * The story's premiere (story/premiere/) filmed from the game: a clip with
 * its sounds, and sheets of its frames to check one by one.
 *
 *   YOU=tidefin OUT=/tmp/clips npx playwright test premiere-clip \
 *     --config scripts/comic-clip/playwright.config.ts --trace off
 *
 * Options: LANGS=en,vi (default en); SIZE=852x393; YOU=<champion>,<champion>,
 * each dressed if you say so (tidefin:sky-pirates);
 * STRIP=0.5 for the sheets alone, a frame every that many seconds, without a
 * clip; TITLE=4 for how long it stays on the title, s; MOTION=reduced;
 * GRAPHICS=low; SCALE=3 as sharp as a phone.
 * PICTURES=1,5 films only those, each by itself and at the same time. SOUND=1
 * films nothing: it puts the sound as it is now under the clip already in OUT.
 * Time is stepped, never real, as in comic-clip.spec.ts.
 */
import { expect, test } from "@playwright/test";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { encodeClip, encodeStrip, replaceSound } from "./encode";
import { call, FPS, openAsAPhone, step, STEP } from "./stepped";

const LANGS = (process.env.LANGS ?? "en").split(",");
const [WIDTH, HEIGHT] = (process.env.SIZE ?? "852x393").split("x").map(Number);
const PLAYERS = (process.env.YOU ?? "tidefin").split(",");
const STRIP = Number(process.env.STRIP ?? 0);
const TITLE_FRAMES = Math.round(Number(process.env.TITLE ?? 4) * FPS);
const OUT = resolve(process.env.OUT ?? "comic-clips");
const PICTURES = process.env.PICTURES?.split(",").map(Number) ?? [undefined];
/** Settings → Graphics; the phone's own if none is named. */
const GRAPHICS = process.env.GRAPHICS as "low" | "medium" | "high" | undefined;
/** Its px a CSS px: 3 as a phone has it, for a clip somebody is to judge. */
const SCALE = Number(process.env.SCALE ?? 2);
const SOUND = process.env.SOUND === "1";
const REDUCED = process.env.MOTION === "reduced";
/** A premiere longer than this is stuck. */
const MOST_FRAMES = 90 * FPS;

for (const you of PLAYERS)
  for (const [lang, only] of LANGS.flatMap((l) =>
    PICTURES.map((n) => [l, n] as const),
  ))
    test(`the premiere${only ? `'s picture ${only}` : ""} as ${you} in ${lang}`, async ({
      browser,
    }) => {
      const { context, page } = await openAsAPhone(browser, {
        size: { width: WIDTH, height: HEIGHT },
        lang,
        scale: STRIP ? 1 : SCALE,
        reduced: REDUCED,
        graphics: GRAPHICS,
      });
      page.on("pageerror", (e) => console.log(`[premiere] ${e.message}`));
      await call(page, "openPremiereFilmed", { you, only });
      const film = page.locator(".story-comic.is-premiere");
      await expect
        .poll(
          async () => {
            await page.clock.runFor(STEP);
            return film.count();
          },
          { timeout: 60_000, intervals: [20] },
        )
        .toBe(1);

      const from = await page.evaluate(() => performance.now());
      const frames = mkdtempSync(join(tmpdir(), "premiere-clip-"));
      const every = STRIP ? Math.round(STRIP * FPS) : 1;
      const titled = page.locator(".sp-title");
      let titledAt = -1,
        shots = 0,
        frame = 0;
      for (; frame < MOST_FRAMES; frame++) {
        await call(page, "stepAnimations", 0);
        if (!SOUND && frame % every === 0)
          await page.screenshot({
            path: join(frames, `${String(shots++).padStart(4, "0")}.jpg`),
            type: "jpeg",
            quality: 92,
            animations: "allow",
          });
        await step(page, frame);
        if (titledAt < 0 && (await titled.count())) titledAt = frame;
        if (titledAt >= 0 && frame - titledAt >= TITLE_FRAMES) break;
      }
      expect(titledAt, "the premiere never reached its title").toBeGreaterThan(
        -1,
      );
      mkdirSync(OUT, { recursive: true });
      const name = join(
        OUT,
        `premiere-${you.replace(":", "+")}-${lang}-${WIDTH}x${HEIGHT}${REDUCED ? "-reduced" : ""}${GRAPHICS ? `-${GRAPHICS}` : ""}${only ? `-${only}` : ""}`,
      );
      if (STRIP) encodeStrip(frames, `${name}-strip-%02d.jpg`);
      else {
        const sound = await call(page, "soundtrack", from);
        if (SOUND) replaceSound(frames, `${name}.mp4`, sound);
        else encodeClip(frames, `${name}.mp4`, sound);
        writeFileSync(
          `${name}.json`,
          JSON.stringify({ film: titledAt / FPS, heard: sound.heard }),
        );
      }
      console.log(`${name}: film ${(titledAt / FPS).toFixed(1)} s`);
      await context.close();
    });
