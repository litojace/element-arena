# Lifecycle listener-order probe

Step C11 of [the code-health plan](../../docs/code-health-plan.md) moves the
game's lifecycle listeners (`visibilitychange`, `pagehide`, `pageshow`,
`blur`, `focus`, `online`, `offline` on `window` or `document`) onto
`apps/client/src/app/lifecycle.ts`. A move must not change the order they
are added in, since that is the order they run in on an iPhone going home
and coming back.

The probe records that order. It wraps `EventTarget.addEventListener`
before the game loads and plays two flows in the visual harness:

- **duel:** start, the Lobby and a practice duel;
- **plaza:** start and the Plaza.

For each listener it writes the phase, the target, the event, the calling
file and function, and the options (`capture`, `once`, `passive`,
`signal`). For a listener added through an `app/lifecycle.ts` hook it
names the file that called the hook, so a pure move leaves the lists
identical.

## Running it

On the branch, then on a worktree of `origin/main`, and diff:

```bash
export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
PROBE_LABEL=branch npx playwright test --config scripts/lifecycle-probe/playwright.config.ts
git worktree add /tmp/wt-main origin/main && (cd /tmp/wt-main && npm ci &&
  PROBE_LABEL=main npx playwright test --config scripts/lifecycle-probe/playwright.config.ts)
diff /tmp/wt-main/test-results/lifecycle-probe/main.duel.txt test-results/lifecycle-probe/branch.duel.txt
diff /tmp/wt-main/test-results/lifecycle-probe/main.plaza.txt test-results/lifecycle-probe/branch.plaza.txt
```

Stop the harness's Vite server between the two runs
(`pkill -f tests/visual/vite.config`), or the second run reuses the
first's server and probes the same tree twice.

## What it doesn't see

- Listeners added only in a raid (Prismell's look-away hold,
  `prismatail-controls.ts`): read them in the code, or add a flow here.
- Capacitor's `resume` (`native.ts`), which only the native app has.
- The order WebKit fires the events in: only a real iPhone shows that.
