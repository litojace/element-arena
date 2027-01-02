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
        marks: fx.marks.count,
        pushed: scene.cameras.main.shakeEffect.isRunning ? 1 : 0,
        elements: document.getElementsByTagName("*").length,
        noise,
      };
    };
    // On the class, before there is a match: a timer waiting for its rehearsal
    // may get no turn until that is over.
    const { EffectRehearsal } = await import(
        `/@fs${root}/apps/client/src/rehearsal/effect-rehearsal.ts`
      ),
      { step } = EffectRehearsal.prototype;
    EffectRehearsal.prototype.step = function (...frame: unknown[]) {
      const scene = w.__battle.scene.getScene("arena"),
        before: Record<string, number> = holds(scene);
      step.apply(this, frame);
      const after: Record<string, number> = holds(scene);
      w.__left.push(
        Object.keys(after).filter((what) => after[what] !== before[what]),
      );
    };
  }, process.cwd());
  await openPlayPanel(page);
  await createRoom(page);
  const ready = page.locator("#instructions-ready");
  await expect
    .poll(
      async () => {
        await page.evaluate(() => (window as any).__push());
        return (
          (await ready.count()) &&
          (await ready.getAttribute("data-ready-state")) === "ready"
        );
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
  // Out of the room in the first frame that leaves a move half played. On the
  // class, before there is a match: a timer waiting for its rehearsal may get
  // no turn until that is over.
  await page.evaluate(async (root) => {
    const w = window as any,
      { EffectRehearsal } = await import(
        `/@fs${root}/apps/client/src/rehearsal/effect-rehearsal.ts`
      );
    // One frame of a move each time, or a fast machine plays all the rest
    // while its player is on the way out.
    EffectRehearsal.prototype.step = function () {
      this.on ??= this.next();
      if (!this.on) return;
      this.frames++;
      if (this.on.steps.next().done) this.finish(this.on.name);
      if (w.__rehearsal || !this.on) return;
      Object.assign(w, { __rehearsal: this, __stand: this.on.stand });
      w.__sock.fire("room-kicked");
    };
  }, process.cwd());
  await openPlayPanel(page);
  await createRoom(page);
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          (window as any).__push();
          return !!(window as any).__rehearsal;
        }),
      { timeout: 80_000, intervals: [300] },
    )
    .toBe(true);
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
