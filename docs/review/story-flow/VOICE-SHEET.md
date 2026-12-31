# The story's voice, on one page

For the readers of Spanish, Simplified Chinese, Japanese and Korean. The rules
are in [docs/localization.md](../../localization.md) ("The voice", "The story's
voice"). English and Vietnamese are finished, so they are your two sources: read
both, because the Vietnamese often shows the meaning where the English is short.

**The test:** a 12-year-old laughs, and a 40-year-old doesn't wince. Funny and
warm, never gruff, never heavy with slang.

## Before and after

| What was wrong                       | Before                                                 | After                                                                   |
| ------------------------------------ | ------------------------------------------------------ | ----------------------------------------------------------------------- |
| Slang in place of a joke             | Legend behavior.                                       | Somebody should write a song.                                           |
| Slang in place of a joke             | Đuôi mình là đèn ngủ. Tiện xỉu luôn.                   | Đuôi mình là đèn ngủ. Tiện lắm đó.                                      |
| Gruff, an order                      | Cấm vào một mình.                                      | Đừng vào một mình.                                                      |
| Gruff, picking a fight               | Có giỏi thì xuống đây mà nói!                          | Xuống đây nói lại coi!                                                  |
| Too rough for the character          | Rồi mình sẽ hét vào mặt bầu trời.                      | Rồi mình sẽ hét lên trời.                                               |
| Everybody talks the same             | Hôm qua mình đi gặp bạn. Nay tới rồi nè! (Terradon)    | Hôm qua cụ lên đường thăm con. Tới rồi đây!                             |
| Particles piled up                   | Mình nướng kẹo cho bạn nè. Cháy có chút xíu.           | Mình nướng kẹo dẻo cho bạn. Cháy có một lần.                            |
| The reader can't tell what is meant  | That's not weather, hon.                               | That storm's not weather, hon.                                          |
| The reader can't tell where they are | (nothing: the bridge was at dawn, the next page night) | Snoozaku's nest. In here, it's still night.                             |
| It tells of something that wasn't so | Astrabun stayed to make breakfast.                     | Astrabun's feeding Snoozaku. Mystowl said it'd come. Then it dozed off. |

## What to do in your language

1. **Check the drafts first.** These lines have a new meaning, and I wrote only
   a draft in your language. Rewrite them freely:

   `story.ch7.opening.notWeather`, `story.ch5.opening.astrabun`,
   `story.ch6.before.yourFace`, `story.ch4.roof.onTheBridge`,
   `story.ch4.field.beBig`, `story.ch1.acorn.forThem`,
   `story.ch2.opening.related`, `story.ch6.terrace.whereItHides`,
   `story.ch3.workshop.wantsATussle`, `story.ch7.ring.illCount`,
   `story.ch1.planC.scout`, `story.ch6.square.tailCarry`,
   `story.ch4.field.popped`, `story.ch2.night.longerSlide`,
   `story.ch7.tram.beingWeird`, `story.ch2.opening.myTea`,
   `story.ch4.nest.stillNight`, `story.ch5.dusk.likeASunset`,
   `story.finale.nextMorning`, `story.finale.somebodyNew`,
   `story.comic.earlier` (in `story/<lang>.ts`: the small line over a side
   story's title once its chapter is over; keep it as short as it is. It only
   has to read right with "Chapter 3": the finale has no side stories),
   `quips.common.winner` (in `quips/<lang>.ts`: any champion, waving at a tap in
   the Lobby, at any time, not only after a win).

2. **Then read the whole story aloud**, comic by comic
   (`npx tsx scripts/story-read/print.ts <folder>` prints it). Change a line that sounds
   translated, gruff or childish, and one whose speaker you can't guess with
   the name covered. Leave a good line alone.
3. **Slang: very little is left**, and these are what I found. Your ear decides.

   | Language           | Look at                                                                                                   |
   | ------------------ | --------------------------------------------------------------------------------------------------------- |
   | Spanish            | `storymap.doneAll` "Qué nivel.", `story.ch5.title` "Energía de protagonista" (English: "Main Character")  |
   | Simplified Chinese | `storymap.friend.done` "官宣啦", `storymap.encore.line` "难度拉满", `storymap.doneAll` "太强啦！"         |
   | Japanese           | `storymap.friend.done` "公式認定だよ", `story.ch5.title` "主役オーラ全開" (English: "Main Character")     |
   | Korean             | `storymap.friend.done` "찐친 인증 완료!", `storyquips.lumoth.one` "최애", `storymap.encore.line` "매운맛" |

   `storymap.doneAll` and `storymap.friend.done` changed their English joke too:
   follow the new one, or find your own.

4. **Halcyra's "iconic" stays.** It is that bird's own vain word (传奇, 伝説,
   레전드, icónico). `story.ch6.square.tailCarry` is another champion's line, so
   the English no longer says "iconic". The Japanese (伝説) and the Korean (전설)
   still do: give that line another word.

## What must not move

- **The keys, the names and the glossary's words**: a Keeper, an Echo, a tussle
  and "in tune again" are one word each, in every chapter.
- **The secret.** Until the finale tells it, the wrong note is a thing: never
  green, never new, never young.
- **An Echo isn't hurt or killed.** It pops, or it goes.
- **Length:** 80 for a comic's line and 44 for a friend's Lobby line, where one
  Chinese, Japanese or Korean letter counts two. As short as today's or shorter.
- **Look at it** at 667x375 and 844x390 before you call it done.
