# Korean, first native read

Every Korean line read first without the English, as a player would, then
compared with the English for meaning and speaker. Nothing here is changed in
the game: these are findings. Asked for in the issue #320 (23 Dec).

- **WRONG MEANING**: a player learns something false, or the line's point is lost.
- **UNNATURAL**: read twice, never said that way, translated, wrong speech level,
  or a second name for one thing.
- Taste alone was dropped. Every finding was judged a second time.
- "Today" lines were checked by script against the files at the commits below.
  New bubble lines are 80 or under, cards 64 or under (a syllable counts 2).

## Part 1: the story

| Read          | Branch                         | Commit   |
| ------------- | ------------------------------ | -------- |
| Chapter 1     | `claude/story-ch1-panels`      | 5f7fa8a1 |
| Chapters 2, 3 | `claude/story-chapter-3`       | 4cda9d67 |
| Chapter 4     | `claude/story-chapter-4`       | b6e2736a |
| Chapter 5     | `claude/story-chapter-5-comic` | 5e17b76b |
| Chapter 6     | `claude/story-chapter-6`       | a8678b52 |
| Chapter 7     | `claude/story-chapter-7`       | 9cdc39a6 |
| Finale        | `claude/story-finale`          | c443172a |

**1,562 lines read, 28 findings kept** (5 wrong meaning, 23 unnatural),
touching 35 lines. The shared files `story/ko.ts` and `storymap/ko.ts` were
read on all of these heads.

**Verdict.** The story reads as written in Korean. The jokes land, and the
particles after the English names are right everywhere I looked.

**Patterns**

1. **Speech level slips outside the comics.** In the comics each character keeps
   one way of speaking from chapter 1 to the finale. The slips are over the
   fights in chapter 5 (Lumoth, Halcyra, the narrator) and in the interface
   (results, map cards), where the game says 반말.
2. **"그쪽" does two jobs**: "you" and "that way". Where both could fit, name the
   thing.
3. **A few second names**: 썰물 / 물이 빠지면, 최종장 / 마지막 장, 복제 / 분신,
   1:1 / 1대1, 방패 / 보호막 (that one is in the game part).

**Who speaks how** (all consistent, for whoever edits next). 반말: Wombolder,
Inkpurr, Fizz (loud), Crackle (quiet). 해요체: the other champions, Snoozaku,
Lumiwick, Prismell ("자기"), the narrator. 해라체: Cragmuff ("흥"), Tidelotl
("짐"), Sir Gleam. 하오체: Prickle. Grandparent (-단다, -렴): Terradon, Granny
Maple, Rinse.

### Chapter 1

**S1. UNNATURAL** · page `echoes`, Wombolder

- `story.ch1.shh.anEcho`
  - today: 아, 에코구나. 대련이 뜨거우면 하나 남아. 협곡에서 소리친 메아리처럼.
  - new: 아, 에코구나. 대련이 뜨거우면 하나 남아. 협곡에 울리는 메아리처럼.
- why: "소리친 메아리" makes the echo the one who shouted. A reader stops there. English: "like a shout in a canyon".

**S2. UNNATURAL** · page `still-pointing`, Pangrove

- `story.ch1.goodbye.sprout`
  - today: 저도 남을게요. 새싹이 아직도 그쪽만 가리켜요. 별일 아니겠죠.
  - new: 저도 남을게요. 새싹이 아직도 같은 쪽만 가리켜요. 별일 아니겠죠.
- why: "그쪽" points at nothing here (the sprout was last mentioned several pages earlier), and in this story "그쪽" usually means "you", so it can read as "my sprout keeps pointing at you". English: "the same way". The first mention (`story.ch1.sprout.dontMind`) says "한쪽만".

**S3. UNNATURAL** · end caption

- `story.ch1.oneNight.next`
  - today: 2장 · 썰물 · 곧 공개
  - new: 2장 · 물이 빠지면 · 곧 공개
