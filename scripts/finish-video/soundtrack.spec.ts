/**
 * Gives finish clips their sound: the knockout's own hit and the finish's
 * recordings at their cues, rendered through the game's effects bus and
 * limiter as in a match (README.md). No music, cheer or announcer.
 */
import { test } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = resolve(process.env.OUT ?? "finish-video");
/** Where the knockout is in a clip (finish-video.spec.ts BEFORE / FPS). */
const KNOCKOUT_AT = 0.2;

test("sound for the finish clips", async ({ page }) => {
  await page.goto("/");
  const wavs = await page.evaluate(
    async ({ root, start }) => {
      const src = (f: string) => `/@fs${root}/${f}`;
      const m = await import(src("tests/visual/sfx-measure.ts"));
      const { playRecipe } = await import(src("apps/client/src/sfx.ts"));
      const { hitRecipe } = await import(src("apps/client/src/sfx-recipes.ts"));
      const { SOUND_FILES } = await import(
        src("apps/client/src/sounds/sound-files.ts")
      );
      const { KNOCKOUT_FINISHES } = await import(
        src("apps/client/src/skins/knockout-fx.ts")
      );
      const out: Record<string, string> = {};
      for (const [id, finish] of Object.entries<any>(KNOCKOUT_FINISHES)) {
        const ctx = new OfflineAudioContext(1, m.RATE * (start + 2.5), m.RATE);
        const noise = ctx.createBuffer(1, m.RATE, m.RATE);
        noise.copyToChannel(m.seedRandom(), 0);
        const bus = ctx.createGain(),
          limiter = ctx.createDynamicsCompressor();
        bus.gain.value = m.SFX_GAIN;
        limiter.threshold.value = -10;
        limiter.knee.value = 6;
        limiter.ratio.value = 12;
        limiter.attack.value = 0.001;
        limiter.release.value = 0.2;
        bus.connect(limiter).connect(ctx.destination);
        const hit = {
          role: "dealt",
          damage: 20,
          element: "Electric",
          ko: true,
        };
        playRecipe(ctx, bus, noise, hitRecipe(hit), start);
        for (const cue of finish.cues) {
          const file = SOUND_FILES[cue.sound];
          const bytes = await (await fetch(file.url)).arrayBuffer();
          const source = ctx.createBufferSource(),
            level = ctx.createGain();
          source.buffer = await ctx.decodeAudioData(bytes);
          level.gain.value = file.gain;
          source.connect(level).connect(bus);
          source.start(start + cue.at);
        }
        out[id] = m.wavBase64(await ctx.startRendering());
      }
      return out;
    },
    { root: ROOT, start: KNOCKOUT_AT },
  );
  for (const [id, wav] of Object.entries(wavs)) {
    const track = join(OUT, `${id}.wav`);
    writeFileSync(track, Buffer.from(wav, "base64"));
    for (const clip of readdirSync(OUT))
      if (clip.startsWith(id) && /\.mp4$/.test(clip) && !/-sound\./.test(clip))
        execFileSync("ffmpeg", [
          ..."-y -loglevel error -i".split(" "),
          join(OUT, clip),
          "-i",
          track,
          ..."-c:v copy -c:a aac -b:a 160k -shortest".split(" "),
          join(OUT, clip.replace(".mp4", "-sound.mp4")),
        ]);
    rmSync(track);
  }
});
