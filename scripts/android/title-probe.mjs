// Throwaway: which part of the title brings the emulator down. Launches the
// app again and again as one variant, and prints how long each launch took to
// stand still and draw freely, and the round the emulator died in.
//   node scripts/android/title-probe.mjs <apk> <variant> [rounds]
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { _android } from "@playwright/test";

const [apk, variant, rounds = "8"] = process.argv.slice(2);
const APP = "com.litojace.elementarena";
const VARIANTS = {
  plain: {},
  "no-deck": { css: ".welcome-deck{display:none!important}" },
  "no-crew": { css: ".deck-crew{display:none!important}" },
  // The ship, sky and clouds out, the crew as it is.
  "only-crew": {
    css: ".welcome-deck img{display:none!important}.deck-crew img{display:block!important}",
  },
  // The crew as ready pictures in place of its drawings.
  "crew-pictures": { crew: true },
};
if (!(variant in VARIANTS))
  throw new Error(`title-probe: no variant "${variant}"`);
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
    return execFileSync(cmd, args, {
      encoding: "utf8",
      timeout: 20_000,
      maxBuffer: 64 << 20,
    });
  } catch (error) {
    return `failed: ${String(error.message).split("\n")[0]}`;
  }
};
const emulatorRuns = () => /qemu-system/.test(run("ps", "-eo", "comm"));
/** The emulator's own memory on the runner, and what the runner has left. */
const memory = () => {
  const rss = run("ps", "-eo", "rss,comm")
    .split("\n")
    .filter((line) => line.includes("qemu-system"))
    .reduce((kb, line) => kb + Number.parseInt(line, 10), 0);
  const left = /MemAvailable:\s+(\d+)/.exec(run("cat", "/proc/meminfo"))?.[1];
  return `emulator ${Math.round(rss / 1024)} MB, runner has ${Math.round(Number(left) / 1024)} MB left`;
};
/** Why a process went: the kernel's own lines (out of memory, a fault). */
const kernelSays = () =>
  run("sudo", "dmesg", "-T")
    .split("\n")
    .filter((line) =>
      /out of memory|oom|killed process|segfault|trap |general protection/i.test(
        line,
      ),
    )
    .slice(-8)
    .join("\n") || "nothing about memory or a fault";

const { css = "", crew } = VARIANTS[variant];
const arg = {
  css,
  crew: crew
    ? JSON.parse(
        readFileSync(new URL("title-probe-crew.json", import.meta.url), "utf8"),
      )
    : null,
};
const init = ({ css, crew }) => {
  const put = () => {
    const style = document.createElement("style");
    style.textContent = css;
    document.head.append(style);
  };
  if (document.head) put();
  else addEventListener("DOMContentLoaded", put);
  if (crew) {
    const own = Object.getOwnPropertyDescriptor(Element.prototype, "innerHTML");
    Object.defineProperty(Element.prototype, "innerHTML", {
      ...own,
      set(markup) {
        const swapped = String(markup).replace(
          /(data-crew="(\w+)"[^>]*><img class="" src=")data:image\/svg[^"]*/g,
          (all, before, id) => {
            window.__swapped = (window.__swapped ?? 0) + 1;
            return before + crew[id];
          },
        );
        own.set.call(this, swapped);
      },
    });
  }
  // (Room for every tile: 250 entries by default.)
  performance.setResourceTimingBufferSize(2000);
  // Every gap between two frames over a quarter of a second.
  const w = (window.__probe = { frames: 0, gaps: [], last: 0 });
  const tick = (now) => {
    if (w.last && now - w.last > 250)
      w.gaps.push([Math.round(w.last), Math.round(now - w.last)]);
    w.last = now;
    w.frames++;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};
const look = () => ({
  at: Math.round(performance.now()),
  frames: window.__probe?.frames,
  gaps: window.__probe?.gaps,
  curtain: !!document.querySelector("#server-startup"),
  // main has no deck: its sign-in card up is its screen whole.
  title: document.querySelector(".welcome-deck")
    ? !!document.querySelector(".welcome-deck[data-whole]")
    : !!document.querySelector(".welcome-gate"),
  crew: document.querySelectorAll(".deck-crew img").length,
  swapped: window.__swapped ?? 0,
  effects: document.documentElement.dataset.uiEffects,
  tiles: performance
    .getEntriesByType("resource")
    .filter((e) => /\/tile-[\w-]+\.webp$/.test(e.name)).length,
});

/** What the launch under way last showed, and when: where it was if the
 *  emulator goes. */
let last = "nothing yet";
/** One launch. Answers how long it stalled, or throws. */
async function launch(round) {
  last = "nothing yet";
  run("adb", "shell", "am", "force-stop", APP);
  await sleep(1500);
  run("adb", "shell", "am", "start", "-W", "-n", `${APP}/.MainActivity`);
  const [device] = await _android.devices({ omitDriverInstall: true });
  const view = await device.webView({ pkg: APP }, { timeout: 60_000 });
  const page = await within(30_000, view.page());
  await within(20_000, page.addInitScript(init, arg));
  await within(40_000, page.reload({ waitUntil: "commit" }));
  const until = Date.now() + 45_000;
  let seen, error;
  while (Date.now() < until) {
    await sleep(2000);
    try {
      seen = await within(12_000, page.evaluate(look));
      error = undefined;
      last = `${((Date.now() - t0) / 1000).toFixed(1)} s: ${JSON.stringify(seen)}`;
    } catch (e) {
      error = String(e.message).split("\n")[0];
      if (!emulatorRuns()) throw new Error("the emulator's process is gone");
      continue;
    }
    const quiet =
      seen.title &&
      !seen.curtain &&
      seen.at - (seen.gaps.at(-1)?.[0] ?? 0) > 6e3;
    if (quiet) break;
  }
  const shot = run("adb", "exec-out", "screencap", "-p").length;
  await device.close().catch(() => {});
  if (run("adb", "shell", "echo", "alive").trim() !== "alive")
    throw new Error(`adb is gone (screenshot ${shot})`);
  const stalled = (seen?.gaps ?? []).reduce((n, [, ms]) => n + ms, 0);
  const longest = Math.max(0, ...(seen?.gaps ?? []).map(([, ms]) => ms));
  say(
    `ROUND ${variant} ${round}: stalled ${stalled} ms, longest ${longest} ms`,
    JSON.stringify(seen),
    error ?? "",
  );
  say(`MEMORY ${variant} ${round}: ${memory()}`);
}

run("adb", "install", "-r", apk);
// The phone's own first minute of work, over before anything is measured.
await sleep(60_000);
let died = "";
let round = 1;
for (; round <= Number(rounds); round++) {
  try {
    await launch(round);
  } catch (error) {
    const why = String(error.message ?? error).split("\n")[0];
    if (!emulatorRuns()) {
      died = `round ${round}: ${why}; last seen at ${last}`;
      break;
    }
    say(`ROUND ${variant} ${round}: no measure (${why})`);
  }
}
say(`KERNEL ${variant}: ${kernelSays()}`);
say(`MEMORY ${variant} at the end: ${memory()}`);
say(`RESULT ${variant}: ${died ? `DIED in ${died}` : `ALIVE after ${rounds}`}`);
process.exit(0);
