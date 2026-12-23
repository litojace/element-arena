// The three ways four champions may rest their arms (arm-trial.ts in plush/),
// one above the other on the game's own rig: a clip, and its frames as strips.
//   npx tsx scripts/champion-redesign/arm-trial.ts <outDir> <down|left|up> [skin collection]
// CHAMPIONS=coilemur,pangrove films those instead, without A if it has none of theirs.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { trialCast } from "../../apps/client/src/champion-redesign/plush/arm-trial";
import type { FilmLook, FilmStep } from "../../tests/visual/harness/rig-film";
import { FPS, filmRig } from "./film-rig";
import { withHarness } from "./harness";
import { saveSheet } from "./sheet";

const [, , out, side, collection] = process.argv as [
  string,
  string,
  string,
  "down" | "left" | "up",
  string | undefined,
];
const IDS = (process.env.CHAMPIONS ?? "voltkit,cindrake,terradon,lumoth").split(
  ",",
) as CharacterId[];
const inA = trialCast("down");
const VERSIONS = [
  { cast: "polished", name: "2.0 now" },
  ...(IDS.every((id) => inA[id])
    ? [{ cast: "arms-down", name: "A: arms down" } as const]
    : []),
  { cast: "arms-own", name: "B: its own pose" },
  // ONE=1: does a hanging arm serve as the raised one too?
  ...(process.env.ONE
    ? [{ cast: "arms-down-one", name: "A, one drawing" } as const]
    : []),
] as const;
/** Casts last as long as in a match (input/controls.ts, castDuration). */
const STEPS: (FilmStep & { label: string })[] = [
  { label: "idle", move: "idle", seconds: 1.5 },
  { label: "walk", move: "walk", seconds: 1.8 },
  { label: "basic", move: "basic", seconds: 0.8, castMs: 220 },
  { label: "skill 1", move: "skill0", seconds: 0.9, castMs: 400 },
  { label: "skill 3", move: "skill2", seconds: 0.9, castMs: 400 },
  { label: "ultimate", move: "skill3", seconds: 1.3, castMs: 650 },
  { label: "hurt", move: "hurt", seconds: 0.6, castMs: 250 },
  { label: "greeting", move: "wave", seconds: 2.4 },
  { label: "victory", move: "victory", seconds: 2.6 },
];
/** The strip's frames, in seconds of the clip. */
const TIMES = [
  0.7, 1.7, 1.95, 2.2, 3.38, 3.48, 4.25, 4.4, 5.15, 5.3, 6.1, 6.35, 7.4, 8.6,
  9.2, 10.6, 11.4,
];
const CELL = { width: 200, height: 250 };
const label = (file: string, text: string) =>
  saveSheet(
    file,
    `<b>${text}</b>`,
    "main{width:auto;display:inline-block;padding:2px 10px;background:#141414;color:#f6edd8;font-size:17px}",
  );
const ffmpeg = (...args: string[]) =>
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...args]);
const nameOf = (t: number) => {
  let from = 0;
  return STEPS.find(({ seconds }) => (from += seconds) > t)!.label;
};

await withHarness(async () => {
  const dir = mkdtempSync(join(tmpdir(), "arm-trial-"));
  const cells = VERSIONS.flatMap(({ cast }) => IDS.map((id) => ({ cast, id })));
  const file = (cast: string, id: string) => join(dir, `${cast}-${id}`);
  for (const { cast } of VERSIONS)
    await Promise.all(
      IDS.map((id) => {
        const look: FilmLook = {
          cell: CELL,
          scale: 1.9,
          background: "#a9bacb",
          ground: 0x7f90a1,
          ...(collection && { skin: `${id}-${collection}` }),
        };
        return filmRig(file(cast, id), cast, id, [side], STEPS, look);
      }),
    );
  for (const { cast, name } of VERSIONS)
    await label(join(dir, `${cast}.png`), name);
  const stem = [process.env.CHAMPIONS && "more", side, collection]
    .filter(Boolean)
    .join("-");
  const at = (i: number) =>
    `${(i % IDS.length) * CELL.width}_${Math.floor(i / IDS.length) * CELL.height}`;
  ffmpeg(
    ...cells.flatMap(({ cast, id }) => [
      ...["-framerate", String(FPS), "-i", `${file(cast, id)}-%04d.png`],
    ]),
    ...VERSIONS.flatMap(({ cast }) => ["-i", join(dir, `${cast}.png`)]),
    "-filter_complex",
    `${cells.map((_, i) => `[${i}:v]`).join("")}xstack=inputs=${cells.length}:layout=${cells.map((_, i) => at(i)).join("|")}[g];` +
      VERSIONS.map(
        (_, i) =>
          `[${i ? `o${i - 1}` : "g"}][${cells.length + i}:v]overlay=6:${i * CELL.height + 6}[o${i}]`,
      ).join(";"),
    ...["-map", `[o${VERSIONS.length - 1}]`, "-pix_fmt", "yuv420p"],
    ...["-crf", "18", join(out, `arms-${stem}.mp4`)],
  );
  const frame = (cast: string, id: string, t: number) =>
    `<img src="data:image/png;base64,${readFileSync(`${file(cast, id)}-${String(Math.round(t * FPS)).padStart(4, "0")}.png`).toString("base64")}">`;
  for (const id of IDS)
    await saveSheet(
      join(out, `strip-${stem}-${id}.png`),
      `<h2>${CHARACTERS[id].name}${collection ? `, ${collection}` : ""}: ${side}</h2><div class="row"><b></b>${TIMES.map((t) => `<em>${nameOf(t)}</em>`).join("")}</div>${VERSIONS.map(({ cast, name }) => `<div class="row"><b>${name}</b>${TIMES.map((t) => frame(cast, id, t)).join("")}</div>`).join("")}`,
      "main{width:max-content}.row{display:flex;align-items:center}.row b{width:90px}em{width:140px;font-style:normal;text-align:center}img{width:140px;display:block}",
    );
  rmSync(dir, { recursive: true });
});
