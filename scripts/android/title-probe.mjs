// Throwaway: which part of the title brings the emulator down. Launches the
// app again and again as one variant. A launch the emulator goes in is counted
// as that launch's; then the log gets what the page last said, the phone's own
// last lines and the emulator's crash file, and a fresh emulator goes on.
//   node scripts/android/title-probe.mjs <apk> <variant> [rounds]
//   node scripts/android/title-probe.mjs <apk> self-test
import { spawn } from "node:child_process";
import { openSync, readFileSync } from "node:fs";
import { _android } from "@playwright/test";
import { readCores } from "./core-stack.mjs";
import { readDump } from "./crash-stack.mjs";
import { phonePicture } from "./phone-picture.mjs";
import {
  PROGRAM,
  abort,
  adbAnswers,
  emulatorRuns,
  itsLastWords,
  memory,
  newDumps,
  renderer,
  restart,
  run,
  sleep,
  whatBecameOfIt,
} from "./emulator.mjs";

const [apk, variant, rounds = "20"] = process.argv.slice(2);
const APP = "com.litojace.elementarena";
const VARIANTS = {
  plain: "",
  // As it is, until two deaths have left their core files.
  stack: "",
  // As it is, drawn by the emulator's newer renderer (PROBE_GPU, set by the
  // workflow), with a picture of the phone's screen from every launch.
  swangle: "",
  // The cover goes and the scene comes at once, with no fade.
  "no-fade":
    "#server-startup,#server-startup *,.welcome-deck>*{transition:none!important;animation:none!important}",
  // The skill tiles are never asked for: they start to come half a second or
  // so after the cover goes, about when the emulator does.
  "no-tiles": "",
  "no-crew": ".deck-crew{display:none!important}",
  "no-deck": ".welcome-deck{display:none!important}",
  // Two launches, the emulator aborted by the script in the first: does the
  // log say what it should, and does a fresh one go on?
  "self-test": "",
};
if (!(variant in VARIANTS))
  throw new Error(`title-probe: no variant "${variant}"`);
/** The versions that run on an emulator this script started from the first
 *  launch on: its own lines and its core file are read. */
