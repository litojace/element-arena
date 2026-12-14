/**
 * Renders skill cast sounds for the proposal (docs/audio/skill-sfx-proposal):
 * today's sound of every skill (sfx-recipes.ts) and the drafted ones
 * (draft-sounds.ts), through the game's own playRecipe into an
 * OfflineAudioContext, and measures each.
 *
 *   PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome \
 *     OUT=/tmp/skill-sfx npx playwright test --config scripts/skill-sfx/playwright.config.ts render.spec.ts --trace off
 *
 * Writes OUT/old/<champion>-<slot>-<ability>.wav (every skill today),
 * OUT/new/... (the drafts), OUT/mix-old.wav and OUT/mix-new.wav (four casts
 * at once), and OUT/metrics.json. Each WAV is mono 48 kHz 16-bit, as the
 * game plays it with the effects slider at 100% (the effects bus, 0.52, and
 * its −10 dB limiter); the casts are centred, so mono loses nothing.
 *
 * Loudness is measured as docs/music.md "Loudness, measured" does: the
 * loudest 50 ms through a phone speaker's range (300 Hz to 9 kHz), before
 * the bus. `fit` is the gain each draft needs to sit at its slot's median
 * today (basics, skills and ultimates measured separately).
 */
import { expect, test } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = resolve(process.env.OUT ?? "skill-sfx");

