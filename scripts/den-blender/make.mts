// Make a modeled den's pictures: the room modeled and lit in Blender, then
// painted over (docs/lobby-dens.md, "Dens modeled in Blender").
//
//   PYTHON=<venv>/bin/python npx tsx scripts/den-blender/make.mts club
//
// `PICTURES=wall,floor` makes some alone, to look at: only the whole set
// counts as made from today's scripts. The Python is the trails'
// (scripts/trail-blender/make.mts). About 25 minutes on 4 cores. Then paint
// the den again (scripts/den-paint): its markup and its thumbnail.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { HASHES, MODELED, PAINTED_DIR, madeWith, modelHash } from "./inputs";

const den = process.argv[2] ?? "";
if (!MODELED.includes(den))
  throw new Error(
    `den-blender: no modeled den "${den}": it has ${MODELED.join(", ")}`,
  );
const only = process.env.PICTURES ?? "";
const work = process.env.WORK ?? `${tmpdir()}/den-blender-${den}`;
const hash = modelHash(den);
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
python("render.py", work, den);
python("paint_den.py", work, den, PAINTED_DIR + den);
// A script edited while it ran is not what these pictures show.
if (modelHash(den) !== hash)
  throw new Error("den-blender: its scripts changed while they ran");
if (!only)
  writeFileSync(
    HASHES,
    JSON.stringify(
      { ...(existsSync(HASHES) ? madeWith() : {}), [den]: hash },
      null,
      2,
    ) + "\n",
  );
