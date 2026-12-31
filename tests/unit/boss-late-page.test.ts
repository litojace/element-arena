import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as atlas from "../../apps/client/src/boss-redesign/kit/atlas";
import {
  pageReady,
  pageTexture,
  type DesignPage,
} from "../../apps/client/src/boss-redesign/kit/page";
import { PAUSES } from "../../apps/client/src/boss-redesign/stand-in/late-page";
import { standIn } from "../../apps/client/src/boss-redesign/stand-in/silhouette";
import { redesignOutline } from "../../apps/client/src/boss-redesign/stand-in/outline";
import {
  GUIDES,
  OUTLINE_FOLDER,
} from "../../scripts/boss-redesign/guide-inputs";
import { existsSync } from "node:fs";

const PAGE: DesignPage = {
  boss: "grumblecrag",
  key: "crag-page",
  pieces: () => [],
  picture: {
    url: "/crag.webp",
    frames: { head: { x: 0, y: 0, w: 8, h: 8, q: 1, ox: 4, oy: 4 } },
    splits: {},
  },
};

/** As much of a scene as a page and its stand-in use. */
function sceneOf() {
  const kept = new Map<string, { add: () => void }>(),
    timers: { at: number; run: () => void }[] = [],
    ended: (() => void)[] = [];
  const graphics = () => {
    const g: any = { type: "Graphics", alpha: 1, x: 0, y: 0, scaleX: 1 };
    for (const name of [
      "beginPath",
      "moveTo",
      "lineTo",
      "closePath",
      "fillStyle",
      "fillPath",
      "lineStyle",
      "strokePath",
      "fillEllipse",
    ])
      g[name] = () => g;
    g.setName = (name: string) => ((g.name = name), g);
    g.setPosition = (x: number, y: number) => (Object.assign(g, { x, y }), g);
    g.setScale = (scaleX: number) => ((g.scaleX = scaleX), g);
    g.setAlpha = (alpha: number) => ((g.alpha = alpha), g);
    g.destroy = () => void (g.gone = true);
    return g;
  };
  const scene = {
    // The raid's: Phaser.WEBGL.
    sys: { game: { renderer: { type: 2 } } },
    time: {
      now: 0,
      delayedCall: (ms: number, run: () => void) =>
        void timers.push({ at: scene.time.now + ms, run }),
    },
    events: { once: (_: string, run: () => void) => void ended.push(run) },
    textures: {
      exists: (key: string) => kept.has(key),
      get: (key: string) => kept.get(key),
      addImage: (key: string) => void kept.set(key, { add: () => {} }),
    },
    add: { graphics },
    /** Let the clock run, and what waits on it. */
    async pass(ms: number) {
      scene.time.now += ms;
      for (const due of timers.filter((t) => t.at <= scene.time.now)) {
        timers.splice(timers.indexOf(due), 1);
        due.run();
      }
      await new Promise((done) => setTimeout(done));
    },
    waiting: () => timers.length,
    shutDown: () => ended.forEach((run) => run()),
  };
  return scene;
}
const asScene = (scene: ReturnType<typeof sceneOf>) => scene as never;

