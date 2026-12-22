# claude/ultimates-18, as patches

The branch's commits, on main a3ab275bd (the 1.1 train is in it), kept here
until the branch itself may be pushed:

    git switch -c claude/ultimates-18 a3ab275bd && git am -3 0001-*.patch 0002-*.patch

Taken from claude/ultimates-upgrade 58af34d15, with no cosmetics file changed.
The sounds come after #1595.

Done by hand:

- `tests/unit/radiant-flare.test.ts`: the new flare's checks and main's check
  that a Kindled flare's wind-up is wider, measured on the floor it fills.
- `docs/signature-effects.md`: main's scenes and the 18 ultimates.
- `ultimate-fx/flare-reach.ts` goes: `radiant-flare.ts` does its job.

Sound patches: claude/skill-sounds-v2 f64b54650, `mind-maze-walls.patch`, then
`three-ultimates.patch` (only after the owner's yes). Both apply with `git am`
on the two halves and the ultimates together.

`compare-1` to `compare-6`: five moments of each ultimate, 58af34d15 above, the
first trial below.
