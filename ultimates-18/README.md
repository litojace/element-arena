# claude/ultimates-18, as patches

The branch's commits, on main a3ab275bd (the 1.1 train is in it), kept here
until the branch itself may be pushed:

    git switch -c claude/ultimates-18 a3ab275bd && git am -3 000*.patch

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

`drake`: Sunfire Pillar's drake at 0.60, 0.64, 0.68 and 0.72 s, before the
third commit above, after it below. `flame-feet-a` and `flames-moths-a`: the
flames and moths today on the left, with claude/skills-upgrade-a on the right.

## Skills A, B and C: onto this branch once it is pushed

It was rebuilt, not merged, so a plain merge conflicts in about 30 files. A
joining commit tells git it follows 58af34d15, and two or three are left:

    git fetch origin claude/ultimates-18
    U=$(git rev-parse FETCH_HEAD)
    git merge --no-commit $(git commit-tree "$U^{tree}" -p 58af34d15 -p $U -m "claude/ultimates-18 follows 58af34d15 [skip ci]")

Keep your own side in `battle-kit.ts`, `battle/arena-scene.ts` and
`fx-engine.ts` (only where git marks a conflict, not the whole file), and take
your own `tests/unit/fighter-spots.test.ts` back whole
(`git checkout HEAD -- <file>`): it calls `setFighters` your way. Every
cosmetics file is then main's.
