// The new cast's moves in one clip, every champion at once on the game's own
// rig, from one side: to compare how they carry the same moves.
//   npx tsx scripts/champion-redesign/cast-clip.ts <out.mp4> <side> <champion>...
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import type { FilmLook, FilmStep } from "../../tests/visual/harness/rig-film";
import { FPS, filmRig } from "./film-rig";
import { withHarness } from "./harness";
import { saveSheet } from "./sheet";

const [, , out, side, ...ids] = process.argv as [
  string,
  string,
  string,
  "down" | "left" | "up",
  ...CharacterId[],
];
/** As long as in a match (input/controls.ts, castDuration). */
const STEPS: FilmStep[] = [
  { move: "wave", seconds: 2.8 },
  { move: "basic", seconds: 0.8, castMs: 220 },
  { move: "basic", seconds: 0.8, castMs: 220 },
  { move: "skill3", seconds: 1.4, castMs: 650 },
  { move: "victory", seconds: 3.4 },
];
const LOOK: FilmLook = {
  // Room above for the highest jump.
  cell: { width: 300, height: 400 },
  scale: 2.9,
  background: "#a9bacb",
  ground: 0x7f90a1,
};
const COLUMNS = 4;
const AT_ONCE = 3;

await withHarness(async () => {
  const dir = mkdtempSync(join(tmpdir(), "cast-clip-"));
  for (let i = 0; i < ids.length; i += AT_ONCE)
    await Promise.all(
      ids
        .slice(i, i + AT_ONCE)
        .map((id) =>
          filmRig(join(dir, id), "polished", id, [side], STEPS, LOOK),
        ),
    );
  for (const id of ids)
    await saveSheet(
      join(dir, `name-${id}.png`),
      `<b>${CHARACTERS[id].name}</b>`,
      "main{width:auto;display:inline-block;padding:2px 10px;background:#141414;color:#f6edd8;font-size:20px}",
    );
  const { width, height } = LOOK.cell;
  const place = ids.map(
    (_, i) => `${(i % COLUMNS) * width}_${Math.floor(i / COLUMNS) * height}`,
  );
  execFileSync("ffmpeg", [
    ...["-y", "-loglevel", "error"],
    ...ids.flatMap((id) => [
      ...["-framerate", String(FPS)],
      ...["-i", join(dir, `${id}-%04d.png`)],
    ]),
    ...ids.flatMap((id) => ["-i", join(dir, `name-${id}.png`)]),
    "-filter_complex",
    [
      ...ids.map((_, i) => `[${i}:v][${i + ids.length}:v]overlay=8:8[c${i}]`),
      `${ids.map((_, i) => `[c${i}]`).join("")}xstack=inputs=${ids.length}:layout=${place.join("|")}:fill=0xa9bacb[v]`,
    ].join(";"),
    ...["-map", "[v]", "-c:v", "libx264", "-pix_fmt", "yuv420p"],
    ...["-crf", "18", "-movflags", "+faststart", out],
  ]);
  rmSync(dir, { recursive: true });
});
