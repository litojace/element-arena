/**
 * Cuts the sideways Reel (README.md here) from draw.ts's pictures and
 * mix.ts's sound, twice, and stops if one came out wrong:
 *
 *   npx tsx scripts/instagram/landscape-reel/edit.ts <take>
 *
 * OUT/<take>-reel.mp4: 1080 x 1920, the opening and then the wide picture on
 * its side. OUT/<take>-wide.mp4: the same match 1920 x 1080, no opening.
 */
import { levelled } from "../level";
import { probe, run } from "../reel-page";
import { matchLog } from "./match-log";
import { mix } from "./mix";
import { FPS, OUT, UPRIGHT, WIDE } from "./plan";
import { DISSOLVE, framesOf, startsOf } from "./timing";
import { OPENING_FRAMES } from "./turn";

const take = process.argv[2];
const log = matchLog(take);
const total = framesOf(log);
const wav = mix(take, log);
const sound = levelled(wav, total / FPS);

/** Lays the wide picture in the upright file as plan.ts LAID says. */
const LAY = "transpose=clock,";
const same = `fps=${FPS},setsar=1,settb=1/${FPS},format=yuv444p`;

function cut(name: string, size: typeof UPRIGHT | typeof WIDE) {
  const upright = size === UPRIGHT;
  const lay = upright ? LAY : "";
  const starts = startsOf(log);
  /** `next` comes in over `now`, from its frame on. */
  const dissolve = (now: string, next: string, at: number, out: string) =>
    `[${now}][${next}]xfade=transition=fade:duration=${DISSOLVE / FPS}:offset=${at / FPS}${out}`;
  const chain = [
    ...(upright
      ? [
          `[0:v]${same}[open]`,
          `[1:v]trim=start_frame=${OPENING_FRAMES},setpts=PTS-STARTPTS,${lay}${same}[rest]`,
          `[open][rest]concat=n=2:v=1:a=0,settb=1/${FPS}[match]`,
        ]
      : [`[1:v]${same}[match]`]),
    `[2:v]${lay}${same}[winner]`,
    `[3:v]${lay}${same}[card]`,
    dissolve("match", "winner", starts.winner, "[won]"),
    dissolve("won", "card", starts.end, ",format=yuv420p[v]"),
  ];
  const video = `${OUT}/${name}.mp4`;
  const films = ["opening", "wide", "winner", "end"].flatMap((what) => [
    "-i",
    `${OUT}/raw/${take}-${what}.mp4`,
  ]);
  // prettier-ignore
  run("ffmpeg", [
    "-v", "error", "-xerror", "-y", ...films, "-i", wav,
    "-filter_complex", chain.join(";"), "-map", "[v]", "-map", "4:a", "-af", sound,
    "-c:a", "aac", "-b:a", "256k", "-ar", "48000",
    "-frames:v", String(total), "-r", String(FPS),
    "-c:v", "libx264", "-profile:v", "high", "-level:v", "4.1", "-preset", "medium", "-crf", "17", "-maxrate", "16M", "-bufsize", "16M",
    "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", video,
  ]);
  const out = probe(video);
  const v = out.streams.find((s) => s.codec_type === "video");
  if (
    v?.width !== size.width ||
    v.height !== size.height ||
    v.pix_fmt !== "yuv420p" ||
    v.r_frame_rate !== `${FPS}/1` ||
    Math.abs(Number(out.format.duration) - total / FPS) > 0.1
  )
    throw new Error(`edit: ${video} came out wrong: ${JSON.stringify(out)}`);
  console.log(`${video}: ${(total / FPS).toFixed(2)} s`);
}

cut(`${take}-reel`, UPRIGHT);
cut(`${take}-wide`, WIDE);
