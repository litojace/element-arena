// How loud songs play in the game (docs/music.md, "Level in the game"):
// through the music bus at the default slider and its limiter (audio.ts),
// heard through a phone speaker's range, rendered offline in Chromium.
//
//   node scripts/music/measure-levels.mjs pvp=0.363 pvp-funk=0.346
//
// takes each song's name and its gain in MUSIC_TRACKS (music-files.ts), and
// prints its average and its loudest 50 ms, in dB. Measure a new song beside
// one already in the game, and fit its gain so their averages agree.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const MUSIC = fileURLToPath(
  new URL("../../apps/client/src/music/", import.meta.url),
);
/** Settings → Music as a new player has it: 50%, played as its square. */
const DEFAULT_LEVEL = 0.25;
const ORIGIN = "http://songs.test/";

const songs = process.argv.slice(2).map((arg) => {
  const [name, gain] = arg.split("=");
  if (!existsSync(`${MUSIC}${name}.m4a`) || !(Number(gain) > 0))
    throw new Error(
      `"${arg}": give a song in ${MUSIC} and its gain, pvp=0.363`,
    );
  return { name, gain: Number(gain) };
});
if (!songs.length) throw new Error("Which songs? For example pvp=0.363");

/** Playwright's Chromium has no AAC decoder: ffmpeg decodes, as WAV. */
const wav = (name) =>
  execFileSync(
    "ffmpeg",
    [
      "-v",
      "error",
      "-i",
      `${MUSIC}${name}.m4a`,
      "-ar",
      "32000",
      "-f",
      "wav",
      "-",
    ],
    { maxBuffer: 1e8 },
  );

// PW_CHROMIUM: the browser of the cloud containers (CLAUDE.md, "Running tests").
const browser = await chromium.launch({
  executablePath: process.env.PW_CHROMIUM,
});
const page = await browser.newPage();
await page.route(`${ORIGIN}**`, (route) => {
  const name = new URL(route.request().url()).pathname.slice(1);
  return name
    ? route.fulfill({ body: wav(name), contentType: "audio/wav" })
    : route.fulfill({ body: "<!doctype html>", contentType: "text/html" });
});
await page.goto(ORIGIN);
for (const { name, gain } of songs) {
  const { average, loudest } = await page.evaluate(measure, {
    name,
    level: gain * DEFAULT_LEVEL,
  });
  console.log(
    `${name}: average ${average.toFixed(1)} dB, loudest 50 ms ${loudest.toFixed(1)} dB (gain ${gain})`,
  );
}
await browser.close();

/** Runs in the page. */
async function measure({ name, level }) {
  const RATE = 48000;
  const bytes = await (await fetch(`/${name}`)).arrayBuffer();
  const song = await new OfflineAudioContext(2, 1, 32000).decodeAudioData(
    bytes,
  );
  const ctx = new OfflineAudioContext(2, Math.ceil(RATE * song.duration), RATE);
  const source = ctx.createBufferSource();
  source.buffer = song;
  const bus = ctx.createGain();
  bus.gain.value = level;
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -14;
  limiter.knee.value = 6;
  limiter.ratio.value = 12;
  limiter.attack.value = 0.001;
  limiter.release.value = 0.2;
  let out = source.connect(bus).connect(limiter);
  for (const [type, frequency] of [
    ["highpass", 300],
    ["highpass", 300],
    ["lowpass", 9000],
    ["lowpass", 9000],
  ]) {
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = frequency;
    out = out.connect(filter);
  }
  out.connect(ctx.destination);
  source.start(0);
  const heard = await ctx.startRendering();
  const [left, right] = [heard.getChannelData(0), heard.getChannelData(1)];
  const power = (i) => (left[i] ** 2 + right[i] ** 2) / 2;
  const db = (p) => 10 * Math.log10(p);
  const window = RATE * 0.05;
  let total = 0,
    recent = 0,
    loudest = 0;
  for (let i = 0; i < left.length; i++) {
    total += power(i);
    recent += power(i);
    if (i >= window) recent -= power(i - window);
    // The limiter settles in its first second.
    if (i > RATE) loudest = Math.max(loudest, recent / window);
  }
  return { average: db(total / left.length), loudest: db(loudest) };
}
