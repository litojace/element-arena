/**
 * The champions' recorded skill sounds (apps/client/src/skill-audio/),
 * decoded in Chromium and measured as skill-sounds.spec.ts measures the
 * synthesized ones: each clip is as loud as its sheet says, so the kit's
 * level is the level heard, no clip peaks over what the bus takes, a sound
 * starts at once, and a bed's loop has no gap or bump at its seam.
 */
import { expect, test } from "@playwright/test";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
/** Decoded from AAC against the sheet's own number (dB). */
const TOLERANCE = 1;
/** A clip is under way (a tenth of its peak) this soon (s). */
const PROMPT = 0.03;
/** A loop's seam against the loudness either side of it (dB). */
const SEAM = 6;

test("every recorded clip is as loud, prompt and seamless as its sheet says", async ({
  page,
}) => {
  await page.goto("/");
  const aac = await page.evaluate(() =>
    new Audio().canPlayType('audio/mp4; codecs="mp4a.40.2"'),
  );
  // As song-stand-in.ts explains, CI's Chromium has no AAC decoder.
  test.skip(!aac, "this Chromium has no AAC decoder: run it locally");
  const rows = await page.evaluate(async (root) => {
    const src = (f: string) => `/@fs${root}/${f}`;
    const m = await import(src("tests/visual/sfx-measure.ts"));
    const { CHAMPION_SOUNDS } = await import(
      src("apps/client/src/skill-audio/kits/index.ts")
    );
    const out = [];
    for (const { champion, sheet, skills } of Object.values<any>(
      CHAMPION_SOUNDS,
    )) {
      const bytes = await (await fetch(sheet.url)).arrayBuffer();
      const whole: AudioBuffer = await new OfflineAudioContext(
        1,
        1,
        m.RATE,
      ).decodeAudioData(bytes);
      const samples = whole.getChannelData(0);
      const cut = (at: number, length: number) =>
        samples.slice(
          Math.round(at * m.RATE),
          Math.round((at + length) * m.RATE),
        );
      const rms = (part: Float32Array) =>
        10 * Math.log10(part.reduce((n, v) => n + v * v, 0) / part.length);
      for (const [ability, kit] of Object.entries<any>(skills)) {
        const parts = [
          ["windUp", kit.windUp],
          ["cast", kit.cast],
          ["end", kit.end],
          ...Object.entries(kit.shots ?? {}),
          ["bed", kit.bed && { clips: [kit.bed.clip], db: kit.bed.db }],
        ].filter(([, part]) => part) as [string, any][];
        for (const [name, part] of parts)
          for (const id of part.clips) {
            const clip = sheet.clips[id];
            const data = cut(clip.at, clip.length);
            const buffer = new AudioBuffer({
              length: data.length + m.RATE / 10,
              sampleRate: m.RATE,
            });
            buffer.copyToChannel(data, 0);
            const { phoneDb, peakDb } = await m.measure(buffer);
            const peak = 10 ** (peakDb / 20);
            const seam = Math.round(0.02 * m.RATE);
            const joined = new Float32Array(seam * 2);
            joined.set(data.slice(-seam));
            joined.set(data.slice(0, seam), seam);
            out.push({
              where: `${champion} ${ability} ${name}: ${id}`,
              name,
              off: phoneDb - clip.db,
              peak: peakDb + part.db - clip.db,
              soon: data.findIndex((v) => Math.abs(v) > peak / 10) / m.RATE,
              // Its seam's loudness, and that of the loop as a whole.
              bump: rms(joined) - rms(data),
              maxPeak: m.MAX_PEAK_DB,
            });
          }
      }
    }
    return out;
  }, ROOT);
  expect(rows.length).toBeGreaterThan(0);
  for (const r of rows) {
    expect
      .soft(Math.abs(r.off), `${r.where} is ${r.off.toFixed(1)} dB off`)
      .toBeLessThanOrEqual(TOLERANCE);
    expect
      .soft(r.peak, `${r.where} peaks at ${r.peak.toFixed(1)} dBFS`)
      .toBeLessThanOrEqual(r.maxPeak);
    if (r.name === "bed")
      expect
        .soft(Math.abs(r.bump), `${r.where}'s seam: ${r.bump.toFixed(1)} dB`)
        .toBeLessThanOrEqual(SEAM);
    // A wind-up swells and a storm rolls away: they have no attack.
    else if (r.name !== "windUp" && r.name !== "end")
      expect
        .soft(r.soon, `${r.where} is heard after ${r.soon.toFixed(3)} s`)
        .toBeLessThanOrEqual(PROMPT);
  }
});