describe("a boss page whose picture is missing in a fight", () => {
  let tries = 0,
    /** How many tries fail before one comes. */
    failures = 0;
  const painted = vi.spyOn(atlas, "paintAtlas");
  beforeEach(() => {
    tries = failures = 0;
    painted.mockClear();
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.stubGlobal(
      "Image",
      class {
        src = "";
        decode() {
          return tries++ < failures
            ? Promise.reject(Error("offline"))
            : Promise.resolve();
        }
      },
    );
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.mocked(console.warn).mockRestore();
  });

  it("is asked for once, however many frames want it, and never painted", async () => {
    const scene = sceneOf();
    for (let i = 0; i < 5; i++)
      expect(pageTexture(asScene(scene), PAGE).frames).toEqual({});
    await scene.pass(0);
    expect(tries).toBe(1);
    expect(pageTexture(asScene(scene), PAGE).frames).toHaveProperty("head");
    expect(pageReady(asScene(scene), PAGE.key)).toBe(true);
    expect(painted).not.toHaveBeenCalled();
  });

  it("is asked for again after a pause when a try fails", async () => {
    failures = 1;
    const scene = sceneOf();
    pageTexture(asScene(scene), PAGE);
    await scene.pass(0);
    expect(tries).toBe(1);
    await scene.pass(PAUSES[1] - 1);
    expect(tries).toBe(1);
    await scene.pass(1);
    expect(tries).toBe(2);
    expect(pageTexture(asScene(scene), PAGE).frames).toHaveProperty("head");
  });

  it("is given up after its last try, saying which and why", async () => {
    failures = Infinity;
    const scene = sceneOf();
    pageTexture(asScene(scene), PAGE);
    for (const pause of [...PAUSES, 60_000]) {
      await scene.pass(pause);
      expect(pageTexture(asScene(scene), PAGE).frames).toEqual({});
    }
    expect(tries).toBe(PAUSES.length);
    expect(scene.waiting()).toBe(0);
    expect(vi.mocked(console.warn).mock.lastCall?.[0]).toMatch(
      /crag-page.*\/crag\.webp.*try 5 of 5.*offline/,
    );
    expect(painted).not.toHaveBeenCalled();
  });

  it("is let go when the fight ends", async () => {
    failures = 1;
    const scene = sceneOf();
    pageTexture(asScene(scene), PAGE);
    await scene.pass(0);
    scene.shutDown();
    await scene.pass(PAUSES[1]);
    expect(tries).toBe(1);
  });

  it("has its shape stand in, which fades to the boss", async () => {
    failures = 1;
    const scene = sceneOf(),
      layer: any = {
        type: "Container",
        alpha: 1,
        setAlpha: (alpha: number) => (layer.alpha = alpha),
      },
      root: any = {
        scene,
        list: [layer],
        addAt: (things: object[], at: number) =>
          root.list.splice(at, 0, ...things),
      },
      [{ core }] = redesignOutline("grumblecrag")!,
      show = (lift = 0, facing = 1) => {
        pageTexture(asScene(scene), PAGE);
        standIn(root, PAGE.key, {
          boss: "grumblecrag",
          x: 300,
          y: 200,
          core: { y: 200 + core[1] - lift },
          facing,
        });
        return root.list.find((o: any) => o.name === "boss-stand-in");
      };
    show();
    await scene.pass(0);
    expect(show()).toMatchObject({ x: 300, y: 200, alpha: 1, scaleX: 1 });
    expect(layer.alpha).toBe(0);
    // It leaps and turns with the pose.
    expect(show(40, 6)).toMatchObject({ y: 160, scaleX: -1 });
    await scene.pass(PAUSES[1]);
    const shape = show();
    expect(layer.alpha).toBe(0);
    await scene.pass(150);
    show();
    expect(layer.alpha).toBeCloseTo(0.5);
    expect(shape.alpha).toBe(1);
    await scene.pass(250);
    show();
    expect(layer.alpha).toBe(1);
    expect(shape.alpha).toBeGreaterThan(0);
    expect(shape.alpha).toBeLessThan(1);
    await scene.pass(200);
    show();
    expect(layer.alpha).toBe(1);
    expect(shape.gone).toBe(true);
  });

  it.each(GUIDES)("$guide has a shape for each of its bodies", (guide) => {
    expect(existsSync(`${OUTLINE_FOLDER}${guide.guide}.json`)).toBe(true);
    const shapes = redesignOutline(guide.boss)!;
    expect(shapes).toHaveLength(guide.boss === "storm-twins" ? 2 : 1);
    for (const { points } of shapes) {
      const across = points.filter((_, i) => i % 2 === 0),
        wide = Math.max(...across) - Math.min(...across);
      // As large as the boss, and light to draw.
      expect(wide).toBeGreaterThan(100);
      expect(wide).toBeLessThan(320);
      expect(points.length / 2).toBeLessThan(140);
    }
  });
});