- why: One name for one thing: chapter 2's own title (`story.ch2.title`) is "물이 빠지면".

### Chapter 2

**S4. WRONG MEANING** · page `all-of-them`, Coral to the player, who brought the pearls back

- `story.ch2.pearls.allOfThem`
  - today: 하나도 빠짐없이 다 있네요! 진짜 보물은 여기 있었네요. 차 마시고 가요, 꼭.
  - new: 하나도 빠짐없이 다 있네요! 진짜 보물은 그쪽이에요. 차 마시고 가요, 꼭.
- why: "The real treasure was here" reads as being about the pearls. English thanks the player: "You're a treasure." "있네요 … 있었네요" also repeats.

**S5. UNNATURAL** · page `flats`, first villager

- `story.ch2.opening.holdOn`
  - today: 좋은 오후예요. 뭐라도 꽉 잡는 게 좋을 거예요.
  - new: 어서 와요. 뭐라도 꽉 잡는 게 좋을 거예요.
- why: "좋은 오후예요" is "good afternoon" translated. Nobody greets that way in Korean.

**S6. UNNATURAL** · page `alone`, Glacelle

- `story.ch2.ice.alone`
  - today: 그래서 다들 떠났어요. 이제 Tidelotl 혼자예요. 하나도 안 멋져요.
  - new: 그래서 다들 떠났어요. 이제 Tidelotl 혼자예요. 그건 너무 춥잖아요.
- why: "Not so cool" is an ice fox's pun. "하나도 안 멋져요" has no pun and says that being left alone is "not stylish", which sounds unkind. The new line keeps a cold joke with the sympathy.

### Chapter 3

**S7. WRONG MEANING** · page `swapped-faces`, Shadopus explains the game

- `story.ch3.row.game`
  - today: 분신들이 놀재요. 모두의 얼굴을 바꿔 놓을 테니 자기를 찾아보래요.
  - new: 분신들이 놀재요. 모두 얼굴을 바꿔 놓을 테니, 각자 자기를 찾아보래요.
- why: In reported speech "자기" is the speaker, so it says "find us, the copies". English: "Guess which one you are." This is the rule of the stage.

**S8. UNNATURAL** · page `left-behind`, Shadopus, holding the player's shadow

- `story.ch3.workshop.goodSide`
  - today: 너무하네요. 그쪽보다 저쪽이 더 잘 나왔어요.
  - new: 너무하네요. 본인보다 그림자가 더 잘 나왔어요.
- why: "그쪽보다 저쪽이" is two pointing words in a row ("that side more than that side"); the joke needs a second reading.

### Chapter 5 (words over the fight)

Lumoth and Halcyra speak 해요체 in every comic of the chapter and in `quips.*`, but drop into 반말 over the fight. The narrator's lines over fights are 해요체 in chapters 1 to 4, 6 and 7.

**S9. UNNATURAL** · Lumoth

- `story.line.c5Sharing`
  - today: Lumoth: 나누면 사랑이지!
  - new: Lumoth: 나누면 사랑이죠!
- why: Speech level.

**S10. UNNATURAL** · Halcyra

- `story.line.c5LanesCut`
  - today: Halcyra: 빛줄기? 잘랐어. 고맙단 말은 됐어.
  - new: Halcyra: 빛줄기? 잘랐어요. 고맙단 말은 됐어요.
- `story.line.c5Again`
  - today: Halcyra: 빗나갔네. 조준하고, 숨 쉬고, 다시.
  - new: Halcyra: 빗나갔네요. 조준하고, 숨 쉬고, 다시.
- why: Speech level.

**S11. UNNATURAL** · narrator

- `story.line.c5Dims`
  - today: Prismell의 빛이 잦아든다.
  - new: Prismell의 빛이 잦아들어요.
- why: The narrator's only 해라체 line on these heads (compare `story.line.c6Lands` "Lumiwick이 내려앉았어요.").

