/**
 * The sound of a filmed Orb Ball game, or of fishing (plaza-offline.ts):
 *
 *   TOLD=<heard.json> OUT=<folder> npx playwright test \
 *     --config scripts/game-sfx/playwright.config.ts plaza.spec.ts --trace off
 *
 * Writes OUT/both.wav (with the Plaza's song), OUT/sounds.wav and
 * OUT/song.wav alone, to compare their levels, and OUT/played.json.
 */
import { expect, test } from "@playwright/test";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../.."),
  OUT = resolve(process.env.OUT ?? "game-sfx"),
  SECONDS = Number(process.env.SECONDS ?? 25);
const MIXES = {
  both: { music: true, effects: true },
  sounds: { music: false, effects: true },
  song: { music: true, effects: false },
};

test("the Plaza as you hear it", async ({ page }) => {
  test.skip(!process.env.TOLD, "TOLD=<what a film's Plaza told its audio>");
  test.setTimeout(600_000);
  const told = JSON.parse(readFileSync(process.env.TOLD!, "utf8"));
  // The harness plays a silent stand-in for each song: here the real one.
  await page.route(/\/music\/[a-z-]+\.m4a$/, (route) =>
    route.fulfill({
      path: join(
        ROOT,
        "apps/client/src/music",
        new URL(route.request().url()).pathname.split("/").pop()!,
      ),
      contentType: "audio/mp4",
    }),
  );
  await page.goto("/");
  mkdirSync(OUT, { recursive: true });
  for (const [name, mix] of Object.entries(MIXES)) {
    const { wav, played, loudest } = await page.evaluate(
      async ({ root, told, seconds, mix }) => {
        const src = (f: string) => `/@fs${root}/${f}`;
        const { playPlaza } = await import(
          src("scripts/game-sfx/plaza-offline.ts")
        );
        const { wavBase64, seedRandom } = await import(
          src("tests/visual/sfx-measure.ts")
        );
        seedRandom();
        const { buffer, played } = await playPlaza(told, seconds, mix);
        const loudest = buffer
          .getChannelData(0)
          .reduce((a: number, b: number) => Math.max(a, Math.abs(b)), 0);
        return { wav: wavBase64(buffer) as string, played, loudest };
      },
      { root: ROOT, told, seconds: SECONDS, mix },
    );
    expect(loudest, `${name}.wav is silent`).toBeGreaterThan(0.005);
    writeFileSync(join(OUT, `${name}.wav`), Buffer.from(wav, "base64"));
    if (name === "sounds")
      writeFileSync(join(OUT, "played.json"), JSON.stringify(played, null, 1));
  }
});
