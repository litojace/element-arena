/**
 * The champions the library avatars show, cut out of the game: its own rig
 * (the story comic's still painter) in its resting pose, on nothing, at six
 * pixels an art unit. scripts/avatar-art/paint.py makes the avatars of them.
 *
 *   npx vite --config tests/visual/vite.config.ts --port 4291 --strictPort
 *   npx tsx scripts/avatar-art/cut.ts <folder> glacelle sunbara sunbara:happy cindrake:focus
 *
 * A champion's name alone wears its own face; ":<mood>" one of the rig's
 * moods (creature-design.ts), saved as <champion>-<mood>.png.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { PoseOrder } from "../../apps/client/src/story/comic/comic-actors";
import { HARNESS, withPage } from "../boss-redesign/browser";

/** Pixels per art unit: the comic's most. */
const ZOOM = 6;
/** Into the resting pose, in seconds: eyes open, between two blinks. */
const AT = 0.55;
/**
 * Rig parts that only drift round a champion: the avatar's painter sets its
 * own. Glacelle's "wings" part holds nothing but loose snowflakes.
 */
const DRIFTING: Record<string, readonly string[]> = { glacelle: ["wings"] };

const [folder, ...looks] = process.argv.slice(2);
if (!folder || !looks.length)
  throw new Error("Usage: cut.ts <folder> <champion>[:<mood>] ...");
mkdirSync(folder, { recursive: true });

const client = `/@fs${process.cwd()}/apps/client/src/`;
const orders = looks.map((look) => ({
  who: look.split(":")[0] as PoseOrder["who"],
  mood: look.split(":")[1] as PoseOrder["mood"],
  skin: null,
  pose: "idle",
  at: AT,
  facing: "down",
  shell: false,
})) satisfies PoseOrder[];

await withPage({ width: 844, height: 390 }, async (page) => {
  await page.goto(`${HARNESS}/`, { waitUntil: "load" });
  const pictures = await page.evaluate(
    async ({ client, orders, zoom, drifting }) => {
      const comic = `${client}story/comic/`;
      const { ComicRigGame } = await import(`${comic}comic-rig-game.ts`);
      const { poseKey } = await import(`${comic}comic-actors.ts`);
      const { FighterRig } = await import(`${client}animation/rig.ts`);
      const render = FighterRig.prototype.render;
      FighterRig.prototype.render = function (...args: unknown[]) {
        render.apply(this, args);
        for (const part of drifting[this.character] ?? [])
          this.images.get(part).setVisible(false);
      };
      const game = await ComicRigGame.boot(orders, zoom);
      const stills = game.paintStills();
      return orders.map((order) =>
        stills.get(poseKey(order)).canvas.toDataURL(),
      );
    },
    { client, orders, zoom: ZOOM, drifting: DRIFTING },
  );
  pictures.forEach((url: string, i: number) => {
    const file = path.join(folder, `${looks[i].replace(":", "-")}.png`);
    writeFileSync(file, Buffer.from(url.split(",")[1], "base64"));
    console.log(file);
  });
});