### Chapters 6 and 7

**S12. UNNATURAL** · chapter 6 stage comic, title

- `story.ch6.ring.title`
  - today: 구 초
  - new: 9초
- why: Written out like this, "구 초" doesn't look like a time. Chapter 1's twin title is "4초" (`story.ch1.planC.title`).

**S13. WRONG MEANING** · page `only-for-you`, Lumiwick to the player

- `story.ch6.landing.neverSaid`
  - today: 끄겠다는 말, 한 번도 안 했죠. 다 듣고 있었어요.
  - new: 그쪽은 끄겠다는 말, 한 번도 안 했죠. 다 듣고 있었어요.
- why: There is no subject, and Cindrake (who did say it) spoke on the page before, so it reads as being about Cindrake. English: "You never said you'd snuff it."

**S14. UNNATURAL** · page `why-they-came`, Wombolder

- `story.ch7.tram.gettingWorse`
  - today: 집 앞 분수가 자꾸 박자를 놓쳐. 점점 심해지고 있어.
  - new: 광장 분수가 자꾸 박자를 놓쳐. 점점 심해지고 있어.
- why: It is the Plaza's fountain from chapters 4 and 5 ("광장 분수"). "집 앞 분수" sounds like another one, in front of someone's house.

**S15. UNNATURAL** · end caption

- `story.ch7.lastNote.next`
  - today: 최종장 · 여덟 번째 음 · 곧 공개
  - new: 마지막 장 · 여덟 번째 음 · 곧 공개
- why: One name: the finale itself and its results say "마지막 장" (`story.finale.kicker`, `story.result.kickerFinale`).

### Finale

**S16. UNNATURAL** · page `dirt-in-my-eye`, Wombolder hides their tears

- `story.finale.dirtInMyEye`
  - today: 눈에 흙이 들어갔어.
  - new: 눈에 먼지가 들어갔어.
- why: **Unlucky double meaning, in the story's tenderest moment.** "눈에 흙이 들어가다" is a set phrase for being dead and buried ("내 눈에 흙이 들어가기 전에는 안 돼", "over my dead body"). "눈에 먼지가 들어갔어" is what a Korean says to hide tears. Cragmuff's "…흥. 나도다." still follows.

**S17. WRONG MEANING** · over the fight, Wombolder

- `story.line.finaleHoldStill`
  - today: Wombolder: 가만히 있어도 돼. 그게 예의야.
  - new: Wombolder: 가만히 좀 있어 주면 안 돼? 그게 예의야.
- why: "가만히 있어도 돼" gives permission ("you may stay still"), and then "that's manners" doesn't follow. English is a cheeky request: "You could hold still, you know."

### Shared story words: goals, briefs, results

**S18. UNNATURAL** · goal on the stage sheet, finale

- `story.goal.bumpBack`
  - today: 0.5초 안에 콩 받아 주기
  - new: 0.5초 안에 콩 하고 맞부딪쳐 주기
- why: Reads as "catch a bean within 0.5 s" (콩 is also "bean"). English: "Bump back".

**S19. UNNATURAL** · goal, Cragmuff

- `story.goal.feat.grumblecrag`
  - today: 돌진을 전부 기둥에 박기 (3번 이상)
  - new: 돌진을 전부 기둥에 부딪히게 하기 (3번 이상)
- why: The player isn't the one charging, so "박기" is the wrong actor, and the bare noun "박기" has a vulgar slang sense. The sister goal `story.goal.pillars` already says "부딪히게 하기". See the raid's "기둥에 박게 하기" in the game part.

**S20. UNNATURAL** · goals, escort stages

- `story.goal.escortAbove.mortar`
  - today: 절구 체력을 계속 {pct}% 초과로 지키기
  - new: 절구 체력을 끝까지 {pct}% 넘게 지키기
