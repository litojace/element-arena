# Chapter 1: Cragmuff's stage in numbers

## Balance

Chapter 1's Keeper, `c1-t8`, is the first boss a newcomer meets. Bot runs of
1 Jan, `scripts/balance/story-stages.ts`, 108 fights a cell (seeds 9000 and
21000). "Lowest" is how far the player's health falls in a middling game; at
0% they go down.
The row that ships was run twice, 216 fights a cell: on the same seeds a
bot's wins moved by up to 5 points from run to run.

| Its hits on the trail | Easy wins | Normal wins | Human-like wins | Normal's win time | Normal goes down in | Normal's lowest |
| --------------------- | --------- | ----------- | --------------- | ----------------- | ------------------- | --------------- |
| x1, before            | 77%       | 78%         | 91%             | 140 s             | 79%                 | 0%              |
| x0.85                 | 81%       | 89%         | not run         | 134 s             | 64%                 | 0%              |
| **x0.75**             | 92%       | 92%         | 93%             | 138 s             | 55%                 | 0%              |

- Less health alone (1.5 or 1.3 times its raid's, for 1.7) doesn't help the
  Easy bot (75 and 76%); it only ends the fight sooner.
- **The hardest hit is the Shared Meteor.** Its 66 is split among everybody
  in it, and whoever stands there alone takes it all: 85% of Tidefin's health
  before, about 64% now. It is the chapter's lesson, so its rule stays.
- A lost try saves nothing and takes nothing.
- The Encore keeps its hits (x1), a third harder than the trail's now, and
  its card says so.

## Beside the other Keepers

The same runs, before chapter 1's and chapter 3's numbers changed, on 2.0 at
bc9ff37b2. The hardest hit is a share of a full bar, whoever took it.

| Keeper's stage      | Easy wins | Normal wins | Human-like wins | Normal's lowest | Normal's win time | Normal goes down in | Hardest hit |
| ------------------- | --------- | ----------- | --------------- | --------------- | ----------------- | ------------------- | ----------- |
| `c1-t8` Cragmuff    | 77%       | 78%         | 91%             | 0%              | 140 s             | 79%                 | 85%         |
| `c2-t8` Crabalot    | 99%       | 99%         | 100%            | 8%              | 168 s             | 38%                 | 39%         |
| `c3-t8` Inkpurr     | 100%      | 100%        | 100%            | 82%             | 133 s             | 6%                  | 42%         |
| `c4-t8` Snoozaku    | 98%       | 99%         | 100%            | 2%              | 160 s             | 30%                 | 39%         |
| `c5-t8` Prismell    | 99%       | 97%         | 100%            | 9%              | 228 s             | 44%                 | 45%         |
| `c6-t8` Lumiwick    | 75%       | 82%         | 85%             | 0%              | 198 s             | 72%                 | 49%         |
| `c7-t8` Storm Twins | 96%       | 95%         | 97%             | 0%              | 196 s             | 58%                 | 42%         |

Cragmuff was the hardest of the first five and Inkpurr the only one without
danger; Inkpurr's new numbers are in [story-chapter-3.md](story-chapter-3.md),
"Balance".
