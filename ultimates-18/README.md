# claude/ultimates-18, rehearsed

`trial.patch` is all 18 ultimates on claude/for-1-1-effects 481f1852d, with no
cosmetics file changed. Once the 1.1 train is on main, start the branch from
main and run `git apply -3 --index trial.patch`, then the two sound patches.
Taken from claude/ultimates-upgrade 58af34d15.

By hand:

- `tests/unit/radiant-flare.test.ts`: the new flare's checks and main's check
  that a Kindled flare's wind-up is wider, measured on the floor it fills.
- `docs/signature-effects.md`: main's scenes and the 18 ultimates.
- `ultimate-fx/flare-reach.ts` goes: `radiant-flare.ts` does its job.