const ownEmulator = variant === "stack" || variant === "swangle";
const t0 = Date.now();
const say = (...a) =>
  console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}]`, ...a);
const within = (ms, call) =>
  Promise.race([
    call,
    sleep(ms).then(() => {
      throw new Error(`no answer in ${ms} ms`);
    }),
  ]);

// --- in the page -----------------------------------------------------------
const init = ({ css, withTiles }) => {
  const put = () => {
    const style = document.createElement("style");
    style.textContent = css;
    document.head.append(style);
  };
  if (document.head) put();
  else addEventListener("DOMContentLoaded", put);
  // (Room for every tile: 250 entries by default.)
  performance.setResourceTimingBufferSize(2000);
  // The tiles as they are asked for (quiet-queue.ts, by an Image's src).
  let asked = 0;
  const src = Object.getOwnPropertyDescriptor(
    HTMLImageElement.prototype,
    "src",
  );
  Object.defineProperty(HTMLImageElement.prototype, "src", {
    ...src,
    set(url) {
      const tile = /\/tile-[\w-]+\.webp$/.test(url);
      if (tile) asked++;
      if (!tile || withTiles) src.set.call(this, url);
    },
  });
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
  window.__look = () => ({
    at: Math.round(performance.now()),
    frames: w.frames,
    gaps: w.gaps,
    curtain: !!document.querySelector("#server-startup"),
    title: !!document.querySelector(".welcome-deck[data-whole]"),
    crew: [...document.querySelectorAll(".deck-crew img")].filter(
      (img) => img.complete && img.checkVisibility(),
    ).length,
    moving: document.getAnimations().length,
    effects: document.documentElement.dataset.uiEffects,
    asked,
    tiles: performance
      .getEntriesByType("resource")
      .filter((e) => /\/tile-[\w-]+\.webp$/.test(e.name)).length,
  });
  // The same twice a second to the phone's log, which is read as it comes: it
  // holds what the page said last when the emulator goes.
  setInterval(() => {
    const { gaps, ...now } = window.__look();
    console.log(`PROBE ${JSON.stringify({ ...now, gap: gaps.at(-1) })}`);
  }, 500);
};
const look = () => window.__look();

// --- the phone's own log ---------------------------------------------------
const PHONE_LOG = "/tmp/probe-logcat.log";
let phoneLog;
const followPhone = () => {
  phoneLog?.kill();
  run("adb", "logcat", "-c");
  const file = openSync(PHONE_LOG, "w");
  phoneLog = spawn("adb", ["logcat", "-v", "time"], {
    stdio: ["ignore", file, "ignore"],
  });
};
const sayPhoneLog = () => {
  const lines = readFileSync(PHONE_LOG, "utf8").split("\n");
  const pages = lines.filter((line) => line.includes("PROBE {"));
  for (const line of pages.slice(-4)) say(`LAST PAGE ${line.slice(0, 330)}`);
  const graphics = lines.filter(
    (line) =>
      !/PROBE \{|audio|E2E_Used/.test(line) &&
      /egl|gles|gralloc|gfxstream|goldfish|ranchu|hwc|surfaceflinger|hwui|chromium|vulkan| F\/|lowmemory/i.test(
        line,
      ),
  );
  for (const line of graphics.slice(-25)) say(`PHONE ${line.slice(0, 260)}`);
};

/** The phone's screen into the log. Without one the launch still counts. */
function sayPicture(round) {
  try {
    for (const line of phonePicture()) say(`PICTURE ${round} ${line}`);
  } catch (error) {
    say(`PICTURE ${round}: none (${String(error.message).split("\n")[0]})`);
  }
}

// --- a launch --------------------------------------------------------------
async function launch(round) {
  run("adb", "shell", "am", "force-stop", APP);
  await sleep(1500);
  run("adb", "shell", "am", "start", "-W", "-n", `${APP}/.MainActivity`);
  const [device] = await _android.devices({ omitDriverInstall: true });
  if (!device) throw new Error("adb lists no phone");
  const view = await device.webView({ pkg: APP }, { timeout: 60_000 });
  const page = await within(30_000, view.page());
  await within(
    20_000,
    page.addInitScript(init, {
      css: VARIANTS[variant],
      withTiles: variant !== "no-tiles",
    }),
  );
  await within(40_000, page.reload({ waitUntil: "commit" }));
  const until = Date.now() + 45_000;
  let seen, error;
  while (Date.now() < until) {
    await sleep(2000);
    try {
      seen = await within(12_000, page.evaluate(look));
      error = undefined;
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
  if (variant === "self-test" && round === 1) abort();
  if (variant === "swangle") sayPicture(round);
  else run("adb", "exec-out", "screencap", "-p");
  await within(10_000, device.close()).catch(() => {});
  if (!adbAnswers()) throw new Error("adb is gone");
  const stalled = (seen?.gaps ?? []).reduce((n, [, ms]) => n + ms, 0);
  const longest = Math.max(0, ...(seen?.gaps ?? []).map(([, ms]) => ms));
  say(
    `LAUNCH ${variant} ${round}: fine, stalled ${stalled} ms, longest ${longest} ms`,
    JSON.stringify(seen),
    error ?? "",
  );
  say(`MEMORY ${variant} ${round}: ${memory()}`);
  return !!seen?.title && !seen.curtain;
}

/** Whatever a dead emulator left to say. */
async function sayWhy() {
  sayPhoneLog();
  if (ownEmulator)
    for (const line of readCores(PROGRAM)) say(`CORE ${line.slice(0, 600)}`);
  for (const line of itsLastWords()) say(`EMULATOR ${line.slice(0, 260)}`);
  const dumps = await newDumps();
  if (!dumps.length) say("CRASH FILE: none");
  for (const file of dumps)
    try {
      for (const line of readDump(file)) say(`CRASH ${line}`);
    } catch (error) {
      say(`CRASH FILE ${file}: not read (${error.message})`);
    }
}

/** The app in, and the phone's own first minute of work over, before anything
 *  is measured. */
async function makeReady() {
  run("adb", "install", "-r", apk);
  await sleep(60_000);
  if (ownEmulator) for (const line of renderer()) say(`RENDERER ${line}`);
  followPhone();
}

// (An emulator of this script's own: its lines are kept with their times.)
if (ownEmulator) await restart();
await makeReady();
const total = variant === "self-test" ? 2 : Number(rounds);
const deaths = [];
const unmeasured = [];
const untitled = [];
let done = 0;
for (let round = 1; round <= total; round++) {
  done = round;
  try {
    if (!(await launch(round))) untitled.push(round);
    continue;
  } catch (error) {
    const why = String(error.message ?? error).split("\n")[0];
    const went = await whatBecameOfIt();
    if (!went) {
      unmeasured.push(round);
      say(
        `LAUNCH ${variant} ${round}: no measure, the emulator lives (${why})`,
      );
      continue;
    }
    deaths.push(round);
    say(`LAUNCH ${variant} ${round}: THE EMULATOR WENT (${went}; ${why})`);
  }
  await sayWhy();
  if (round === total || (variant === "stack" && deaths.length === 2)) break;
  try {
    await restart();
    await makeReady();
  } catch (error) {
    say(`STOPPED after ${round}: ${error.message}`);
    break;
  }
}
say(
  `RESULT ${variant}: the emulator went in ${deaths.length} of ${done} launches (${deaths.join(", ") || "none"}); not measured: ${unmeasured.join(", ") || "none"}; no title: ${untitled.join(", ") || "none"}`,
);
phoneLog?.kill();
process.exit(0);
