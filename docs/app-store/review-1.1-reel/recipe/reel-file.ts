/**
 * A Reel's finished file, the same for every Reel cut here: its sound's
 * level and fades, and the check that the file is what Instagram takes.
 */
import { COVER } from "../tiktok/safe-zone";
import { probe, run } from "./reel-page";

const FPS = 30;
/** Instagram's usual loudness, peaks kept clear, and the fade out (s). */
const SOUND = { fade: 2, lufs: -14, peak: -1.5 };

/** The loudness of `wav` after `chain`, in LUFS. */
function loudness(wav: string, chain: string) {
  // prettier-ignore
  const log = run("sh", ["-c", `ffmpeg -hide_banner -nostats -i ${wav} -af "${chain},ebur128=framelog=quiet" -f null - 2>&1`]);
  const found = [...log.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].at(-1);
  if (!found)
    throw new Error(`reel-file: no loudness of ${wav} from ffmpeg:\n${log}`);
  return Number(found[1]);
}

/**
 * One gain for the whole Reel (`total` seconds), peaks kept under the
 * ceiling, and the fade out. The limiter takes a little loudness back, so
 * the gain is set in steps.
 */
export function soundChain(wav: string, total: number, fadeOut = SOUND.fade) {
  const fade = `afade=t=in:d=0.02,afade=t=out:st=${(total - fadeOut).toFixed(3)}:d=${fadeOut}`;
  const ceiling = (10 ** ((SOUND.peak - 0.5) / 20)).toFixed(4);
  const at = (gain: number) =>
    `volume=${gain.toFixed(2)}dB,aresample=192000,alimiter=limit=${ceiling}:attack=2:release=80:level=false,aresample=48000,${fade}`;
  let gain = 0;
  for (let i = 0; i < 3; i++) gain += SOUND.lufs - loudness(wav, at(gain));
  return at(gain);
}

/** How every Reel here is encoded. */
// prettier-ignore
export const ENCODE = [
  "-c:v", "libx264", "-profile:v", "high", "-level:v", "4.1",
  "-preset", "slow", "-b:v", "6M", "-maxrate", "12M", "-bufsize", "12M",
  "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
];

/** The picture `film` with the sound `wav`, levelled, as `video`. */
export function addSound(
  film: string,
  wav: string,
  video: string,
  total: number,
  fadeOut?: number,
) {
  // prettier-ignore
  run("ffmpeg", [
    "-v", "error", "-xerror", "-y", "-i", film, "-i", wav,
    "-map", "0:v", "-map", "1:a", "-c:v", "copy",
    "-af", soundChain(wav, total, fadeOut),
    "-c:a", "aac", "-b:a", "256k", "-ar", "48000",
    "-movflags", "+faststart", video,
  ]);
}

/** Stops if the file is not a 1080 x 1920, 30 fps, H.264 and AAC Reel of `total` seconds. */
export function checkReel(video: string, total: number) {
  const out = probe(video);
  const v = out.streams.find((s) => s.codec_type === "video");
  const a = out.streams.find((s) => s.codec_type === "audio");
  const seconds = Number(out.format.duration);
  if (
    v?.codec_name !== "h264" ||
    v.width !== COVER.width ||
    v.height !== COVER.height ||
    v.pix_fmt !== "yuv420p" ||
    v.r_frame_rate !== `${FPS}/1` ||
    a?.codec_name !== "aac" ||
    Math.abs(seconds - total) > 0.1
  )
    throw new Error(
      `reel-file: ${video} came out wrong: ${JSON.stringify(out)}`,
    );
  console.log(
    `${video}: ${v.width} x ${v.height}, ${v.r_frame_rate} fps, ${seconds.toFixed(2)} s`,
  );
}
