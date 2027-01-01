// Make the welcome deck's pictures: the ship modeled and lit in Blender, then
// painted over (docs/welcome-deck.md).
//
//   PYTHON=<venv>/bin/python npx tsx scripts/welcome-blender/make.mts
//
// `PICTURES=wheel,chest` makes some alone, to look at: only the whole set
// counts as made from today's scripts. The Python is the trails'
// (scripts/trail-blender/make.mts). About 10 minutes on 4 cores.
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { inputsHash, PAINTED_DIR } from "./inputs";
import { deckLayout } from "./layout";

const only = process.env.PICTURES ?? "";
const work = process.env.WORK ?? `${tmpdir()}/welcome-blender`;
const hash = inputsHash();
const python = (script: string, ...args: string[]) =>
  execFileSync(
    process.env.PYTHON ?? "python3",
    [
      fileURLToPath(new URL(script, import.meta.url)),
      ...args,
      ...(only ? ["--only", only] : []),
    ],
    { stdio: "inherit" },
  );

mkdirSync(work, { recursive: true });
// An earlier run's renders would be painted again as if they were this one's.
for (const file of readdirSync(work).filter((f) => f.startsWith("deck-")))
  rmSync(`${work}/${file}`);
writeFileSync(`${work}/layout.json`, JSON.stringify(deckLayout(), null, 2));
python("render.py", work);
python("paint_deck.py", work, PAINTED_DIR);
// A script edited while it ran is not what these pictures show.
if (inputsHash() !== hash)
  throw new Error("welcome-blender: its scripts changed while they ran");
if (!only)
  writeFileSync(
    `${PAINTED_DIR}inputs.json`,
    JSON.stringify({ inputs: hash }, null, 2) + "\n",
  );
