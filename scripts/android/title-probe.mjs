// Throwaway: which part of the title brings the emulator down. Prints all it
// finds as it goes, since nothing can be read off an emulator that died.
//   node scripts/android/title-probe.mjs <apk> <variant>
import { execFileSync, spawn } from "node:child_process";
import { _android } from "@playwright/test";

const [apk, variant] = process.argv.slice(2);
const APP = "com.litojace.elementarena";
const CSS = {
  plain: "",
  "no-deck": ".welcome-deck{display:none!important}",
  "still-deck": ".welcome-deck *{animation:none!important}",
  "no-crew": ".deck-crew{display:none!important}",
};
if (!(variant in CSS)) throw new Error(`title-probe: no variant "${variant}"`);
const t0 = Date.now();
const say = (...a) =>
  console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}]`, ...a);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const within = (ms, call) =>
  Promise.race([
    call,
    sleep(ms).then(() => {
      throw new Error(`no answer in ${ms} ms`);
    }),
  ]);
const run = (cmd, ...args) => {
  try {
    return execFileSync(cmd, args, { encoding: "utf8", timeout: 15_000 });
  } catch (error) {
    return `failed: ${String(error.message).split("\n")[0]}`;
  }
};
const host = () =>
  run("ps", "-eo", "rss,pcpu,comm", "--sort=-rss")
    .split("\n")
    .filter((l) => /qemu|emulator/.test(l))
    .slice(0, 2)
    .map((l) => l.trim())
    .join(" | ") || "NO EMULATOR PROCESS";

run("adb", "install", "-r", apk);
run("adb", "logcat", "-c");
const log = spawn("adb", ["logcat", "-v", "time"]);
const lines = [];
log.stdout.setEncoding("utf8");
let rest = "";
log.stdout.on("data", (d) => {
  const all = (rest + d).split("\n");
  rest = all.pop();
  for (const l of all)
    if (
      /chromium|cr_|gfx|gralloc|EGL|GLES|Vulkan|goldfish|lowmem|lmkd|Killing|crash|DEBUG|FATAL|SurfaceFlinger|hwc|ANR|OutOfMemory|Watchdog/i.test(
        l,
      )
    )
      lines.push(`${((Date.now() - t0) / 1000).toFixed(1)} ${l.slice(0, 260)}`);
});
run("adb", "shell", "am", "start", "-W", "-n", `${APP}/.MainActivity`);
say("started");
let died = "";
try {
  const [device] = await _android.devices({ omitDriverInstall: true });
  const view = await device.webView({ pkg: APP }, { timeout: 60_000 });
  const page = await within(30_000, view.page());
  say("connected");
  const init = ({ css }) => {
    const put = () => {
      const style = document.createElement("style");
      style.textContent = css;
      document.head.append(style);
    };
    if (document.head) put();
    else addEventListener("DOMContentLoaded", put);
    window.__f = 0;
    const tick = () => (window.__f++, requestAnimationFrame(tick));
    requestAnimationFrame(tick);
  };
  const arg = { css: CSS[variant] };
  await within(20_000, page.addInitScript(init, arg));
  await within(40_000, page.reload({ waitUntil: "commit" }));
  say("reloaded as", variant);
  let told = false;
  let frames = 0;
  while (Date.now() - t0 < 110_000) {
    await sleep(3000);
    let seen;
    try {
      seen = await within(
        9000,
        page.evaluate(() => ({
          at: Math.round(performance.now()),
          f: window.__f,
          curtain: !!document.querySelector("#server-startup"),
          boot: !!document.querySelector("#app-boot"),
          deck: document.querySelector(".welcome-deck")?.dataset.whole,
          moving: document.getAnimations().length,
        })),
      );
    } catch (error) {
      seen = { error: String(error.message).split("\n")[0] };
    }
    if (!told && seen.deck !== undefined) {
      told = true;
      say(
        "facts",
        JSON.stringify(
          await within(
            9000,
            page.evaluate(() => {
              const gl = document.createElement("canvas").getContext("webgl");
              const ext = gl?.getExtension("WEBGL_debug_renderer_info");
              return {
                effects: document.documentElement.dataset.uiEffects,
                memory: navigator.deviceMemory,
                cores: navigator.hardwareConcurrency,
                renderer: ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
                agent: navigator.userAgent,
                files: performance.getEntriesByType("resource").length,
              };
            }),
          ).catch((e) => String(e)),
        ),
      );
    }
    say(JSON.stringify(seen), `+${(seen.f ?? frames) - frames} frames`, host());
    frames = seen.f ?? frames;
    if (host().startsWith("NO")) {
      died = "the emulator's process is gone";
      break;
    }
  }
  if (!died) {
    run("adb", "exec-out", "screencap", "-p");
    const alive = run("adb", "shell", "echo", "alive").trim();
    if (alive !== "alive") died = `adb: ${alive}`;
    say(
      run("adb", "shell", "dumpsys", "meminfo", APP)
        .split("\n")
        .filter((l) => /TOTAL|Graphics|GL|EGL|Native Heap/.test(l))
        .join("\n"),
    );
  }
} catch (error) {
  died = String(error.message ?? error).split("\n")[0];
}
say(`RESULT ${variant}: ${died ? `DIED (${died})` : "ALIVE"}`);
say("host:", host(), "\n" + run("free", "-m"));
console.log(run("sh", "-c", "sudo dmesg | tail -25"));
console.log(`--- the phone's log (${lines.length} lines)`);
console.log(lines.slice(-110).join("\n"));
process.exit(died ? 1 : 0);
