/**
 * Which drawing code a frame's triangles come from: the fight stepped on a
 * stopped clock, and each layer of shapes (Phaser Graphics) painted call by
 * call, its triangles put down to the code that made the call.
 *
 * Counted where the vertices are written, so still drawings and long strips
 * in a layer's list count in full. Pictures (Image) are not shapes: not here.
 */
import { test } from "@playwright/test";
import { openHub, skipTour } from "../../../tests/visual/helpers";
import {
  replayPage,
  settleFight,
  startFight,
  stepFight,
} from "../../../tests/visual/replayed-fight";
import { EVERY, FIGHT, PLAY_SECONDS, record } from "./settings";

test("shapes", async ({ browser }) => {
  test.setTimeout(400_000);
  const page = await replayPage(browser, FIGHT.level);
  await page.clock.install();
  await skipTour(page);
  await openHub(page);
  await startFight(page, FIGHT);
  await settleFight(page);
  await page.evaluate(installCounter);
  const rows: Record<string, number>[] = [],
    ticks = EVERY / 2;
  for (let i = 0; i < (PLAY_SECONDS * 60) / EVERY; i++) {
    await stepFight(page, ticks - 1);
    // Reading a stack at each call is slow: only for the frame that counts.
    await page.evaluate(() => void ((window as any).__noteCalls = true));
    await stepFight(page, 1);
    rows.push(await page.evaluate(() => (window as any).__shapes()));
  }
  record({ heroes: FIGHT.heroes, rows });
});

function installCounter() {
  /** The calls that end a shape. */
  const CALLS =
      /^(fill|stroke)(?!.*Style)[A-Z]|^line(Between|Fx)$|^(band|strip|still|draw)[A-Z]?/,
    /** Drawing helpers under the code that asked. */
    HELPERS =
      /fx-engine|battle-curves|graphics-render|graphics-list|node_modules|phaser|__call|<anonymous>/,
    CALLERS = 5;
  const w = window as any,
    game = w.__battle,
    r = game.renderer,
    layer = game.scene
      .getScene("arena")
      .children.list.find((o: any) => o.type === "Graphics"),
    proto = Object.getPrototypeOf(layer);
  Error.stackTraceLimit = 40;

  /** "function@file:line", innermost first; the engine's own by function. */
  const caller = () => {
    const stack = new Error().stack!.split("\n").slice(1),
      frames = stack
        .filter((l) => !HELPERS.test(l))
        .map((l) => {
          const m = /at (?:Object\.|Proxy\.)?(.*?) \((.*)\)/.exec(l.trim()),
            url = m ? m[2]! : l.trim().replace(/^at /, "");
          return `${m?.[1] ?? ""}@${url
            .split("/src/")
            .pop()!
            .replace(/\?.*?(?=:)/, "")
            .replace(/:\d+$/, "")}`;
        });
    if (frames[0] && !frames[0].startsWith("game.step"))
      return frames.slice(0, CALLERS).join(" < ");
    return `engine:${stack
      .map((l) => /at (?:\w+\.)?(\w+) .*fx-engine/.exec(l)?.[1])
      .filter(Boolean)
      .join(" < ")}`;
  };
  let depth = 0;
  const names = Object.getOwnPropertyNames(proto).filter(
    (n) => CALLS.test(n) && typeof proto[n] === "function",
  );
  for (const name of names) {
    const call = proto[name];
    proto[name] = function __call(this: any, ...args: unknown[]) {
      depth++;
      try {
        return call.apply(this, args);
      } finally {
        if (--depth === 0 && w.__noteCalls)
          (this.__calls ??= []).push([this.commandBuffer.length, caller()]);
      }
    };
  }
  const clear = proto.clear;
  proto.clear = function (...args: unknown[]) {
    this.__calls = [];
    return clear.apply(this, args);
  };

  const pipelines = r.pipelines.pipelines.entries,
    pipes = [
      ...new Set(pipelines.values?.() ?? Object.values(pipelines)),
    ] as any[];
  let sent = 0;
  for (const pipe of pipes) {
    const flush = pipe.flush;
    pipe.flush = function (x: unknown) {
      sent += this.vertexCount;
      return flush.call(this, x);
    };
  }
  const triangles = () =>
    pipes.reduce((sum, pipe) => sum + pipe.vertexCount, sent) / 3;

  /** Triangles by caller, in the frame as it stands. */
  w.__shapes = () => {
    w.__noteCalls = false;
    const by: Record<string, number> = {},
      render = proto.renderWebGL;
    proto.renderWebGL = function (...args: unknown[]) {
      const list = this.commandBuffer;
      let before = 0;
      // Always from the start: styles and transforms carry on.
      const upTo = (end: number, by_: string) => {
        this.commandBuffer = list.slice(0, end);
        const from = triangles();
        render.apply(this, args);
        const n = triangles() - from;
        by[by_] = (by[by_] ?? 0) + n - before;
        before = n;
      };
      for (const [end, who] of this.__calls ?? []) upTo(end, who);
      upTo(list.length, "not known");
      this.commandBuffer = list;
    };
    try {
      r.preRender();
      game.scene.render(r);
      r.postRender();
    } finally {
      proto.renderWebGL = render;
    }
    return by;
  };
}
