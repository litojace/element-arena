/**
 * What the model must fit, read from the game's own code: the court's size,
 * its solid blocks and sand bands, the strips round it, and the sun.
 *
 *   npx tsx scripts/court-blender/plan.mts sandstorm-canyon > <work>/plan.json
 *
 * Vite loads the game's modules, since the client finds its pictures by
 * `import.meta.glob`.
 */
import { createServer } from "vite";

const id = process.argv[2];
const vite = await createServer({
  configFile: false,
  logLevel: "error",
  appType: "custom",
  server: { middlewareMode: true, hmr: false, ws: false },
  optimizeDeps: { noDiscovery: true },
});
try {
  const shared = await vite.ssrLoadModule("/packages/shared/src/index.ts");
  const { WORLD_ART } = await vite.ssrLoadModule(
    "/packages/shared/src/world-art.ts",
  );
  const courts = await vite.ssrLoadModule("/apps/client/src/arena-courts.ts");
  const arena = shared.ARENAS[id];
  if (!arena) throw new Error(`court-blender/plan: no court "${id}"`);
  const { width, height } = shared.RULES;
  const plan = {
    court: id,
    width,
    height,
    ground: WORLD_ART.groundY,
    sun: WORLD_ART.sun,
    blocks: arena.obstacles,
    bands: arena.hazards
      .filter((h: { kind: string }) => h.kind === "wind")
      .map((h: { rect: object; push: { x: number } }) => ({
        ...h.rect,
        dir: Math.sign(h.push.x),
      })),
    pad: courts.BLOCK_PAD,
    stands: courts.STANDS,
    beyond: courts.COURT_BEYOND,
    apron: courts.COURT_APRON,
    surround: courts.SURROUND_RECT,
  };
  process.stdout.write(JSON.stringify(plan));
} finally {
  await vite.close();
}
