/**
 * How much of an effect a block hides, and how much is drawn over the block,
 * in the match on the page at this moment (cover.spec.ts). The same moment is
 * drawn four times, with and without the block and with and without what
 * effects draw off the floor; what lies on the floor is left alone, since a
 * block rightly stands on it.
 */
import type { Page } from "@playwright/test";
import type { Rect } from "@arena/shared";

export interface Covered {
  /** Shares of the block's picture, 0 to 1. */
  hidden: number;
  over: number;
  /** The same of its lower half alone, which is its front and not its top. */
  front: number;
  /** The moment as the game shows it, and with the block taken away (PNG). */
  shown: string;
  bare: string;
}
/** Kept round the block, in world px. */
export const ROOM = { across: 170, up: 190, down: 110 };

/** Gets the probe into the page, once a match is on. */
export const installProbe = (page: Page) =>
  page.evaluate(
    async ({ room }) => {
      const w = window as any;
      const url = w
        .__loaded()
        .find((name: string) => /\/fx-engine\.ts(\?|$)/.test(name));
      if (!url) throw new Error("installProbe: fx-engine.ts was not loaded");
      const { fxFor } = await import(url);
      const pad = document.createElement("canvas"),
        pen = pad.getContext("2d", { willReadFrequently: true })!;
      w.__probe = (block: any, pictures: boolean) => {
        const game = w.__battle,
          scene = game.scene.scenes.find((s: any) => s.positions),
          fx = fxFor(scene),
          view = scene.cameras.main.worldView,
          unit = game.canvas.width / view.width,
          cut = {
            x: (block.x - room.across - view.x) * unit,
            y: (block.y - room.up - view.y) * unit,
            w: (block.w + room.across * 2) * unit,
            h: (block.h + room.up + room.down) * unit,
          };
        pad.width = Math.round(cut.w);
        pad.height = Math.round(cut.h);
        const own = new Set([...fx.layers, ...fx.pooled]);
        const effects = scene.children.list.filter(
          (o: any) =>
            o.visible &&
            o.depth >= 1 &&
            (own.has(o) || (o.type === "Graphics" && o.depth >= 3)),
        );
        // The one whose front edge this is (its depth), and lies over it.
        const blocks = scene.children.list.filter(
          (o: any) =>
            o.visible &&
            String(o.texture?.key).startsWith("court-block-") &&
            Math.abs(o.x + 14 - block.x) < 2 &&
            Math.abs(o.y + 14 - block.y) < 2,
        );
        if (!blocks.length)
          throw new Error(`probe: no block shown at ${block.x},${block.y}`);
        const draw = (withEffects: boolean, withBlock: boolean) => {
          for (const o of effects) o.visible = withEffects;
          for (const o of blocks) o.visible = withBlock;
          const r = game.renderer;
          r.preRender();
          game.scene.render(r);
          r.postRender();
          pen.clearRect(0, 0, pad.width, pad.height);
          pen.drawImage(game.canvas, -cut.x, -cut.y);
          return {
            px: pen.getImageData(0, 0, pad.width, pad.height).data,
            png: pictures ? pad.toDataURL("image/png") : "",
          };
        };
        const bareFloor = draw(false, false).px,
          blockOnly = draw(false, true).px,
          bare = draw(true, false),
          shown = draw(true, true);
        const apart = (a: any, b: any, i: number) =>
          Math.abs(a[i] - b[i]) +
          Math.abs(a[i + 1] - b[i + 1]) +
          Math.abs(a[i + 2] - b[i + 2]);
        let area = 0,
          hidden = 0,
          over = 0,
          low = 0,
          front = 0;
        const half = (room.up + block.h / 2) * unit;
        for (let i = 0; i < blockOnly.length; i += 4) {
          if (apart(blockOnly, bareFloor, i) < 12) continue;
          area++;
          const isLow = i / 4 / pad.width >= half;
          if (isLow) low++;
          const there = apart(bare.px, bareFloor, i) > 45,
            seen = apart(shown.px, blockOnly, i) > 30;
          if (seen && isLow) front++;
          if (seen) over++;
          else if (there) hidden++;
        }
        return {
          hidden: hidden / Math.max(1, area),
          over: over / Math.max(1, area),
          front: front / Math.max(1, low),
          shown: shown.png,
          bare: bare.png,
        };
      };
    },
    { room: ROOM },
  );

export const probe = (
  page: Page,
  block: Rect,
  pictures: boolean,
): Promise<Covered> =>
  page.evaluate(([b, p]) => (window as any).__probe(b, p), [
    block,
    pictures,
  ] as const);
