/**
 * The sideways Reel's sound (README.md here), from what sound.spec.ts
 * rendered: the song, a little lower under each knockout, and the fight's own
 * sounds under their pictures. Writes OUT/sound/<take>.wav.
 */
import { mixHits } from "../hits-mix";
import { loudest, readWav, writeWav } from "../launch-reel/pcm";
import { part } from "../reels-2-0/mix";
import type { MatchLog } from "./match-log";
import { FPS, OUT } from "./plan";
import { LEAD, fallsOf, framesOf } from "./timing";

/** The window hits-mix.ts finds a sound's loudest moment by (s). */
const PEAK = 0.02;

export function mix(take: string, log: MatchLog) {
  const read = (what: string) => readWav(`${OUT}/sound/${take}-${what}.wav`);
  const sound = part(read("fight"), LEAD, log.frames.length / FPS);
  const fight = {
    at: loudest(sound, PEAK).at,
    sounds: [{ sound, db: 0 }],
    soft: true,
  };
  const falls = fallsOf(log).map((f) => ({ at: f / FPS, sounds: [] }));
  const file = `${OUT}/sound/${take}.wav`;
  writeWav(file, mixHits(read("song"), [fight, ...falls], framesOf(log) / FPS));
  return file;
}
