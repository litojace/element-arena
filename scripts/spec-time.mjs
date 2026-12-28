// How long visual spec files take on one CI runner, from each test's last
// measured time (tests/visual/durations.json). For the lane script, which
// runs before anything is installed: it can't ask Playwright for the tests.

/**
 * The time of each spec (paths under tests/visual/), longest first. One
 * with no measured time yet, a new file, has `minutes: null`: whoever adds
 * the times up counts it as short, and says that it isn't known. A test
 * added to a measured file isn't in its file's time until the durations are
 * fresh.
 */
export function specTimes(specs, durations) {
  const seconds = new Map();
  for (const [key, time] of Object.entries(durations)) {
    if (typeof time !== "number") continue;
    const file = key.split(" › ")[0];
    seconds.set(file, (seconds.get(file) ?? 0) + time);
  }
  return specs
    .map((path) => {
      const spec = path.replace(/^tests\/visual\//, "");
      const time = seconds.get(spec);
      return { spec, minutes: time === undefined ? null : time / 60 };
    })
    .sort((a, b) => (b.minutes ?? 0) - (a.minutes ?? 0));
}
