/**
 * All the work a page causes in a second, whoever does it: CPU time of every
 * browser process and thread (from /proc, so Linux only), and counts of what
 * the page asked for (frames, paints, style work, canvas pixels, sends).
 */
import { readFileSync, readdirSync } from "node:fs";
import type { Browser, CDPSession, Page } from "@playwright/test";

/** Clock ticks a second in /proc/<pid>/stat (USER_HZ: 100 on Linux). */
const HZ = 100;

/** What one stretch of time cost, each figure a second. */
export interface Work {
  /** CPU milliseconds a second, by process type (renderer, GPU, browser…). */
  cpu: Record<string, number>;
  /** …and by thread, the busiest first ("GPU/VizCompositorTh"). */
  threads: Record<string, number>;
  /** Frames the display compositor drew. */
  displayFrames: number;
  /** requestAnimationFrame callbacks, timers fired, messages sent. */
  rafs: number;
  timers: number;
  sends: number;
  /** Main-thread paints, style recalculations and layouts. */
  paints: number;
  styles: number;
  layouts: number;
  /** Millions of canvas pixels drawn over by 2D calls (drawImage, fillRect). */
  canvasMpx: number;
  drawImages: number;
  /** Frames the busiest canvas was drawn in. */
  drawnFrames: number;
  /** GPU process CPU milliseconds for each frame drawn (or displayed). */
  gpuPerFrame: number;
  /**
   * …of which its main thread, which a phone does on its CPU too (the rest
   * is the software GPU standing in for the chip: ratios only).
   */
  gpuMainPerFrame: number;
}

/**
 * Counts the page keeps about itself; install before it loads. The harness
 * runs a fake Plaza server in the page (tests/visual/harness/plaza-ticks.ts:
 * a callback every frame and a timer 20 times a second, which also keep the
 * page restyling); the game has neither, so off the Plaza it is left out.
 */
export async function installCounters(page: Page, plaza = false) {
  await page.addInitScript((plaza) => {
    const w = window as any,
      harness = () =>
        !plaza && (new Error().stack ?? "").includes("plaza-ticks");
    const n = (w.__heat = {
      rafs: 0,
      timers: 0,
      sends: 0,
      px: 0,
      drawImages: 0,
      frame: 0,
      by: {} as Record<
        string,
        { px: number; calls: number; frames: number; at: number }
      >,
    });
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (cb) =>
      harness()
        ? 0
        : raf((t) => {
            n.rafs++;
            n.frame = t;
            cb(t);
          });
    for (const name of ["setInterval", "setTimeout"] as const) {
      const real = window[name].bind(window) as any;
      (window as any)[name] = (cb: any, ms?: number, ...args: unknown[]) => {
        if (harness()) return 0;
        return real(
          typeof cb === "function"
            ? (...a: unknown[]) => {
                n.timers++;
                cb(...a);
              }
            : cb,
          ms,
          ...args,
        );
      };
    }
    const proto = CanvasRenderingContext2D.prototype;
    /** Pixels a box covers once transformed, at most the whole canvas. */
    const add = (c: CanvasRenderingContext2D, wide: number, high: number) => {
      const m = c.getTransform(),
        all = c.canvas.width * c.canvas.height,
        px = Math.min(all, Math.abs(m.a * m.d - m.b * m.c) * wide * high),
        key = c.canvas.id || c.canvas.className || "(unnamed)";
      n.px += Math.abs(px);
      const by = (n.by[key] ??= { px: 0, calls: 0, frames: 0, at: -1 });
      by.px += Math.abs(px);
      by.calls++;
      if (by.at !== n.frame) by.frames++;
      by.at = n.frame;
    };
    const drawImage = proto.drawImage as any;
    proto.drawImage = function (this: any, ...a: any[]) {
      n.drawImages++;
      const [wide, high] =
        a.length === 9
          ? [a[7], a[8]]
          : a.length === 5
            ? [a[3], a[4]]
            : [a[0].width, a[0].height];
      add(this, Math.abs(wide), Math.abs(high));
      return drawImage.apply(this, a);
    } as any;
    const fillRect = proto.fillRect;
    proto.fillRect = function (x, y, wide, high) {
      add(this, Math.abs(wide), Math.abs(high));
      return fillRect.call(this, x, y, wide, high);
    };
  }, plaza);
}

/** Count what the game sends, once the harness's socket stands. */
export const countSends = (page: Page) =>
  page.evaluate(() => {
    const w = window as any,
      sock = w.__sock,
      emit = sock.emit;
    sock.emit = (...a: unknown[]) => {
      w.__heat.sends++;
      return emit.apply(sock, a);
    };
  });

