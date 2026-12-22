/**
 * A skins Reel's sound (docs/instagram.md): one of the game's recordings
 * (docs/music.md, music-files.ts; MUSIC_SONG picks it), at its level in
 * the game and through the game's music bus, rendered into an
 * OfflineAudioContext. Instagram's API can't add its library's music to a
 * Reel, so the Reel carries this.
 *
 *   npx playwright test --config scripts/instagram/playwright.config.ts music.spec.ts
 *
 * Writes instagram-clips/music.wav (48 kHz stereo, 16-bit), which
 * make-reel.py fades, levels and puts under the Reel.
 */
import { expect, test } from "@playwright/test";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);
/**
 * The songs a Reel can carry, each from where its full band plays. Reels
 * take turns (owner, 22 Dec: "lấy làm nhạc nền cho reel luân phiên"): a new
 * one uses a song the last one didn't (docs/instagram.md, "Music takes
 * turns"). The Lobby's loud stretch is 36 s long, then it goes quiet.
 */
const SONGS = { "pvp-alt": 0, pvp: 6.85, lobby: 36.56 };
const song = (process.env.MUSIC_SONG ?? "pvp-alt") as keyof typeof SONGS;
if (!(song in SONGS))
  throw new Error(
    `MUSIC_SONG=${song}: pick one of ${Object.keys(SONGS).join(", ")}`,
  );
/** MUSIC_FROM moves where it starts, in seconds of the song. */
const MUSIC = {
  theme: song,
  from: Number(process.env.MUSIC_FROM ?? SONGS[song]),
  // A longer Reel asks for more (make-showcase.py: MUSIC_SECONDS=40).
  seconds: Number(process.env.MUSIC_SECONDS ?? 28),
};

test("skins reel music", async ({ page }) => {
  // The visual harness answers every song with 2 s of silence
  // (tests/visual/song-stand-in.ts, 20 Dec): the Reel needs the recording
  // itself, so its URL is answered here with the file the game ships.
  await page.route(/\/music\/[a-z-]+\.m4a(\?(?!.*import).*)?$/, (route) => {
    const name = new URL(route.request().url()).pathname.split("/").pop()!;
    return route.fulfill({
      status: 200,
      contentType: "audio/mp4",
      body: readFileSync(path.join(ROOT, "apps/client/src/music", name)),
    });
  });
  await page.goto("/");
  const wav: string = await page.evaluate(
    async ({ root, theme, from, seconds }) => {
      const src = (f: string) => `/@fs${root}/apps/client/src/${f}`;
      const { MUSIC_TRACKS } = await import(src("music-files.ts"));
      const rate = 48000;
      const ctx = new OfflineAudioContext(2, rate * seconds, rate);
      // The game's music bus (audio.ts): a gain into a -14 dB limiter.
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -14;
      limiter.knee.value = 6;
      limiter.ratio.value = 12;
      limiter.attack.value = 0.001;
      limiter.release.value = 0.2;
      limiter.connect(ctx.destination);
      const bus = ctx.createGain();
      bus.connect(limiter);
      const track = MUSIC_TRACKS[theme as keyof typeof MUSIC_TRACKS];
      const source = ctx.createBufferSource();
      source.buffer = await ctx.decodeAudioData(
        await (await fetch(track.url)).arrayBuffer(),
      );
      // At its level in the game (audio.ts plays it the same way).
      const level = ctx.createGain();
      level.gain.value = track.gain;
      source.connect(level).connect(bus);
      source.start(0, from);
      const buffer = await ctx.startRendering();
      // A silent render never goes under a Reel.
      let peak = 0;
      for (let c = 0; c < buffer.numberOfChannels; c++) {
        const lane = buffer.getChannelData(c);
        for (let i = 0; i < lane.length; i += 31)
          peak = Math.max(peak, Math.abs(lane[i]));
      }
      if (peak < 0.05)
        throw new Error(`the music rendered silent (peak ${peak})`);
      // 16-bit PCM WAV.
      const frames = buffer.length,
        channels = buffer.numberOfChannels;
      const out = new DataView(new ArrayBuffer(44 + frames * channels * 2));
      const text = (at: number, s: string) =>
        [...s].forEach((c, i) => out.setUint8(at + i, c.charCodeAt(0)));
      text(0, "RIFF");
      out.setUint32(4, 36 + frames * channels * 2, true);
      text(8, "WAVEfmt ");
      out.setUint32(16, 16, true);
      out.setUint16(20, 1, true);
      out.setUint16(22, channels, true);
      out.setUint32(24, rate, true);
      out.setUint32(28, rate * channels * 2, true);
      out.setUint16(32, channels * 2, true);
      out.setUint16(34, 16, true);
      text(36, "data");
      out.setUint32(40, frames * channels * 2, true);
      const lanes = [...Array(channels)].map((_, c) =>
        buffer.getChannelData(c),
      );
      for (let i = 0, at = 44; i < frames; i++)
        for (const lane of lanes) {
          const v = Math.max(-1, Math.min(1, lane[i]));
          out.setInt16(at, v < 0 ? v * 0x8000 : v * 0x7fff, true);
          at += 2;
        }
      let bin = "";
      const bytes = new Uint8Array(out.buffer);
      for (let i = 0; i < bytes.length; i += 0x8000)
        bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
      return btoa(bin);
    },
    { root: ROOT, ...MUSIC },
  );
  const file = path.join(ROOT, "instagram-clips/music.wav");
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, Buffer.from(wav, "base64"));
  expect(wav.length).toBeGreaterThan(1_000_000);
});
