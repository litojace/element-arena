/**
 * Mixes the launch Reel's sound (README.md here) from what sound.spec.ts
 * rendered: the song from start to end, never cut, and each version's few
 * hits (hits.ts), the song a little lower under each heavy one. Writes
 * OUT/sound-<version>.wav, which edit.ts levels, and lists what sounds when.
 */
import { VERSIONS, type ClipName, type Hit, type Version } from "./hits";
import { FPS, OUT } from "./plan";
import {
  RATE,
  fromDb,
  levelOf,
  loudest,
  readWav,
  writeWav,
  type Sound,
} from "./pcm";
import { offBeat } from "./song";
import { TOTAL, reelFrame } from "./timing";

/** The song under a hit: how much lower (dB), for how long, and how it moves (s). */
const DUCK = { db: -3, hold: 0.3, down: 0.03, up: 0.2 };
/** A hit's loudest moment is measured over this long (s), its peak over less. */
const LOUD = 0.1;
const PEAK = 0.02;

const clip = (name: ClipName) => readWav(`${OUT}/clips/${name}.wav`);

/** The song's gain at `t`: down before each hit, back up after it. */
export function duckAt(t: number, hits: number[]) {
  const depth = hits.map((at) => {
    if (t < at) return Math.max(0, 1 - (at - t) / DUCK.down);
    return Math.max(0, 1 - Math.max(0, t - at - DUCK.hold) / DUCK.up);
  });
  return fromDb(DUCK.db * Math.max(0, ...depth));
}

function add(mix: Sound, sound: Sound, from: number, gain: number) {
  const start = Math.round(from * RATE) * 2;
  for (let i = Math.max(0, -start); i < sound.length; i++)
    if (start + i < mix.length) mix[start + i] += sound[i] * gain;
}

export function mix(version: Version) {
  const hits: Hit[] = VERSIONS[version];
  const times = hits.map((h) => reelFrame(h.shot, h.at) / FPS);
  const song = readWav(`${OUT}/song.wav`);
  const heavy = times.filter((_, n) => !hits[n].soft);
  const out = song.map((v, i) => v * duckAt(Math.floor(i / 2) / RATE, heavy));
  hits.forEach((hit, n) => {
    const at = times[n];
    // The song's level round the hit; at the start, the band's, not the intro's.
    const against = levelOf(song, Math.max(at, 0), Math.min(at + 2, TOTAL - 2));
    for (const [name, db] of Object.entries(hit.sounds)) {
      const sound = clip(name as ClipName);
      add(
        out,
        sound,
        at - loudest(sound, PEAK).at,
        (against * fromDb(db)) / loudest(sound, LOUD).level,
      );
    }
    const off = offBeat(at * FPS);
    console.log(
      `  ${version} ${at.toFixed(2)} s  ${hit.what} (${Object.keys(hit.sounds).join(" + ")}), ${Math.abs((off / FPS) * 1000).toFixed(0)} ms ${off < 0 ? "before" : "after"} a beat`,
    );
  });
  const file = `${OUT}/sound-${version}.wav`;
  writeWav(file, out);
  return file;
}