/** Seconds of CPU each thread of each browser process has used so far. */
async function cpuNow(root: CDPSession) {
  const { processInfo } = (await root.send("SystemInfo.getProcessInfo")) as {
    processInfo: { type: string; id: number }[];
  };
  const out = new Map<string, number>();
  for (const { type, id } of processInfo) {
    let tasks: string[];
    try {
      tasks = readdirSync(`/proc/${id}/task`);
    } catch {
      continue; // A process that ended meanwhile.
    }
    for (const task of tasks)
      try {
        const stat = readFileSync(`/proc/${id}/task/${task}/stat`, "utf8");
        // The name is in brackets and may hold spaces: fields follow it.
        const name = stat.slice(stat.indexOf("(") + 1, stat.lastIndexOf(")"));
        const f = stat.slice(stat.lastIndexOf(")") + 2).split(" ");
        out.set(
          `${type}|${id}|${task}|${name}`,
          (Number(f[11]) + Number(f[12])) / HZ,
        );
      } catch {
        /* A thread that ended meanwhile. */
      }
  }
  return out;
}

const DISPLAY_FRAME = "Display::DrawAndSwap";

/** Count trace events by name while `run` takes its time. */
async function traced(root: CDPSession, run: () => Promise<void>) {
  const seen: Record<string, number> = {};
  const collect = ({ value }: { value: any[] }) => {
    for (const e of value)
      if (e.ph === "X" || e.ph === "B" || e.ph === "I")
        seen[e.name] = (seen[e.name] ?? 0) + 1;
  };
  root.on("Tracing.dataCollected" as any, collect as any);
  await root.send("Tracing.start" as any, {
    transferMode: "ReportEvents",
    traceConfig: {
      includedCategories: ["viz", "devtools.timeline", "cc"],
      excludedCategories: ["*"],
    },
  });
  await run();
  const done = new Promise((r) =>
    root.once("Tracing.tracingComplete" as any, r),
  );
  await root.send("Tracing.end" as any);
  await done;
  root.off("Tracing.dataCollected" as any, collect as any);
  return seen;
}

export class WorkMeter {
  private constructor(
    private root: CDPSession,
    private page: Page,
  ) {}
  static async on(browser: Browser, page: Page) {
    return new WorkMeter(await browser.newBrowserCDPSession(), page);
  }
  private counts() {
    return this.page.evaluate(() => {
      const w = window as any;
      return {
        ...w.__heat,
        by: JSON.parse(JSON.stringify(w.__heat.by)),
        at: performance.now(),
      };
    });
  }
  /** CPU over `ms` untraced, then the counts of a shorter traced stretch. */
  async measure(ms: number, traceMs = 2000): Promise<Work & { canvases: any }> {
    const c0 = await this.counts(),
      p0 = await cpuNow(this.root),
      t0 = Date.now();
    await this.page.waitForTimeout(ms);
    const p1 = await cpuNow(this.root),
      s = (Date.now() - t0) / 1000,
      c1 = await this.counts();
    const cpu: Record<string, number> = {},
      threads: Record<string, number> = {};
    for (const [key, now] of p1) {
      const used = ((now - (p0.get(key) ?? 0)) * 1000) / s;
      const [type, , , name] = key.split("|");
      const kind = type.replace(/^.*\.(\w+)Service$/, "$1");
      cpu[kind] = (cpu[kind] ?? 0) + used;
      const thread = `${kind}/${name.replace(/\d+$/, "")}`;
      threads[thread] = (threads[thread] ?? 0) + used;
    }
    const started = Date.now();
    let took = traceMs / 1000;
    const seen = await traced(this.root, async () => {
      await this.page.waitForTimeout(traceMs);
      took = (Date.now() - started) / 1000;
    });
    const page = (c1.at - c0.at) / 1000,
      rate = (k: string) => +((c1[k] - c0[k]) / page).toFixed(1),
      per = (name: string) => +((seen[name] ?? 0) / took).toFixed(1);
    let drawnFrames = 0;
    const canvases: Record<string, string> = {};
    for (const [k, v] of Object.entries<any>(c1.by)) {
      const was = c0.by[k] ?? { px: 0, calls: 0, frames: 0 };
      drawnFrames = Math.max(drawnFrames, (v.frames - was.frames) / page);
      if (v.calls > was.calls)
        canvases[k] =
          `${((v.px - was.px) / 1e6 / page).toFixed(1)} Mpx/s, ${((v.calls - was.calls) / page).toFixed(0)} calls/s`;
    }
    const top = Object.entries(threads)
      .filter(([, v]) => v >= 3)
      .sort((a, b) => b[1] - a[1]);
    // Frames displayed are counted in a short trace: only where no canvas
    // draws, or where each frame shown is one drawn.
    const frames = drawnFrames > 1 ? drawnFrames : per(DISPLAY_FRAME) || 1;
    return {
      cpu: round(cpu),
      threads: round(Object.fromEntries(top)),
      displayFrames: per(DISPLAY_FRAME),
      rafs: rate("rafs"),
      timers: rate("timers"),
      sends: rate("sends"),
      paints: per("Paint"),
      styles: per("UpdateLayoutTree"),
      layouts: per("Layout"),
      canvasMpx: +((c1.px - c0.px) / 1e6 / page).toFixed(1),
      drawImages: rate("drawImages"),
      drawnFrames: +drawnFrames.toFixed(1),
      gpuPerFrame: +((cpu.GPU ?? 0) / frames).toFixed(1),
      gpuMainPerFrame: +((threads["GPU/chrome"] ?? 0) / frames).toFixed(1),
      canvases,
    };
  }
}
const round = (o: Record<string, number>) =>
  Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Math.round(v)]));
