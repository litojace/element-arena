// One labeled clip of a champion, today above and new below, from the front,
// the side and the back, on the game's own rig: entrance, idle, walk, attack,
// ultimate, victory.
//   npx tsx scripts/champion-redesign/motion-clip.ts <outDir> <champion>...
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import type { FilmLook, FilmStep } from "../../tests/visual/harness/rig-film";
import { withHarness, withRigPage } from "./harness";
import { saveSheet } from "./sheet";

const [, , out, ...ids] = process.argv as [
  string,
  string,
  string,
  ...CharacterId[],
];
const FPS = 30;
/** As long as in a match (input/controls.ts, castDuration). */
const CAST_MS = { basic: 220, ultimate: 650 };
const STEPS: (FilmStep & { label: string })[] = [
  { label: "Entrance", move: "wave", seconds: 3 },
  { label: "Idle", move: "idle", seconds: 1.6 },
  { label: "Walk", move: "walk", seconds: 2 },
  { label: "Attack", move: "basic", seconds: 0.9, castMs: CAST_MS.basic },
  { label: "Attack", move: "basic", seconds: 0.9, castMs: CAST_MS.basic },
  { label: "Ultimate", move: "skill3", seconds: 1.6, castMs: CAST_MS.ultimate },
  { label: "Victory", move: "victory", seconds: 3.2 },
];
const FRAMES = Math.round(
  STEPS.reduce((sum, { seconds }) => sum + seconds, 0) * FPS,
);
const LOOK: FilmLook = {
  cell: { width: 400, height: 460 },
  scale: 3.9,
  background: "#a9bacb",
  ground: 0x7f90a1,
};
const LABEL = 48;
const CASTS = [
  { name: "Today", cast: null },
  { name: "New", cast: "polished" },
] as const;

/** Films one version of the champion into numbered PNGs. */
const film = (
  dir: string,
  index: number,
  cast: (typeof CASTS)[number]["cast"],
  id: CharacterId,
) =>
  withRigPage(cast, async (page) => {
    await page.evaluate(
      async ([id, steps, look]) => {
        const m = await import("/rig-film.ts" as string);
        const film = m.rigFilm(id, ["down", "left", "up"], steps, look);
        (window as any).__film = film;
        await film.loaded;
      },
      [id, STEPS, LOOK] as const,
    );
    for (let f = 0; f < FRAMES; f++) {
      const url = await page.evaluate(
        (fps) => (window as any).__film.next(fps) as string,
        FPS,
      );
      writeFileSync(
        join(dir, `${index}-${String(f).padStart(4, "0")}.png`),
        Buffer.from(url.slice(url.indexOf(",") + 1), "base64"),
      );
    }
  });
/** The strip of words above each version: whose it is, and what it does. */
const label = (file: string, id: CharacterId, version: string, move: string) =>
  saveSheet(
    file,
    `<b>${CHARACTERS[id].name}: ${version}</b><i>${move}</i>`,
    `main{width:${LOOK.cell.width * 3}px;height:${LABEL}px;padding:0 18px;display:flex;justify-content:space-between;align-items:center;background:#141414;color:#f6edd8;font-size:24px}i{font-style:normal}`,
  );

await withHarness(async () => {
  for (const id of ids) {
    const dir = mkdtempSync(join(tmpdir(), "motion-clip-"));
    await Promise.all(CASTS.map(({ cast }, i) => film(dir, i, cast, id)));
    const labels = CASTS.flatMap(({ name }, c) =>
      STEPS.map(({ label: move }, i) => ({
        file: join(dir, `label-${c}-${i}.png`),
        name,
        move,
        row: c,
        i,
      })),
    );
    for (const l of labels) await label(l.file, id, l.name, l.move);
    const row = LOOK.cell.height + LABEL;
    const start = (i: number) =>
      STEPS.slice(0, i).reduce((sum, { seconds }) => sum + seconds, 0);
    const words = labels.map(
      ({ row: r, i }, n) =>
        `[v${n}][${n + 2}:v]overlay=0:${r * row}:enable='gte(t,${start(i)})*lt(t,${i + 1 < STEPS.length ? start(i + 1) : 99})'[v${n + 1}]`,
    );
    execFileSync("ffmpeg", [
      ...["-y", "-loglevel", "error"],
      ...CASTS.flatMap((_, i) => [
        ...["-framerate", String(FPS)],
        ...["-i", join(dir, `${i}-%04d.png`)],
      ]),
      ...labels.flatMap(({ file }) => ["-i", file]),
      "-filter_complex",
      [
        `[0:v]pad=iw:ih+${LABEL}:0:${LABEL}[a]`,
        `[1:v]pad=iw:ih+${LABEL}:0:${LABEL}[b]`,
        `[a][b]vstack[v0]`,
        ...words,
      ].join(";"),
      ...["-map", `[v${labels.length}]`],
      ...["-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18"],
      ...["-movflags", "+faststart", join(out, `motion-${id}.mp4`)],
    ]);
    rmSync(dir, { recursive: true });
    console.log(id);
  }
});
