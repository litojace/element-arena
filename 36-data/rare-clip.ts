// The clip of what was never heard: each cut in its order, old then new or new alone.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { drawCaptions } from "./captions";
const F = "/tmp/claude-0/s/942005895929/scratchpad/film", OUT = process.argv[2], W = "/tmp/claude-0/s/942005895929/scratchpad/rareclip";
// dump, scene, has an old sound of its own, number and name
const LIST: [string, string, boolean, string][] = [
  ["hits", "miss", true, "1. Your shot misses: ink in your eyes"],
  ["hits", "ambush", true, "2. Ambush: you hit from hiding"],
  ["hits", "ex", true, "3. Your EX is ready to go"],
  ["cragmuff", "down-mate", false, "4. A teammate goes down"],
  ["cragmuff", "ring", false, "5. The floor starts to close in"],
  ["twins", "falls", false, "6. Storm Twins: Crackle falls"],
  ["twins", "up", false, "7. Storm Twins: Crackle gets up"],
  ["cragmuff", "charge", true, "8. Cragmuff charges, then turns back"],
  ["inkpurr", "snuff#0", true, "9. Inkpurr's lantern: long warning"],
  ["inkpurr", "snuff#1", true, "9. In its last chapter: short warning"],
  ["prismell", "links", false, "10. Prismell's light, 1 to 6"],
  ["snoozaku", "dream", true, "11. Snoozaku's dream steps, 1 to 6"],
];
rmSync(W, { recursive: true, force: true }); mkdirSync(W, { recursive: true });
const cuts = LIST.flatMap(([d, id, old, title]) => {
  const [name, n = "0"] = id.split("#");
  const s = JSON.parse(readFileSync(`${F}/rare-${d}.json`, "utf8")).skills.filter((x: any) => x.id === name)[Number(n)];
  const one = { d, title, from: s.from as number, to: s.to as number };
  return [...(old ? [{ ...one, wav: "today", label: "TODAY", colour: "#f6ead0" }] : []), { ...one, wav: "new", label: "NEW", colour: "#ffc629" }];
});
// 9: long old, short old, long new, short new, so the pair is heard together.
const nine = cuts.filter((c) => c.title.startsWith("9.")), at = cuts.indexOf(nine[0]);
cuts.splice(at, nine.length, ...["today", "new"].flatMap((v) => nine.filter((c) => c.wav === v)));
const [width, height] = execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", `${F}/rare-hits/phone-30fps.mp4`], { encoding: "utf8" }).trim().split(",").map(Number);
const captions = await drawCaptions(cuts, { width, height }, W);
let t = 0; const table: object[] = [];
cuts.forEach((c, i) => {
  const len = c.to - c.from;
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", `${F}/rare-${c.d}/phone-30fps.mp4`, "-ss", `${c.from}`, "-t", `${len}`, "-i", `${F}/rare-${c.d}/${c.wav}.wav`, "-i", captions[i],
    "-filter_complex", `[0:v]trim=start_frame=${Math.round(c.from * 30)}:end_frame=${Math.round(c.to * 30)},setpts=N/30/TB[f];[f][2:v]overlay=0:0:eof_action=repeat,fps=30[v];[1:a]afade=t=in:d=0.03,afade=t=out:st=${len - 0.12}:d=0.12,asetpts=PTS-STARTPTS[a]`,
    "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-c:a", "pcm_s16le", `${W}/${i}.mov`], { stdio: "inherit" });
  table.push({ at: +t.toFixed(3), len: +len.toFixed(3), ...c }); t += len;
});
writeFileSync(`${W}/list.txt`, cuts.map((_, i) => `file '${W}/${i}.mov'`).join("\n"));
writeFileSync(`${W}/table.json`, JSON.stringify(table));
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", `${W}/list.txt`, "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", OUT], { stdio: "inherit" });
console.log("seconds", t.toFixed(1), "cuts", cuts.length);
