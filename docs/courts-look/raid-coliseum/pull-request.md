<!-- Draft of the coliseum's pull request into claude/game-2-0. Opened only
once #2145 and #2140 are in it; this file goes out in the same commit. Every
"(again)" is measured or looked at once more after the clouds are swapped. -->

# 2.0: Cragmuff's coliseum, modeled in Blender

The arena of the poster: an old coliseum the ram has half knocked down, in honey
limestone, with a horn mosaic round the middle pillar, broken stands, his gate
and the mountains behind. The owner approved it on 31 Dec 2026.

Layout, footprints, collision, the closing ring and every rule are the same.
Nothing in `packages/shared` or the server changes.

## What changed

- `scripts/court-blender/raid_coliseum/`: the model (floor, stands, side walls,
  pillars, land and sky). Pictures in `apps/client/src/courts/painted/`.
- `courts/raid-coliseum.ts` and one row in `MODELED_ARENAS`.
- `raid-grumble-pillars*.ts`: stone, shade and rubble in the model's limestone;
  cracks, light, dust and flying stones stay the rig's.
- Look tools: raid views (walls, slam, closing ring, chapters), raid textures.
- `docs/modeled-courts.md`: edges need height and a face.

The same pictures serve the raid, the Spire's boss floor and the results' stage.

## Design check

- **Buttons, words, menus:** none added or changed; no ink box dropped.
- **Color has a meaning:** the floor is one calm honey tone. The game still draws
  its own warnings and rings on it; nothing painted has a warning's shape or
  color. Only the five pillars are solid, and only they stand on the floor.
- **No words in the picture;** nothing stands in front of the fighters.
- **Clouds:** the soft Blender clouds, painted into the picture (again).
- **Looked at:** 667x375, 844x390 and desktop, High and Low, slam and closing
  ring, the Spire's boss floor. To look at (again): 852x393 with the inset,
  Medium, Reduce motion, chapters 2 and 3, the results' stage.

## Measured

|                             | Today    | New      |                               |
| --------------------------- | -------- | -------- | ----------------------------- |
| Textures, High              | 68.33 MB | 68.4 MB  | (again)                       |
| Textures, Low               | 43.69 MB | 43.74 MB | before the side walls (again) |
| Pictures to download        | 0        | 364 KB   | (again)                       |
| Closest champion's contrast | 6.5      | 9.5      | before the side walls (again) |

## Tests

- Whole unit suite: 22,514 passed, 0 failed on 889085ff0 (again).
- Visual: grumble-pillars, raid-arena-art, match-nothing-loads (raid),
  ascendant-cragmuff, spire-court and results-contrast: 23 passed (again).
- Not run: the full visual suite. Not checked: a real phone.

**README:** no change. Its raid picture shows Lumiwick's arena, and its words
don't describe this one.

**Lane:** FULL (the battle, many files): waits for verify and the 30 shards.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01GGURqTLAj31dY2iXvyWN9u