- `story.goal.escortAbove.fawnfare`
  - today: 그 아이 체력을 계속 {pct}% 초과로 지키기
  - new: 그 아이 체력을 끝까지 {pct}% 넘게 지키기
- why: "계속 … 초과로 지키기" is form-filling Korean; nobody says it.

**S21. UNNATURAL** · brief of an Echo stage

- `story.brief.waves.one`
  - today: 에코 한 무리: 캐릭터의 복제라 스킬도 전부 써요. 모두 돌려보내요.
  - new: 에코 한 무리: 캐릭터의 분신이라 스킬도 전부 써요. 모두 돌려보내요.
- `story.brief.waves.other`
  - today: 에코 {n}웨이브: 캐릭터의 복제라 스킬도 전부 써요. 모두 돌려보내요.
  - new: 에코 {n}웨이브: 캐릭터의 분신이라 스킬도 전부 써요. 모두 돌려보내요.
- why: "캐릭터의 복제라" is not a phrase (복제 is the act of copying; the thing is 복제품 or 분신). The comics and the raids say "분신".

**S22. UNNATURAL** · rule under the brief

- `story.rule.noUltimate.c1`
  - today: 이 스테이지는 궁극기 금지. 쉿, 산을 깨우지 마.
  - new: 이 스테이지는 궁극기 금지. 쉿, 산을 깨우지 마요.
- why: The interface gives a 반말 order; the voice guide rules that out. Same words in `story.rule.noUltimate` on the ch1-panels and 5-words heads.

**S23. UNNATURAL** · results screen

- `story.result.lost`
  - today: 이번엔 아쉽네.
  - new: 이번엔 아쉽네요.
- `story.result.lostNote`
  - today: 잃은 건 없어. 언제든 다시 도전해.
  - new: 잃은 건 없어요. 언제든 다시 도전해요.
- `story.result.unavailable`
  - today: 이번엔 별을 저장하지 못했어. 다시 이기면 남길 수 있어.
  - new: 이번엔 별을 저장하지 못했어요. 다시 이기면 남길 수 있어요.
- why: The game itself speaks 반말 here, and 해요체 on the rest of the same screen.

### Story map (`storymap/ko.ts`)

**S24. WRONG MEANING** · notice when the stars can't be loaded

- `storymap.offline`
  - today: 별을 불러오지 못했어요. 새 지도를 보여 줄게요.
  - new: 별을 불러오지 못했어요. 우선 별이 빈 지도를 보여 줄게요.
- why: "새 지도" is a new, different map: it sounds like a reward or a changed world. It means the same map without your stars.

**S25. UNNATURAL** · side card

- `storymap.done`
  - today: 챕터 클리어! 놓친 별 주우러 가자.
  - new: 챕터 클리어! 놓친 별 주우러 가요.
- `storymap.comic.line`
  - today: 모든 건 여기서 시작돼. 간식 챙겨.
  - new: 모든 건 여기서 시작돼요. 간식 챙겨요.
- `storymap.comic.next`
  - today: 그다음 이야기. 싸움 없이 읽기만 해.
  - new: 그다음 이야기예요. 싸움 없이 읽기만 해요.
- why: 반말 on a card whose other lines are 해요체.

**S26. UNNATURAL** · chest, once opened

- `storymap.chest.got`
  - today: 열었어요. 전부 당신 거예요.
  - new: 열었어요. 이제 다 내 거예요!
- why: "당신" is cold or quarrelsome in speech, a sure sign of translation. The game's own labels say "내".

**S27. UNNATURAL** · prize sheet, question and answer

- `storymap.prize.only`
  - today: 다른 데서도?
  - new: 다른 데서는?
- why: The answer is "없어요". "다른 데서도? 없어요." doesn't join up; "다른 데서는? 없어요." does.

**S28. UNNATURAL** · kind of stage

- `storymap.kind.duel`
  - today: 1:1
  - new: 1대1
- why: Glossary, match history and the Plaza's board all write "1대1".
