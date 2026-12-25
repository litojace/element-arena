/**
 * Mixes a 2.0 Reel's sound (README.md here) from what sound.spec.ts
 * rendered: its song and its few hits (reels.ts), by ../hits-mix.ts. Writes
 * OUT/sound/<reel>.wav, which edit.ts levels, and lists what sounds when.
 */
import { mixHits } from "../hits-mix";
import { readWav, writeWav } from "../launch-reel/pcm";
import { FPS, OUT } from "./plan";
import type { Reel } from "./reels";
import { cutsOf, framesOf } from "./timing";

export function mix(name: string, reel: Reel) {
  const cuts = cutsOf(reel);
  const timed = reel.hits.map(({ shot, at, sounds, soft }) => ({
    at: (cuts.at(shot)!.start + at) / FPS,
    soft,
    sounds: Object.entries(sounds).map(([clip, db]) => ({
      sound: readWav(`${OUT}/sound/${clip}.wav`),
      db,
    })),
  }));
  reel.hits.forEach(({ what, sounds }, n) =>
    console.log(
      `  ${timed[n].at.toFixed(2)} s  ${what} (${Object.keys(sounds).join(" + ")})`,
    ),
  );
  const file = `${OUT}/sound/${name}.wav`;
  const song = readWav(`${OUT}/sound/${name}-song.wav`);
  writeWav(file, mixHits(song, timed, framesOf(cuts) / FPS));
  return file;
}
