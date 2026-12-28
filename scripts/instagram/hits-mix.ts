/**
 * A Reel's sound from a song and a few of the game's sounds over it
 * (launch-reel/mix.ts, reels-2-0/mix.ts): the song from start to end, never
 * cut, a little lower under each heavy hit, each sound's loudest moment on
 * its frame and set against the song's own level there.
 */
import { RATE, fromDb, levelOf, loudest, type Sound } from "./launch-reel/pcm";

/** The song under a hit: how much lower (dB), for how long, and how it moves (s). */
const DUCK = { db: -3, hold: 0.3, down: 0.03, up: 0.2 };
/** A hit's loudest moment is measured over this long (s), its peak over less. */
const LOUD = 0.1;
const PEAK = 0.02;

export type TimedHit = {
  /** Seconds into the Reel. */
  at: number;
  /** Each sound in it, its loudest moment against the song's level (dB). */
  sounds: { sound: Sound; db: number }[];
  /** Small enough that the song stays as it is under it. */
  soft?: boolean;
};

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

/** `song`, as long as the Reel's `total` seconds, with `hits` over it. */
export function mixHits(song: Sound, hits: TimedHit[], total: number): Sound {
  const heavy = hits.filter((h) => !h.soft).map((h) => h.at);
  const out = song.map((v, i) => v * duckAt(Math.floor(i / 2) / RATE, heavy));
  for (const { at, sounds } of hits) {
    // The song's level round the hit; at the start, the band's, not the intro's.
    const against = levelOf(song, Math.max(at, 0), Math.min(at + 2, total - 2));
    for (const { sound, db } of sounds) {
      const { level } = loudest(sound, LOUD);
      if (!level)
        throw new Error(
          `mixHits: the sound at ${at.toFixed(2)} s is silent all through, so it has no level to set`,
        );
      add(
        out,
        sound,
        at - loudest(sound, PEAK).at,
        (against * fromDb(db)) / level,
      );
    }
  }
  return out;
}
