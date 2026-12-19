# Story comic, round 9 (never merged)

Taken from the game itself (claude/story-comic, commit 12931bd), with the
approved painted scenery.

What changed since round 8 (owner, 19 Dec, 1:45 AM PT: "the tail should
point at the one talking, not anywhere"):

- **Round 8 had a bug.** The tail's lean had its sign flipped, so a tail
  meant for a speaker on the left leaned right: the second Wombolder bubble
  in the owner's screenshot.
- **Each tail aims at its speaker's head.** It leaves the bubble's bottom
  edge at the end nearest the speaker and points straight at the head, as
  the reader sees it. Its length is chosen so the tip stops 8 px above the
  head. A longer tail gets a wider root, so it never becomes a needle.
- **The head is measured on the figure itself.** A pose's painted cut-out
  keeps sparkles above the head, drawn at random; the crown is the first
  row with a real run of solid pixels.
- **A second bubble from the same speaker** in one panel has no tail. A
  short link joins it to the bubble before it, as comics do.
- **No bubble is cut.** Every bubble sits inside its panel at every size
  checked.
- Terradon's close-up stands a little lower, so his tail has room.

Files:

- `before-after-<vi|en>-krump.png`: the owner's panel, round 8 on top and
  round 9 below, at 844 x 390.
- `sizes/<lang>-<size>-<page>.webp`: every page with speech ("wake": the
  Terradon close-up and the KRUMP panel; "rock": Wombolder's close-up) in
  vi, es and en, at 667 x 375, 844 x 390, 852 x 393 (island) and 1440 x 900,
  each once its panel's motion has played.
- `r9-<vi|en>-844x390-*.webp`: each panel during play, from the
  recording's timing.
- `story-comic-<vi|en>-844x390-sound.mp4`: the comic with its sound. The
  KRUMP sound lands with its picture (between frames 9.1 s and 9.3 s,
  sound at 9.2 s).
- `zoom-tails-link-lines.png`, at 3x nearest neighbour:
  - Terradon's tail, Wombolder's tail (vi) and the long English tail;
  - the link between the two bubbles;
  - both ends of each line of the three vi bubbles, and the Vietnamese
    marks (Ừ, ạ, ặ, ộ, ậ, ể).

## Each tail next to its speaker's head

`tails/<lang>-<size>-<speaker>.webp` crops each tail and its speaker's head
straight from the game (deviceScaleFactor 2), for vi, es and en at
667 x 375, 844 x 390, 852 x 393 and 1440 x 900, once the panel's motion has
played. `tails-wombolder-all.png` and `tails-terradon-all.png` put all
twelve of each side by side. The second Wombolder bubble has no tail: it is
linked to the first.
