# The story, read from the first page to the last

A continuity and choices review of story mode, chapters 1 to 7 and the finale.
It was read in English and in Vietnamese, page by page, in the order the map
plays it, with both answers of every choice walked by the game's own reader
(`npx tsx scripts/story-read/print.ts <folder>` prints it all again).

No line of the game has changed yet. This is the list to agree on first.

## In short

- **The story holds.** Nothing breaks the plot. Every clue is paid, every
  payoff is planted, and nobody knows a thing too early.
- **12 confusing faults, 7 small ones, 8 comic lines to soften,** and the
  side files' Vietnamese to rewrite. Most faults are one line each.
- **24 choices, 45 buttons.** 21 have two buttons and 3 have one. No button is
  cruel, no page assumes a "yes" after a "no", and no path leads to a dead
  end. Four choices have a line that doesn't fit one of the answers, or the
  line before (C3, C9, C10, C11).
- **The biggest fault is one of order, not of words** (C1): Continue plays every
  side stage after its chapter has ended, so side stories talk about troubles
  the player has already fixed.
- **18 jumps from page to page** (J1 to J18), where something appears, goes away
  or changes and the page neither shows nor explains it. None is grave. Eight can
  be mended with words, and ten need the drawing changed.

**Not checked yet:** Spanish, Chinese, Japanese and Korean were printed and
spot-checked only (C3, C6 and C11 are in all four). No visual test has run,
because nothing has changed.

## Decisions wanted

_Decision 1 is in: the map tells a side comic when its chapter is over
(`toldLate` in `world-model.ts`), and the comic's small top line says so._

1. **C1, side stories told late.** I propose that a side comic opened after its
   chapter's last main stage shows "Earlier in Chapter 3" / "Trước đó, trong
   Chương 3" where "Chapter 3" stands now, at the top of the comic. It is one
   small rule and one new line in six languages, with no new page. It touches
   `comic-screen.ts`, where #2155 is at work. The other way is for Continue to
   offer a side stage in its place on the trail, but then side stages feel
   compulsory. I don't recommend it.
2. **C2, `ch2.roof`.** Move its place to `{ before: "c2-s2" }`, like the other
   side comics. That is one line in `chapter-2-roof.ts`, a file #2133 also edits.
3. **C4, the band's front row.** Change the three Echoes drawn in the comic to
   the three you fight. That is three names in `chapter-7-band.ts`. The other
   way is to change the fight, which would need balancing again.
4. **"Đúng tông" or "đúng nốt"?** Your brief says a Keeper is "đúng tông trở
   lại". The word list in `docs/story/read-through/voices.md` (branch
   `claude/story-languages`) says "đúng nốt trở lại". I take your brief as the
   newer word (C12) and will note it for the language readers.
5. **Lobby lines reused in the comics.** Four of them need softer Vietnamese.
   Changing them changes the Lobby too. I think that is right, since it is the
   same voice.
6. **The jumps' word mends (J1 to J8).** Five of them are new lines on pages that
   exist already. The other three replace lines.

## Confusing

**C1. Side stories are told after the chapter's end.** Walking the map with
`nextStop()` shows it in chapters 1 to 7: main stages and main comics first,
side stages last. These then contradict what the player has just seen:

| Side comic                          | What it says                                                       | What has already happened                             |
| ----------------------------------- | ------------------------------------------------------------------ | ----------------------------------------------------- |
| `ch3.wick` (c3-s1)                  | The lamplighter's lamp is out, and Echoes gather at the lit window | "Every lantern lit."                                  |
| `ch6.wishes` (c6-s1)                | "A year of wishes here, and nobody to carry them up."              | The festival, where Lumiwick is back with the village |
| `ch6.grove` (c6-s2)                 | Pyranda counts to forty-seven                                      | Granny Maple: "That makes forty-eight."               |
| `ch5.doorstep` (c5-s2)              | "I haven't seen a show in weeks."                                  | Prismell's light is home again                        |
| `ch7.band`, `ch7.bandAfter` (c7-s2) | "Now they just yell." "Get those Twins back on the beat"           | The Twins are back in tune                            |

The mend is decision 1. The words can then stay as they are.

**C2. `ch2.roof` breaks a cliffhanger.** `ch2.wreck` ends on "It's coming in
again. And there are Echoes riding it." Next should come c2-t3, the fight with
those Echoes. Instead the bakery roof comic plays, and its own fight (c2-s2)
comes only after the chapter. The mend is decision 2.

**C4. `ch7.band` / the front row.** "The front row's all Echoes" is drawn with
Echoes of Coilemur, Voltkit and Auralynx. The fight (c7-s2) is against
Coilemur, Cindrake and Wombolder. The mend is decision 3.

