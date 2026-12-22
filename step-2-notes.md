# Step 2: what the bubbles must do, whichever look is chosen

Collected 22 Dec from every chapter's session. Nothing is built until the
owner has chosen. Start from `claude/story-ch1-panels` at 5d38500 or later.

## Voices

| Voice | Asked for by |
| --- | --- |
| Speech (the default) | all |
| Shout | 2, 3, 6, 7, finale |
| Whisper, hushed, half asleep, counting under one's breath | 2, 3, 4, 5, 6, finale |
| Small: shy, shaky, ashamed, a sigh; not a secret | 6, 7, finale |
| Keeper, grand | 1-6, finale |
| A Keeper talking plainly, or whispering | 5, 6 |
| Shout from far off: the tail leaves by the panel's top edge | 6 |
| Two speakers in one breath: one bubble, a tail to each | 7 ("WE KNOW.") |

- A line chooses its voice (optional); a Keeper's grand shape is only the
  default, and a line can turn it off.
- Nobody needs a thought or a machine's voice.
- Not bubbles: captions, drawn letters (sounds), the player's replies,
  Fawnfare's noises.
- Chapter 6 asks for a whisper at about half size. The task says letters never
  go under today's size, so smallness has to come from the shape and weight.

## Behaviour

- A bubble can leave again while its panel goes on (finale, Wombolder's "...").
- One sentence split over several speakers reads in order (chapter 3).
- Two lines by one speaker with an answer between them stay apart, and later
  words never cover earlier ones (chapter 2).
- The tail follows the head when the camera moves (chapter 1); it goes to the
  cheek of a speaker hanging upside down (chapter 4's OVER_CHEEK, chapter 7).
- Chapter 3's `from` on a bubble, chapter 2's `is-resumed` and `--sound-line`,
  the finale's `loud` (becomes the shout voice).
- Reduce motion: words appear without moving.

## Panels to check first

- Today's tails fail: ch3.wick (must reach little Wick, not the lantern),
  chapter 4 panel 15 (stops far above Auralynx), ch8.opening panel 2 (bubbles
  cover the sprout and Pangrove's face).
- Tight for room: ch2.reeds, ch2.idol, ch2.tide, ch3.maze, chapter 5 panels 9
  and 14, chapter 6's three-bubble panels in Spanish, ch7.beat, ch7.opening
  "stuck", ch7.answer "rang-first".

Sources: issue #320 comments 7951714155 (chapter 5), 7951983468 (chapter 6),
7952114766 (chapter 7); messages from the sessions of chapters 1, 2, 3, the
finale and the coordinator. Chapter 4's voices are from reading its script.

## Flaws in the first pictures, to fix in the build

- The small jagged notch where a shout's burst joins the next bubble (A and B,
  the "ĐỨNG LẠI!" panel): a clean join.
- A name clear of the burst's spikes (Tidelotl, A).
- The shout in panel 7 covers the tops of Glacelle's and the player's heads:
  higher or smaller.
- A whisper's dashes must still read on a light sky (only seen on dusk and
  night so far).
- Weak line breaks: Spanish "Ups. / Hice / un tobogán." and the Japanese maze
  panel, both in A.
