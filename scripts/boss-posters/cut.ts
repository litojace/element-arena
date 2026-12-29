/**
 * The bosses cut out of the game for their posters (docs/raid-boss-splash.md):
 * the battle's own rig in the poses of poses.ts, drawn large, never enlarged.
 *
 *   npx vite --config tests/visual/vite.config.ts --port 4291 --strictPort
 *   npx tsx scripts/boss-posters/cut.ts <folder> [<pose> ...]
 *
 * Writes <pose>.png, the boss, and <pose>-shines.png, white where it gives off
 * light. Cut again after a rig changes, then paint (paint.ts).
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { openBlank, withPage } from "../boss-redesign/browser";
import { POSES } from "./poses";

const [folder, ...asked] = process.argv.slice(2);
if (!folder) throw Error("Usage: cut.ts <folder> [<pose> ...]");
const names = asked.length ? asked : Object.keys(POSES),
  unknown = names.filter((name) => !POSES[name]);
if (unknown.length)
  throw Error(
    `cut.ts: no pose ${unknown.join(", ")} in POSES: ${Object.keys(POSES).join(", ")}`,
  );
mkdirSync(folder, { recursive: true });
await withPage({ width: 200, height: 200 }, async (page) => {
  for (const name of names) {
    // A fresh page a pose: each starts a game of its own.
    await openBlank(page);
    const cut = await page.evaluate(
      async ({ order, from }) => {
        const { cutWhole } = (await import(
          /* @vite-ignore */ from
        )) as typeof import("./page/cut-whole");
        return cutWhole(order);
      },
      {
        order: POSES[name],
        from: `/@fs${new URL("./page/cut-whole.ts", import.meta.url).pathname}`,
      },
    );
    for (const [end, url] of [
      ["", cut.boss],
      ["-shines", cut.shines],
    ])
      writeFileSync(
        path.join(folder, `${name}${end}.png`),
        Buffer.from(url.split(",")[1], "base64"),
      );
    console.log(name, cut.size.join(" x "));
  }
});
