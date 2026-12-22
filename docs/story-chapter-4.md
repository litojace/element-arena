# Chapter 4: the Drowsy Heights, where things are

The script is `docs/story/chapter-4.md` on `claude/story-design`. This page
says what builds it, what its comic added for every comic, and which
pictures have to be painted again when a champion's drawing changes.

| Part                              | Where                                                                                                                 |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Stages, stars and rewards         | `packages/shared/src/story/chapters/c4.ts`                                                                            |
| What T8 says                      | `packages/shared/src/story/lines/c4.ts`                                                                               |
| T8's fight and "Its Dream"        | `apps/server/src/story/keepers/snoozaku.ts` and `snoozaku-*.ts`; its numbers `packages/shared/src/story/its-dream.ts` |
| T8 on screen                      | `apps/client/src/story/keepers/snoozaku*.ts`                                                                          |
| Words in six languages            | `apps/client/src/i18n/areas/story/c4-*.ts`                                                                            |
| The comic                         | `chapters/chapter-4-*.ts`, a file per stop on the trail                                                               |
| Backdrops and things in the scene | `scenery/paint/heights*.ts` and `backdrops/heights.ts`                                                                |
| The Plaza by its fountain         | `scenery/paint/plaza*.ts` and `backdrops/plaza-fountain.ts` (shared: chapters 5 and 7 and the finale)                 |
| Who lives there                   | `cast/heights-residents.ts` (pets the game has) and `cast/snoozaku*.ts` (the raid's own drawing)                      |
| Its sounds                        | `cues/heights.ts` and `cues/plaza.ts`                                                                                 |

(`chapters/`, `scenery/`, `backdrops/`, `cast/` and `cues/` are in
`apps/client/src/story/comic/`.)

## Champions and Keepers: live or painted

Every champion in every panel is drawn live from its rig, and so are "you",
the residents and Snoozaku (the raid's rig, from an atlas of its own twice
as sharp: `prewarmCloseAtlas`). **No picture of this chapter or of the
Plaza has a champion painted into it**, so a new drawing needs nothing
painted again.

Two things are drawn to fit a champion and want a look when its drawing
changes:

- Astrabun's mallet, painted on its near arm: how far the arm turns in a
  blow (`MALLET` in `comic-timing.ts`) and where it holds the mochi out
  (`reach` in `chapter-4-morning.ts`).
- Snoozaku's paw print in the mortar at dawn (`heights-mortar.ts`).

## The fountain

`plaza-fountain` is the square, its sky and its floor; the water is props, so
a panel says which jets play:

```ts
props: fountain({
  jets: ["amber", "teal", "violet", "lilac", "plain", "plain", "plain"],
  dipAt: 2000, // every jet dips at once; leave it out and the fountain runs
}),
```

`jets` go round the pool in a fixed order, the first four in full view; `top`
is the one out of the top bowl. A new colour is a line in `JETS`
(`scenery/paint/plaza.ts`), its picture beside the others and its name in
`JetColour`. The houses, lamps, trees and bench are the Plaza's own painters'
(`hub-art/`), so it stays the square players walk in.

## What this chapter added for every comic

| In a panel's data                | What it does                                                            |
| -------------------------------- | ----------------------------------------------------------------------- |
| actor `reach`                    | holds out what is in its near paw, and takes it back                    |
| actor `pounds`                   | brings its mallet down on each beat, with a hop                         |
| actor `asleep`                   | a pet's eyes closed in soft curves                                      |
| actor `blinkOff`                 | gone in a blink, as Astrabun's Moon Hop leaves                          |
| prop `motion: "whirl"`           | a whirl lying flat turns                                                |
| prop `motion: "sink"`, `"pop"`   | a lost dream sinks; a bubble pops                                       |
| prop `motion: "seep"`, `"fade"`  | a wisp leaks out and back; sparks go out                                |
| prop `motion: "eaten"`           | a bite goes to a mouth (`to`)                                           |
| prop `motion: "brighten"`        | a far light comes up slowly, and stays                                  |
| prop `motion: "dip"`, `"falter"` | a jet drops low and rises again; falling water thins out and runs again |
| prop `runs`                      | a second picture fades in and out over the first: water running         |
| prop `struck`                    | what is round gives way on each beat, and swells back                   |
| panel `engulf`                   | a dream closes over the eye                                             |
| sound `tinted`                   | lettering in its element's colour                                       |