test("render skill sounds", async ({ page }) => {
  test.setTimeout(600_000);
  await page.goto("/");
  const result = await page.evaluate(async (root) => {
    const src = (f: string) => `/@fs${root}/${f}`;
    const { playRecipe, sfxLength, isNoise } = await import(
      src("apps/client/src/sfx.ts")
    );
    const { castRecipeOf, skillSound } = await import(
      src("apps/client/src/sfx-recipes.ts")
    );
    const { DRAFT_SOUNDS } = await import(
      src("scripts/skill-sfx/draft-sounds.ts")
    );
    const { CHARACTERS } = await import(src("packages/shared/src/index.ts"));
    const RATE = 48000,
      SFX_GAIN = 0.52;

    // Seeded noise, so two renders of one recipe match.
    let seed = 7;
    const random = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32;
    const noiseData = new Float32Array(RATE);
    for (let i = 0; i < RATE; i++) noiseData[i] = random() * 2 - 1;
    // playRecipe starts each noise layer at a random point: seed that too.
    Math.random = random;

    interface Cast {
      recipe: any;
      at: number;
      volume?: number;
      pan?: number;
    }
    /**
     * A fresh DynamicsCompressor in Chromium holds the first moments down
     * (up to 16 dB on a cast in its first 0.3 s, measured), while the game's
     * bus has run all session: casts start after a lead-in, cut off after.
     */
    const LEAD = 1;
    /** Render casts through the bus (and limiter) or bare. */
    async function render(casts: Cast[], bus: number | null, channels = 1) {
      const seconds =
        LEAD + Math.max(...casts.map((c) => c.at + sfxLength(c.recipe))) + 0.15;
      const ctx = new OfflineAudioContext(
        channels,
        Math.ceil(RATE * seconds),
        RATE,
      );
      const noise = ctx.createBuffer(1, RATE, RATE);
      noise.copyToChannel(noiseData, 0);
      let out: AudioNode = ctx.destination;
      if (bus !== null) {
        const gain = ctx.createGain();
        gain.gain.value = bus;
        const lim = ctx.createDynamicsCompressor();
        lim.threshold.value = -10;
        lim.knee.value = 6;
        lim.ratio.value = 12;
        lim.attack.value = 0.001;
        lim.release.value = 0.2;
        gain.connect(lim).connect(ctx.destination);
        out = gain;
      }
      for (const c of casts)
        playRecipe(ctx, out, noise, c.recipe, LEAD + c.at, {
          volume: c.volume ?? 1,
          pan: c.pan ?? 0,
        });
      const t0 = performance.now();
      const whole = await ctx.startRendering();
      const ms = performance.now() - t0;
      // The compressor's look-ahead delays its output by 6 ms: keep that in.
      const from = Math.round(RATE * (LEAD - 0.01));
      const buffer = new AudioBuffer({
        numberOfChannels: channels,
        length: whole.length - from,
        sampleRate: RATE,
      });
      for (let c = 0; c < channels; c++)
        buffer.copyToChannel(whole.getChannelData(c).subarray(from), c);
      return { buffer, ms };
    }
    /** Loudest 50 ms (dBFS RMS) through 300 Hz – 9 kHz, and the peak. */
    async function measure(buffer: AudioBuffer) {
      const ctx = new OfflineAudioContext(1, buffer.length, RATE);
      const s = ctx.createBufferSource();
      s.buffer = buffer;
      let node: AudioNode = s;
      for (const [type, hz] of [
        ["highpass", 300],
        ["highpass", 300],
        ["lowpass", 9000],
        ["lowpass", 9000],
      ] as const) {
        const f = ctx.createBiquadFilter();
        f.type = type;
        f.frequency.value = hz;
        node = node.connect(f);
      }
      node.connect(ctx.destination);
      s.start();
      const phone = (await ctx.startRendering()).getChannelData(0);
      const win = Math.round(RATE * 0.05);
      let sum = 0,
        loudest = 0;
      for (let i = 0; i < phone.length; i++) {
        sum += phone[i] ** 2;
        if (i >= win) sum -= phone[i - win] ** 2;
        loudest = Math.max(loudest, sum / win);
      }
      let peak = 0;
      for (let ch = 0; ch < buffer.numberOfChannels; ch++)
        for (const v of buffer.getChannelData(ch))
          peak = Math.max(peak, Math.abs(v));
      const db = (x: number) =>
        Math.round(10 * Math.log10(Math.max(x, 1e-12)) * 10) / 10;
      return { phoneDb: db(loudest), peakDb: db(peak * peak) };
    }
    function wav(buffer: AudioBuffer) {
      const ch = buffer.numberOfChannels,
        n = buffer.length,
        bytes = new DataView(new ArrayBuffer(44 + n * ch * 2));
      const str = (at: number, s: string) =>
        [...s].forEach((c, i) => bytes.setUint8(at + i, c.charCodeAt(0)));
      str(0, "RIFF");
      bytes.setUint32(4, 36 + n * ch * 2, true);
      str(8, "WAVE");
      str(12, "fmt ");
      bytes.setUint32(16, 16, true);
      bytes.setUint16(20, 1, true);
      bytes.setUint16(22, ch, true);
      bytes.setUint32(24, RATE, true);
      bytes.setUint32(28, RATE * ch * 2, true);
      bytes.setUint16(32, ch * 2, true);
      bytes.setUint16(34, 16, true);
      str(36, "data");
      bytes.setUint32(40, n * ch * 2, true);
      const data = [...Array(ch)].map((_, c) => buffer.getChannelData(c));
      for (let i = 0, at = 44; i < n; i++)
        for (let c = 0; c < ch; c++, at += 2) {
          const v = Math.max(-1, Math.min(1, data[c][i]));
          bytes.setInt16(at, v < 0 ? v * 0x8000 : v * 0x7fff, true);
        }
      let s = "";
      const u8 = new Uint8Array(bytes.buffer);
      for (let i = 0; i < u8.length; i += 0x8000)
        s += String.fromCharCode(...u8.subarray(i, i + 0x8000));
      return btoa(s);
    }
    /** Web Audio nodes a recipe makes when it plays (sfx.ts). */
    const nodesOf = (recipe: any) =>
      1 +
      recipe.layers.reduce(
        (n: number, l: any) =>
          n +
          2 +
          (l.filter ? 1 : 0) +
          (l.flutter ? 3 : 0) +
          (!isNoise(l) && l.wobble ? 2 : 0),
        0,
      );

    const rows: any[] = [];
    const files: Record<string, string> = {};
    for (const c of Object.values(CHARACTERS) as any[])
      for (const a of [c.basic, ...c.skills]) {
        const slot = skillSound(a.id).slot;
        const versions: [string, any][] = [["old", castRecipeOf(a.id)]];
        if (DRAFT_SOUNDS[a.id]) versions.push(["new", DRAFT_SOUNDS[a.id]]);
        for (const [version, recipe] of versions) {
          const bare = await render([{ recipe, at: 0 }], null);
          const heard = await render([{ recipe, at: 0 }], SFX_GAIN);
          const m = await measure(bare.buffer);
          const name = `${version}/${c.id}-${slot}-${a.id}.wav`;
          files[name] = wav(heard.buffer);
          rows.push({
            version,
            champion: c.id,
            slot,
            id: a.id,
            name: a.name,
            kind: a.kind,
            seconds: Math.round(sfxLength(recipe) * 100) / 100,
            layers: recipe.layers.length,
            nodes: nodesOf(recipe),
            gain: recipe.gain ?? 1,
            renderMs: Math.round(bare.ms * 10) / 10,
            ...m,
            ...(await measure(heard.buffer).then((h) => ({
              heardPhoneDb: h.phoneDb,
              heardPeakDb: h.peakDb,
            }))),
          });
        }
      }
    // Each slot's median loudness today, and the gain each draft needs for it.
    const median = (xs: number[]) => {
      const s = [...xs].sort((a, b) => a - b);
      return s[Math.floor(s.length / 2)];
    };
    const target: Record<string, number> = {};
    for (const slot of ["basic", "skill", "ultimate"])
      target[slot] = median(
        rows
          .filter((r) => r.version === "old" && r.slot === slot)
          .map((r) => r.phoneDb),
      );
    for (const r of rows)
      if (r.version === "new")
        r.fit =
          Math.round(r.gain * 10 ** ((target[r.slot] - r.phoneDb) / 20) * 100) /
          100;

    // Four fighters casting at once in a 2v2: yours centred, the others' at
    // 42% (battle-sounds.ts OTHERS_VOLUME), panned, at the default effects 60%.
    const mixOf = (ids: string[], table: (id: string) => any) => [
      { recipe: table(ids[0]), at: 0, volume: 1, pan: 0 },
      { recipe: table(ids[1]), at: 0.05, volume: 0.42, pan: -0.5 },
      { recipe: table(ids[2]), at: 0.1, volume: 0.42, pan: 0.45 },
      { recipe: table(ids[3]), at: 0.12, volume: 0.42, pan: 0.2 },
    ];
    const MIX = ["static-lance", "chestnut-storm", "whiteout", "hot-coals"];
    const mixes: any = {};
    for (const [version, table] of [
      ["old", (id: string) => castRecipeOf(id)],
      ["new", (id: string) => DRAFT_SOUNDS[id] ?? castRecipeOf(id)],
    ] as const) {
      const casts = mixOf(MIX, table);
      const bare = await render(casts, 1, 2);
      const heard = await render(casts, 0.6 * SFX_GAIN, 2);
      files[`mix-${version}.wav`] = wav(heard.buffer);
      mixes[version] = {
        casts: MIX,
        unlimitedPeakDb: (await measure(bare.buffer)).peakDb,
        heard: await measure(heard.buffer),
      };
    }

    // Cost: rendering all 90 of today's casts and the 15 drafts offline,
    // as pre-baking them behind the loading screen would.
    const all = (Object.values(CHARACTERS) as any[]).flatMap((c) =>
      [c.basic, ...c.skills].map(
        (a) => DRAFT_SOUNDS[a.id] ?? castRecipeOf(a.id),
      ),
    );
    const t0 = performance.now();
    let samples = 0;
    for (const recipe of all) {
      const { buffer } = await render([{ recipe, at: 0 }], null);
      samples += buffer.length;
    }
    const bake = {
      sounds: all.length,
      ms: Math.round(performance.now() - t0),
      monoMegabytes: Math.round(((samples * 4) / 1e6) * 10) / 10,
    };
    return { rows, target, mixes, bake, files };
  }, ROOT);

  mkdirSync(join(OUT, "old"), { recursive: true });
  mkdirSync(join(OUT, "new"), { recursive: true });
  for (const [name, b64] of Object.entries(result.files))
    writeFileSync(join(OUT, name), Buffer.from(b64, "base64"));
  const { files, ...metrics } = result;
  writeFileSync(join(OUT, "metrics.json"), JSON.stringify(metrics, null, 2));
  expect(result.rows.length).toBeGreaterThan(90);
});
