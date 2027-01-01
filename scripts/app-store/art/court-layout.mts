/** Writes a court's layout (scripts/court-blender/models.ts) where walk_in.py reads it. */
import { writeFileSync } from "node:fs";
import { modelOf } from "../../court-blender/models";

const [id, work] = process.argv.slice(2);
if (!id || !work)
  throw new Error("usage: court-layout.mts <court id> <work folder>");
writeFileSync(`${work}/layout.json`, JSON.stringify(modelOf(id).layout));
