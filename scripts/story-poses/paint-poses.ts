/**
 * A page that paints a comic's figures the way a comic does: the comic's own
 * rig game (comic-rig-game.ts), each pose held still, cut out of its canvas.
 * Needs the visual harness running:
 *   npx vite --config tests/visual/vite.config.ts
 */
import type { Page } from "playwright";
import type { PoseOrder } from "../../apps/client/src/story/comic/comic-actors";

export const HARNESS = process.env.HARNESS ?? "http://localhost:4179/";
/** The comic's modules as the harness of the checkout in `root` serves them. */
const storyIn = (root: string) => `/@fs${root}/apps/client/src/story/comic/`;

/** Painted poses, each a PNG with where its rig stands in it (px). */
export interface Painted {
  png: string;
  width: number;
  height: number;
  /** The rig's own point in the picture, and the picture's px a rig unit. */
  at: { x: number; y: number };
  zoom: number;
}

export async function paintPoses(
  page: Page,
  orders: readonly PoseOrder[],
  zoom = 4,
  root = process.cwd(),
): Promise<Painted[]> {
  return page.evaluate(
    async ([story, orders, zoom]) => {
      const [{ ComicRigGame }, { poseKey }] = await Promise.all([
        import(/* @vite-ignore */ `${story}comic-rig-game.ts`),
        import(/* @vite-ignore */ `${story}comic-actors.ts`),
      ]);
      const game = await ComicRigGame.boot(orders, zoom);
      const stills = await game.paintStills();
      const painted = orders.map((order) => {
        const { canvas, picture } = stills.get(poseKey(order));
        const own = canvas.width / (picture.right - picture.left);
        return {
          png: canvas.toDataURL() as string,
          width: canvas.width as number,
          height: canvas.height as number,
          at: { x: -picture.left * own, y: -picture.top * own },
          zoom: own,
        };
      });
      game.destroy();
      return painted;
    },
    [storyIn(root), orders as PoseOrder[], zoom] as const,
  );
}

/** A pose as a panel orders it, plain but for what is given. */
export const order = (
  who: PoseOrder["who"],
  pose: PoseOrder["pose"],
  facing: PoseOrder["facing"],
  more: Partial<PoseOrder> = {},
): PoseOrder => ({
  who,
  skin: null,
  pose,
  at: 1,
  facing,
  shell: false,
  ...more,
});
