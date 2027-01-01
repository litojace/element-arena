/*
 * Writes what Blender needs of the Plaza (plaza-layout.ts).
 *
 *   npx tsx scripts/plaza-blender/layout.mts <work folder>
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { layout } from "./plaza-layout";

const work = process.argv[2];
if (!work) throw new Error("layout.mts: say which work folder to write to");
mkdirSync(work, { recursive: true });
writeFileSync(join(work, "layout.json"), JSON.stringify(layout));
