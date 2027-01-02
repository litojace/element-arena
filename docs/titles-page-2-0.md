# The Titles page (2.0)

The Profile's TITLES tab: some 200 titles, easy to wear, enjoy and chase. Built
from direction A, which the owner approved on 2 Jan 2027. The drafts of both
directions are in this file's git history (`scripts/title-page-drafts/`).

## What is on it

- **The kinds, on the left:** Mine, Almost there, All, then by place: Arena, Raid, Spire, Story, Plaza and pond, Champions, Friends, Level
  and collection, Events, Secret. Each says how many you own of how many.
- **The list, in the middle:** the highest tier first, under tier headings.
  Inside a tier: what waits to be claimed, what is new, what is yours, then the nearest to being won.
  Every title is written exactly as it is worn, its icon at both ends. There
  is no title badge.
- **The chosen title, on the right,** worn by your own fighter in a fight, in
  the Lobby and in the Plaza. A phone has room for one of the three: tapping
  the picture shows the next. Under it: its tier, what wins it, how far you
  are, one button.

What it does:

- **Wearing a title takes two taps:** the title, then WEAR. The tab opens on
  Mine with the title you wear chosen.
- **Almost there** has two headings: what is won and waits to be claimed, then
  the twelve nearest to being won.
- **Not owned:** dimmed, with its progress and a button to the screen where it
  is won (raids, Spire, Ranks, levels), where one screen is that place.
- **A title won is claimed here,** with a gold dot on its row and on Almost
  there, and a gold CLAIM. It is the same claim the Achievements tab makes
  (`POST /api/achievements/claim`), paid once, with its coins. What is ready
  is what the server lists in `done` and not in `claimed`, never a count: the
  last milestone asks for more than its medals. Claimed, the title stays
  shown, ready to wear.
- **Limited, no longer given out:** last, under a heading of their own, with a
  kind sentence and no button. They count in the totals only for who has them,
  so every kind can be finished.
- **Secret:** the ones you found, then "???" and a hint. Only found ones are
  in any total, and the page never says how many are left.
- **A new player** sees three first titles to win, never an empty list.

## Where things are

| File (`apps/client/src/`)          | Its job                                                                |
| ---------------------------------- | ---------------------------------------------------------------------- |
| `screens/titles/titles-model.ts`   | Every title, its kind, the groups, what is chosen (no DOM)             |
| `screens/titles/title-goals.ts`    | What wins each title and how far you are, from shared data             |
| `screens/titles/titles-tab.ts`     | The markup                                                             |
| `screens/titles/titles-control.ts` | Taps and keys                                                          |
| `screens/titles/title-claim.ts`    | Claiming a title won                                                   |
| `screens/titles/titles-window.ts`  | Which rows are drawn                                                   |
| `screens/titles/title-fit.ts`      | How wide a title is in its tier's letters, so CSS can shrink it to fit |
| `themes/poster/titles-page.css`    | The look                                                               |
| `i18n/areas/titles/`               | The words, in six languages                                            |

A new title needs nothing here: its row in `packages/shared/src/title-tier.ts`
and the data that grants it (an achievement, a raid reward, a rank) give its
kind and its goal. `tests/unit/titles-model.test.ts` fails on a title with no
goal line in one of the six languages.

The counts come from `GET /api/achievements`. A server without it leaves the
progress out; the rest of the page works.

## Kept light

Every row is in the page from the start, in blocks of three with a known
height, and a block draws nothing until the list is near it
(`titles-window.ts`). The rest are drawn one at a time while the list is at
rest. During a fling one block is drawn a frame, and those it has passed are
bare rows for a moment.

Long titles are sized with `cqw`, and the size container is the block, never
the whole list: with the list as the container, drawing one row restyled every
row (about 75 ms a block instead of 10).

Measured by `scripts/titles-page/` (667×375, CPU slowed six times, middle of
five rounds, in the cloud container, not a real phone):

|                           | Result                      |
| ------------------------- | --------------------------- |
| Opening the tab           | 166 ms (first time 384 ms)  |
| Listing every title       | 227 ms                      |
| Fling right after that    | 51 fps, longest frame 83 ms |
| Fling once settled        | 47 fps, longest frame 83 ms |
| The same page, not moving | 51 fps, longest frame 67 ms |
| Tapping a title           | 74 ms                       |

The machine was noisy in that run: a quieter one gave 59 to 61 fps settled. The
draft's first fling ran at 22 to 25 fps with a 250 ms frame.

What a title costs is painting. Each new stretch of a fling paints its titles,
and an SVG picture is drawn from its vectors each time: with an icon at both
ends of every title, two seconds of fling painted for about 600 to 700 ms on a
phone six times slower than the build machine, against about 200 before icons.
So only Legendary and Mythical have icons, and a row that isn't chosen paints
its words once: no dark edge or depth, no band of light, and a title not won
yet is paler by its paint, not by a filter. The chosen row and the picture have
all of it. Measured in turns with the plain letters before them (three pairs of
eleven flings, 2 Jan): painting 150 to 173 ms against 111 to 145, all the page's
work 1,704 to 1,772 ms against 1,677 to 1,856.

What slows a fling most is not the list: some 37 decorations of the Lobby's den
go on moving behind any open panel. With every animation off the same fling ran
at 57 fps in place of about 40, the old letters' at 60.

## Checks

`tests/visual/titles-page.spec.ts`: the kinds at 667×375 (English, Vietnamese,
Spanish; Chinese, Japanese and Korean for four kinds), 844×390, 852×393 with
the island, iPad 1180×820 and desktop 1440×900; wearing, taking off, a refusal,
NEW marks, the ways to win one, the three pictures, a new player.

Pictures of the real screen, in Vietnamese: [titles-page-2-0/](titles-page-2-0/)
(667×375, 852×393 with the island, iPad, desktop). `tabs-852-without-trophies.webp` is a preview of the
tab row once the Trophies tab is gone: whole at 667, 844 and 852 in all six
languages.
