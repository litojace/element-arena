/**
 * Measures the room every look of every champion takes through its entrance
 * and its victory (fighter.ts), and writes the table the Shop's camera reads
 * (apps/client/src/animation/fighter-boxes.data.ts). About two minutes:
 *
 *   node scripts/effect-spread/write-fighters.mjs
 *
 * Run it after changing a champion's or a skin's drawing, or a move;
 * tests/unit/fighter-measured.test.ts says when the table is behind. (Vite
 * loads the game's own rig, whose pictures Node alone can't.)
 */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { format } from "prettier";
import { createServer } from "vite";

const root = fileURLToPath(new URL("../..", import.meta.url)),
  file = `${root}apps/client/src/animation/fighter-boxes.data.ts`;
const vite = await createServer({
  configFile: false,
  root,
  appType: "custom",
  logLevel: "error",
  optimizeDeps: { noDiscovery: true },
  resolve: {
    alias: { "@arena/shared": `${root}packages/shared/src/index.ts` },
  },
  server: { middlewareMode: true, hmr: false, ws: false },
});
try {
  const { fighterTable } = await vite.ssrLoadModule(
    "/scripts/effect-spread/fighter.ts",
  );
  const table = `// Made by scripts/effect-spread/write-fighters.mjs. Don't edit: change the
// art or the move and measure again.
import type { FighterBoxes } from "./fighter-box";

export const FIGHTER_BOXES: FighterBoxes = JSON.parse(
  '${JSON.stringify(fighterTable())}',
);
`;
  writeFileSync(file, await format(table, { filepath: file }));
  console.log(`measured: ${file}`);
} finally {
  await vite.close();
}
