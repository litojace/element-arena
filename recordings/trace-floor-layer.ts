/**
 * Which file draws into the floor layer at depth .28 (fx.floorSolid), in a
 * recording of four raiders who cast without a pause. Counts Phaser drawing
 * commands by caller during one tick (a tick may draw more than one frame, so
 * the numbers rank the callers; they are not one frame's total).
 *
 * Copy it to scripts/boss-skills/ on claude/boss-skills-2-0, start the harness
 * (VISUAL_PORT=4294 npx vite --config tests/visual/vite.config.ts), then:
 *   gunzip -k asc-snooze-crowd.json.gz
 *   VISUAL_PORT=4294 npx tsx scripts/boss-skills/trace-floor-layer.ts <recording.json> [level=low] [frames=26,78,130]
 */
import { readFileSync } from "node:fs";
import { RaidPlayer, type Level } from "./raid-player";

const [file, level = "low", at = "26,78,130"] = process.argv.slice(2);
if (!file)
  throw Error("trace-floor-layer.ts <recording.json> [level] [frames]");
const recording = JSON.parse(readFileSync(file, "utf8")),
  frames = at.split(",").map(Number);

/** Notes who calls the layer's drawing methods, until `unwatch`. */
function watch() {
  const w = window as any,
    scene = w.__game.scene.getScene("arena");
  w.__by = {};
  w.__undo = [];
  const DRAWS = /^(fill|stroke|line|move|begin|close|arc|save|restore|slice)/;
  for (const layer of scene.children.list) {
    if (!layer.commandBuffer || Math.abs(layer.depth - 0.28) > 0.001) continue;
    const methods = Object.getPrototypeOf(layer);
    for (const name of Object.getOwnPropertyNames(methods)) {
      if (typeof layer[name] !== "function" || !DRAWS.test(name)) continue;
      const draw = methods[name];
      layer[name] = function (...args: unknown[]) {
        if (w.__inside) return draw.apply(this, args);
        w.__inside = true;
        const before = this.commandBuffer.length;
        try {
          return draw.apply(this, args);
        } finally {
          w.__inside = false;
          const callers = (new Error().stack ?? "")
            .split("\n")
            .map((line) => line.match(/at (\S+) .*\/([\w-]+\.ts)/))
            .filter((m) => m !== null)
            .map((m) => `${m[1]}@${m[2]}`);
          const key = callers.slice(0, 3).join(" < ");
          w.__by[key] = (w.__by[key] ?? 0) + this.commandBuffer.length - before;
        }
      };
      w.__undo.push(() => delete layer[name]);
    }
  }
}
function unwatch() {
  const w = window as any;
  for (const undo of w.__undo) undo();
  return Object.entries(w.__by as Record<string, number>)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 14);
}

await RaidPlayer.open(
  recording,
  level as Level,
  { width: 844, height: 390, scale: 1 },
  true,
  true,
  async (raid: any) => {
    await raid.settle(0);
    await raid.redraw(false);
    for (let f = 0; f <= Math.max(...frames); f++) {
      if (frames.includes(f)) await raid.page.evaluate(watch);
      await raid.step(f);
      if (frames.includes(f))
        console.log("frame", f, await raid.page.evaluate(unwatch));
    }
  },
);
