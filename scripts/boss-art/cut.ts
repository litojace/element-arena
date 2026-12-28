/**
 * The redesigned bosses cut out of the game, a picture a rig part, for the
 * pictures painted from them: the raid splash (scripts/boss-art/paint_splash.py)
 * and the library's boss avatars (scripts/avatar-art/paint.py).
 *
 *   npx vite --config tests/visual/vite.config.ts --port 4291 --strictPort
 *   npx tsx scripts/boss-art/cut.ts <folder> [<pose> ...]
 *
 * Writes <folder>/<pose>/<NN>-<part>.png, back to front, all one size. The
 * poses are POSES (poses.ts). The lights a part gives off are left out: each
 * painter sets its own.
 */
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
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

await withPage({ width: 200, height: 200 }, async (page) => {
  for (const name of names) {
    // A fresh page a pose: each part starts a game of its own.
    await openBlank(page);
    const parts = await page.evaluate(
      async ({ order, from }) => {
        const { cutBoss } = (await import(
          /* @vite-ignore */ from
        )) as typeof import("../boss-redesign/page/cut-boss");
        return cutBoss(order);
      },
      {
        order: POSES[name],
        from: `/@fs${new URL("../boss-redesign/page/cut-boss.ts", import.meta.url).pathname}`,
      },
    );
    const own = path.join(folder, name),
      solid = parts.filter((p) => !p.glows);
    rmSync(own, { recursive: true, force: true });
    mkdirSync(own, { recursive: true });
    solid.forEach(({ part, url }, i) =>
      writeFileSync(
        path.join(own, `${String(i).padStart(2, "0")}-${part}.png`),
        Buffer.from(url.split(",")[1], "base64"),
      ),
    );
    console.log(own, solid.map((p) => p.part).join(" "));
  }
});
