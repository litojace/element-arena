/**
 * The champions the library avatars show, cut out of the game: its own rig
 * (the story comic's still painter), held in the avatar's pose, a picture a
 * rig part at six pixels an art unit. scripts/avatar-art/paint.py lights the
 * parts one by one and makes the avatars of them.
 *
 *   npx vite --config tests/visual/vite.config.ts --port 4291 --strictPort
 *   npx tsx scripts/avatar-art/cut.ts <folder> [<avatar number> ...]
 *
 * Writes <folder>/<number>/<NN>-<part>.png, back to front, all one size.
 */
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { PoseOrder } from "../../apps/client/src/story/comic/comic-actors";
import { HARNESS, withPage } from "../boss-redesign/browser";

/** Pixels per art unit: the comic's most. */
const ZOOM = 6;
/** Into the resting pose, in seconds: eyes open, between two blinks. */
const RESTING = 0.55;
const AT_REST = {
  skin: null,
  pose: "idle",
  at: RESTING,
  facing: "down",
  shell: false,
} as const;

/** The pose each avatar holds, by its number. */
const POSES: Record<number, PoseOrder> = {
  10: { ...AT_REST, who: "pyranda", facing: "left" },
  29: { ...AT_REST, who: "tidefin", gaze: "up" },
  70: {
    ...AT_REST,
    who: "mossloth",
    mood: "surprised",
    faces: [{ mood: "surprised" }],
  },
  11: { ...AT_REST, who: "glacelle", facing: "left" },
  37: { ...AT_REST, who: "glacelle", pose: "victory", at: 0.3 },
  13: { ...AT_REST, who: "sunbara", facing: "left" },
  39: { ...AT_REST, who: "sunbara", pose: "victory", at: 0.9 },
  54: { ...AT_REST, who: "cindrake", mood: "focus" },
  65: { ...AT_REST, who: "sunbara" },
};
/**
 * Rig parts that only drift round a champion: the avatar's painter sets its
 * own. Glacelle's "wings" part holds nothing but loose snowflakes.
 */
const DRIFTING: Record<string, readonly string[]> = { glacelle: ["wings"] };

const [folder, ...asked] = process.argv.slice(2);
if (!folder) throw new Error("Usage: cut.ts <folder> [<avatar number> ...]");
const numbers = asked.length
  ? asked.map(Number)
  : Object.keys(POSES).map(Number);
for (const n of numbers)
  if (!POSES[n]) throw new Error(`cut.ts: no pose in POSES for avatar ${n}`);

const client = `/@fs${process.cwd()}/apps/client/src/`;

await withPage({ width: 844, height: 390 }, async (page) => {
  await page.goto(`${HARNESS}/`, { waitUntil: "load" });
  for (const n of numbers) {
    const layers = await page.evaluate(
      async ({ client, order, zoom, drifting }) => {
        const comic = `${client}story/comic/`;
        const { ComicRigGame } = await import(`${comic}comic-rig-game.ts`);
        const { FighterRig } = await import(`${client}animation/rig.ts`);
        const render = FighterRig.prototype.render;
        let parts: string[] = [];
        let only = "";
        FighterRig.prototype.render = function (...args: unknown[]) {
          render.apply(this, args);
          const byImage = new Map(
            [...this.images].map(([part, image]) => [image, part]),
          );
          parts = this.root.list
            .map((image: object) => byImage.get(image))
            .filter((part?: string) => part && !drifting.includes(part));
          for (const [part, image] of this.images)
            if (part !== only) image.setVisible(false);
          // The glows round it, which would show with every part.
          for (const glow of [this.halo, this.under, this.effects])
            glow.setVisible(false);
          this.castLight?.setVisible?.(false);
        };
        try {
          const game = await ComicRigGame.boot([order], zoom);
          const found: { part: string; painted: any }[] = [];
          // The first frame, of no part, names them all in drawing order.
          for (let i = -1; i < parts.length; i++) {
            only = parts[i] ?? "(none)";
            try {
              const [painted] = (await game.paintStills()).values();
              found.push({ part: only, painted });
            } catch (error) {
              // No part, or one this pose leaves empty (a side view's far ear).
              if (!String(error).includes("drew no figure")) throw error;
            }
          }
          const boxes = found.map((f) => f.painted.picture);
          const left = Math.min(...boxes.map((b) => b.left));
          const top = Math.min(...boxes.map((b) => b.top));
          const right = Math.max(...boxes.map((b) => b.right));
          const bottom = Math.max(...boxes.map((b) => b.bottom));
          return found.map(({ part, painted }) => {
            const canvas = document.createElement("canvas");
            canvas.width = Math.ceil((right - left) * zoom);
            canvas.height = Math.ceil((bottom - top) * zoom);
            canvas
              .getContext("2d")!
              .drawImage(
                painted.canvas,
                (painted.picture.left - left) * zoom,
                (painted.picture.top - top) * zoom,
              );
            return { part, url: canvas.toDataURL() };
          });
        } finally {
          FighterRig.prototype.render = render;
        }
      },
      {
        client,
        order: POSES[n],
        zoom: ZOOM,
        drifting: DRIFTING[POSES[n].who] ?? [],
      },
    );
    const own = path.join(folder, String(n));
    rmSync(own, { recursive: true, force: true });
    mkdirSync(own, { recursive: true });
    layers.forEach(({ part, url }, i) =>
      writeFileSync(
        path.join(own, `${String(i).padStart(2, "0")}-${part}.png`),
        Buffer.from(url.split(",")[1], "base64"),
      ),
    );
    console.log(own, layers.map((l) => l.part).join(" "));
  }
});