**C7. c3-t1 when its comic was skipped** (`openings.ts`). Duskveil opens with
"Not “aww”! I'm the thing in the dark!", an answer to something the player
never said. The mend is its real first line, already written in six languages:
`quips.duskveil.boo` ("Boo! …Did that work? Be honest."), then
`story.ch3.opening.tussle`.

**C12. One word for "back in tune".** Chapters 1 to 5 say "đúng tông trở lại";
chapters 6, 7 and the finale say "đúng nốt trở lại", in the very line that
counts the Keepers.

| Key                               | Now                                                                            | Mended (length)                                                                           |
| --------------------------------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| `story.ch6.before.count`          | Năm Thú Giữ Nốt đã đúng nốt trở lại.                                           | Năm Thú Giữ Nốt đã đúng tông trở lại. (36 → 37)                                           |
| `story.ch6.noteBack`              | Thú Giữ Nốt LA đã đúng nốt trở lại. Được sáu rồi. Còn một.                     | Thú Giữ Nốt LA đã đúng tông trở lại. Được sáu rồi. Còn một. (58 → 59)                     |
| `story.ch7.previously.count`      | Sáu Thú Giữ Nốt đã đúng nốt trở lại.                                           | Sáu Thú Giữ Nốt đã đúng tông trở lại. (36 → 37)                                           |
| `story.ch7.opening.thankGoodness` | Con là người giúp các Thú Giữ Nốt đúng nốt trở lại phải không? May quá con ơi! | Con là người giúp các Thú Giữ Nốt đúng tông trở lại phải không? May quá con ơi! (78 → 79) |
| `story.ch7.noteBack`              | Thú Giữ Nốt SI đã đúng nốt trở lại. Vậy là đủ bảy. Không còn thiếu ai.         | Thú Giữ Nốt SI đã đúng tông trở lại. Vậy là đủ bảy. Không còn thiếu ai. (70 → 71)         |
| `story.finale.previously.count`   | Cả bảy Thú Giữ Nốt đều đã đúng nốt trở lại.                                    | Cả bảy Thú Giữ Nốt đều đã đúng tông trở lại. (43 → 44)                                    |

The other confusing lines:

| #   | Where                        | Key                              | What is wrong                                                                                                                                                                                                   | Now                                                                                                                                                  | Mended English (length)                                                           | Mended Vietnamese (length)                                                        |
| --- | ---------------------------- | -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| C3  | ch7.opening / laundry        | `story.ch7.opening.notWeather`   | After “There's a sock on your nose.” nobody has mentioned the weather, so “That's not weather” answers nothing. It fits only the other button.                                                                  | EN: That's not weather, hon. That's Fizz and Crackle.<br>VI: Đâu phải thời tiết đâu con. Là Fizz với Crackle đó.                                     | That storm's not weather, hon. That's Fizz and Crackle. (49 → 55)                 | Bão đó đâu phải do trời đâu con. Là Fizz với Crackle đó. (51 → 56)                |
| C5  | ch5.opening / welcome        | `story.ch5.opening.astrabun`     | At the end of chapter 4 Mystowl says “…I'll come. Somebody should.” In chapter 5 it isn't there, and Flash's “Only three of you?” is answered for Astrabun alone.                                               | EN: Astrabun stayed to make breakfast. Snoozaku wakes up hungry now.<br>VI: Astrabun ở lại nấu bữa sáng rồi. Giờ Snoozaku hễ thức dậy là đói.        | Astrabun's feeding Snoozaku. Mystowl said it'd come. Then it dozed off. (64 → 71) | Astrabun ở lại nấu cho Snoozaku ăn. Mystowl hứa sẽ đi, rồi ngủ gật mất. (65 → 71) |
| C6  | ch6.opening / previously     | `story.ch6.before.yourFace`      | The recap tells something the reader never saw. In ch5.night the Echo listens, then fades away. It doesn't pop, and nobody says it's fine. This Echo comes back in the finale, so its one clue should be right. | EN: Also, you met an Echo with your face. It popped. It's fine.<br>VI: À, bạn còn gặp một Echo có gương mặt y hệt bạn. Nó nổ bụp rồi. Không sao đâu. | Also, an Echo with your face came to listen. Then it was gone. (59 → 62)          | À, có một Echo giống hệt bạn ghé lại nghe. Rồi nó biến mất. (77 → 59)             |
| C8a | ch4.roof / on-the-bridge     | `story.ch4.roof.onTheBridge`     | c4-t2 is fought against Astrabun's and Auralynx's Echoes, but the comic only shows a dream to walk through. The player asks who these two are and why we fight.                                                 | EN: And it's sitting on our bridge. So we go through.<br>VI: Mà nó nằm chắn ngay trên cầu. Nên tụi mình phải đi xuyên qua.                           | It's on our bridge, Echoes and all. So we go through. (49 → 53)                   | Nó chắn ngay trên cầu, có cả Echo. Tụi mình phải đi xuyên qua. (61 → 62)          |
| C8b | ch4.field / in-we-go         | `story.ch4.field.beBig`          | The same in c4-t4 (Astrabun's and Mystowl's Echoes).                                                                                                                                                            | EN: It's a kid's dream. Everyone's huge in there. In we go!<br>VI: Giấc mơ của nhóc kia đó. Trong đó ai cũng khổng lồ. Vào thôi!                     | It's a kid's dream. Everyone's huge, even the Echoes. In we go! (55 → 63)         | Giấc mơ của nhóc kia đó. Trong đó ai cũng khổng lồ, cả Echo. Vào thôi! (61 → 70)  |
| C9  | ch1.acorn / for-them         | `story.ch1.acorn.forThem`        | After “I'll take it.” the Mayor asks again, as if you hadn't said yes. The new line fits both buttons and plants Cragmuff's “They drew my horns too small.”                                                     | EN: Take it for them, please. Right into Cragmuff's hooves.<br>VI: Nhờ bạn đưa giùm tụi nhỏ. Đưa tận móng bác Cragmuff nha.                          | Right into its hooves, please. They're proud of the horns. (55 → 58)              | Nhớ đưa tận tay bác ấy nha. Tụi nhỏ vẽ cặp sừng kỹ lắm đó. (56 → 58)              |
| C10 | ch2.opening / reply          | `story.ch2.opening.related`      | Tidefin has just said “Duel me.” The king was three pages ago, so the reply seems to skip a line. Its answer “Not my king.” still fits.                                                                         | EN: So that's your king?<br>VI: Vua của bạn đó hả?                                                                                                   | Wait. That was your king? (20 → 25)                                               | Khoan. Vua của bạn đó hả? (18 → 25)                                               |
| C11 | ch6.terrace / where-it-hides | `story.ch6.terrace.whereItHides` | It ignores “…Is there soup?”, and says “hunting” before anyone has said what for. The new line laughs both answers off.                                                                                         | EN: I know what you're hunting. I saw where it hides.<br>VI: Ta biết mấy đứa đang săn gì. Ta thấy chỗ nó trốn rồi.                                   | I know what you really came for. I saw where it hides. (49 → 54)                  | Ta biết thừa mấy đứa tới vì gì. Ta thấy chỗ nó trốn rồi. (53 → 56)                |

