/**
 * Joins the parts a film was made in (record.spec.ts, draw.ts, PART=k/n) into
 * one, without encoding again, and stops if a frame is missing (README.md here).
 *
 *   npx tsx scripts/instagram/landscape-reel/join.ts <take> [wide]
 */
import { existsSync, writeFileSync } from "node:fs";
import path from "node:path";
import { run } from "../reel-page";
import { matchLog } from "./match-log";
import { OUT } from "./plan";

const [take, what] = process.argv.slice(2);
const film = `${OUT}/raw/${take}${what ? `-${what}` : ""}`;
const parts: string[] = [];
while (existsSync(`${film}-${parts.length + 1}.mp4`))
  parts.push(`${film}-${parts.length + 1}.mp4`);
const list = `${film}.txt`;
writeFileSync(list, parts.map((p) => `file '${path.resolve(p)}'\n`).join(""));
// prettier-ignore
run("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", list, "-c", "copy", `${film}.mp4`]);
// prettier-ignore
const has = Number(run("ffprobe", ["-v", "error", "-count_packets", "-select_streams", "v", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", `${film}.mp4`]));
const wants = matchLog(take).frames.length;
if (has !== wants)
  throw new Error(`join: ${film}.mp4 has ${has} frames, not ${wants}`);
console.log(`${film}.mp4: ${parts.length} parts, ${has} frames`);
