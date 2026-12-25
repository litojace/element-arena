import { expect, type Page } from "@playwright/test";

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
 * whose luminance differs from the court's by 30 or more (`seen`), the share
 * whose colour does (`apart`: APART or more in RGB, so gold on lavender of
 * the same lightness counts), and the luminance contrast of its mean colour
 * against the court's.
 */
const APART = 60;
async function fighterContrast(page: Page) {
  return page.evaluate(async (APART) => {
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
        seen = 0,
        apart = 0;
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
          const by = [0, 1, 2].map((k) => all[i + k] - bare[i + k]);
          if (Math.hypot(...by) >= APART) apart++;
          for (let k = 0; k < 3; k++) {
            mf[k] += all[i + k];
            mb[k] += bare[i + k];
          }
        }
      return {
        id: r.id as string,
        n,
        seen: n ? seen / n : 0,
        apart: n ? apart / n : 0,
        fighter: mf.map((v) => (n ? v / n : 0)),
        court: mb.map((v) => (n ? v / n : 0)),
      };
    });
  }, APART);
}

/** One idle sway, there and back (FighterRig.render: sin(now / 430)), ms. */
const IDLE_CYCLE = 2 * Math.PI * 430;
/** Readings taken over one sway. */
const READINGS = 6;
const mean = (values: number[]) =>
  values.reduce((sum, v) => sum + v, 0) / values.length;
const lum = ([r, g, b]: number[]) => 0.3 * r + 0.59 * g + 0.11 * b;

/**
 * Every fighter in view, its reading averaged over one whole idle sway: one
 * pose alone moves the share that stands out by up to 0.03 either way.
 * The poses are picked on the fighters' own clock (`feelClock`), so a slow
 * runner reads the same ones. `poses` keeps each reading, for the log.
 */
export async function readFighters(page: Page) {
  type Reading = Awaited<ReturnType<typeof fighterContrast>>[number];
  const readings = new Map<string, Reading[]>();
  const clock = () =>
    (window as any).__spireGame.scene.getScene("arena").feelClock as number;
  const start = await page.evaluate(clock);
  for (let i = 0; i < READINGS; i++) {
    await page.waitForFunction(
      (at) =>
        (window as any).__spireGame.scene.getScene("arena").feelClock >= at,
      start + (i * IDLE_CYCLE) / READINGS,
    );
    for (const f of await fighterContrast(page))
      if (f.n > 60) readings.set(f.id, [...(readings.get(f.id) ?? []), f]);
  }
  return [...readings].map(([id, all]) => {
    const color = (of: "fighter" | "court") =>
      [0, 1, 2].map((k) => mean(all.map((f) => f[of][k])));
    const fighter = color("fighter"),
      court = color("court");
    return {
      id: id.slice(0, 10),
      n: Math.round(mean(all.map((f) => f.n))),
      seen: +mean(all.map((f) => f.seen)).toFixed(3),
      apart: +mean(all.map((f) => f.apart)).toFixed(3),
      poses: all.map((f) => +f.seen.toFixed(3)),
      contrast: +contrast(fighter, court).toFixed(2),
      fighterLum: Math.round(lum(fighter)),
      courtLum: Math.round(lum(court)),
    };
  });
}

/** The share of the hero that stands out, once it is `character` instead. */
export async function readHeroAs(page: Page, character: string) {
  await page.evaluate((character) => {
    const w = window as any;
    const hero = w.__spireArena.heroes()[0];
    Object.assign(hero, { character, hp: hero.maxHp ?? hero.hp });
    w.__spireStep(0);
  }, character);
  // Its rig is rebuilt for the new champion: read it once it shows.
  await page.waitForFunction((character) => {
    const rig = (window as any).__spireGame.scene
      .getScene("arena")
      .rigs.get("me");
    return rig?.character === character && rig.root.visible;
  }, character);
  const hero = (await readFighters(page)).find((f) => f.id === "me");
  expect(hero, `the hero as ${character} is in view`).toBeDefined();
  return hero!.seen;
}

/**
 * The Echoes among `fighters` stand out from the court: each one by at least
 * `each`, and all of them together. A zone whose Echoes wear a wash
 * (spireEchoTint) asks more of each, so a wash gone faint fails here.
 */
export function expectEchoesRead(
  fighters: Awaited<ReturnType<typeof readFighters>>,
  each = 0.58,
) {
  const echoes = fighters.filter((f) => f.id.startsWith("echo"));
  expect(echoes.length).toBeGreaterThanOrEqual(1);
  for (const f of echoes) expect(f.seen, f.id).toBeGreaterThan(each);
  expect(mean(echoes.map((f) => f.seen))).toBeGreaterThan(0.6);
}