## Small

| #   | Where                     | Key                               | What is wrong                                                                                | Now                                                                                                                              | Mended English (length)                                        | Mended Vietnamese (length)                                          |
| --- | ------------------------- | --------------------------------- | -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------- |
| S1  | ch3.workshop / a-tussle   | `story.ch3.workshop.wantsATussle` | c3-s2 also has a Mystowl Echo beside your shadow. Nobody mentions it.                        | EN: It wants a tussle. Well, of course. It's you.<br>VI: Nó muốn giao lưu một trận. Đương nhiên rồi. Nó là bạn mà.               | It brought a friend to tussle. Of course. It's you. (45 → 51)  | Nó rủ cả bạn tới giao lưu. Đương nhiên rồi. Nó là bạn mà. (57 → 57) |
| S2  | ch7.ring / tussle-first   | `story.ch7.ring.illCount`         | Voltkit says counting is all it can do, then fights freely beside you in c7-t8.              | EN: And I'll count! …It's all I can do from here.<br>VI: Còn mình đếm nhịp! …Dính ở đây thì mình chỉ làm được vậy thôi.          | And I'll count! …Somebody has to keep time. (45 → 43)          | Còn mình đếm nhịp! …Phải có ai giữ nhịp chứ. (62 → 44)              |
| S3  | ch1.planC / scout         | `story.ch1.planC.scout`           | Coach Cocoa and Terradon are at the camp. Wombolder is not: you meet it again in the canyon. | EN: I'll scout ahead. Meet me at the camp!<br>VI: Tui đi trước dò đường. Gặp nhau ở trại nha!                                    | I'll scout the canyon. Catch up! (38 → 32)                     | Tui đi dò hẻm núi trước. Theo sau nha! (43 → 38)                    |
| S4  | c8.seed / walk-it-through | `story.finale.walkItThrough`      | Nobody has danced in seven chapters. The Vietnamese already says “giao lưu”.                 | EN: You. You've danced with all of us. Walk it through.<br>VI: Nhóc. Nhóc giao lưu với cả bọn ta rồi. Dắt bé đi qua từng nốt đi. | You. You've tussled with all of us. Walk it through. (51 → 52) | stays                                                               |

