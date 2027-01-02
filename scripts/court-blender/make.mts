// Make the pictures of a duel court, a raid arena or a Spire zone (models.ts):
// its layout as numbers, each part modeled and lit in Blender, painted over,
// and cut into the pictures the game draws (docs/modeled-courts.md).
//
//   PYTHON=<venv>/bin/python npx tsx scripts/court-blender/make.mts sandstorm-canyon
//   PYTHON=<venv>/bin/python npx tsx scripts/court-blender/make.mts raid-lagoon --grey
//
// --grey makes them of plain grey solids, into <work>/pictures: the whole way
// from a layout to pictures, before there is a model.
//
// The Python needs `bpy numpy scipy pillow opencv-python-headless` (Python
// 3.13, the one bpy 5.3 is built for). A part the work folder (WORK, or one in
// the temporary folder) already holds a render of, from the same models, is
// only painted again: seconds.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import {
  HASHES,
  PAINTED_DIR,
  cloudHash,
  isModeled,
  madeWith,
  modelHash,
  renderHash,
} from "./inputs";
import { greyOf, modelOf, partsOf } from "./models";

const [id, how] = process.argv.slice(2);
const grey = how === "--grey";
if (!id || (how && !grey))
  throw new Error(`make.mts <model> [--grey]: not "${process.argv.slice(2)}"`);
const model = grey ? greyOf(modelOf(id)) : modelOf(id);
if (!grey && !isModeled(id))
  throw new Error(`make.mts: no scripts/court-blender folder for "${id}"`);
const work =
  process.env.WORK ?? `${tmpdir()}/court-blender-${id}${grey ? "-grey" : ""}`;
const pictures = grey ? `${work}/pictures/` : PAINTED_DIR;
const hash = modelHash(model);

const python = (script: string, ...args: string[]) =>
  execFileSync(
    process.env.PYTHON ?? "python3",
    [fileURLToPath(new URL(script, import.meta.url)), ...args],
    { stdio: "inherit" },
  );

mkdirSync(work, { recursive: true });
writeFileSync(`${work}/layout.json`, JSON.stringify(model.layout));
const models = renderHash(model);
const clouds = grey ? undefined : cloudHash(model);

/** Renders what `name`'s note says was not yet made from these scripts. */
function rendered(
  name: string,
  made: string,
  now: () => string,
  run: () => void,
) {
  const note = `${work}/${name}-models.txt`;
  if (existsSync(note) && readFileSync(note, "utf8") === made) return;
  run();
  // A model edited while it rendered is not what this render shows.
  if (now() === made) writeFileSync(note, made);
}

for (const [part, scale] of partsOf(model.layout)) {
  rendered(
    part,
    `${models} ${scale}`,
    () => `${renderHash(model)} ${scale}`,
    () => python("render.py", work, "--part", part, "--scale", String(scale)),
  );
  // The surround's render writes its meta anew, so the clouds follow it.
  if (part === "around" && clouds)
    rendered(
      "clouds",
      `${models} ${clouds}`,
      () => `${renderHash(model)} ${cloudHash(model)}`,
      () => python("sky_clouds.py", work),
    );
  python("paint_court.py", work, part);
}
python(model.layout.cut ?? "cut.py", work, pictures, id);
if (model.layout.sides) python("sides.py", work, pictures, id);
if (model.layout.strips) python("raid_strips.py", work, pictures, id);

if (modelHash(model) !== hash)
  throw new Error(`make.mts: ${id}'s scripts changed while they ran`);
if (!grey)
  writeFileSync(
    HASHES,
    JSON.stringify({ ...madeWith(), [id]: hash }, null, 2) + "\n",
  );
console.log(`${id}: done, in ${pictures}`);
