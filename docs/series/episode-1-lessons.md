# Episode 1: what it took, and what to do sooner

For whoever films episode 5 and on. Times are US Pacific. The rules themselves
are in [scripts/series/HANDOVER.md](../../scripts/series/HANDOVER.md); this page
says which of them came late, and what that cost.

## How long

From the first request (26 Dec, 10:20 PM) to the owner's yes (30 Dec, 3:17 PM):
**about 89 hours by the clock**, about 320 commits, 14 low-size cuts of the whole
film and one full-size render, joined three times. That is time passed, with
waiting and filming in it; hours at work were not counted.

| Stretch                                           | By the clock |
| ------------------------------------------------- | ------------ |
| Voice test, rough cut, waiting for the script     | 15 h         |
| Approved script to the first moving cut           | 1½ h         |
| First moving cut to cut 7, the first good one     | 28 h         |
| Cut 7 to cut 8g, through every check              | 39 h         |
| Two last stretches, the full render, the last yes | 5½ h         |

## What each round found

| Round         | When            | What was found                                                                                                                                        |
| ------------- | --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rough cut     | 27 Dec, 1 AM    | The story reads without sound. A door without depth, a pose nobody could hold                                                                         |
| Stills, cut 1 | 27 Dec, 3 PM    | Arms far too long. Story, rhythm and the blackout worked from the start                                                                               |
| Cuts 2 and 3  | to 28 Dec, 2 AM | Arms and shoulders still wrong everywhere: the owner turned them down. Legs grew out of the belly when sitting                                        |
| Cuts 4 to 6   | 28 Dec, noon    | Goggles' band, clothes, a stray slab of picture in the third second that three rounds of checks had missed, an ear on a lid without an arm behind it  |
| Cut 7         | 28 Dec, 7 PM    | A close shot without the thing it was about. Rain that sounded like a roof. Tails that didn't bend                                                    |
| Cuts 8 to 8c  | 29 Dec, 8 AM    | The box had one view in every shot. Ears cut by the picture's edge. Land that ended before the picture did                                            |
| Cut 8d        | 29 Dec, noon    | Arms on the box wrong once the scarf was thought away. Lines that trembled. A card that needed quiet                                                  |
| Cut 8e        | 29 Dec, 6 PM    | Friends missing or elsewhere after a cut. Faces that didn't say what they want. Steps like a rattle, a flame that stood still                         |
| Cut 8f        | 29 Dec, 10 PM   | An arm over a lid without its line, a hold on the rod that held nothing, a fall slower than life                                                      |
| Cut 8g        | 30 Dec, 2 AM    | A nut that no paw held, music over consonants; then all the checks, about 7 hours                                                                     |
| Two stretches | 30 Dec, 11 AM   | The letters on the table changed their place and size from shot to shot                                                                               |
| Full size     | 30 Dec, 1 PM    | A pose that jumped where two scenes make one shot. A small thing in flight drawn over what should cover it. The encoder made it all a little too dark |

One more came after the yes (30 Dec, 4 PM): the rain's rings on the step were
drawn over the box, in every shot at the door since the first cut. Everybody had
looked at the box and the friends there, nobody at the water.

## What to do sooner

1. **Bodies before scenes.** Arms, shoulders and hips came back from the first cut
   to the last but one. Pose the puppet first, draw it bare, dress it last; look at three poses
   with the owner before a whole film is made of them.
2. **Lay out the places first.** Write where everybody and everything is at both
   ends of every shot (table, letters, bag, box: place and size) and measure it
   there. Later, each such fault costs a film.
3. **Look at both sides of every cut** at full height: who was there, and where?
   A scene that begins in the picture the last one ended in is `goesOn`, and
   `check-seams.mts` holds it.
4. **One thing, one drawing.** What passes from one place to another in the
   picture (thrown, flying, picked up) stays the same drawing all the way. Two
   that are swapped differ in size, in order, or both are there for a moment.
5. **Ask of each shot: what is it about, and is that whole in the picture?**
   Then of each face: what does it want?
6. **Look at pictures one after the other at 30 a second** wherever something is
   handed over, lands or starts. Two a second found neither of the last two
   faults, and nor did the checks: the owner did.
7. **A check for each kind of fault, the day it is found.** What the owner had to
   say twice was always something without a check. A named exception needs a
   reason, and somebody who looked at it.
8. **Keep what is approved.** A change filmed only its own pictures, and all the
   others were proven the same. That made the last two mends an hour each
   instead of a day.
9. **Prove the encoder with the first small cut:** compare a decoded picture with
   the drawn one (`video-levels.ts`).
10. **One thing, one size:** a thing seen twice (in a bag and in a paw) is sized
    in one file, with a test, from the first day. A paw is seen taking it,
    holding it and letting it go.
11. **Making a thing smaller shows what it hid.** The big chestnut had covered
    the picture in which the paw came from behind the table to before it; the
    right-sized one did not, and the owner saw it at once. After a change of
    size, look again at every move the thing is in, picture by picture. Such a
    change of layer belongs behind something solid (`check-layers.mts`).

## Where the machine's time went

- All checks over a whole film take 7 to 8 hours on one container. Run each one
  over what a change touches, and over the whole film once, before full size.
- No more than three pages at a time. A page grows to gigabytes and then dies
  without a word: take short stretches, and call one that says nothing for 10
  minutes dead.
- The pictures of the full render took about half an hour; joining and
  encoding 175 s takes 15 to 25 minutes.
- Push each finished part at once, and keep the drawn pictures until the film is
  approved: every splice was made from them.

## Not known

Nobody but the owner has judged the sound by ear; the sessions only measured it.
