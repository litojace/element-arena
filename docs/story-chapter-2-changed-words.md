# Chapter 2: the words that changed

For whoever puts chapter 2's other languages in. The English was agreed on 22 Dec
(`docs/story/read-through/chapter-2-english.md` on `claude/story-read-through`)
and is in `apps/client/src/i18n/areas/story/c2-en.ts`. The other five languages
still have the words they had before it. All six languages of the new words are
drafted in `chapter-2-words.txt` on `claude/story-languages`; the owner still
approves the Vietnamese voice first.

Until they are in, three tests are red on this branch because of the new keys
below: `i18n.test.ts` "have every English line", and in `story-comic.test.ts`
"every line is in all six languages" and "Auto waits for the words to be read".
Delete this file when they are green.

No key was removed. A `/` below is a line break in the text (`\n`).

## New: 39 keys, in English only

| Key                                | English                                                                 |
| ---------------------------------- | ----------------------------------------------------------------------- |
| `story.ch2.before.hum`             | Seven Keepers hold the Hum, the song under everything.                  |
| `story.ch2.before.count`           | It's gone wrong. One Keeper is back in tune. Six to go.                 |
| `story.ch2.before.follow`          | You followed the salt water to find out who sent it.                    |
| `story.ch2.opening.cross`          | But this week it comes in when it's grumpy. And it's grumpy a lot.      |
| `story.ch2.opening.keeper`         | Tidelotl is our Keeper. It looks after our note, RE.                    |
| `story.ch2.opening.sulks`          | When it sulks, the whole sea sulks. This week it made itself king.      |
| `story.ch2.opening.keepUpWithMe`   | You want to come? Then you'd have to keep up with me.                   |
| `story.ch2.pearls.hello`           | Hi. I'm Glacelle. That's Tidefin. It's always like this.                |
| `story.ch2.pearls.marbles`         | My pearls! I put them out to dry, and the Echoes are playing marbles!   |
| `story.ch2.pearls.allOfThem`       | Every single one! You're a treasure. You're staying for tea.            |
| `story.ch2.wreck.letItWin`         | And I didn't fall. I let the wave win.                                  |
| `story.ch2.wreck.riding`           | It's coming in again. And there are Echoes riding it.                   |
| `story.ch2.roof.notCrew`           | Those two aren't on the crew list. Clear them off for me, would you?    |
| `story.ch2.roof.clear`             | Roof's clear, Captain! …Boat's still on it.                             |
| `story.ch2.roof.ringTheBell`       | Leave it there. The tide will bring it down when it's in a better mood. |
| `story.ch2.slide.iGoFirst`         | I made it, so I go first.                                               |
| `story.ch2.slide.rules`            | No! Whoever wins the tussle goes first! That's the rules!               |
| `story.ch2.slide.acceptable`       | …Acceptable.                                                            |
| `story.ch2.ice.together`           | Good tussle. We go down together. Don't tell Puddle.                    |
| `story.ch2.reeds.theNote`          | There's a note on it. “You owe me a tussle. Terradon.”                  |
| `story.ch2.reeds.collect`          | Two Echoes in the reeds. I think that tussle came by itself.            |
| `story.ch2.reeds.tellTerradon`     | Tell Terradon I came. Eventually.                                       |
| `story.ch2.bubbles.myFace`         | That's my face. On somebody very rude.                                  |
| `story.ch2.bubbles.learned`        | It stood next to Tidelotl for so long, it learned the bubbles.          |
| `story.ch2.bubbles.watch`          | And that one's me. But I'm faster. Watch.                               |
| `story.ch2.bubbles.littleHelp`     | …Okay. A little help?                                                   |
| `story.ch2.marsh.gotOne`           | Got one.                                                                |
| `story.ch2.marsh.nowTwo`           | …Now there are two.                                                     |
| `story.ch2.practice.halt`          | HALT! …No. HALT! …Deeper. HALT.                                         |
| `story.ch2.practice.itsPracticing` | …It's practicing.                                                       |
| `story.ch2.practice.nobodyLaugh`   | Nobody laugh.                                                           |
| `story.ch2.tide.stillWobbling`     | Nobody's tussling now. And my sea is still wobbling.                    |
| `story.ch2.tide.sorry`             | So it wasn't you. …By royal order: sorry.                               |
| `story.ch2.tide.whatIsIt`          | Then what's making the Hum wobble?                                      |
| `story.ch2.night.whatGardener`     | What gardener?                                                          |
| `story.ch2.night.overThere`        | There are gardens right over there.                                     |
| `story.ch2.night.easy`             | Gardens have gardeners. Easy. We'll ask.                                |
| `story.ch2.night.longerSlide`      | You two go. Somebody has to build Tidelotl a longer slide.              |
| `story.ch2.night.comeBack`         | By royal order: COME BACK! …Please.                                     |

