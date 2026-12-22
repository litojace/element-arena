import { expect, test, type Page } from "@playwright/test";
import type { ComicRigGame as RigGame } from "../../apps/client/src/story/comic/comic-rig-game";
import type { ComicYou } from "../../apps/client/src/story/comic/comic-stage";
import { COMICS } from "../../apps/client/src/story/comic/comics";

// The comic's rig game (comic-rig-game.ts) on its own, with no comic open.
const SRC = new URL("../../apps/client/src/story/comic/", import.meta.url)
  .pathname;

/** The player's champion: the one whose art reaches furthest. */
const YOU: ComicYou = { champion: "halcyra", skin: null };

/** Load comic `id`'s cast into a rig game, left at `window.rigGame`. */
async function bootRigs(page: Page, id: string) {
  await page.goto("/");
  await page.evaluate(
    async ({ src, id, you }) => {
      const [{ COMICS }, { ordersOf }, { ComicRigGame }] = await Promise.all([
        import(/* @vite-ignore */ `/@fs${src}comics.ts`),
        import(/* @vite-ignore */ `/@fs${src}comic-stage.ts`),
        import(/* @vite-ignore */ `/@fs${src}comic-rig-game.ts`),
      ]);
      const comic = COMICS.find((c: { id: string }) => c.id === id);
      (window as unknown as { rigGame: RigGame }).rigGame =
        await ComicRigGame.boot(ordersOf(comic, you), 3);
    },
    { src: SRC, id, you: YOU },
  );
}

// Every pose of a comic is painted once, side by side, a cell each
// (paintStills), and a figure's size in its panel comes from what its cell
// holds. Art that spills over its cell lands in the next one, and that
// figure is drawn small (chapter 7: the Twins' feet halved Coilemur). So no
// picture may reach its cell's edge: neither the one that spills nor the one
// it lands on.
for (const { id } of COMICS)
  test(`every figure of ${id} fits its cell`, async ({ page }) => {
    await bootRigs(page, id);
    const reaching = await page.evaluate(async (src) => {
      const { roomOf } = await import(
        /* @vite-ignore */ `/@fs${src}cast/index.ts`
      );
      const { rigGame } = window as unknown as { rigGame: RigGame };
      return [...rigGame.paintStills()]
        .filter(([key, { picture: box }]) => {
          // (A pose's key starts with who it is.)
          const room = roomOf({ who: key.split("|")[0] });
          return (
            box.left <= -room.left ||
            box.right >= room.right ||
            box.top <= -room.top ||
            box.bottom >= room.bottom
          );
        })
        .map(([key, { picture: box }]) => `${key} ${JSON.stringify(box)}`);
    }, SRC);
    expect(reaching).toEqual([]);
  });
