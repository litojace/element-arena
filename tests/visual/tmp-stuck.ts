import type { Page } from "@playwright/test";
/**
 * TEMPORARY, never merged: what the page does after a raid's boss changes,
 * and where it is stuck when it stops answering (the first of these is by
 * the session of #1974).
 */

/** Before the page opens: count its frames, its long tasks and what it
 *  reads back from, or uploads to, the graphics card. */
export const countWork = (page: Page) =>
  page.addInitScript(() => {
    const w = window as any;
    const fresh = () => ({
      frames: 0,
      stall: 0,
      resizes: 0,
      calls: {} as Record<string, [number, number]>,
      reads: {} as Record<string, [number, number]>,
    });
    w.__work = fresh();
    w.__workReset = () => (w.__work = fresh());
    w.__workSizes = () =>
      ["#game", ".arena-stage"].map(
        (s) =>
          document.querySelector(s)?.getBoundingClientRect().height ?? null,
      );
    const raf = requestAnimationFrame.bind(window);
    const tick = () => {
      w.__work.frames++;
      raf(tick);
    };
    raf(tick);
    new PerformanceObserver((l) => {
      for (const e of l.getEntries())
        w.__work.stall = Math.max(w.__work.stall, Math.round(e.duration));
    }).observe({ entryTypes: ["longtask"] });
    const add = (
      into: Record<string, [number, number]>,
      key: string,
      ms: number,
    ) => {
      const a = (into[key] ??= [0, 0]);
      a[0]++;
      a[1] += ms;
    };
    const timed = (proto: any, name: string, from = false) => {
      const plain = proto[name];
      proto[name] = function (...a: any[]) {
        const t = performance.now();
        try {
          return plain.apply(this, a);
        } finally {
          const ms = performance.now() - t;
          add(w.__work.calls, name, ms);
          if (from) {
            const memory = this.getContextAttributes?.().willReadFrequently
              ? "memory"
              : "card";
            const by = (new Error().stack ?? "")
              .split("\n")
              .slice(2)
              .filter((s) => s.includes("/apps/"))
              .slice(0, 3)
              .map((s) =>
                s
                  .replace(/^\s*at\s+/, "")
                  .replace(
                    /\(?https?:.*\/(.+?\.ts)[^:]*:(\d+):\d+\)?/,
                    "$1:$2",
                  ),
              )
              .join(" < ");
            add(w.__work.reads, `${memory} ${by}`, ms);
          }
        }
      };
    };
    timed(CanvasRenderingContext2D.prototype, "getImageData", true);
    timed(CanvasRenderingContext2D.prototype, "drawImage");
    for (const gl of [
      WebGLRenderingContext.prototype,
      WebGL2RenderingContext.prototype,
    ])
      for (const name of [
        "texImage2D",
        "texSubImage2D",
        "readPixels",
        "finish",
        "getError",
        "getProgramParameter",
        "getShaderParameter",
      ])
        timed(gl, name);
    const canvas = (window as any).HTMLCanvasElement.prototype;
    for (const side of ["width", "height"]) {
      const d = Object.getOwnPropertyDescriptor(canvas, side)!;
      Object.defineProperty(canvas, side, {
        ...d,
        set(v) {
          if (this.parentElement?.id === "game") w.__work.resizes++;
          d.set!.call(this, v);
        },
      });
    }
  });

const SHOW = `JSON.stringify({ sizes: __workSizes(), ...__work }, (k, v) => typeof v === "number" ? Math.round(v) : v)`;

export async function watchStuck(page: Page) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Debugger.enable");
  await cdp.send("Performance.enable");
  const within = <T>(p: Promise<T>, ms: number) =>
    Promise.race([
      p.catch((e) => `error ${e.message}` as const),
      new Promise<"no answer">((r) => setTimeout(() => r("no answer"), ms)),
    ]);
  const metrics = async () => {
    const m = await within(cdp.send("Performance.getMetrics"), 5000);
    return typeof m === "string"
      ? m
      : Object.fromEntries(
          m.metrics
            .filter((x) =>
              /Timestamp|TaskDuration|ScriptDuration|LayoutDuration|RecalcStyleDuration|JSHeapUsed/.test(
                x.name,
              ),
            )
            .map((x) => [x.name, Math.round(x.value * 10) / 10]),
        );
  };
  return {
    work: () => page.evaluate(SHOW),
    reset: () => page.evaluate("__workReset(), 0"),
    where: async () => {
      const before = await metrics();
      const stacks: string[] = [];
      let work: unknown = "not read";
      for (let i = 0; i < 4; i++) {
        const paused = new Promise<any>((r) => cdp.once("Debugger.paused", r));
        cdp.send("Debugger.pause").catch(() => undefined);
        const at = await within(paused, 8000);
        stacks.push(
          typeof at === "string"
            ? at
            : at.callFrames
                .slice(0, 14)
                .map(
                  (f: any) =>
                    `${f.functionName || "?"} ${f.url.split("/").slice(-2).join("/")}:${f.location.lineNumber + 1}`,
                )
                .join(" < "),
        );
        if (typeof at !== "string") {
          const got = await within(
            cdp.send("Debugger.evaluateOnCallFrame", {
              callFrameId: at.callFrames[0].callFrameId,
              expression: SHOW,
            }),
            5000,
          );
          work = typeof got === "string" ? got : got.result.value;
          await within(cdp.send("Debugger.resume"), 5000);
        }
        await new Promise((r) => setTimeout(r, 700));
      }
      return JSON.stringify({ before, stacks, work, after: await metrics() });
    },
  };
}
