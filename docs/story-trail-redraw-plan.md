# The story's stage trails (CÁC MÀN), redrawn with Blender

Owner, 29 Dec 2026: "t để ý thấy nền của CÁC MÀN độ phân giải chưa được nét, check lại", then: "sẵn vẽ lại cho chân thật và đẹp hơn, nhờ sự trợ giúp của blender nữa nhá".

## What was found (measured 29 Dec)

- The trails' pictures are 619 px tall (`DEN_SCALE` 0.8 in `story/world/trail/paint/build.ts`). An iPhone at 852x393 with 3x needs about 1,180, so they are stretched nearly twice; a tall desktop window too.
- Painted again at scale 1.4 (1,084 px tall) chapter 1 and 5 come out clearly sharper with no change to a painter: 451 and 712 KB for the grounds. Decoded, one trail's far and ground take about 55 MB instead of 18: check an older iPhone, and cut the ground into tiles if it needs it.
- Some brushes blur in fixed pixels (`filter = "blur(9px)"` in the comic's painters): they come out tighter at a bigger scale, so multiply by the transform's scale.

## The work

1. **One look with the new world map** (session "Vẽ bản đồ thế giới", branch `claude/story-world-painting`): the same land, models, light and pen, so going from the map into a chapter feels like walking into it. Share the Blender models.
2. **Chapter 1 first, as the sample:** real form and depth (rolling ground, rock with weight, trees with volume, a Coliseum that stands in the land), one sun, haze, contact shadows, over the same layout. Shown to the owner in the real screen at 852x393 and desktop, beside today's. Then the other six and the finale, with their before and after looks.
3. **Saved for a 3x phone:** about 1,180 px tall.
4. **What stays:** stops, road line, clear zones, slopes and what each scene shows (`trail-layout.ts`, `trail-scenes.ts`, `trail-turns.ts`), and the tests that hold them (`story-trail-*`). The far and ground layers stay apart, for the pan. No words in a picture, nothing that gives the finale away, no AI pictures.
5. **Chapter 1's two old notes** (docs/story-trail.md, "At the next painting"): the road runs on past the Keeper; no level edge across the grass.
6. PR into `claude/game-2-0` after the owner approves. Must be in before the story opens to players.

Starts Wed 30 Dec after 8 PM PT, when the weekly limit resets.
