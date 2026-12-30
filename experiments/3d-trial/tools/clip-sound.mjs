// The sound of the clip: what the page itself plays during the story, each sound at its moment.
//   node tools/clip-sound.mjs <out.wav>
import { writeFile } from "node:fs/promises";
import { LONG, openFilm, play } from "./film.mjs";

const RATE = 44100;
const { page, close } = await openFilm((long) => {
  /** The page's own sound code, writing to a recording whose clock is the story's. */
  window.AudioContext = class extends OfflineAudioContext {
    constructor() {
      super(1, Math.round(long * 44100), 44100);
      window.recording = this;
    }
    get currentTime() {
      return window.filmTime ?? 0;
    }
    get state() {
      return "running";
    }
  };
});
await page.keyboard.press("Shift"); // the page is silent until it is touched
await page.waitForFunction("window.recording", null, { timeout: 5000 });
await page.waitForTimeout(1500); // its sheet of sounds is decoded
await page.evaluate(() => window.reseed());
await play(page, 0, LONG);
const samples = await page.evaluate(async () => {
  const heard = (await window.recording.startRendering()).getChannelData(0),
    loudest = heard.reduce((most, v) => Math.max(most, Math.abs(v)), 1),
    whole = new Int16Array(heard.length);
  for (let i = 0; i < heard.length; i++) whole[i] = (heard[i] / loudest) * 32767;
  let text = "";
  const raw = new Uint8Array(whole.buffer);
  for (let i = 0; i < raw.length; i += 8192) text += String.fromCharCode(...raw.subarray(i, i + 8192));
  return btoa(text);
});
await close();

const data = Buffer.from(samples, "base64"),
  head = Buffer.alloc(44);
head.write("RIFF", 0), head.writeUInt32LE(36 + data.length, 4), head.write("WAVEfmt ", 8), head.writeUInt32LE(16, 16);
head.writeUInt16LE(1, 20), head.writeUInt16LE(1, 22), head.writeUInt32LE(RATE, 24), head.writeUInt32LE(RATE * 2, 28);
head.writeUInt16LE(2, 32), head.writeUInt16LE(16, 34), head.write("data", 36), head.writeUInt32LE(data.length, 40);
await writeFile(process.argv[2], Buffer.concat([head, data]));
