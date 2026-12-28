// How long visual spec files take on one CI runner, from each test's last
// measured time (tests/visual/durations.json). For the lane script, which
// runs before anything is installed: it can't ask Playwright for the tests.

const seconds = (tests) => tests.reduce((sum, s) => sum + s, 0);

/** Each measured spec file's time in seconds, by file name. */
function timesByFile(durations) {
  const tests = new Map();
  for (const [key, time] of Object.entries(durations)) {
    if (typeof time !== "number") continue;
    const file = key.split(" › ")[0];
    tests.set(file, [...(tests.get(file) ?? []), time]);
  }
  return new Map([...tests].map(([file, all]) => [file, seconds(all)]));
}

/** What a spec counts as when no spec at all has a measured time. */
const UNKNOWN_SECONDS = 600;

/** The time nine in ten measured specs stay under. */
function longSpec(times) {
  const sorted = [...times.values()].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length * 0.9)] ?? UNKNOWN_SECONDS;
}

/**
 * The time of each spec (paths under tests/visual/), longest first. One
 * with no measured time yet, a new file, counts as a long one and says so
 * (`measured: false`): never as nothing. A test added to a measured file
 * isn't in its file's time until the durations are fresh.
 */
export function specTimes(specs, durations) {
  const times = timesByFile(durations);
  return specs
    .map((path) => {
      const spec = path.replace(/^tests\/visual\//, "");
      const time = times.get(spec);
      return {
        spec,
        minutes: (time ?? longSpec(times)) / 60,
        measured: time !== undefined,
      };
    })
    .sort((a, b) => b.minutes - a.minutes);
}
