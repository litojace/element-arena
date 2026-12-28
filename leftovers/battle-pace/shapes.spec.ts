/**
 * Which drawing code a frame's triangles come from: the fight stepped on a
 * stopped clock, and each layer of shapes (Phaser Graphics) painted call by
 * call, its triangles put down to the code that made the call.
 *
 * Counted where the vertices are written, so still drawings and long strips
 * in a layer's list count in full, a picture sheet's too: both go on the list
 * without a call of Graphics (graphics-list/), and are followed there.
 * What isn't a layer of shapes (Image, Text) is one number, `pictures`.
 */
import { test } from "@playwright/test";
import { COMMAND } from "../../../apps/client/src/graphics-list/commands";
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
  await page.evaluate(installCounter, { ...COMMAND } as Record<string, number>);
  const rows: Record<string, number>[] = [],
    shapes: Record<string, [number, number, number]>[] = [],
    pictures: number[] = [],
    ticks = EVERY / 2;
  for (let i = 0; i < (PLAY_SECONDS * 60) / EVERY; i++) {
    await stepFight(page, ticks - 1);
    // Reading a stack at each call is slow: only for the frame that counts.
    await page.evaluate(() => void ((window as any).__noteCalls = true));
    await stepFight(page, 1);
    const frame = await page.evaluate(() => (window as any).__shapes());
    const slices = await page.evaluate(() => { const s = (window as any).__slices; (window as any).__slices = []; return s; });
    (await import("node:fs")).appendFileSync(process.env.SLICES!, JSON.stringify(slices) + "\n");
    rows.push(frame.by);
    shapes.push(frame.shapes);
    pictures.push(frame.pictures);
  }
  record({ heroes: FIGHT.heroes, rows, shapes, pictures });
});

/** `command`: the numbers a layer's list of commands is written in. */
function installCounter(command: Record<string, number>) {
  /** The calls that end a shape. */
  const CALLS =
      /^(fill|stroke)(?!.*Style)[A-Z]|^line(Between|Fx)$|^(band|strip|still|draw)[A-Z]?/,
    /** Drawing helpers under the code that asked. */
    HELPERS =
      /fx-engine|battle-curves|graphics-render|graphics-list|node_modules|phaser|__call|<anonymous>/,
    CALLERS = 14;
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
  /** Everything on `layer`'s list so far, but what is noted, is one shape. */
  const note = (layer: any, kind: string) =>
    (layer.__calls ??= []).push([layer.commandBuffer.length, caller(), kind]);
  /** Notes what goes on a layer's list without a call of Graphics: strips
   * (FILL_BAND: how many stations, then four numbers each) and stills. */
  const followList = (layer: any) => {
    const list = layer.commandBuffer,
      { push, splice } = list;
    if (Object.hasOwn(list, "push")) return;
    let owed = 0;
    list.push = function (...numbers: number[]) {
      const length = push.apply(this, numbers);
      if (depth || !w.__noteCalls) return length;
      const [first, stations] = numbers;
      if (owed) {
        owed -= numbers.length;
        if (!owed) note(layer, "strip");
      } else if (first === command.STILL && numbers.length === 8)
        note(layer, "still");
      else if (
        first === command.FILL_BAND &&
        (numbers.length === 2 || numbers.length === 2 + 4 * stations!)
      ) {
        owed = 2 + 4 * stations! - numbers.length;
        if (!owed) note(layer, "strip");
      }
      return length;
    };
    // A still drawing, drawn once, is taken off the list to be kept.
    list.splice = function (from: number, ...rest: number[]) {
      layer.__calls = layer.__calls?.filter(([end]: [number]) => end <= from);
      return splice.call(this, from, ...rest);
    };
  };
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
        if (--depth === 0 && w.__noteCalls) note(this, name);
      }
    };
  }
  const clear = proto.clear;
  proto.clear = function (...args: unknown[]) {
    this.__calls = [];
    const cleared = clear.apply(this, args);
    followList(this);
    return cleared;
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

  /** The frame as it stands: triangles by caller; by caller and kind of shape
   * how many, their triangles and the most in one; and the pictures'. */
  w.__shapes = () => {
    w.__noteCalls = false;
    const by: Record<string, number> = {},
      shapes: Record<string, [number, number, number]> = {},
      start = triangles(),
      render = proto.renderWebGL;
    let painted = 0;
    proto.renderWebGL = function (...args: unknown[]) {
      const list = this.commandBuffer,
        numbers = [...list],
        started = triangles();
      let before = 0,
        cut = 0;
      // Always from the start: styles and transforms carry on.
      const upTo = (end: number, by_: string, kind: string) => {
        this.commandBuffer = numbers.slice(0, end);
        const from = triangles();
        render.apply(this, args);
        const n = triangles() - from;
        by[by_] = (by[by_] ?? 0) + n - before;
        if (n - before > 0) (w.__slices ??= []).push([by_, n - before, ...numbers.slice(cut, end)]);
        cut = end;
        const of = (shapes[`${by_}|${kind}`] ??= [0, 0, 0]);
        of[0]++;
        of[1] += n - before;
        of[2] = Math.max(of[2], n - before);
        before = n;
      };
      for (const [end, who, kind] of this.__calls ?? []) upTo(end, who, kind);
      upTo(numbers.length, "not known", "");
      this.commandBuffer = list;
      painted += triangles() - started;
    };
    const paint = () => {
      r.preRender();
      game.scene.render(r);
      r.postRender();
    };
    try {
      paint();
    } finally {
      proto.renderWebGL = render;
    }
    const pictures = triangles() - start - painted,
      put = Object.values(by).reduce((sum, n) => sum + n, pictures),
      from = triangles();
    w.__slices ??= [];
    paint();
    const whole = triangles() - from;
    if (Math.abs(put - whole) > 0.01)
      throw new Error(
        `shapes: ${put} triangles put down to code, ${whole} in the frame`,
      );
    return { by, shapes, pictures };
  };
}
