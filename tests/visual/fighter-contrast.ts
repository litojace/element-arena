import type { Page } from "@playwright/test";

/** Relative luminance (WCAG) of an sRGB colour, and the contrast of two. */
const relLum = ([r, g, b]: number[]) => {
  const f = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
export const contrast = (a: number[], b: number[]) => {
  const [hi, lo] = [relLum(a), relLum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
export const hex = (n: number) => [n >> 16, (n >> 8) & 255, n & 255];

/**
 * How the fighters stand out from the court (test-side read-back only).
 * With the scene paused, three frames: everything; the fighters hidden;
 * only the fighters over a magenta clear. The third gives each fighter's
 * exact pixels (no bias toward pixels that differ), the first two its
 * colour and the court's under it. Per fighter: the share of its pixels
 * whose luminance differs from the court's by 30 or more, and the
 * luminance contrast of its mean colour against the court's.
 */
export async function fighterContrast(page: Page) {
  return page.evaluate(async () => {
    const game = (window as any).__spireGame;
    const scene = game.scene.getScene("arena");
    const cam = scene.cameras.main;
    const rigs = [...scene.rigs.entries()]
      .map(([id, r]: [string, any]) => ({ id, root: r.root }))
      .filter((r: any) => r.root?.visible);
    const grab = () =>
      new Promise<Uint8ClampedArray>((done) =>
        game.renderer.snapshot((img: HTMLImageElement) => {
          const c = document.createElement("canvas");
          c.width = img.width;
          c.height = img.height;
          const ctx = c.getContext("2d")!;
          ctx.drawImage(img, 0, 0);
          done(ctx.getImageData(0, 0, c.width, c.height).data);
        }),
      );
    const frames = (n: number) =>
      new Promise<void>((done) => {
        const step = () => (n-- <= 0 ? done() : requestAnimationFrame(step));
        step();
      });
    scene.scene.pause();
    await frames(3);
    const all = await grab();
    for (const r of rigs) r.root.setVisible(false);
    await frames(3);
    const bare = await grab();
    const before = scene.children.list.map((o: any) => o.visible);
    const roots = new Set(rigs.map((r: any) => r.root));
    scene.children.list.forEach((o: any) => o.setVisible?.(roots.has(o)));
    for (const r of rigs) r.root.setVisible(true);
    const bg = cam.backgroundColor.color;
    cam.setBackgroundColor(0xff00ff);
    await frames(3);
    const only = await grab();
    cam.setBackgroundColor(bg);
    scene.children.list.forEach((o: any, i: number) =>
      o.setVisible?.(before[i]),
    );
    for (const r of rigs) r.root.setVisible(true);
    scene.scene.resume();
    const W = game.canvas.width,
      H = game.canvas.height,
      sx = W / scene.scale.width;
    const lum = (d: Uint8ClampedArray, i: number) =>
      0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2];
    return rigs.map((r: any) => {
      const b = r.root.getBounds();
      const x0 = Math.max(
          0,
          Math.floor((b.x - cam.worldView.x) * cam.zoom * sx),
        ),
        y0 = Math.max(0, Math.floor((b.y - cam.worldView.y) * cam.zoom * sx)),
        x1 = Math.min(
          W,
          Math.ceil((b.right - cam.worldView.x) * cam.zoom * sx),
        ),
        y1 = Math.min(
          H,
          Math.ceil((b.bottom - cam.worldView.y) * cam.zoom * sx),
        );
      let n = 0,
        seen = 0;
      const mf = [0, 0, 0],
        mb = [0, 0, 0];
      for (let y = y0; y < y1; y++)
        for (let x = x0; x < x1; x++) {
          const i = (y * W + x) * 4;
          // Fighter pixel: not the magenta clear in the fighters-only frame.
          if (
            Math.abs(only[i] - 255) < 40 &&
            only[i + 1] < 40 &&
            Math.abs(only[i + 2] - 255) < 40
          )
            continue;
          n++;
          if (Math.abs(lum(all, i) - lum(bare, i)) >= 30) seen++;
          for (let k = 0; k < 3; k++) {
            mf[k] += all[i + k];
            mb[k] += bare[i + k];
          }
        }
      return {
        id: r.id as string,
        n,
        seen: n ? seen / n : 0,
        fighter: mf.map((v) => (n ? v / n : 0)),
        court: mb.map((v) => (n ? v / n : 0)),
      };
    });
  });
}
