// Each visual test's time on CI, read from the job logs of a full run.
//
// The same file as the visual-durations artifact, for a session whose network
// can't download artifacts: every shard's log prints each test with its time.
//
//   node scripts/visual-durations-from-logs.mjs <run id>
//
// Take a green full run on main: it writes tests/visual/durations.json.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  DURATIONS,
  recordDuration,
  sortedDurations,
  testKey,
} from "./visual-shards.mjs";

const REPO = "repos/litojace/element-arena";
const MARKS = { "✓": "passed", "✘": "failed", "-": "skipped" };
const MS = { ms: 1, s: 1000, m: 60_000, h: 3_600_000 };
/** "<time>Z   ✓  12 tests/visual/a.spec.ts:3:1 › describe › title (retry #1) (1.2m)" */
const TEST_LINE =
  /^\S+Z\s+([✓✘-])\s+\d+ tests\/visual\/(\S+?):\d+:\d+ › (.+?)(?: \(retry #\d+\))?(?: \(([\d.]+)(ms|s|m|h)\))?$/;
const COLOURS = /\x1b\[[0-9;]*[A-Za-z]/g;

/** One attempt at a test as a log line tells it, or null for any other line.
 *  A skipped test prints no time: it took none. */
export function attemptIn(line) {
  const m = TEST_LINE.exec(line.replace(COLOURS, "").trimEnd());
  if (!m) return null;
  const [, mark, file, title, amount, unit] = m;
  return {
    key: testKey(file, [title]),
    result: {
      status: MARKS[mark],
      duration: amount ? Math.round(Number(amount) * MS[unit]) : 0,
    },
  };
}

/** Every test's time in seconds, from the shards' logs. */
export function durationsInLogs(logs) {
  const times = {};
  const passed = new Set();
  for (const log of logs)
    for (const line of log.split("\n")) {
      const attempt = attemptIn(line);
      if (attempt) recordDuration(times, passed, attempt.key, attempt.result);
    }
  return sortedDurations(times);
}

const gh = (...args) =>
  execFileSync("gh", ["api", ...args], {
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });

/** The logs of a run's shards; throws unless every shard passed. */
function shardLogs(run) {
  const { jobs } = JSON.parse(
    gh(`${REPO}/actions/runs/${run}/jobs?per_page=100`),
  );
  const shards = jobs.filter((j) => /^visual \(\d+ of \d+\)$/.test(j.name));
  const total = Number(shards[0]?.name.match(/of (\d+)/)[1] ?? 0);
  const green = shards.filter((j) => j.conclusion === "success");
  if (!total || green.length !== total)
    throw new Error(
      `run ${run}: ${green.length} of ${total} shards green; take a green full run`,
    );
  return green.map((j) => gh(`${REPO}/actions/jobs/${j.id}/logs`));
}

function main([run]) {
  if (!/^\d+$/.test(run ?? ""))
    throw new Error(
      "usage: node scripts/visual-durations-from-logs.mjs <run id>",
    );
  const times = durationsInLogs(shardLogs(run));
  writeFileSync(DURATIONS, JSON.stringify(times, null, 2) + "\n");
  const all = Object.values(times);
  const minutes = Math.round(all.reduce((a, b) => a + b, 0) / 60);
  console.log(
    `${all.length} tests, ${minutes} min in all, written to ${DURATIONS}`,
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url))
  main(process.argv.slice(2));
