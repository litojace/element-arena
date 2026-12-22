// One labeled clip per champion, today's beside the new one, cut around the
// fighter from the game's own frames (filmed.ts).
//   npx tsx scripts/champion-redesign/clips.ts <outDir> <filmDir> <champion>
import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CHAMPIONS, FPS, framePath, MOMENTS, VERSIONS } from "./filmed";
import { saveSheet } from "./sheet";

const [, , out, films, champion] = process.argv;
const id = champion as keyof typeof CHAMPIONS;
/** The cut, in the film's pixels, round the middle where the fighter stands. */
const CUT = { w: 368, h: 322 };
const SIDE = { w: 640, h: 560 };
const LABEL = 56;

const work = mkdtempSync(join(tmpdir(), "clips-"));
const labels = MOMENTS.map((_, i) => join(work, `${i}.png`));
await Promise.all(
  MOMENTS.map(({ label }, i) =>
    saveSheet(
      labels[i],
      `${VERSIONS.map(([, version]) => `<b>${CHAMPIONS[id]}: ${version} · ${label}</b>`).join("")}`,
      `body{background:#141414;color:#f6edd8}main{width:${SIDE.w * 2}px;height:${LABEL}px;padding:0;display:flex}b{width:${SIDE.w}px;padding:14px 18px;font-size:22px}`,
    ),
  ),
);
const cut = `crop=${CUT.w}:${CUT.h}:(iw-${CUT.w})/2:(ih-${CUT.h})/2-40,scale=${SIDE.w}:${SIDE.h}:flags=lanczos`;
const shown = MOMENTS.map(({ at }, i) => {
  const until = MOMENTS[i + 1]?.at ?? 99;
  return `[v${i}][${i + 2}:v]overlay=0:0:enable='gte(t,${at})*lt(t,${until})'[v${i + 1}]`;
});
execFileSync("ffmpeg", [
  ...["-y", "-loglevel", "error"],
  ...VERSIONS.flatMap(([version]) => [
    ...["-framerate", String(FPS)],
    ...["-i", framePath(films, version, id, "%04d.png")],
  ]),
  ...labels.flatMap((label) => ["-i", label]),
  "-filter_complex",
  [
    `[0:v]${cut}[a]`,
    `[1:v]${cut}[b]`,
    `[a][b]hstack,pad=iw:ih+${LABEL}:0:${LABEL}[v0]`,
    ...shown,
  ].join(";"),
  ...["-map", `[v${MOMENTS.length}]`],
  ...["-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20"],
  ...["-movflags", "+faststart", join(out, `clip-${id}.mp4`)],
]);
