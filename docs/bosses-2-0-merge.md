# Bosses 2.0: bringing it together with the rest

How `claude/bosses-2-0` joins the other branches of 2.0. What the redesign
itself must keep: [bosses-2-0-notes.md](bosses-2-0-notes.md).

## The order

They come together on one collecting branch, cut from main once
`release/ios-1.1` has moved, each by a PR of its own (issue 320, agreed by both
accounts on 23 December). Conflicts checked that day with `git merge-tree`.
Each branch first merges main into itself, so its own conflicts with main are
settled by the session that knows them.

| #   | Branch                                                                                                                                    | Conflicts with main           | With those before it                                                             |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- | -------------------------------------------------------------------------------- |
| 1   | `claude/champions-2-0`                                                                                                                    | 4, all `skins/` Goldmend kits | –                                                                                |
| 2   | `claude/bosses-2-0`                                                                                                                       | none                          | none                                                                             |
| 3   | Account 2's 18 ultimates and 72 moves: `claude/ultimates-lighter` (or the newest of `ultimates-*`), `claude/skills-upgrade-a`, `-b`, `-c` | none (`ultimates-18`: 1)      | Champions: the same 4 Goldmend files, gone once Champions has main. Bosses: none |
| 4   | `claude/boss-skills-2-0`                                                                                                                  | 16, 15 of them player effects | Bosses: 4, settled below. Step 3: 30, below                                      |
| 5   | The story's chapters                                                                                                                      | none (chapter 7, the finale)  | Bosses: 12. Champions: 6. Boss skills: 4. Listed below                           |

- **Bosses before their skills:** the skills read where a mouth, a claw or a
  trunk is from the body that is drawn.
- **Account 2's effects between them** (LEAD): their moves and ultimates are
  fitted to the new bodies and filmed again on them. Boss skills carries an
  older copy of `claude/ultimates-upgrade`, so once the newest one is in, it
  merges that and **takes account 2's side in every player-effect file**
  (`ultimate-fx/`, `skins/signature/`, `skins/collection-fx.ts`,
  `skins/raid-victory-fx.ts`, `shop-preview.ts` and their tests and docs).
  `fx-engine.ts`, `battle-kit.ts` and `battle/arena-scene.ts` need both sides:
  the bosses' effects draw through them too. `skills-upgrade-a`, `-b` and `-c`
  conflict with each other in 17 to 28 files: they join each other first, by
  their own sessions. Their new sounds follow them.
- **The story last:** its comics lay poses over the bodies, and its pictures of
  the Keepers are painted from them. If a chapter reaches main first, nothing
  changes but who settles its conflicts: this branch, as it merges main.