- **S5. c2-t1 when its comic was skipped** (`openings.ts`). "That's Crabalot's
  seal." points at a scroll nobody shows. Mend: start from the next line, "I'm
  handling it. Alone."
- **S6. `ch7.opening` / clingy.** "Can you let go?" and "You two are kind of
  cute." share the reply "Once I grab you, I don't let go. Clingy." It fits the
  first well and the second loosely. I would leave it.
- **S7. The eighth chair** is planted only in side stage c7-s2, and the finale
  pays it with "So THAT'S who the eighth chair is for." Whoever skipped the side
  stage still understands the line, but misses the joke. I would leave it as a
  reward for playing the side road.

## From page to page

**The question:** does every thing or friend that appears, changes or goes away do so
in the picture, or get a line that explains it? Judged from the game's own pages:
all 107 comics, the start and end of every page and both answers of every choice,
photographed in Vietnamese at 667×375. Sixteen doubtful pages were then
filmed at a picture every 0.6 s.

**Nothing else is as grave as the boulder that turns out to be Terradon**, which
another session is mending. Eight jumps can be mended with words and ten need the
drawing changed.

### Mended with words

| #   | Where                                       | What the reader sees                                                                                                                                                               | Line                                               | English                                                                    | Vietnamese                                                                           |
| --- | ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| J1  | ch2.opening / decree                        | Captain Barnacle sits beside you with a cup of tea. On the next page the Captain is gone from the first frame, before the wave comes, and is next seen dry on the dock (ch2.roof). | new line, from off the page, as the wave hits      | My TEA! (7)                                                                | Trà của bác! (12)                                                                    |
| J2  | ch4.field / zest-won                        | Mystowl walks with you onto the bridge, then is in no page of the dream field. Next it is asleep in the observatory.                                                               | `story.ch4.field.popped`                           | Pop! Zest won. And Mystowl's off napping again. Look at that smile. (67)   | Bụp! Zest thắng rồi. Còn Mystowl lại đi ngủ. Nhìn Zest cười kìa. (64)                |
| J3  | ch4.nest / done → one-more                  | The bridge is at dawn (“I sat still ALL NIGHT”). The nest, one page later, is in deep night. Then it is morning.                                                                   | new caption on one-more                            | Snoozaku's nest. In here, it's still night. (43)                           | Tổ của Snoozaku. Ở đây trời vẫn còn đêm. (40)                                        |
| J4  | ch5.dusk / bedtime                          | It has been midnight since the chapter began. When Prismell dims, there is an orange sunset with a sun in it, and then night.                                                      | new caption on bedtime                             | Prismell's light went down slowly, like a real sunset. (54)                | Ánh sáng của Prismell dịu dần, y như hoàng hôn thật. (52)                            |
| J5  | ch7.tram / asleep → the rest of the chapter | Wombolder and Tidefin come by tram “to help”, and are then in no page until the chapter's end. Nobody says they stay behind.                                                       | `story.ch7.tram.beingWeird`                        | You're being weird. …Okay. Twins first. We'll watch the tram. (61)         | Bạn lạ lắm nha. …Thôi được. Lo Cặp Song Sinh đi, tụi mình trông tàu. (68)            |
| J6  | c8.evening / everybody-visits               | The party is at the fountain, in the evening. The next page is a bright road, with everybody leaving. Nothing says a night has passed.                                             | new caption on everybody-visits                    | The next morning, everybody headed home. (40)                              | Sáng hôm sau, ai về nhà nấy. (28)                                                    |
| J7  | c8.evening / its-manners                    | From the bright gate straight to the fountain in the evening, as if it were the same party. A stranger with a suitcase is there from the first frame.                              | new caption on its-manners, before “It's manners.” | One evening, somebody new came to town. (39)                               | Một buổi tối nọ, có bạn mới tới. (32)                                                |
| J8  | ch2.ending / who-stays                      | Tidefin sits in a boat nobody has seen before. The last page had all three on top of the idol.                                                                                     | `story.ch2.night.longerSlide`                      | You two take the boat. Somebody has to build Crabalot a longer slide. (69) | Hai bạn lấy thuyền đi đi. Để mình ở lại làm cho Crabalot cái cầu trượt dài hơn. (79) |

J1, J3, J4, J6 and J7 are new lines on pages that exist already. They add no page,
picture or sound. J8 replaces a line that is there now. Every one still has to be
looked at on its page before it goes in, since a caption also needs free sky.

### For the sessions drawing the scenes

