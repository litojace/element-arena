// Writes how high every modeled block stands into
// apps/client/src/battle/block-heights.json, which effects sort by
// (battle/cover-order.ts). Run it after a court's cover changes:
//
//   PYTHON=<venv>/bin/python npx tsx scripts/block-heights/measure.mts [court …]
//
// The Python is the one scripts/court-blender/make.mts needs. About half a
// minute for all of them.
import { execFile } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { format } from "prettier";
import type { Cover } from "../../apps/client/src/battle/cover-order";
import { isModeled } from "../court-blender/inputs";
import { MODEL_IDS, modelOf } from "../court-blender/models";

const run = promisify(execFile);
const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));
const OUT = here("../../apps/client/src/battle/block-heights.json");
/** Blenders at work side by side. */
const AT_ONCE = 3;

const asked = process.argv.slice(2);
const ids = (asked.length ? asked : MODEL_IDS).filter(isModeled);
const work = mkdtempSync(`${tmpdir()}/block-heights-`);
/** By model, each block's footprint and how high it stands. */
const heights: Record<string, Cover[]> = JSON.parse(readFileSync(OUT, "utf8"));

async function measure(id: string) {
  const layout = `${work}/${id}-layout.json`,
    found = `${work}/${id}.json`,
    model = modelOf(id);
  writeFileSync(layout, JSON.stringify(model.layout));
  await run(process.env.PYTHON ?? "python3", [
    here("measure.py"),
    layout,
    found,
  ]);
  const tops: number[] = JSON.parse(readFileSync(found, "utf8"));
  if (tops.length !== model.layout.cover.length)
    throw new Error(
      `${id}: ${tops.length} pieces for ${model.layout.cover.length} blocks`,
    );
  if (tops.length)
    heights[id] = model.layout.cover.map(({ x, y, w, h }, i) => ({
      ...{ x, y, w, h },
      high: tops[i]!,
    }));
  else delete heights[id];
  console.log(`${id}: ${tops.join(" ") || "no blocks"}`);
}

const waiting = [...ids];
await Promise.all(
  Array.from({ length: AT_ONCE }, async () => {
    for (let id = waiting.shift(); id; id = waiting.shift()) await measure(id);
  }),
);
const sorted = Object.fromEntries(
  Object.entries(heights).sort(([a], [b]) => (a < b ? -1 : 1)),
);
writeFileSync(OUT, await format(JSON.stringify(sorted), { parser: "json" }));