- **Whoever joins the two paints the Keepers again in that same merge**
  (`npx playwright test --config scripts/keeper-paint/playwright.config.ts`,
  the story's own script). Today's drawings look as they did, but their files
  and the record of a boss's page changed shape here (`canvas`, not `pages`):
  an older record leaves the comics without their whole cast. Done on
  `claude/story-on-new-cast`; again after any change to a boss's rig.
- **`claude/story-on-new-cast` changes the bosses' kit too**: on Phaser's
  canvas renderer (the comics) `kit/page.ts` puts a piece's cells back
  together (`kit/whole-pieces.ts`); a fight, on WebGL, places what it did
  (tried on all seven, 23 Dec: same frames, same pixels). `painted/inputs/` will conflict: take either side, then
  run `scripts/boss-redesign/pictures.ts` and commit what it writes.

**Tried on 23 Dec:** main `64ad0eeb8`, Champions `d48e1a1b0` and this branch
`d0d2416b9` in one copy: Bosses merged without a conflict, the typecheck is
clean, and 8,758 unit tests pass. Two fail, both asking for painted or measured
files to be made again after the merge: `plaza-painted` and
`redesign-bounds-fresh` (132 champion looks). Each test prints its command. In
`animation/rig-raster.ts`, take Champions' side: it replaces main's `handOver`
on purpose.

`scripts/merge-lane.mjs` and CI compare a branch with `origin/main`: a PR into
the collecting branch may be judged on all of 2.0. Check that before the first.

Only `scripts/ult-video/ult-video.spec.ts` is changed by both Champions and
Bosses, and it merges by itself.

## After the last merge

1. `npx vitest run tests/unit/boss-pictures.test.ts`. A boss's page is stale if
   any file it is painted with changed; then `scripts/boss-redesign/pictures.ts`
   and commit `painted/`.
2. `scripts/keeper-paint` again, on the new bodies.
3. The seven designs are on (`boss-redesign/in-use.ts`, 24 December). Register the
   seven skills (`boss-skills/switch.ts`) in one commit of its own, so it can be
   reverted alone. The unit tests that say nothing is registered change with it
   (`grep -rn "toBeUndefined\|toBe(false)" tests/unit/boss-skills*`).
4. Measure whole fights once more (`fights.ts`, on
   `claude/bosses-2-0-pictures`, `final-5/`; it needs both branches).
5. The README's raid pictures, and the full lane: battle files change.

**Open: a real phone.** Nothing here was measured on one. What the bodies and
attacks cost so far ([bosses-2-0-cost.md](bosses-2-0-cost.md)) comes from a
machine without a graphics chip. Try the collecting branch on a weak Android
phone, on Low, before it is turned on: Nightfall and Dream Tide alone against
the boss, and any raid with four raiders. The final bodies are d05bbf05e.

**Left as today: the end with Reduce motion.** A beaten boss goes straight to
its last pose there, and Tidelotl is gone in one frame, while the effects round
it fade. The poses (`boss-<name>.ts`) are shared with today's game, so a fade
is a change of its own, for both looks.

An installed game downloads more: the bosses' nine pages are 5.4 MB and the
skills' sheets 3.7 MB, all under `assets/*.webp`, which the service worker
keeps. In a fight only that raid's boss and sheets are in memory.

## File by file

Both were tried on throwaway merges (23 Dec), with everything switched on.

### The boss skills

The boss skills (`claude/boss-skills-2-0`, tried at `a1e7a5e5d`). Four
files conflict, all easy:

- `raid-emberwing-art.ts`, `raid-prismatail-art.ts`, `boss-snoozaku-rig.ts`:
  only their imports. Keep both sides.
- `boss-snoozaku.ts`: keep this branch's side. `trunk` comes from the build
  (`build.trunkAt`), so an attack finds the trunk of whichever body is drawn.

Rocks, chains, cymbals, the flame ring, the light lance, feathers, the wave
and the ink arm meet the new bodies with no change. **Snoozaku's grown trunk
does not:** the new eyes are level with its root, so a muzzle 30 px wide,
11 px down, covers both. At 20 px (its tip 15), 29 px down, both are clear.
Those numbers are for the new body only; today's keeps its own.

Tried again at `82cd990d4`, where the trunk takes such numbers from the body.
At the join, in `boss-snoozaku-rig.ts`, keep their `isLent` and `noteRoot`
lines (with `faces`) and add `grows: build?.trunkGrows`; give `SnoozakuBuild`
a `trunkGrows?: Grows`, and `snoozaku/build.ts`
`trunkGrows: { root: 20, tip: 15, lower: 29, furry: true }`. In
`boss-snoozaku.ts` the imports `TRUNK_AT` and `TRUNK_TIP` then go. Seen from
eight sides in three chapters: a crease at the face, no fold, eyes clear.

### Chapter 7

Chapter 7 (`claude/story-chapter-7`). Its twins drop in: the ribbon, the
faces, the droop and the room round them fit as they are.

- `boss-vector-twins-rig.ts` conflicts twice. Keep both fields (`pose`,
  `shade`), and lay the comic's pose over ours before the temper settles:
  `const P = { ...twinPose(o), ...o.pose }`, then `build?.temper?.settle(P, …)`.
- **What holds the ribbon.** Give a twin's pose `holds: 1` (its right on
  screen) or `-1`, and one front arm reaches out, its curl still at
  `TWIN_HOLD` (`boss-anchors/twin-hold.ts`) while the body bobs, in either
  drawing. The ribbon then ends at the curl, not under the bell, with no
  `LIFT`. Chapter 7 has it (`87e25e527`; its field `grips` reaches the rig as
  `holds`), and one set of its own ribbon numbers fits both drawings, so none
  change at the join.
- Eleven more files conflict, the other bosses' rigs and placements:
  `boss-cragmuff`, `boss-lumiwick`, `boss-snoozaku` and `boss-tidelotl` with
  their `-rig`, `boss-inkpurr-rig`, `raid-emberwing-art`, `boss-vector-twins`.
  Keep both sides' hooks: the comics lay a pose and looks of their own over
  ours, and need the exports `drawTidelotlStill` and `prewarmCloseAtlas`. Only
  the twins' two were joined by hand and tried; the rest are not.
- A comic's scene calls `prewarmAtlas` but never `queueAtlas`, so its picture is
  asked for only then, and the comic opens on the boss's plain shape until it
  lands (`boss-redesign/stand-in/`). Call `queueAtlas(scene)` in its
  `preload()` (`comic-rig-game.ts`). Not tried yet.

### The Keepers' pictures

`claude/story-finale` conflicts with the same rigs, and with `boss-prismell` and
its `-rig`. Its comics load six Keepers
as pictures painted by `scripts/keeper-paint`, with a small hook in
`boss-prismell-rig.ts` and `boss-snoozaku-rig.ts` (expect a conflict there).
Once both are on main, run it again on the new drawings and commit the
pictures; a unit test stays red until then.

### The other chapters

- Chapter 5 (`claude/story-chapter-5-stages`): `boss-cragmuff-rig`,
  `boss-prismell`.
- Chapter 6 (`claude/story-chapter-6`): `boss-cragmuff`, `boss-lumiwick` and
  `boss-tidelotl` with their `-rig`, `boss-inkpurr-rig`, `raid-emberwing-art`.
- Chapter 7 with Champions: `animation/rig.ts`, `animation/rig-raster.ts`,
  `skins/modern-designs`, `modern-fashion`, `modern-viet`, and the test
  harness's `champion-moves.ts`. With Boss skills: `animation/rig.ts`,
  `boss-snoozaku-rig`, `fx-engine.ts`, `raid-tidewyrm-art.ts`. Those are for
  their own sessions.
- Chapter 7 and the finale conflict with each other in over fifty files, all
  the story's own: they join each other first.