(A comic's file is `apps/client/src/story/comic/chapters/chapter-<n>-<name>.ts`:
ch6.landing is `chapter-6-landing.ts`, ch7.lastNote is `chapter-7-last-note.ts`.
The words after the "/" are the page's `id` in it.)

| #   | Where                                                | How grave | What the reader sees                                                                                                                                                    | Suggested mend                                                                                         |
| --- | ---------------------------------------------------- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| J9  | ch1.opening / reply                                  | Medium    | You can answer “…Is that rock okay?”, but no rock is in the picture. Wombolder's hole has gone too. The boulder comes back on the next page.                            | For the session mending that opening: leave the edge of the boulder in the frame.                      |
| J10 | ch6.landing / nobody-move → its-shaking → comes-down | Medium    | Lumiwick hovers just above Pyranda. On the next page it hangs lower and Pyranda is gone. On the next it falls in from the top edge, and Pyranda is back.                | Keep Pyranda on its-shaking, and start the fall where Lumiwick was hovering.                           |
| J11 | ch7.tram / rail                                      | Medium    | A whole page of empty rail, with no word and nobody on it. It means that the rail has stopped humming, which only the sound tells. With the sound off, nothing happens. | Done: a small “mm~” on the rail stops short with the hum (the recording the game has), then only rain. |
| J12 | ch3.roof → ch3.gate → ch3.shadow                     | Medium    | The garden's lanterns are lit again in roof / lost-once, dark in the yard, dark again over the garden at the start of shadow / mi, and then all lit.                    | Start shadow / mi with the few lanterns the lamplighter had already lit.                               |
| J13 | ch7.marks / captain → the-marks                      | Small     | The big Echo stands there from the first frame. On the next page, which is about what it does, it is gone and buckets stand in its place.                               | Keep the Echo in the picture, far off.                                                                 |
| J14 | ch7.lastNote / answering                             | Small     | Fizz and Crackle float with no lightning between them. In ch7.ring, letting go is what broke the beat.                                                                  | Add the ribbon that ch7.ring already draws.                                                            |
| J15 | ch5.dojo / someone-in-the-pond → not-worried         | Small     | Two Echoes stand beside Sunbara, are gone on the next page, and are then the ones you fight.                                                                            | Keep one Echo at the edge of the pond.                                                                 |
| J16 | ch7.tram / never-late → arrives                      | Small     | You stand on the station roof with Voltkit and Coilemur. On the next page you are alone on the platform, and they are gone until the comic ends.                        | Put Voltkit and Coilemur behind you on the first platform page.                                        |
| J17 | ch6.landing / up-again, the-string                   | Small     | A coil of red string lies on the summit though nobody carried it, and Puff is up there without having climbed.                                                          | Let Puff walk in with the coil.                                                                        |
| J18 | ch3.teahouse / lost-ones                             | Small     | Shadopus thought of asking the owl but isn't in the teahouse. Duskveil, who wasn't on the roof, asks instead.                                                           | Seat Shadopus at the table.                                                                            |

### Small, and I would leave them

- ch1.opening / why: a snack basket is in your hands, then gone.
- ch1.sprout: Wombolder says “we climb” and is then in none of the climb's pages.
- ch1.askWhy: Pangrove, your partner in the fight just before, is gone without a word.
- ch1.oneNight / royal-order: the well is in full daylight between two sunset pages.
- ch2.wreck: Coral's basket of pearls stays at your feet after Coral has gone.
- ch2.ice: noon turns to sunset during one slide.
- ch2.ending / one-more-go: Puddle and Flurry are on the islet from the first frame.
- ch2.ending / bottle: the caption says the bottle washed in, but Tidefin is already holding it.
- ch4.roof / it-leaked: Mystowl was last asleep on Skye's airship and is now on the roof.
- ch4.evening: Auralynx was last on its own islet and now sits at the nest.
- ch5.mirrors → ch5.photo: the street is packed, then empty except for Gilt.
- ch6.promise: Lumiwick goes “all the way up” and is back at Pyranda's side after the black page. In argument, the square becomes an open horizon and then the square again.
- ch7.roof / surge-coming, ch7.listen / last-of-seven, ch7.answer → ch7.lastNote: the place changes between two pages and nobody is seen moving.
- c8.tunnel → c8.reveal: from the root tunnel to the chamber, with no line saying you went on.

### Looked at and fine

The film shows these changes happening on the page: the rock that becomes Shadopus
(ch3.row), the oar that becomes Shadopus (ch3.boat), and the three copies walking
back into Inkpurr (ch3.shadow). In the still pictures, the two old Echoes fade on
their page (c8.bump), and the anchor in ch2.wreck is still there, hidden behind
Tidefin.

## Wording to soften

The comics are already close to the new voice. These lines are not:

| #   | Where                     | Key                             | What is wrong                                                                               | Now                                                                                                                                            | Mended English (length)                  | Mended Vietnamese (length)                                                        |
| --- | ------------------------- | ------------------------------- | ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- | --------------------------------------------------------------------------------- |
| V1  | ch1.opening / reply       | `story.ch1.opening.bringIt`     | Slang, and blunt for the player's first words in the story.                                 | EN: Bring it.<br>VI: Chơi luôn!                                                                                                                | stays                                    | Sẵn sàng! (10 → 9)                                                                |
| V2  | ch1.acorn / stop          | `story.ch1.rule.stop`           | “mấy đứa”, “Cấm”: a barked order. Coach Cocoa is strict, not gruff.                         | EN: Stop! That canyon eats show-offs. Nobody goes in alone.<br>VI: Dừng lại! Hẻm núi này chuyên nuốt mấy đứa thích thể hiện. Cấm vào một mình. | stays                                    | Khoan đã! Hẻm núi này chuyên nuốt ai thích thể hiện. Đừng vào một mình. (75 → 71) |
| V3  | ch3.opening / well        | `story.ch3.opening.terrifying`  | “muốn xỉu” is slang.                                                                        | EN: Terrifying.<br>VI: Sợ muốn xỉu.                                                                                                            | stays                                    | Sợ hết hồn. (12 → 11)                                                             |
| V4  | ch6.canyon / two-echoes   | `story.ch6.canyon.clearThemOut` | “hét vào mặt” is crude, and reads as a calque.                                              | EN: Help me clear them out. Then I'm yelling at the sky.<br>VI: Giúp mình đuổi tụi nó đi. Rồi mình sẽ hét vào mặt bầu trời.                    | stays                                    | Giúp mình mời tụi nó đi. Rồi mình sẽ hét lên trời. (59 → 50)                      |
| V5  | ch6.wall / say-that       | `story.ch6.canyon.sayThat`      | “Có giỏi thì…” is how people pick a street fight.                                           | EN: Come down and say that!<br>VI: Có giỏi thì xuống đây mà nói!                                                                               | stays                                    | Xuống đây nói lại coi! (29 → 22)                                                  |
| V6  | ch6.terrace / make-you    | `story.ch6.terrace.makeYou`     | “đánh tới khi nào chịu nói thì thôi” sounds like a beating. The story's word is “giao lưu”. | EN: Then we'll make you.<br>VI: Không nói hả? Vậy tụi mình đánh tới khi nào chịu nói thì thôi.                                                 | stays                                    | Vậy tụi mình giao lưu tới khi nào bạn chịu nói! (62 → 47)                         |
| V7  | ch7.opening / let-go      | `story.ch7.opening.letGoBestie` | “THẢ ra coi” is gruff. (The English “bestie” stays: the next line needs it.)                | EN: Hey! Let GO, bestie!<br>VI: Ê! THẢ ra coi, bạn thân!                                                                                       | stays                                    | Nè! THẢ mình ra, bạn thân! (24 → 26)                                              |
| V8  | ch6.square / first-hearth | `story.ch6.square.tailCarry`    | “Iconic” is internet slang, and it is Halcyra's own word in chapter 5.                      | EN: Tail-carry. That's iconic.<br>VI: Chở lửa bằng đuôi. Để đời luôn.                                                                          | Tail-carry. One for the books. (26 → 30) | stays                                                                             |

Lobby lines the comics reuse (decision 5):

| Key                          | Now                                          | Mended (length)                                           |
| ---------------------------- | -------------------------------------------- | --------------------------------------------------------- |
| `quips.voltkit.fastest`      | Nhanh nhất đấu trường. Chắc vậy. Đừng check. | Nhanh nhất đấu trường. Chắc vậy. Đừng kiểm tra. (44 → 47) |
| `quips.pyranda.tailLight`    | Đuôi mình là đèn ngủ. Tiện xỉu luôn.         | Đuôi mình là đèn ngủ. Tiện lắm đó. (36 → 34)              |
| `quips.pyranda.brave`        | Nãy mình gan dữ chưa? Bạn thấy không?        | Nãy mình có can đảm không? Bạn thấy không? (37 → 42)      |
| `quips.glacelle.summerRumor` | Mùa hè chỉ là tin đồn. Cứ giữ cái đầu lạnh.  | Mùa hè chỉ là tin đồn. Cứ mát lạnh nha. (43 → 39)         |

Outside the comics, the voice pass has more to do:

- **`storyquips/vi.ts`, all 36 lines.** The heaviest slang in the story:
  "hông", "hổng", "á", "nè", "xịn", "xíu", "ké", "vô", "duyệt" in nearly every
  line. `storyquips.voltkit.two` ("Ôm hông?") can be read as "hug my hips".
  Terradon calls itself "mình" here and is an elder everywhere else. I will
  write the set again.
- **`storymap`**: "Quá đỉnh!", "Chờ xíu" twice, "Bạn thân chính hiệu luôn",
  "khoe thả ga"; in English "Legend behavior." and "Besties. It's official."
- **`storystickers/vi.ts`**: "Hế lô!", "Đỉnh ghê", "Nhào vô", "Phá đảo", "Cấm
  spoil", and "Có một đứa…" for a champion, twice.
- **`docs/localization.md`, "The voice"** still asks for Gen Z slang in all six
  languages. It is the source of all this, so it changes in the same pull request.
- **Sir Gleam** says "tôi" in the game and "ta" in the word list. "Tôi" reads
  well at a door, so I would keep it and correct the list.

## Every choice

"Fits" means it holds for both buttons: the button answers the line before, the
reply answers the button, and the next page works after either.

| Comic        | Line before                                            | Button 1                                         | Button 2                     | What follows                                        | Verdict            |
| ------------ | ------------------------------------------------------ | ------------------------------------------------ | ---------------------------- | --------------------------------------------------- | ------------------ |
| ch1.opening  | "Bump into me, and I'll hear yours. Nobody gets hurt." | Bring it.                                        | …Is the rock okay?           | 2 has its own page: "That's Terradon. It's fine."   | Fits               |
| ch1.planA    | "You coming with me?"                                  | I'm in. Let's go!                                | Sure. …Is there a Plan B?    | Both say yes; Plan B does come                      | Fits               |
| ch1.acorn    | "Nobody is brave enough to deliver it."                | I'll take it.                                    | …Does it bite?               | 2 has its own page: "It only headbutts."            | C9 after button 1  |
| ch1.oneNight | "Follow the water. …Don't wait for me."                | Somebody has to ask why.                         | So… free beach trip?         | The narrator goes on; no reply                      | Fits               |
| ch2.opening  | "Duel me. Fair and square. And fast."                  | So that's your king?                             | Fast is my favorite speed.   | 1 has its own page: "Not my king."                  | C10 on button 1    |
| ch2.marsh    | "I'm usually too fast for anybody to help."            | Anytime.                                         | Say that slower.             | 2 has its own page: "No."                           | Fits               |
| ch3.opening  | "Boo! …Did that work? Be honest."                      | Terrifying.                                      | Aww.                         | A reply each, then "Tussle me."                     | Fits               |
| ch3.roof     | "BOO!"                                                 | AAAAH!                                           | …Aah?                        | "Very kind. And very bad acting."                   | Fits               |
| ch3.roof     | "Not the lost one."                                    | Your lantern found me first.                     | You were a bit scary.        | "…Oh." or "A bit?!"                                 | Fits               |
| ch4.bridge   | "I didn't see that coming."                            | Who's the gardener?                              | What did you see in the tea? | "…Zzz."                                             | Fits               |
| ch4.bridge   | "…Zzz."                                                | You're not asleep.                               | (one button)                 | "If I tell you, you'll do it wrong."                | Fits               |
| ch4.nest     | "I'll bring the mochi!"                                | I'll lead.                                       | Why me?                      | 2 has its own page: "I'm lost without spoilers."    | Fits               |
| ch5.opening  | Lumoth is staring at a lamp                            | Hi?                                              | That's a lamp, friend.       | "You're shiny too!"                                 | Fits               |
| ch5.pond     | "My Echoes can't walk past a mirror."                  | Can you?                                         | How many are there?          | "…Ooh, a mirror."                                   | Fits               |
| ch5.shade    | "Unless they're scared of a smudge."                   | I saw a rainbow with a gray stripe.              | What kind of smudge?         | "A gray one!"                                       | Fits               |
| ch6.canyon   | "Was I brave?"                                         | Very brave.                                      | You said sorry eleven times. | A reply each                                        | Fits               |
| ch6.terrace  | "What for? Soup?"                                      | We came to ask something.                        | …Is there soup?              | "I know what you're hunting."                       | C11 after button 2 |
| ch7.opening  | "Mind the socks."                                      | There's a sock on your nose.                     | What's wrong with the sky?   | 1 has its own page, then both: "That's not weather" | C3 after button 1  |
| ch7.opening  | "Tussle me!"                                           | Can you let go?                                  | You two are kind of cute.    | "I don't let go. Clingy."                           | Fits (S6)          |
| ch7.tram     | "Nobody knows where it hides. …Right?"                 | …Let's help the Twins first.                     | Oh look, a tram!             | "You're being weird."                               | Fits               |
| ch7.lastNote | "…Right below where you started."                      | It did.                                          | …I'd rather not say.         | "You just looked back."                             | Fits               |
| c8.reveal    | "All of us."                                           | I was wrong.                                     | (one button)                 | "hm?"                                               | Fits               |
| c8.shy       | Wombolder has no words                                 | You're new. New ones get a tussle. It's manners. | (one button)                 | The tussle                                          | Fits               |
| c8.evening   | "You still get ONE match."                             | It was the whole village.                        | Race you there.              | "Took you long enough. I'll wait."                  | Fits               |

A comic read again starts from its first page and asks again; no answer is
kept, so a replay can't contradict an old one. Later pages and fights never
refer to which button was picked.

## The ledger

**The seven Keepers.** The count in the recap is right in every chapter.

| Chapter | Note    | Keeper           | Why it is out of reach                    | How it ends                        |
| ------- | ------- | ---------------- | ----------------------------------------- | ---------------------------------- |
| 1       | DO      | Cragmuff         | Holds the mountain still, alone           | Lets go, sits down                 |
| 2       | RE      | Crabalot         | Blames tussles for its shaken sea         | Half right, and says sorry         |
| 3       | MI      | Inkpurr          | Hides among copies in the dark            | Found by its shadow                |
| 4       | FA      | Snoozaku         | Eats everyone's bad dreams                | Lets them out, and they were small |
| 5       | SOL     | Prismell         | Hides its gray stripe behind light        | Shows it                           |
| 6       | LA      | Lumiwick         | Knows where the note hides and won't tell | Tells you alone                    |
| 7       | TI      | Fizz and Crackle | Each blames the other                     | One beat again                     |
| Finale  | high DO | Fawnfare         | The wrong note is a newborn               | Learns its note                    |

**What is planted, and where it is paid.**

| Planted                                                     | Paid                                                                       |
| ----------------------------------------------------------- | -------------------------------------------------------------------------- |
| Pangrove's sprout points one way all week (ch1)             | It points down, at the seed (finale)                                       |
| Acorn hums down a well that has never hummed back (ch1)     | That night it hums back (end of ch1), and the finale shows who was humming |
| “The wobbly bit. The village sits on it in shifts.” (ch4)   | “Was kicking.”                                                             |
| Terradon: "I think somebody planted something…" (ch1)       | It planted nothing: Mossloth did, a hundred years ago                      |
| The bottle letter: "Ask the—" (ch2)                         | "I forgot to write who."                                                   |
| Mossloth: "It'll sort itself out. Things grow." (ch2)       | "Told you it would sort itself out."                                       |
| Crabalot: "Your tussling shook my whole sea!" (ch2)         | "It was half right."                                                       |
| "The old gardener plants things, then forgets where." (ch3) | Mossloth                                                                   |
| What Mystowl saw in its tea (ch3, ch4)                      | "You wouldn't have listened."                                              |
| Auralynx hears a sentence without its last word (ch4, ch7)  | "One note short."                                                          |
| The fountain skips a jet (ch4, ch5, ch7)                    | Eight jets                                                                 |
| An Echo with your own face (ch5)                            | It stands among the finale's Echoes                                        |
| Lumiwick: "Don't let them snuff it." (ch6)                  | Pyranda says it to everyone                                                |
| "…Right below where you started." (ch6)                     | The Vale road                                                              |
| Tidefin always goes alone (ch2)                             | "I'll wait. …I'm good at it now."                                          |
| Cragmuff: "…One match." (ch1)                               | "You still get ONE match."                                                 |

**Who knows what.** Until Lumiwick whispers it (`ch6.landing`), nobody knows
where the note hides. From there only the player knows, and keeps it through
`ch7.tram` ("You're being weird."). Everyone hears it in `ch7.lastNote`. Nobody
knows what the note _is_ before `c8.reveal`. Two had an idea and kept it to
themselves, Mystowl and Lumiwick, and the finale gives each one's reason.

**Time.** The Hum has been off for a week in chapters 1 and 2, and for "weeks"
from chapter 4 on. It fits the road travelled.

**Lines the end leans on.** They stay word for word: "You're new. New ones get
a tussle. It's manners.", "…Right below where you started.", "Don't let them
snuff it.", "Things grow.", "SEE?", "I was wrong."

## Who else is in these files (31 Dec)

No open pull request touches `i18n/areas/story/`, `storyquips`, `storymap` or
`storystickers`.

| Pull request               | Files I would also touch                                             |
| -------------------------- | -------------------------------------------------------------------- |
| #2133                      | `chapter-2-roof.ts` (C2)                                             |
| #2155                      | The comic screen (C1)                                                |
| #2147                      | None now; it changes `storyintro/*.ts`, which the voice pass reaches |
| #2140, #2157, #2159, #2145 | None                                                                 |

## What comes next

1. English and Vietnamese: the lines above.
2. The Vietnamese voice pass: `storyquips`, `storymap`, `storystickers`.
3. "The voice" in `docs/localization.md`, and a one-page voice sheet with samples
   before and after, for the four language readers.
4. The story tests, each language at 667×375 and 844×390.
