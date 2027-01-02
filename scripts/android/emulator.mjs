// Throwaway: the emulator as the probe needs it: is it there, its memory, its
// crash files, and a fresh one after a death. Started the way the CI action
// starts it, so every launch is measured on the same phone.
import { execFileSync, spawn } from "node:child_process";
import { existsSync, openSync, readFileSync } from "node:fs";
import { dumpsIn } from "./crash-stack.mjs";

const SDK = process.env.ANDROID_HOME ?? "/usr/local/lib/android/sdk";
/** The program itself: what emulator/emulator starts for -no-window. */
export const PROGRAM = `${SDK}/emulator/qemu/linux-x86_64/qemu-system-x86_64-headless`;
/** Which of the emulator's software renderers draws the phone. */
const GPU = process.env.PROBE_GPU || "swiftshader_indirect";
const OPTIONS = `-port 5554 -avd test -no-window -gpu ${GPU} -no-snapshot -noaudio -no-boot-anim`;
const CRASHES = "/tmp/android-runner";
const LOG = "/tmp/probe-emulator.log";

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const run = (cmd, ...args) => {
  try {
    return execFileSync(cmd, args, {
      encoding: "utf8",
      timeout: 20_000,
      maxBuffer: 64 << 20,
      stdio: ["ignore", "pipe", "ignore"],
    });
  } catch (error) {
    return `failed: ${String(error.message).split("\n")[0]}`;
  }
};

const processes = () =>
  run("ps", "-eo", "pid,rss,stat,comm")
    .split("\n")
    .map((line) => /^\s*(\d+)\s+(\d+)\s+(\S+)\s+(qemu-system.*)$/.exec(line))
    .filter((m) => m && !m[3].startsWith("Z"))
    .map((m) => ({ pid: Number(m[1]), kb: Number(m[2]) }));
export const emulatorRuns = () => processes().length > 0;
export const adbAnswers = () =>
  run("adb", "shell", "echo", "alive").trim() === "alive";

/** The emulator's own memory on the runner, and what the runner has left. */
export const memory = () => {
  const kb = processes().reduce((sum, p) => sum + p.kb, 0);
  const left = /MemAvailable:\s+(\d+)/.exec(run("cat", "/proc/meminfo"))?.[1];
  return `emulator ${Math.round(kb / 1024)} MB, runner has ${Math.round(Number(left) / 1024)} MB left`;
};

/** After a launch that went wrong: did the emulator go in it? One that stands
 *  still is given 60 s to go by itself or to answer again, then stopped with
 *  an abort, so it leaves a crash file too. */
export async function whatBecameOfIt() {
  for (let i = 0; i < 12; i++) {
    if (!emulatorRuns()) return `went by itself${ended && ` (${ended})`}`;
    if (adbAnswers()) return "";
    await sleep(5000);
  }
  abort();
  await sleep(10_000);
  return "stood still for 60 s and was stopped by this script";
}
export const abort = () =>
  processes().forEach((p) => process.kill(p.pid, "SIGABRT"));

let read = new Set();
/** The crash files not read yet, once the crash handler has written them. */
export async function newDumps() {
  for (let i = 0; i < 6; i++) {
    const fresh = dumpsIn(CRASHES).filter((file) => !read.has(file));
    if (fresh.length) {
      await sleep(3000);
      read = new Set([...read, ...fresh]);
      return fresh;
    }
    await sleep(5000);
  }
  return [];
}

/** The last lines of an emulator this script started, each with the time it
 *  came, as the phone's log has. (The first one writes into the job's own.) */
export const itsLastWords = () =>
  existsSync(LOG)
    ? readFileSync(LOG, "utf8").trimEnd().split("\n").slice(-40)
    : [];

/** The renderer an emulator this script started says it uses, and the one the
 *  phone sees. Throws when it isn't the one asked for. */
export function renderer() {
  const own = readFileSync(LOG, "utf8")
    .split("\n")
    .filter((line) =>
      /gles_mode_selected|Graphics (Adapter|API Version)/.test(line),
    );
  const phone = run("adb", "shell", "dumpsys", "SurfaceFlinger")
    .split("\n")
    .filter((line) => /^\s*GLES: /.test(line));
  const words = [...own, ...phone].map((line) => line.trim());
  if (GPU === "swangle" && !/angle/i.test(words.join("\n")))
    throw new Error(
      `emulator: asked for swangle, nothing says so: ${words.join(" | ")}`,
    );
  return words;
}

/** Runs a command and puts the time (UTC) before each line it writes; ends as
 *  the command does. */
const TIMED = `set -o pipefail
ulimit -c unlimited
"$@" 2>&1 | while IFS= read -r line; do
  printf '%(%H:%M:%S)T %s\\n' -1 "$line"
done`;
/** How the last emulator this script started ended. */
let ended = "";
/** A fresh emulator after a death. */
export async function restart() {
  for (const p of processes()) process.kill(p.pid, "SIGKILL");
  const log = openSync(LOG, "w");
  const fresh = spawn(
    "bash",
    [
      "-c",
      TIMED,
      "emulator",
      `${SDK}/emulator/emulator`,
      ...OPTIONS.split(" "),
    ],
    { detached: true, stdio: ["ignore", log, log] },
  );
  ended = "";
  fresh.on("exit", (code, signal) => {
    ended = signal ? `signal ${signal}` : `exit code ${code}`;
  });
  fresh.unref();
  for (let i = 0; i < 60; i++) {
    await sleep(5000);
    if (run("adb", "shell", "getprop", "sys.boot_completed").trim() === "1") {
      for (const scale of [
        "window_animation_scale",
        "transition_animation_scale",
        "animator_duration_scale",
      ])
        run("adb", "shell", "settings", "put", "global", scale, "0.0");
      run("adb", "shell", "input", "keyevent", "82");
      return;
    }
  }
  throw new Error("emulator: no boot in 5 minutes");
}
