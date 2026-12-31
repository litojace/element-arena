/**
 * A Reel's sound brought to Instagram's usual level and ended cleanly, as an
 * ffmpeg filter chain (launch-reel/edit.ts, reels-2-0/edit.ts).
 */
import { run } from "./reel-page";

/** The fade out at the end (s), the loudness, and the peaks' ceiling (dBTP). */
const SOUND = { fade: 2, lufs: -14, peak: -1.5 };

/** The loudness of `wav` after `chain`, in LUFS. */
export function loudness(wav: string, chain = "anull") {
  // prettier-ignore
  const log = run("sh", ["-c", `ffmpeg -hide_banner -nostats -i ${wav} -af "${chain},ebur128=framelog=quiet" -f null - 2>&1`]);
  const found = [...log.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].at(-1);
  if (!found) throw new Error(`level: no loudness from ffmpeg:\n${log}`);
  return Number(found[1]);
}

/** The highest true peak of `file`'s sound (dBFS). */
export function truePeak(file: string) {
  // prettier-ignore
  const log = run("sh", ["-c", `ffmpeg -hide_banner -nostats -i ${file} -vn -af ebur128=peak=true:framelog=quiet -f null - 2>&1`]);
  const found = [...log.matchAll(/Peak:\s+(-?[\d.]+) dBFS/g)].at(-1);
  if (!found) throw new Error(`level: no peak from ffmpeg:\n${log}`);
  return Number(found[1]);
}

/**
 * One gain for the whole Reel of `total` seconds, peaks kept under the
 * ceiling, and the fade out. The limiter takes a little loudness back, so the
 * gain is set in steps. `peak` is lower for a sound whose peaks grow in AAC.
 */
export function levelled(wav: string, total: number, peak = SOUND.peak) {
  const fade = `afade=t=in:d=0.02,afade=t=out:st=${(total - SOUND.fade).toFixed(3)}:d=${SOUND.fade}`;
  const ceiling = (10 ** ((peak - 0.5) / 20)).toFixed(4);
  const at = (gain: number) =>
    `volume=${gain.toFixed(2)}dB,aresample=192000,alimiter=limit=${ceiling}:attack=2:release=80:level=false,aresample=48000,${fade}`;
  let gain = 0;
  for (let i = 0; i < 3; i++) gain += SOUND.lufs - loudness(wav, at(gain));
  return at(gain);
}
