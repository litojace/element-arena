/**
 * Mixes the launch Reel's sound (README.md here) from what sound.spec.ts
 * rendered: the song and each version's few hits (hits.ts), put together by
 * ../hits-mix.ts. Writes OUT/sound-<version>.wav, which edit.ts levels, and
 * lists what sounds when.
 */
import { mixHits } from "../hits-mix";
import { VERSIONS, type Hit, type Version } from "./hits";
import { FPS, OUT } from "./plan";
import { readWav, writeWav } from "./pcm";
import { offBeat } from "./song";
import { TOTAL, reelFrame } from "./timing";

export function mix(version: Version) {
  const hits: Hit[] = VERSIONS[version];
  const timed = hits.map(({ shot, at, sounds, soft }) => ({
    at: reelFrame(shot, at) / FPS,
    soft,
    sounds: Object.entries(sounds).map(([name, db]) => ({
      sound: readWav(`${OUT}/clips/${name}.wav`),
      db,
    })),
  }));
  hits.forEach((hit, n) => {
    const { at } = timed[n];
    const off = offBeat(at * FPS);
    console.log(
      `  ${version} ${at.toFixed(2)} s  ${hit.what} (${Object.keys(hit.sounds).join(" + ")}), ${Math.abs((off / FPS) * 1000).toFixed(0)} ms ${off < 0 ? "before" : "after"} a beat`,
    );
  });
  const file = `${OUT}/sound-${version}.wav`;
  writeWav(file, mixHits(readWav(`${OUT}/song.wav`), timed, TOTAL));
  return file;
}