## Reworded: 22 keys

The other five languages still say the old line.

| Key                              | It was                                                                    | It is                                                                    |
| -------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `story.ch2.before.last`          | Last time: a mountain sat down. Then the well filled with the sea.        | Last time: a mountain sat down. Then a royal order came up the well.     |
| `story.ch2.opening.place`        | Pearlwater Shallows. The tide keeps its own hours. Lately, nobody else's. | Pearlwater Shallows, by the sea. The sea isn't here right now.           |
| `story.ch2.opening.teaTime`      | It's nearly tea time. The tide loves tea time.                            | I ring the tea bell, and the tide comes in. A hundred years, never late. |
| `story.ch2.opening.sameSeal`     | Same seal. Tidelotl's. It posts them down every well there is.            | Same seal as yours. That's Tidelotl's. It sends these down every well.   |
| `story.ch2.pearls.stillOut`      | Coral's pearls are still out on the flats. Tide's back at tea time.       | The tide could come back any minute. Will you help me grab them?         |
| `story.ch2.wreck.theScroll`      | Current's strong. I came back for, um. The scroll.                        | The current's strong out there. I came back for, um… the scroll.         |
| `story.ch2.roof.myFleet`         | My fleet. All one of it.                                                  | That's my fleet. All one of it.                                          |
| `story.ch2.slide.madeASlide`     | Oops. Made a slide.                                                       | Oops. I made a slide.                                                    |
| `story.ch2.ice.notMean`          | It isn't mean, you know. Tidelotl.                                        | Tidelotl isn't mean, you know.                                           |
| `story.ch2.reeds.seedlings`      | The tide's eating your seedlings.                                         | Also, the tide's eating your seedlings.                                  |
| `story.ch2.marsh.poppedThose`    | You popped those. The ones coming at me.                                  | You popped those bubbles. The ones coming at me.                         |
| `story.ch2.marsh.thanks`         | …Thanks. I don't usually wait for anyone.                                 | …Thanks. I'm usually too fast for anybody to help.                       |
| `story.ch2.marsh.see`            | See?                                                                      | SEE? / YOU'RE MAKING IT WORSE.                                           |
| `story.ch2.idol.out`             | You lot and your tussling shook my sea. So: OUT.                          | Your tussling shook my whole sea! So everybody: OUT!                     |
| `story.ch2.tide.soDoWe`          | Tide comes back. So do we.                                                | The tide comes back. So do we.                                           |
| `story.ch2.night.likeItNaps`     | That's Terradon's writing. It writes like it naps.                        | That's Terradon's handwriting. It writes like it naps.                   |
| `story.ch2.night.bothWays`       | The wells run both ways.                                                  | The wells run both ways. This came all the way from the Vale.            |
| `story.line.c2TidefinHoldStill`  | Tidefin: Hold still!                                                      | Tidefin: Keep mashing! I'm coming!                                       |
| `story.line.c2GlacelleHoldStill` | Glacelle: Hold still!                                                     | Glacelle: Keep mashing. I'm on it.                                       |
| `story.line.c2Pretty`            | Glacelle: Pretty. Then very still.                                        | Glacelle: Pretty. And now, very still.                                   |
| `story.line.c2TidefinOut`        | Tidefin: Out! Thanks.                                                     | Tidefin: I'm out! Thanks!                                                |
| `story.line.c2GlacelleOut`       | Glacelle: Cold in there. Thanks.                                          | Glacelle: It's cold in there. Thanks.                                    |

## Why this fight: 8 keys, in English in every language

One file, `apps/client/src/i18n/areas/story/c2-why.ts`, joined in each
language's own file. When a language's lines are approved, they move into its
`c2` file.

| Key               | English                                                           |
| ----------------- | ----------------------------------------------------------------- |
| `story.why.c2-t1` | Keep up with Tidefin, or it goes alone.                           |
| `story.why.c2-t2` | Grab Coral's pearls before the tide does. Or the Echoes.          |
| `story.why.c2-s2` | Two Echoes in Captain Barnacle's boat, on a roof. Clear them off. |
| `story.why.c2-t3` | Echoes are riding the tide in. Everything's faster.               |
| `story.why.c2-t4` | The winner slides first. Glacelle wants to slide first.           |
| `story.why.c2-s1` | Mossloth is late for a tussle. Very late. Help it show up.        |
| `story.why.c2-t5` | Tidefin's stuck. Pop the bubbles aimed at it.                     |
| `story.why.c2-t8` | The king wants everybody out. Go and ask why.                     |
