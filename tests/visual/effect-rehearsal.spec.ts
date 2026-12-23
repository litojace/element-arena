import { expect, test, type Page } from "@playwright/test";
import {
  createRoom,
  exposeBattleGame,
  openHub,
  openPlayPanel,
} from "./helpers";

/** The Lobby, with a free-for-all of four about to load; the page's errors. */
async function briefing(page: Page) {
  await page.setViewportSize({ width: 844, height: 390 });
  await exposeBattleGame(page, "__battle");
  const errors = await openHub(page);
  await page.evaluate(() =>
    (window as any).__room("pvp", { mode: "ffa", phase: "briefing" }),
  );
  return errors;
}

/**
 * By the time "I'm ready" opens, every move of the match's champions has been
 * played once where nobody saw it (rehearsal/, docs/match-preload.md):
 * none of it is on the court, and nothing of it is heard, felt or kept.
 */
test("the match's effects are rehearsed behind the loading screen, and leave nothing on the court", async ({
  page,
}) => {
  const errors = await briefing(page);
  await page.evaluate(async (root) => {
    const w = window as any,
      { fxFor } = await import(`/@fs${root}/apps/client/src/fx-engine.ts`);
    // What each frame that rehearsed left behind it, as it ended: what the
    // battle's scene holds, its camera, the page, sounds and vibrations.
    w.__left = [];
    let noise = 0;
    const hear = (of: any, name: string) => {
      const real = of?.[name];
      if (real)
        of[name] = function (...args: unknown[]) {
          noise++;
          return real.apply(this, args);
        };
    };
    hear(window.AudioScheduledSourceNode?.prototype, "start");
    hear(window.AudioBufferSourceNode?.prototype, "start");
    hear(window.HTMLMediaElement?.prototype, "play");
    hear(Navigator.prototype, "vibrate");
    const holds = (scene: any) => {
      const fx = fxFor(scene);
      return {
        objects: scene.children.length,
        tweens: scene.tweens.getTweens().length,
        textures: Object.keys(scene.textures.list).length,
        particles: fx.particles.length,
        marks: fx.decals.length,
        pushed: scene.cameras.main.shakeEffect.isRunning ? 1 : 0,
        elements: document.getElementsByTagName("*").length,
        noise,
      };
    };
    const watch = setInterval(() => {
      const scene = w.__battle?.scene.getScene("arena"),
        rehearsal = scene?.rehearsal;
      if (!rehearsal || rehearsal.watched) return;
      clearInterval(watch);
      rehearsal.watched = true;
      const step = rehearsal.step;
      rehearsal.step = function (...frame: unknown[]) {
        const before: Record<string, number> = holds(scene);
        step.apply(this, frame);
        const after: Record<string, number> = holds(scene);
        w.__left.push(
          Object.keys(after).filter((what) => after[what] !== before[what]),
        );
      };
    }, 1);
  }, process.cwd());
  await openPlayPanel(page);
  await createRoom(page);
  const ready = page.locator("#instructions-ready");
  await expect
    .poll(
      async () => {
        await page.evaluate(() => (window as any).__push());
        return (await ready.count()) && (await ready.isEnabled());
      },
      { timeout: 80_000, intervals: [300] },
    )
    .toBe(true);
  const { frames, left, waiting } = await page.evaluate(() => {
    const w = window as any,
      { rehearsal } = w.__battle.scene.getScene("arena");
    return {
      frames: rehearsal.frames as number,
      left: w.__left as string[][],
      waiting: rehearsal.waiting.length + (rehearsal.on ? 1 : 0),
    };
  });
  // Four champions, five moves each, some twenty frames a move.
  expect(frames).toBeGreaterThan(200);
  expect(waiting).toBe(0);
  expect(left.length).toBeGreaterThan(0);
  expect(left.flat()).toEqual([]);
  expect(errors).toEqual([]);
});

test("the rehearsal stops with the match when its player leaves while it loads", async ({
  page,
}) => {
  const errors = await briefing(page);
  await openPlayPanel(page);
  await createRoom(page);
  // Out of the room at the first frame that finds a move half played.
  await page.evaluate(
    () =>
      new Promise<void>((left) => {
        const w = window as any,
          news = setInterval(() => w.__push(), 300),
          watch = setInterval(() => {
            const { rehearsal } = w.__battle?.scene.getScene("arena") ?? {};
            if (!rehearsal) return;
            // The smallest slice a frame, however slow this machine's are:
            // it must still have most to play when its player is out.
            const step = rehearsal.constructor.prototype.step;
            rehearsal.step = () => step.call(rehearsal, 0);
            if (!rehearsal.on) return;
            clearInterval(watch);
            clearInterval(news);
            Object.assign(w, {
              __rehearsal: rehearsal,
              __stand: rehearsal.on.stand,
              __at: rehearsal.frames,
            });
            w.__sock.fire("room-kicked");
            left();
          }, 1);
      }),
  );
  await expect(page.locator("#battle")).toBeHidden();
  const rehearsal = () =>
    page.evaluate(() => {
      const w = window as any;
      return {
        waiting: w.__rehearsal.waiting.length,
        playing: !!w.__rehearsal.on,
        frames: w.__rehearsal.frames as number,
        layers: w.__stand.objects.size as number,
      };
    });
  await expect
    .poll(rehearsal)
    .toMatchObject({ waiting: 0, playing: false, layers: 0 });
  const { frames } = await rehearsal();
  // Four champions have over three hundred (the test above).
  expect(frames).toBeLessThan(200);
  await page.waitForTimeout(500);
  expect((await rehearsal()).frames).toBe(frames);
  expect(errors).toEqual([]);
});
