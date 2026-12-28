/**
 * Gives a renamed boss its new name wherever 2.0 shows it. Run it again
 * after main joins 2.0: main's new lines still bring the old name.
 *
 *   npx tsx scripts/rename-boss/apply.ts
 *   npx tsx apps/site/tools/gen-data.ts && npx prettier --write apps/site/index.html
 *   npx tsx apps/site/tools/site-i18n.ts
 *
 * What the server can send is not touched (boss-shown-names.ts says why).
 * tests/unit/boss-shown-names.test.ts fails while a shown line has the old
 * name.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { renamedSource } from "./rules";
import { ROOT, shownFiles } from "./shown-files";

for (const file of shownFiles()) {
  const path = join(ROOT, file);
  const was = readFileSync(path, "utf8");
  const now = renamedSource(was);
  if (now === was) continue;
  writeFileSync(path, now);
  console.log(`renamed in ${file}`);
}
