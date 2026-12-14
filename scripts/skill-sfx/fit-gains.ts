/**
 * Writes each champion's own sound's fitted gain (render.spec.ts's `fit`:
 * the gain that puts it at its slot's loudness) into its sheet in
 * apps/client/src/skill-sounds/, so loudness is set from measurement:
 *
 *   SFX=/tmp/skill-sfx npx tsx scripts/skill-sfx/fit-gains.ts voltkit pyranda
 *
 * A recipe must open with its gain (`"<id>": {` then `gain: <n>,`).
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const SFX = resolve(process.env.SFX ?? "skill-sfx");
const metrics: {
  rows: { version: string; champion: string; id: string; fit: number }[];
} = JSON.parse(readFileSync(join(SFX, "metrics.json"), "utf8"));

for (const champion of process.argv.slice(2)) {
  const file = join(ROOT, "apps/client/src/skill-sounds", `${champion}.ts`);
  let text = readFileSync(file, "utf8");
  for (const row of metrics.rows) {
    if (row.version !== "new" || row.champion !== champion) continue;
    const key = /^[a-z]+$/.test(row.id) ? row.id : `"${row.id}"`;
    const pattern = new RegExp(`(\\n  ${key}: \\{\\n    gain: )[0-9.]+`);
    if (!pattern.test(text))
      throw new Error(`${file}: no "gain:" opening the recipe of ${row.id}`);
    text = text.replace(pattern, `$1${row.fit}`);
  }
  writeFileSync(file, text);
  console.log(`${champion}: gains fitted`);
}
