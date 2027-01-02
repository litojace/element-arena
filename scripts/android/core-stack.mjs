// Throwaway: where the emulator was when it crashed, from the core file the
// system writes (it dies of a segmentation fault that its own crash handler
// doesn't catch). A core holds the process's memory, its environment too, and
// this log is public: gdb's own words never go out, only the lines SAFE knows,
// and the file is deleted once read.
//   node scripts/android/core-stack.mjs <folder>
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

/** Where the workflow has the system put them (kernel.core_pattern). */
export const CORES = "/mnt/cores";
const SAFE =
  /^(#\d+ |Thread \d+ |Program terminated with signal |=> 0x|fault address )/;
/** Before the core is opened (gdb shows a frame as it opens one). No argument's
 *  value: one could be a text out of its memory. */
const FIRST = [
  "set pagination off",
  "set print frame-arguments none",
  "set print entry-values no",
];
const ASK = [
  'printf "fault address %p\\n", $_siginfo._sifields._sigfault.si_addr',
  "x/i $pc",
  "bt 40",
  "thread apply all bt 6",
];

/** The crashed thread's stack, then how many other threads stood where. */
export function readCore(file, program) {
  const mb = Math.round(statSync(file).size / 1e6);
  const words = execFileSync(
    "gdb",
    [
      "-nx",
      "-batch",
      ...FIRST.flatMap((line) => ["-iex", line]),
      ...ASK.flatMap((line) => ["-ex", line]),
      program,
      file,
    ],
    {
      encoding: "utf8",
      timeout: 300_000,
      maxBuffer: 64 << 20,
      stdio: ["ignore", "pipe", "ignore"],
    },
  );
  const lines = words
    .split("\n")
    .filter((line) => SAFE.test(line))
    // (Nor any text, should one slip through.)
    .map((line) => line.replace(/".*"/g, '"…"'));
  const others = lines.findIndex((line) => line.startsWith("Thread "));
  const crashed = lines.slice(0, others < 0 ? undefined : others);
  const where = new Map();
  let stack = [];
  const close = () => {
    if (!stack.length) return;
    const at = stack.join(" < ");
    where.set(at, (where.get(at) ?? 0) + 1);
    stack = [];
  };
  for (const line of others < 0 ? [] : lines.slice(others))
    if (line.startsWith("Thread ")) close();
    else stack.push(line.replace(/^#\d+ +(0x[0-9a-f]+ in )?/, ""));
  close();
  return [
    `${mb} MB`,
    ...crashed,
    ...[...where]
      .sort(([, a], [, b]) => b - a)
      .slice(0, 30)
      .map(([at, n]) => `${n} x ${at}`),
  ];
}

/** Every core in the folder, read and deleted. */
export function readCores(program, folder = CORES) {
  if (!existsSync(folder)) return [`no folder ${folder}`];
  const files = readdirSync(folder).map((name) => join(folder, name));
  if (!files.length) return ["none"];
  return files.flatMap((file) => {
    try {
      return readCore(file, program);
    } catch (error) {
      // (Not its message: it can quote what gdb wrote.)
      return [`not read (${error.code ?? error.status ?? "no status"})`];
    } finally {
      rmSync(file, { force: true });
    }
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href)
  for (const line of readCores(process.argv[3], process.argv[2]))
    console.log(line);
