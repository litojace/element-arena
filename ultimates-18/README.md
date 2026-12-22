# claude/ultimates-18, rehearsed

`trial.patch` is all 18 ultimates on claude/for-1-1-effects 481f1852d, with no
cosmetics file changed. Once the 1.1 train is on main, start the branch from
main and run `git apply -3 --index trial.patch`, then the two sound patches.
Taken from claude/ultimates-upgrade 58af34d15.

Then `git am known-fighters.patch`, a commit of its own: `fx.fighters()` is a
function now.

By hand:

- `tests/unit/radiant-flare.test.ts`: the new flare's checks and main's check
  that a Kindled flare's wind-up is wider, measured on the floor it fills.
- `docs/signature-effects.md`: main's scenes and the 18 ultimates.
- `ultimate-fx/flare-reach.ts` goes: `radiant-flare.ts` does its job.
- `battle/arena-scene.ts`: the train's effects and sounds halves conflict with
  each other where a skill is cast (`predictCastEffect`). Keep both:
  `this.predictCastEffect(local, skill, input);` and
  `} else audio.windUp(skill.id, local.id);`

Sound patches: claude/skill-sounds-v2 f64b54650, `mind-maze-walls.patch`, then
`three-ultimates.patch` (only after the owner's yes). Both apply with `git am`
on the two halves and the ultimates together.

`compare-1` to `compare-6`: five moments of each ultimate, 58af34d15 above, the
trial below.
