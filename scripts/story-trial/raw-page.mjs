/**
 * Trial only: Chromium over its own debugging port, without the network
 * recorder Playwright turns on (it keeps a copy of every file loaded, which
 * spoils a memory reading: docs/story-comics.md, "What stays in memory").
 * It answers to the few page calls play.mjs and run.mjs make.
 */
import { spawn } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { countLive, watchMade } from "./live-counts.mjs";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function wire(url) {
  const ws = new WebSocket(url);
  const waiting = new Map();
  const heard = new Map();
  let n = 0;
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.id) {
      const [good, bad] = waiting.get(m.id);
      waiting.delete(m.id);
      m.error ? bad(new Error(m.error.message)) : good(m.result);
    } else heard.get(m.method)?.(m.params);
  };
  return {
    ready: new Promise((r) => (ws.onopen = r)),
    on: (method, f) => heard.set(method, f),
    send: (method, params = {}) =>
      new Promise((good, bad) => {
        waiting.set(++n, [good, bad]);
        ws.send(JSON.stringify({ id: n, method, params }));
      }),
    close: () => ws.close(),
  };
}

export async function rawBrowser({
  executablePath,
  width,
  height,
  scale,
  initScript,
}) {
  const port = 9333;
  const child = spawn(
    executablePath,
    [
      "--headless=new",
      // Without it a plain Chromium runs Google's test experiments, one of
      // which keeps every sheet a pet was cut from (24 Dec): Chrome as it
      // ships doesn't.
      ...(process.env.EXPERIMENTS ? [] : ["--disable-field-trial-config"]),
      "--no-sandbox",
      "--hide-scrollbars",
      "--mute-audio",
      "--autoplay-policy=no-user-gesture-required",
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${mkdtempSync(join(tmpdir(), "story-raw-"))}`,
      "about:blank",
    ],
    { stdio: "ignore" },
  );
  const ask = (path) =>
    fetch(`http://127.0.0.1:${port}${path}`).then((r) => r.json());
  for (let i = 0; i < 50; i++) {
    if (await ask("/json/version").catch(() => null)) break;
    await sleep(200);
  }
  const root = wire((await ask("/json/version")).webSocketDebuggerUrl);
  const tab = wire(
    (await ask("/json/list")).find((t) => t.type === "page")
      .webSocketDebuggerUrl,
  );
  await Promise.all([root.ready, tab.ready]);
  await tab.send("Page.enable");
  await tab.send("Emulation.setDeviceMetricsOverride", {
    width,
    height,
    deviceScaleFactor: scale,
    mobile: true,
  });
  await tab.send("Emulation.setTouchEmulationEnabled", { enabled: true });
  await tab.send("Page.addScriptToEvaluateOnNewDocument", {
    source: initScript,
  });

  // COUNT=1: also what the page still holds (live-counts.mjs).
  if (process.env.COUNT)
    await tab.send("Page.addScriptToEvaluateOnNewDocument", {
      source: `(${watchMade})()`,
    });

  const page = {
    goto: (url) => tab.send("Page.navigate", { url }),
    waitForTimeout: sleep,
    evaluate: async (f, arg) => {
      const { result, exceptionDetails } = await tab.send("Runtime.evaluate", {
        expression: `(${f})(${JSON.stringify(arg)})`,
        awaitPromise: true,
        returnByValue: true,
      });
      if (exceptionDetails)
        throw new Error(exceptionDetails.exception?.description);
      return result.value;
    },
    screenshot: async ({ path }) => {
      const { data } = await tab.send("Page.captureScreenshot", {
        format: "jpeg",
        quality: 70,
        clip: { x: 0, y: 0, width, height, scale: 1 / scale },
      });
      writeFileSync(path, Buffer.from(data, "base64"));
    },
    mouse: {
      click: async (x, y) => {
        const at = { x, y, button: "left", clickCount: 1 };
        await tab.send("Input.dispatchMouseEvent", {
          ...at,
          type: "mousePressed",
        });
        await tab.send("Input.dispatchMouseEvent", {
          ...at,
          type: "mouseReleased",
        });
      },
    },
    keyboard: {
      press: async (key) => {
        await tab.send("Input.dispatchKeyEvent", { type: "keyDown", key });
        await tab.send("Input.dispatchKeyEvent", { type: "keyUp", key });
      },
    },
    on: () => {},
    close: async () => {},
  };

  /** Each process's own private memory in MB, after a low-memory signal. */
  async function reading() {
    await root
      .send("Memory.simulatePressureNotification", { level: "critical" })
      .catch(() => {});
    await sleep(3000);
    const events = [];
    const done = new Promise((r) => root.on("Tracing.tracingComplete", r));
    root.on("Tracing.dataCollected", ({ value }) => events.push(...value));
    await root.send("Tracing.start", {
      traceConfig: {
        includedCategories: ["-*", "disabled-by-default-memory-infra"],
        excludedCategories: ["*"],
      },
      transferMode: "ReportEvents",
    });
    await root.send("Tracing.requestMemoryDump", { deterministic: true });
    await root.send("Tracing.end");
    await done;
    const names = new Map(
      events
        .filter((e) => e.name === "process_name")
        .map((e) => [e.pid, e.args.name]),
    );
    const mb = {};
    const parts = {};
    for (const e of events) {
      const totals = e.args?.dumps?.process_totals;
      if (totals?.private_footprint_bytes) {
        const name = names.get(e.pid) ?? String(e.pid);
        mb[name] = Math.max(
          mb[name] ?? 0,
          Math.round(parseInt(totals.private_footprint_bytes, 16) / 1e6),
        );
      }
      const all = e.args?.dumps?.allocators;
      if (all && names.get(e.pid) === "Renderer")
        for (const [key, { attrs }] of Object.entries(all))
          if (
            /^(v8|blink_gc|malloc|partition_alloc|cc|gpu|web_cache|canvas|skia|discardable|webaudio)$/.test(
              key,
            ) &&
            attrs?.size
          )
            // (The game's page, not the empty one the browser keeps ready.)
            parts[key] = Math.max(
              parts[key] ?? 0,
              Math.round(parseInt(attrs.size.value, 16) / 1e6),
            );
    }
    return { ...mb, parts };
  }
  /** COUNT=1: also what a garbage collection gives back, and what stays. */
  async function memory() {
    const now = await reading();
    if (!process.env.COUNT) return now;
    await tab.send("HeapProfiler.collectGarbage");
    const live = await page.evaluate(countLive);
    return { ...now, collected: await reading(), live };
  }
  return {
    page,
    memory,
    close: async () => {
      root.close();
      tab.close();
      child.kill();
    },
  };
}
