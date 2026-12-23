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

| Part                | Lines read | Findings kept | Wrong meaning | Unnatural | Lines touched |
| ------------------- | ---------- | ------------- | ------------- | --------- | ------------- |
| 1. The story        | 1,562      | 28            | 5             | 23        | 35            |
| 2. The game's words | 6,845      | 86            | 26            | 60        | 319           |
| 3. The website      | 241        | 9             | 1             | 8         | 22            |
| **Total**           | **8,648**  | **123**       | **32**        | **91**    | **376**       |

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

## Part 2: the game's words

Read on `origin/main` 636c1d02, `apps/client/src/i18n/areas/*/ko.ts`
(`raid` has three files). `story` and `storymap` were read in part 1.

| Files                                                                               | Lines |
| ----------------------------------------------------------------------------------- | ----- |
| shop                                                                                | 1,105 |
| raid (data, ui, index)                                                              | 1,215 |
| skills, spire                                                                       | 871   |
| hub, players, fighters, welcome                                                     | 1,621 |
| quips                                                                               | 330   |
| battle, chat, front, lobby, match, misc, plaza, progress, results, server, settings | 1,703 |

**6,845 lines read, 86 findings kept** (26 wrong meaning, 60 unnatural),
touching 319 lines.

**Verdict.** Sentence by sentence the Korean is good: friendly 해요체, short
buttons, exact warnings, and the Lobby jokes are funny in Korean. What a native
player trips over is the **names**: areas were translated apart from each other,
so one skill, attack or mode often has two or three.

**The most serious**

1. **Raid tips name skills that don't exist** (G2): 14 of them differ from the
   fighter's own page.
2. **"부활하려고 무릎 꿇은 사람"** (G1, G23, 14 lines): says the boss hunts whoever
   revives themself, not whoever revives a teammate.
3. **"장갑" is gloves** (G30, 20 lines): armoured skins sold as "red gloves".
4. **Combos that read as a penalty** (G29): "you get hit 30% harder".
5. **The Shop's unlock button says "해제"** (G86, 8 lines): next to 장착 it reads
   "take off".
6. **Words a store reviewer or a teenager will screenshot**: "떡도 치고" (G40,
   vulgar), "기둥에 박게 하기" (G9), "불여우" (G33).

**Patterns**

1. **No helper picks a particle.** Where a name is filled in, the line either
   guesses one (wrong for half the names: G16, G17, G74 to G79) or prints
   "을(를)". Cheapest fix: put a word with a known ending after the name
   (님, 버튼, 레이드, 버전), as the new lines do. A small helper would fix the rest
   (`{skin}이(가)`, `{fighter}(으)로`), which I did not list.
2. **raid/data, raid/ui and spire name the same attacks three ways** (G11 to
   G13, G23 to G26). A test that compares `raid.skill.*` with `skills.name.*`
   would hold the first pair together.
3. **English list endings** ("combos and fewer openings") become verbless Korean.

**Checked and left alone**: 1v1 and 1대1 are mixed (the glossary says 1대1; both
are understood); 스노위, 시안, 마젠타 and other loan colours except 틸; Japanese
and Chinese skin names in Latin letters; "피날레" for victories; Terradon and
Wombolder say 해요체 in the Lobby and 반말 in the story, which fits a greeting to a
stranger.

**For the English**: "Tidefin's Undertow" is an old name (G6); HEART OPEN in the
raid's how-to against "Heart exposed" on the HUD (G14).

### Raids: the meaning is off

Source: `raid/data.ko.ts`, `raid/ui.ko.ts`.

**G1. WRONG MEANING** · raid chapters, the third-tier page of all seven bosses

- `raid.chapter.ascendant.grumblecrag.2.detail`
  - today: 내려치기가 도중에 연사나 분화로 바뀔 수 있어요. 새 경고는 전부 표시되니, 지금 그려진 걸 보고 반응해요. 부활하려고 숙인 사람을 노려요. 연사는 분화로 이어져요.
  - new: 내려치기가 도중에 연사나 분화로 바뀔 수 있어요. 새 경고는 전부 표시되니, 지금 그려진 걸 보고 반응해요. 팀원을 살리려고 숙인 사람을 노려요. 연사는 분화로 이어져요.
- `raid.chapter.ascendant.gloomshade.2.detail`
  - today: 밤의 장막이 내리면 모든 몸이 덮치고, 꺼진 랜턴의 어둠이 그 빛에 있던 사람에게 돌진해요. 팀원이 가까우면 덮치기에서 그림자 손이 나올 수도 있어요. 어느 원 밖이든 닿는 거리에 밝은 타일이 꼭 있어요. 부활하려고 숙인 사람을 노려요.
  - new: 밤의 장막이 내리면 모든 몸이 덮치고, 꺼진 랜턴의 어둠이 그 빛에 있던 사람에게 돌진해요. 팀원이 가까우면 덮치기에서 그림자 손이 나올 수도 있어요. 어느 원 밖이든 닿는 거리에 밝은 타일이 꼭 있어요. 팀원을 살리려고 숙인 사람을 노려요.
- `raid.chapter.ascendant.somnara.2.detail`
  - today: 코 내려치기가 도중에 별똥별로 바뀔 수 있어요. 새 경고는 전부 표시되니, 지금 그려진 걸 보고 반응해요. 악몽은 잘못 밟은 사람에게 별을 떨어뜨리고, 꿈의 조수가 닿으면 깨어 있는 발판에서 자장가가 울려요. 부활하려고 숙인 사람을 노려요.
  - new: 코 내려치기가 도중에 별똥별로 바뀔 수 있어요. 새 경고는 전부 표시되니, 지금 그려진 걸 보고 반응해요. 악몽은 잘못 밟은 사람에게 별을 떨어뜨리고, 꿈의 조수가 닿으면 깨어 있는 발판에서 자장가가 울려요. 팀원을 살리려고 숙인 사람을 노려요.
- `raid.chapter.ascendant.emberwing.2.detail`
  - today: 급강하가 도중에 불끄기 돌풍으로 바뀔 수 있어요. 새 경고는 전부 표시되니, 지금 그려진 걸 보고 반응해요. 심지에 불을 붙이면 Lumiwick이 새 불꽃 하나에 바람을 불어요. 불지기는 버텨요. 버틴 불지기에겐 불씨가 떨어져요. 부활하려고 숙인 사람을 노려요.
  - new: 급강하가 도중에 불끄기 돌풍으로 바뀔 수 있어요. 새 경고는 전부 표시되니, 지금 그려진 걸 보고 반응해요. 심지에 불을 붙이면 Lumiwick이 새 불꽃 하나에 바람을 불어요. 불지기는 버텨요. 버틴 불지기에겐 불씨가 떨어져요. 팀원을 살리려고 숙인 사람을 노려요.
- `raid.chapter.ascendant.tidewyrm.2.detail`
  - today: 잠수 물결이 가라앉아 간헐천 라인으로 바뀔 수 있어요. 새 경고는 전부 표시되니, 지금 그려진 걸 보고 반응해요. 파도 벽이 지나가면 발밑에서 간헐천이 솟아요. 부활하려고 숙인 사람을 노려요.
  - new: 잠수 물결이 가라앉아 간헐천 라인으로 바뀔 수 있어요. 새 경고는 전부 표시되니, 지금 그려진 걸 보고 반응해요. 파도 벽이 지나가면 발밑에서 간헐천이 솟아요. 팀원을 살리려고 숙인 사람을 노려요.
- `raid.chapter.ascendant.storm-twins.2.detail`
  - today: 합선으로 링크가 과충전돼 점프로 못 넘는 굵은 광선이 돼요. 다 같이 올라가 충격을 나누지 않으면 코트 전체에 방전돼요. 나눈 자리는 정전기가 되니 내려와요. 2명이 서 있으면 미러 차지 중에도 공격이 계속되고, 3명이면 쌍둥이가 연쇄와 박수를 둘 다 써요. 쌍둥이 돌격이 도중에 링크 빔으로 바뀌기도 해요. 새 경고는 전부 표시돼요. 부활하려고 숙인 사람을 노려요.
  - new: 합선으로 링크가 과충전돼 점프로 못 넘는 굵은 광선이 돼요. 다 같이 올라가 충격을 나누지 않으면 아레나 전체에 방전돼요. 나눈 자리는 정전기가 되니 내려와요. 2명이 서 있으면 미러 차지 중에도 공격이 계속되고, 3명이면 쌍둥이가 연쇄와 박수를 둘 다 써요. 쌍둥이 돌격이 도중에 링크 빔으로 바뀌기도 해요. 새 경고는 전부 표시돼요. 팀원을 살리려고 숙인 사람을 노려요.
- `raid.chapter.ascendant.prismatail.2.detail`
  - today: 프리즘 창이 도중에 후광 압착으로 휠 수 있어요. 새 경고는 전부 표시되니, 지금 그려진 걸 보고 반응해요. 일식이 닿으면 옛 빛 속에 있던 사람에게 창이 날아가요. 후광이 조이는 동안에도 창이 올 수 있어요. 부활하려고 숙인 사람을 노려요.
  - new: 프리즘 창이 도중에 후광 압착으로 휠 수 있어요. 새 경고는 전부 표시되니, 지금 그려진 걸 보고 반응해요. 일식이 닿으면 옛 빛 속에 있던 사람에게 프리즘 창이 날아가요. 후광이 조이는 동안에도 프리즘 창이 올 수 있어요. 팀원을 살리려고 숙인 사람을 노려요.
- why: "부활하려고 숙인 사람" is someone bending down to come back to life themself. The boss hunts whoever kneels to revive a TEAMMATE: a rule that kills you if you miss it. (The last two lines also carry the fixes for 코트 and 창, below.)

**G2. WRONG MEANING** · raid perks and tips: skill names a player can't find on the fighter's page or on the button

- `raid.skill.facet-guard`
  - today: 면 방패
  - new: 패싯 가드
- `raid.skill.kindle`
  - today: 불씨 지피기
  - new: 점화
- `raid.skill.tunnel`
  - today: 터널
  - new: 땅굴
- `raid.skill.chestnut-storm`
  - today: 밤송이 폭풍
  - new: 군밤 폭풍
- `raid.skill.chestnut-mortar`
  - today: 밤송이 박격
  - new: 군밤 박격포
- `raid.skill.radiant-flare`
  - today: 찬란한 플레어
  - new: 찬란한 조명탄
- `raid.skill.haunted-lantern`
  - today: 유령 랜턴
  - new: 귀신 들린 랜턴
- `raid.skill.crest-flare`
  - today: 볏 플레어
  - new: 볏 불꽃
- `raid.skill.skyline-lance`
  - today: 스카이라인 창
  - new: 지평선 창
- `raid.skill.heat-cracks`
  - today: 열기 균열
  - new: 열 균열
- `raid.skill.shell-up`
  - today: 껍질 숨기
  - new: 등껍질 숨기
- `raid.skill.grudge-thump`
  - today: 뒤끝 쿵
  - new: 앙심 쿵쿵
- `raid.skill.burrow-rush-and-landslide`
  - today: 굴 파기 돌진과 산사태
  - new: 굴착 돌진과 산사태
- `raid.skill.warm-spring-and-sunlink`
  - today: 따끈 온천과 햇살 링크
  - new: 따끈 온천과 햇살 연결
- `raid.attack.dive-bomb.tip`
  - today: 고정된 레인에서 옆으로 비켜요. 급강하는 4초 동안 불타는 자국을 남겨요. Auralynx는 면 방패로 튕겨 낼 수 있어요.
  - new: 고정된 레인에서 옆으로 비켜요. 급강하는 4초 동안 불타는 자국을 남겨요. Auralynx는 패싯 가드로 튕겨 낼 수 있어요.
- `raid.attack.link-beam.tip`
  - today: 빛나는 띠를 점프로 넘거나 경로에서 나가요. 2페이즈부터 구리 기둥에서 꺾여요. 면 방패로 쌍둥이에게 튕겨 낼 수 있어요.
  - new: 빛나는 띠를 점프로 넘거나 경로에서 나가요. 2페이즈부터 구리 기둥에서 꺾여요. 패싯 가드로 쌍둥이에게 튕겨 낼 수 있어요.
- `raid.attack.volley.tip`
  - today: 부채꼴에서 나가거나, 나와 보스 사이에 기둥을 둬요. Auralynx의 면 방패로 막을 수 있어요.
  - new: 부채꼴에서 나가거나, 나와 보스 사이에 기둥을 둬요. Auralynx의 패싯 가드로 막을 수 있어요.
- `raid.attack.polarity.tip`
  - today: 4초 안에 반대 기호인 사람과 2.5 m 안에 서요. 같은 기호끼리는 피해 2배. 솔로는 반대 기호 바닥 발판으로. Terradon의 껍질 숨기로 폭발을 막아요.
  - new: 4초 안에 반대 기호인 사람과 2.5 m 안에 서요. 같은 기호끼리는 피해 2배. 솔로는 반대 기호 바닥 발판으로. Terradon의 등껍질 숨기로 폭발을 막아요.
- `raid.perk.grumblecrag.pangrove`
  - today: 땅속에 있는 동안 (터널) 바위 연사가 머리 위로 지나가요.
  - new: 땅속에 있는 동안 (땅굴) 바위 연사가 머리 위로 지나가요.
- `raid.perk.storm-twins.pangrove`
  - today: 땅속에 있는 동안 (터널) 극성이 안 통해요.
  - new: 땅속에 있는 동안 (땅굴) 극성이 안 통해요.
- `raid.perk.gloomshade.sunbara`
  - today: 온천 안이나 햇살 링크로 이어진 팀원의 저주를 정화해요.
  - new: 온천 안이나 햇살 연결로 이어진 팀원의 저주를 정화해요.
- `raid.perk.gloomshade.pyranda`
  - today: 꺼진 랜턴에 박격이 떨어지면 다시 켜요.
  - new: 꺼진 랜턴에 군밤 박격포가 떨어지면 다시 켜져요.
- why: The raid tells the player to use a skill that doesn't exist under that name. `skills.name.*` (the fighter's page and the fight) calls these 패싯 가드, 점화, 땅굴, 군밤 폭풍 and so on. Found by comparing every `raid.skill.*` with `skills.name.*` by script: these 14 differ (the two pairs by one half). "박격" alone is not a word.

**G3. WRONG MEANING** · Lumiwick, Pyranda's perk

- `raid.perk.emberwing.pyranda`
  - today: 떨어진 화로를 켜요.
  - new: 밤이 떨어진 자리의 화로를 켜요.
- why: "떨어진 화로를 켜요" says she lights a brazier that fell down. English: a brazier her shot lands on.

**G4. WRONG MEANING** · Tidelotl, Pangrove's perk

- `raid.perk.tidewyrm.pangrove`
  - today: 좌초한 Tidelotl을 물면 그로기가 더 쌓여요.
  - new: 좌초한 Tidelotl에게 달라붙으면 그로기가 더 쌓여요.
- why: "물면" is "if you bite". The move is latching on with the tongue; the game's own word is 달라붙다 (`skills.bio.pangrove`).

**G5. WRONG MEANING** · Storm Twins, the Bickering trait

- `raid.trait.bickering.text`
  - today: 쌍둥이가 잘 떨어지지만 링크 빔 피해가 줄어요.
  - new: 쌍둥이 사이가 더 멀어지지만 링크 빔 피해가 줄어요.
- why: "잘 떨어지지만" reads "fall down easily" in a mode where bosses do fall down. English: they drift farther apart.

**G6. WRONG MEANING** · Lumiwick, the Scorched Earth tip

- `raid.attack.scorched-earth.tip`
  - today: 번지는 불을 피해요. Lumiwick을 떨어뜨리면 불이 전부 줄어들어요. Tidefin의 역류는 지나간 길의 불을 꺼요.
  - new: 번지는 불을 피해요. Lumiwick을 떨어뜨리면 불이 전부 줄어들어요. Tidefin의 강물 대시는 지나간 길의 불을 꺼요.
- why: "역류" is an attack of Tidelotl's (`raid.attack.undertow`), not a skill of Tidefin's; Tidefin's perk in this very raid is 강물 대시 (`raid.skill.river-dash`). The English line has the same old name ("Tidefin's Undertow", `packages/shared/src/raid.ts`), so all six languages need it.

**G7. UNNATURAL** · Cragmuff, the Fractured trait

- `raid.trait.fractured.text`
  - today: 낙석이 늘어요. 기둥이 갑옷을 더 오래 깨요.
  - new: 낙석이 늘어요. 기둥에 부딪히면 갑옷이 더 오래 깨져 있어요.
- why: "기둥이 갑옷을 더 오래 깨요" says the breaking itself takes longer. It is the broken state that lasts.

**G8. UNNATURAL** · Cragmuff, chapter 1 of the third tier

- `raid.chapter.ascendant.grumblecrag.1.detail`
  - today: 움직임을 읽혀요. 늘 피하던 곳에 분화가 오고, 멈춰서 공격하면 발 구르기가 날아와요. 눈사태 돌진은 레인을 따라 바닥을 가르니, 분화할 때까지 빛나는 선은 밟지 마요.
  - new: 내 움직임을 읽어요. 늘 피하던 곳에 분화가 오고, 멈춰서 공격하면 발 구르기가 날아와요. 눈사태 돌진은 레인을 따라 바닥을 가르니, 분화할 때까지 빛나는 선은 밟지 마요.
- why: "움직임을 읽혀요" has no subject and mixes passive and object. English: "It reads you".

**G9. UNNATURAL** · Cragmuff: the plan everywhere

- `raid.how.grumblecrag.1`
  - today: 기둥에 박게 하기
  - new: 기둥에 부딪히게 하기
- `raid.how.grumblecrag.3.action.team`
  - today: 쓰러진 팀원 옆에 서서 부활시켜요. 갑옷이 돌아오면 다시 기둥에 박게 해요.
  - new: 쓰러진 팀원 옆에 서서 부활시켜요. 갑옷이 돌아오면 다시 기둥에 부딪히게 해요.
- `raid.info.grumblecrag.blurb`
  - today: 이끼 낀 돌 털을 두른, 투덜이 고집쟁이 산양. 돌돌 말린 뿔은 빛나는 호박 수정이에요. 돌진을 기둥에 박게 해서 비틀거리게 하고, 가슴의 수정 코어를 때려요.
  - new: 이끼 낀 돌 털을 두른, 투덜이 고집쟁이 산양. 돌돌 말린 뿔은 빛나는 호박 수정이에요. 돌진을 기둥으로 유도해서 비틀거리게 하고, 가슴의 수정 코어를 때려요.
- `raid.chapter.grumblecrag.1.detail`
  - today: 경고 모양을 익혀요. 돌진을 기둥에 박게 해서 코어를 열고, 바위 연사는 기둥 뒤에서 버텨요.
  - new: 경고 모양을 익혀요. 돌진을 기둥으로 유도해서 코어를 열고, 바위 연사는 기둥 뒤에서 버텨요.
- `raid.chapter.ascendant.grumblecrag.3.detail`
  - today: 금 간 코어에 이제 추가 피해가 안 들어가요. 돌진을 기둥에 박아서 열어요. 더블 슬램이 낙석을 부르고, 운석이 분화로 흩어지고, 가시 링이 조여 와요.
  - new: 금 간 코어에 이제 추가 피해가 안 들어가요. 돌진을 기둥으로 유도해서 열어요. 더블 슬램이 낙석을 부르고, 운석이 분화로 흩어지고, 가시 링이 조여 와요.
- `raid.reward.rockslide-flex.goal`
  - today: 업적: 한 번의 도전에서 돌진을 전부 기둥에 박기 (3번 이상)
  - new: 업적: 한 번의 도전에서 돌진을 전부 기둥에 부딪히게 하기 (3번 이상)
- why: "박다 / 박게 하기" as a bare heading is a well-known vulgar double meaning; a teenager will screenshot it. "부딪히다" and "유도하다" (already used in the raid cues) say the same thing. Lines where a fighter is thrown "벽에 박으면" are ordinary gaming speech and stay. On the story branches `story.goal.feat.grumblecrag` ("기둥에 박기") needs it too.

**G10. UNNATURAL** · Inkpurr's introduction

- `raid.info.gloomshade.blurb`
  - today: 초승달 꼬리를 가진, 동글동글 고양이 귀 살아 있는 잉크 정령. 랜턴을 켜 두고, 분신 사이에서 진짜를 찾고, 저주가 스며들면 흩어져요.
  - new: 고양이 귀에 초승달 꼬리를 단, 동글동글한 살아 있는 잉크 정령. 랜턴을 켜 두고, 분신 사이에서 진짜를 찾고, 저주가 스며들면 흩어져요.
- why: "동글동글 고양이 귀 살아 있는" is a pile of words with no particles between them; it has to be read twice.

### Raids: Prismell's three names

**G11. UNNATURAL** · the skylight: 채광창 in the boss pages, 천창 in the fight

- `raid.attack.light-relay.summary`
  - today: 채광창 → 플레이어 → 거울 → 심장. 거울 돌리기를 누르면 화살표가 돌아가요.
  - new: 천창 → 플레이어 → 거울 → 심장. 거울 돌리기를 누르면 화살표가 돌아가요.
- `raid.attack.light-relay.tip`
  - today: 채광창과 거울 사이에 서요. 거울 옆에서 거울 돌리기를 누르면 45° 돌아가요. 빛을 심장까지 이어요. 연결을 1.2초 유지해요 (솔로 1초, 마지막 페이즈 2초). 마지막 페이즈 팀은 3초 안에 경로 2개가 필요해요. 빛을 나른 거울은 노출이 끝날 때마다 깜빡이고 돌아가요.
  - new: 천창과 거울 사이에 서요. 거울 옆에서 거울 돌리기를 누르면 45° 돌아가요. 빛을 심장까지 이어요. 연결을 1.2초 유지해요 (솔로 1초, 마지막 페이즈 2초). 마지막 페이즈 팀은 3초 안에 경로 2개가 필요해요. 빛을 나른 거울은 노출이 끝날 때마다 깜빡이고 돌아가요.
- `raid.attack.umbral-prism.tip`
  - today: 플레이어에게 붙은 어두운 프리즘은 그 사람을 지나는 빛을 막아요. 타이머가 끝나기 전에 팀원이나 거울이 한 걸음 떨어진 곳에서 빛을 비춰요 (혼자면 채광창 범위에 서요). 늦으면 깨지고 릴레이 유지가 초기화돼요.
  - new: 플레이어에게 붙은 어두운 프리즘은 그 사람을 지나는 빛을 막아요. 타이머가 끝나기 전에 팀원이나 거울이 한 걸음 떨어진 곳에서 빛을 비춰요 (혼자면 천창 범위에 서요). 늦으면 깨지고 릴레이 유지가 초기화돼요.
- `raid.chapter.prismatail.2.detail`
  - today: Prismell이 채광창에서 멀어져요. 굴절은 발사 전에 튕기는 양쪽을 보여 줘요. 좁혀 오는 후광엔 청록색 틈이 있어요. 반들반들 의식으로 광선 화상을 막고 릴레이 거리가 늘어요.
  - new: Prismell이 천창에서 멀어져요. 굴절은 발사 전에 튕기는 양쪽을 보여 줘요. 좁혀 오는 후광엔 청록색 틈이 있어요. 반들반들 의식으로 광선 화상을 막고 릴레이 거리가 늘어요.
- `raid.chapter.prismatail.3.detail`
  - today: 팀은 3초 안에 채광창 2개를 심장에 이어요. 거울은 어느 경로에든 쓸 수 있어요. 솔로는 경로 하나를 2초 유지하면 OK. 섬광엔 반대쪽을 조준하거나, 터치라면 눈 돌리기를 꾹. 궁극기는 열린 심장까지 아껴 둬요.
  - new: 팀은 3초 안에 천창 2개를 심장에 이어요. 거울은 어느 경로에든 쓸 수 있어요. 솔로는 경로 하나를 2초 유지하면 OK. 섬광엔 반대쪽을 조준하거나, 터치라면 눈 돌리기를 꾹. 궁극기는 열린 심장까지 아껴 둬요.
- `raid.attack.eclipse.summary`
  - today: 채광창이 바뀌어요. 햇빛 원에서 나가 새 창에서 릴레이해요.
  - new: 천창이 바뀌어요. 햇빛 원에서 나가 새 천창에서 릴레이해요.
- `raid.attack.eclipse.tip`
  - today: 어두운 달이 채광창을 가리고, 그 창에 햇빛이 떨어져요. 원에서 나가요. 빛은 금색으로 표시된 창에서 열리니, 거기서 릴레이를 다시 짜요.
  - new: 어두운 달이 천창을 가리고, 그 천창에 햇빛이 떨어져요. 원에서 나가요. 빛은 금색으로 표시된 천창에서 열리니, 거기서 릴레이를 다시 짜요.
- `raid.chapter.prismatail.1.objective`
  - today: 채광창 빛을 거울을 거쳐 방패 두른 심장으로 옮겨요.
  - new: 천창의 빛을 거울을 거쳐 보호막 두른 심장으로 옮겨요.
- `raid.chapter.prismatail.1.detail`
  - today: 채광창 원 안에 서서 광선을 받아요. 빛은 플레이어와 거울 기둥 사이 최대 6 m, 심장까지는 5.2 m 닿아요. 거울 옆에서 거울 돌리기를 누르면 화살표가 45° 돌아가요. 연결을 1.2초 (솔로 1초) 유지하면 방패가 5초 깨져요. 빛을 나르면 초당 6 피해를 받고, 창은 나르는 사람을 노려요. 심장이 닫히면 빛을 나른 거울이 깜빡이고 돌아가요.
  - new: 천창 원 안에 서서 광선을 받아요. 빛은 플레이어와 거울 기둥 사이 최대 6 m, 심장까지는 5.2 m 닿아요. 거울 옆에서 거울 돌리기를 누르면 화살표가 45° 돌아가요. 연결을 1.2초 (솔로 1초) 유지하면 보호막이 5초 깨져요. 빛을 나르면 초당 6 피해를 받고, 프리즘 창은 나르는 사람을 노려요. 심장이 닫히면 빛을 나른 거울이 깜빡이고 돌아가요.
- `raid.chapter.ascendant.prismatail.1.detail`
  - today: 일식이 채광창을 어둡게 해요. 햇빛이 거기 떨어지고, 빛은 다른 창에서 열려요 (처음부터 표시돼요). 그림자 프리즘은 그 사람을 지나는 빛을 막으니, 팀원이나 거울이 한 걸음 떨어져 빛을 비춰 정화해요. 빗나간 창은 내 주위로 후광을 조여요.
  - new: 일식이 천창을 어둡게 해요. 햇빛이 거기 떨어지고, 빛은 다른 천창에서 열려요 (처음부터 표시돼요). 그림자 프리즘은 그 사람을 지나는 빛을 막으니, 팀원이나 거울이 한 걸음 떨어져 빛을 비춰 정화해요. 빗나간 프리즘 창은 내 주위로 후광을 조여요.
- `raid.chapter.ascendant.prismatail.3.detail`
  - today: 리듬이 빨라져요. 늘 피하던 곳에서 후광이 조이고, 멈춰서 공격하면 창이 날아와요. 일식이 채광창 둘 다 옮기니, 나눠서 3초 안에 경로 2개를 다시 짜요.
  - new: 리듬이 빨라져요. 늘 피하던 곳에서 후광이 조이고, 멈춰서 공격하면 프리즘 창이 날아와요. 일식이 천창 둘 다 옮기니, 나눠서 3초 안에 경로 2개를 다시 짜요.
- why: A player reads 채광창 before the fight, then the cues, the how-to, the Spire and the story shout 천창. Same thing, two words. The last four lines also carry the next two fixes.

**G12. UNNATURAL** · "창" is a window and a lance on the same page

- `raid.attack.refraction.tip`
  - today: 창이 거울 기둥에 튕겨요. 발사 전에 두 구간이 모두 표시돼요.
  - new: 프리즘 창이 거울 기둥에 튕겨요. 발사 전에 두 구간이 모두 표시돼요.
- `raid.chapter.ascendant.prismatail.2.objective`
  - today: 빛을 계속 옮겨요. 휘는 창 조심.
  - new: 빛을 계속 옮겨요. 휘는 프리즘 창 조심.
- `raid.trait.overcast.text`
  - today: 빛 릴레이가 하나 더 필요하지만 창이 줄어요.
  - new: 빛 릴레이가 하나 더 필요하지만 프리즘 창이 줄어요.
- `raid.cue.lance`
  - today: 창 고정! 얇은 경로에서 옆으로 피해요!
  - new: 프리즘 창 고정! 얇은 경로에서 옆으로 피해요!
- `raid.cue.eclipse`
  - today: 일식! 햇빛 낙하에서 나가요! 빛은 금색 창에서 열려요.
  - new: 일식! 햇빛이 떨어지는 원에서 나가요! 빛은 금색 천창에서 열려요.
- why: "빛은 다른 창에서 열려요 … 빗나간 창은 후광을 조여요": the first is a window, the second a lance. Call the window 천창 and the attack 프리즘 창, always in full. In the last line "햇빛 낙하에서 나가요" was also a word-for-word "leave the sunfall".

**G13. UNNATURAL** · the shield round its heart: 방패 / 보호막

- `raid.info.prismatail.blurb`
  - today: 빛을 무지개로 쪼개는 프리즘 수정 소용돌이 껍데기를 가진, 자존심 세고 반짝이는 달팽이. 심장은 방패 너머 소용돌이에서 빛나요. 햇빛을 플레이어에서 플레이어로 넘겨 심장에 닿게 하고 방패를 깨요.
  - new: 빛을 무지개로 쪼개는 프리즘 수정 소용돌이 껍데기를 가진, 자존심 세고 반짝이는 달팽이. 심장은 보호막 너머 소용돌이에서 빛나요. 햇빛을 플레이어에서 플레이어로 넘겨 심장에 닿게 하고 보호막을 깨요.
- `raid.reward.rainbow-fan.goal`
  - today: 업적: 8초 안에 방패 깨기 3번
  - new: 업적: 8초 안에 보호막 깨기 3번
- why: 방패 is a shield you hold in your hand. A glow round a heart is 보호막, which the HUD, the how-to and the result screen already say. Two lines on the story branches need the same change: `story.goal.pillars.prismatail`, `story.goal.feat.prismatail`.

**G14. UNNATURAL** · how-to, step 3

- `raid.how.prismatail.3.action`
  - today: 심장 열림이 뜨자마자 가장 센 스킬을 써요.
  - new: “심장 노출”이 뜨자마자 가장 센 스킬을 써요.
- why: It quotes a label the player must watch for, but the HUD shows "심장 노출" (`raid.hud.heartExposed`).

### Raids: shouts and buttons

**G15. WRONG MEANING** · Tidelotl lands

- `raid.cue.splash`
  - today: 착수해요, 링에서 나가요!
  - new: 물보라가 쳐요, 링에서 나가요!
- why: "착수해요" is understood as "we begin the work" (着手). Nobody hears a splash in it.

**G16. UNNATURAL** · calls with a player's name

- `raid.cue.eruption`
  - today: 분출이 {name}를 쫓아요, 자리 비켜 줘요!
  - new: 분화가 {name} 님을 쫓아요, 자리를 비켜 줘요!
- `raid.cue.ripple`
  - today: 물결이 {name}를 따라가요. 섬 근처 자리를 비켜 줘요.
  - new: 물결이 {name} 님을 따라가요. 섬 근처 자리를 비켜 줘요.
- `raid.cue.prison`
  - today: 거품이 {name}를 감싸요!
  - new: 거품이 {name} 님을 감싸요!
- why: "{name}를" is wrong for every name that ends in a consonant ("민준를"). With 님 the particle is always 을.

**G17. UNNATURAL** · a boss's name in fixed particles

- `raid.start.locked`
  - today: Cragmuff를 한 번 클리어하면 {boss}가 열려요.
  - new: Cragmuff를 한 번 클리어하면 {boss} 레이드가 열려요.
- `raid.how.emberwing.goal`
  - today: 화로 세 개를 동시에 켜서 Lumiwick를 떨어뜨려요.
  - new: 화로 세 개를 동시에 켜서 Lumiwick을 떨어뜨려요.
- `raid.tip.emberwing`
  - today: 화로 세 개를 같이 켜서 Lumiwick를 떨어뜨려요. 솔로면 불이 더 오래 가요. 열기 표식엔 흩어지고 궁극기는 열린 심장을 위해 아껴요.
  - new: 화로 세 개를 같이 켜서 Lumiwick을 떨어뜨려요. 솔로면 불이 더 오래 가요. 열기 표식엔 흩어지고 궁극기는 열린 심장을 위해 아껴요.
- `raid.how.emberwing.3.action`
  - today: Lumiwick가 땅에 있는 동안 가장 센 스킬을 써요.
  - new: Lumiwick이 땅에 있는 동안 가장 센 스킬을 써요.
- why: "Tidelotl가", "Prismell가", "Lumiwick가 / 를" are wrong after a consonant. `raid/data.ko.ts` writes "Lumiwick을" correctly, so the two files disagree. Checked by script: these are the only fixed names with a wrong particle in the game.

**G18. UNNATURAL** · Breaker Wall

- `raid.cue.breaker`
  - today: 파도 벽! 잔잔한 물길(이나 섬)으로, 점프로는 못 넘어요!
  - new: 파도 벽! 잔잔한 물길이나 섬으로, 점프로는 못 넘어요!
- why: "물길(이나 섬)으로": the bracket cuts a particle off its word. Unreadable at a glance, and this is a two-second warning.

**G19. UNNATURAL** · Shade Pounce

- `raid.cue.pounceYou`
  - today: 나한테 덮쳐요, 원에서 나가요 (마지막 도약이 진짜)!
  - new: 나를 덮쳐요, 원에서 나가요 (마지막 도약이 진짜)!
- why: 덮치다 takes 을/를.

**G20. UNNATURAL** · solo start

- `raid.brief.soloStart`
  - today: 솔로 출전. 팁은 확인했고, 아레나를 불러오는 중. 가 보자!
  - new: 솔로 출전. 팁은 확인했고, 아레나를 불러오는 중. 가 봐요!
- why: The only 반말 in the briefing; the sentence before it is polite.

**G21. UNNATURAL** · the rites screen's heading, over a choice of cards

- `raid.rites.kicker`
  - today: {kicker} · {n}장
  - new: {kicker} · 제{n}장
- why: "2장" over cards you choose reads "2 cards". It is the chapter.

**G22. UNNATURAL** · the raid lobby

- `raid.playHow.party.leader`
  - today: 리더가 시작하면 모두 따라 들어가 준비해요.
  - new: 파티장이 시작하면 모두 따라 들어가 준비해요.
- `raid.playHow.party.revive`
  - today: 쓰러진 동료는 기어 다녀요. 가까이 서 있으면 부활시켜요.
  - new: 쓰러진 팀원은 기어 다녀요. 가까이 서 있으면 부활시켜요.
- `hub.den.guest`
  - today: 파티 중엔 리더의 아지트에서 놀아요. 나가면 내 아지트로 돌아와요
  - new: 파티 중엔 파티장의 아지트에서 놀아요. 나가면 내 아지트로 돌아와요
- why: The rest of the game says 파티장 and 팀원.

### One attack, one name: the raid's page, the shout, the Spire

The new lines keep the raid's names because the raid is where a player learns them.

**G23. WRONG MEANING** · the Spire's seven boss pages, second paragraph

- `spire.zone.1.bossReads`
  - today: 분출은 평소 피하던 곳에 떨어지고, 가만히 서서 공격하면 짓밟기가 와요. 내려찍기가 중간에 다른 공격으로 바뀔 수도 있고 (전부 표시돼요), 부활하려고 무릎 꿇은 사람을 노려요.
  - new: 분화는 평소 피하던 곳에 떨어지고, 가만히 서서 공격하면 발 구르기가 날아와요. 내려치기가 중간에 다른 공격으로 바뀔 수도 있고 (전부 표시돼요), 팀원을 살리려고 무릎 꿇은 사람을 노려요.
- `spire.zone.2.bossReads`
  - today: 간헐천은 평소 피하던 곳에서 솟고, 가만히 서서 공격하면 간헐천 줄기가 와요. 다이브가 가라앉아 간헐천이 될 수도 있고 (전부 표시돼요), 부활하려고 무릎 꿇은 사람을 노려요.
  - new: 간헐천은 평소 피하던 곳에서 솟고, 가만히 서서 공격하면 간헐천 라인이 와요. 잠수가 가라앉아 간헐천이 될 수도 있고 (전부 표시돼요), 팀원을 살리려고 무릎 꿇은 사람을 노려요.
- `spire.zone.3.bossReads`
  - today: 덮치기는 평소 피하던 곳에 떨어지고 달빛 웅덩이는 거기서 먼 곳에 생겨요. 가만히 서서 공격하면 덮치기가 오고, 돌진이 어둠에 잠겨 덮치기가 될 수도 있어요 (전부 표시돼요). 부활하려고 무릎 꿇은 사람을 노려요.
  - new: 덮치기는 평소 피하던 곳에 떨어지고 달빛 웅덩이는 거기서 먼 곳에 생겨요. 가만히 서서 공격하면 덮치기가 오고, 돌진이 어둠에 잠겨 덮치기가 될 수도 있어요 (전부 표시돼요). 팀원을 살리려고 무릎 꿇은 사람을 노려요.
- `spire.zone.4.bossReads`
  - today: 별은 평소 피하던 곳에 떨어지고, 가만히 서서 공격하면 별이 와요. 코 내려찍기가 떨어지는 별로 바뀔 수도 있고 (전부 표시돼요), 부활하려고 무릎 꿇은 사람을 노려요.
  - new: 별은 평소 피하던 곳에 떨어지고, 가만히 서서 공격하면 별이 와요. 코 내려치기가 별똥별로 바뀔 수도 있고 (전부 표시돼요), 팀원을 살리려고 무릎 꿇은 사람을 노려요.
- `spire.zone.5.bossReads`
  - today: 후광이 평소 피하던 자리를 덮으며 닫히고, 가만히 서서 공격하면 프리즘 창이 와요. 프리즘 창이 휘어 후광 압살이 될 수도 있고 (전부 표시돼요), 부활하려고 무릎 꿇은 사람을 노려요.
  - new: 후광이 평소 피하던 자리를 덮으며 닫히고, 가만히 서서 공격하면 프리즘 창이 와요. 프리즘 창이 휘어 후광 압착이 될 수도 있고 (전부 표시돼요), 팀원을 살리려고 무릎 꿇은 사람을 노려요.
- `spire.zone.6.bossReads`
  - today: 불씨는 평소 피하던 곳에 떨어지고, 가만히 서서 공격하면 급강하가 와요. 급강하가 촛불 끄는 돌풍으로 바뀔 수도 있고 (전부 표시돼요), 부활하려고 무릎 꿇은 사람을 노려요.
  - new: 불씨는 평소 피하던 곳에 떨어지고, 가만히 서서 공격하면 급강하가 와요. 급강하가 불끄기 돌풍으로 바뀔 수도 있고 (전부 표시돼요), 팀원을 살리려고 무릎 꿇은 사람을 노려요.
- `spire.zone.7.bossReads`
  - today: 연쇄 번개는 평소 피하던 곳에 떨어지고, 가만히 서서 공격하면 천둥이 와요. 트윈 러시가 링크 빔으로 바뀔 수도 있고 (전부 표시돼요), 부활하려고 무릎 꿇은 사람을 노려요.
  - new: 연쇄 번개는 평소 피하던 곳에 떨어지고, 가만히 서서 공격하면 천둥 박수가 와요. 쌍둥이 돌격이 링크 빔으로 바뀔 수도 있고 (전부 표시돼요), 팀원을 살리려고 무릎 꿇은 사람을 노려요.
- why: Same mistake as the raid chapters: "부활하려고 무릎 꿇은 사람" kneels to revive themself. Each line also uses attack names the raid doesn't; one of them, "후광 압살", means being crushed to death. The new lines use the raid's names (`raid.attack.*`).

**G24. WRONG MEANING** · the Spire's seven boss pages, first paragraph

- `spire.zone.1.bossLead`
  - today: 진화한 Cragmuff. 레이드 규칙은 그대로예요 (돌진을 기둥으로 유도하고, 코어가 열리면 때려요). 대신 더 세졌어요: 새 공격, 콤보, 더 적은 빈틈.
  - new: 진화한 Cragmuff. 레이드 규칙은 그대로예요 (돌진을 기둥으로 유도하고, 코어가 열리면 때려요). 대신 더 세졌어요: 새 공격이 생기고, 콤보는 늘고, 빈틈은 줄었어요.
- `spire.zone.2.bossLead`
  - today: 진화한 Tidelotl. 레이드 규칙은 그대로예요 (다이브를 섬으로 유도하고, 물이 차오르면 섬을 나눠 쓰고, 거품을 터뜨려요). 대신 더 세졌어요: 새 공격, 콤보, 더 적은 빈틈.
  - new: 진화한 Tidelotl. 레이드 규칙은 그대로예요 (잠수를 섬으로 유도하고, 물이 차오르면 섬을 나눠 쓰고, 거품을 터뜨려요). 대신 더 세졌어요: 새 공격이 생기고, 콤보는 늘고, 빈틈은 줄었어요.
- `spire.zone.3.bossLead`
  - today: 진화한 Inkpurr. 레이드 규칙은 그대로예요 (등불 아래 그림자로 진짜를 찾고, 등불을 계속 켜 두고, 복제는 절대 때리지 않아요). 대신 더 세졌어요: 새 공격, 콤보, 더 적은 빈틈.
  - new: 진화한 Inkpurr. 레이드 규칙은 그대로예요 (랜턴 아래 그림자로 진짜를 찾고, 랜턴을 계속 켜 두고, 분신은 절대 때리지 않아요). 대신 더 세졌어요: 새 공격이 생기고, 콤보는 늘고, 빈틈은 줄었어요.
- `spire.zone.4.bossLead`
  - today: 진화한 Snoozaku. 레이드 규칙은 그대로예요 (꿈꾸는 자가 룬을 불러 주고, 패드를 순서대로 밟고, 자장가 고리를 점프하고, 잠든 사람을 깨워요). 대신 더 세졌어요: 룬을 반씩 보는 꿈꾸는 자 둘, 예언자만 읽을 수 있는 꿈의 물결 (깨어 있는 패드 하나를 불러 줘요), 콤보, 더 적은 빈틈.
  - new: 진화한 Snoozaku. 레이드 규칙은 그대로예요 (꿈꾸는 자가 룬을 불러 주고, 발판을 순서대로 밟고, 자장가 링을 점프하고, 잠든 사람을 깨워요). 대신 더 세졌어요: 룬을 반씩 보는 꿈꾸는 자 둘, 예언자만 읽을 수 있는 꿈의 조수 (깨어 있는 발판 하나를 불러 줘요). 콤보는 늘고, 빈틈은 줄었어요.
- `spire.zone.5.bossLead`
  - today: 진화한 Prismell. 레이드 규칙은 그대로예요 (햇빛을 팀원끼리 릴레이하고, 거울 돌리기로 거울을 돌리고, 빛을 심장으로 옮겨 보호막을 깨고, 눈부심은 외면해요). 대신 더 세졌어요: 일식이 천창을 옮기고 (새 창에서 릴레이 다시 시작), 그림자 프리즘은 한 걸음 옆 팀원이 건넨 빛으로만 정화돼요. 콤보, 더 적은 빈틈.
  - new: 진화한 Prismell. 레이드 규칙은 그대로예요 (햇빛을 팀원끼리 릴레이하고, 거울 돌리기로 거울을 돌리고, 빛을 심장으로 옮겨 보호막을 깨고, 섬광엔 눈을 돌려요). 대신 더 세졌어요: 일식이 천창을 옮기고 (새 천창에서 릴레이 다시 시작), 그림자 프리즘은 한 걸음 옆 팀원이 건넨 빛으로만 정화돼요. 콤보는 늘고, 빈틈은 줄었어요.
- `spire.zone.6.bossLead`
  - today: 진화한 Lumiwick. 레이드 규칙은 그대로예요 (화로 세 개를 동시에 밝혀 떨어뜨리고, 드러난 심장을 치고, 불꽃 고리를 점프하고, 불타는 바닥은 피해요). 대신 더 세졌어요: 촛불 끄는 돌풍은 고리 안에 아무도 없으면 화로를 꺼 버리고, 묶인 심지는 묶인 고리를 모두 지킬 때만 불이 붙어요. 떨어질 때마다 다시 날아오르고, 콤보, 더 적은 빈틈.
  - new: 진화한 Lumiwick. 레이드 규칙은 그대로예요 (화로 세 개를 동시에 밝혀 떨어뜨리고, 드러난 심장을 치고, 불꽃 링을 점프하고, 불타는 바닥은 피해요). 대신 더 세졌어요: 불끄기 돌풍은 원 안에 아무도 없으면 화로를 꺼 버리고, 묶인 심지는 묶인 원을 모두 지킬 때만 불이 붙어요. 떨어질 때마다 다시 날아오르고, 콤보는 늘고, 빈틈은 줄었어요.
- `spire.zone.7.bossLead`
  - today: 진화한 Fizz와 Crackle. 레이드 규칙은 그대로예요 (두 체력 바를 나란히 맞춰 함께 끝내고, 링크 빔을 점프하고, 극성 표식은 반대 표식끼리 짝지어요). 대신 더 세졌어요: 거울 돌진은 반대 표식만 방전할 수 있어서 파티가 쌍둥이 양쪽으로 갈라지고, 단락은 다 함께 빔 위에 서서 나눠 받아요. 콤보, 더 적은 빈틈.
  - new: 진화한 Fizz와 Crackle. 레이드 규칙은 그대로예요 (두 체력 바를 나란히 맞춰 함께 끝내고, 링크 빔을 점프하고, 극성 표식은 반대 표식끼리 짝지어요). 대신 더 세졌어요: 미러 차지는 반대 표식만 방전할 수 있어서 파티가 쌍둥이 양쪽으로 갈라지고, 합선은 다 함께 빔 위에 서서 나눠 받아요. 콤보는 늘고, 빈틈은 줄었어요.
- why: Wrong meaning in zone 7: Mirror Charge is an electric charge you must discharge, and "거울 돌진" is a mirror that rushes at you. In all seven, "콤보, 더 적은 빈틈." is "combos and fewer openings" word for word, a list with no verb. The other names are brought to the raid's.

**G25. UNNATURAL** · the Spire's floor lines and floor hazards

- `spire.floor.5.description`
  - today: 에코 대장 Wombolder · 지원군과 분출 공격
  - new: 에코 대장 Wombolder · 지원군과 분화 공격
- `spire.floor.10.description`
  - today: 새 공격: 눈사태 돌진, 트윈 슬램
  - new: 새 공격: 눈사태 돌진, 더블 슬램
- `spire.floor.15.description`
  - today: 에코 대장 Glacelle · 지원군과 거품 연사
  - new: 에코 대장 Glacelle · 지원군과 거품 탄막
- `spire.floor.20.description`
  - today: 새 공격: 파도 장벽, 간헐천 줄기
  - new: 새 공격: 파도 벽, 간헐천 라인
- `spire.floor.25.description`
  - today: 에코 대장 Duskveil · 지원군과 움켜쥐는 손
  - new: 에코 대장 Duskveil · 지원군과 그림자 손
- `spire.floor.35.description`
  - today: 에코 대장 Mystowl · 지원군과 떨어지는 별
  - new: 에코 대장 Mystowl · 지원군과 별똥별
- `spire.floor.40.description`
  - today: 새 공격: 쌍둥이 꿈, 꿈의 물결
  - new: 새 공격: 쌍둥이 꿈, 꿈의 조수
- `spire.floor.60.description`
  - today: 새 공격: 촛불 끄는 돌풍, 묶인 심지
  - new: 새 공격: 불끄기 돌풍, 묶인 심지
- `spire.floor.70.description`
  - today: 새 공격: 거울 돌진, 단락
  - new: 새 공격: 미러 차지, 합선
- `spire.mechanic.eruption.borrowed`
  - today: Cragmuff의 분출
  - new: Cragmuff의 추격 분화
- `spire.mechanic.eruption.cue`
  - today: 분출이 쫓아와요 — 계속 움직여요!
  - new: 분화가 쫓아와요 — 계속 움직여요!
- `spire.mechanic.bubbles.borrowed`
  - today: Tidelotl의 거품 연사
  - new: Tidelotl의 거품 탄막
- `spire.mechanic.hands.borrowed`
  - today: Inkpurr의 움켜쥐는 손
  - new: Inkpurr의 그림자 손
- `spire.mechanic.hands.cue`
  - today: 움켜쥐는 손 — 밝은 칸으로!
  - new: 그림자 손 — 밝은 칸으로!
- `spire.mechanic.stars.borrowed`
  - today: Snoozaku의 떨어지는 별
  - new: Snoozaku의 별똥별
- `spire.mechanic.stars.cue`
  - today: 떨어지는 별 — 발밑 별에서 벗어나요!
  - new: 별똥별 — 발밑 별에서 벗어나요!
- `spire.mechanic.polarity.hint`
  - today: 모두 + 또는 − 표식을 받아요: 방전 전에 반대 표식 옆에 서요 (혼자면 반대 패드를 밟아요)
  - new: 모두 + 또는 − 표식을 받아요: 방전 전에 반대 표식 옆에 서요 (혼자면 반대 발판을 밟아요)
- why: The Spire says "Snoozaku의 떨어지는 별", but the player who fought Snoozaku knows "별똥별". Eleven attacks have a second name here.

**G26. UNNATURAL** · raid shouts against the raid's own page

- `raid.cue.eruptionYou`
  - today: 분출이 쫓아와요! 팀에서 멀리 계속 달려요!
  - new: 분화가 쫓아와요! 팀에서 멀리 계속 달려요!
- `raid.cue.fissure`
  - today: 경로가 분출해요! 용암 줄 밟지 마요!
  - new: 경로가 분화해요! 마그마 선은 밟지 마요!
- `raid.cue.avalanche`
  - today: 눈사태! 경로를 비워요, 용암으로 갈라져요!
  - new: 눈사태! 경로를 비워요, 마그마로 갈라져요!
- `raid.cue.slamTeach`
  - today: 땅 내려찍기! 링이 차면 점프!
  - new: 땅 내려치기! 링이 차면 점프!
- why: The page teaches 추격 분화, 마그마 선, 땅 내려치기; the shout in the fight says 분출, 용암 줄, 땅 내려찍기.

**G27. UNNATURAL** · what an Echo is

- `spire.how.wavesText`
  - today: 캐릭터의 그림자 복제로, 스킬도 전부 그대로예요. 모든 웨이브를 물리치면 계단이 열려요.
  - new: 캐릭터의 그림자 분신으로, 스킬도 전부 그대로예요. 모든 웨이브를 물리치면 계단이 열려요.
- `spire.brief.lead`
  - today: 에코는 캐릭터의 그림자 복제로, 스킬도 전부 그대로예요. 매치처럼 준비 동작을 읽고, 모든 웨이브를 물리쳐 계단을 열어요.
  - new: 에코는 캐릭터의 그림자 분신으로, 스킬도 전부 그대로예요. 매치처럼 준비 동작을 읽고, 모든 웨이브를 물리쳐 계단을 열어요.
- why: 복제 is the act of copying. The story and the raid say 분신 (same as S21 in part 1).

**G28. UNNATURAL** · a locked boss

- `spire.state.raidFirst`
  - today: 먼저 그 레이드 클리어
  - new: 먼저 이 보스의 레이드 클리어
- why: "그 레이드" points at a raid nobody named.

### Skills and fighters

**G29. WRONG MEANING** · Terradon's and Glacelle's combos

- `skills.combo.terradon.text`
  - today: 여진이 적을 흔들어요. 등껍질 튕기기는 흔들린 적에게 30% 더 세게 맞고 0.8초 기절시켜요.
  - new: 여진이 적을 흔들어요. 등껍질 튕기기는 흔들린 적을 30% 더 세게 때리고 0.8초 기절시켜요.
- `skills.combo.glacelle.text`
  - today: 블랙 아이스가 적을 오싹하게 해요. 서리꽃은 오싹한 대상에게 30% 더 세게 맞고 더 오래 얼려요.
  - new: 블랙 아이스가 적을 오싹하게 해요. 서리꽃은 오싹한 대상에게 30% 더 큰 피해를 주고 더 오래 얼려요.
- why: "적에게 30% 더 세게 맞고" means you get hit BY the enemy 30% harder: the bonus reads as a penalty.

**G30. WRONG MEANING** · "장갑" (armour) reads as gloves: 20 lines

- `skills.role.pangrove`
  - today: 장갑 굴착꾼
  - new: 갑옷 굴착꾼
- `skills.passive.plates`
  - today: 잎사귀 장갑
  - new: 잎사귀 장갑판
- `skills.rite.pangrove-sharp-plates`
  - today: 날카로운 장갑
  - new: 날카로운 장갑판
- `quips.wombolder.armoured`
  - today: 등 쳐봐요. 장갑이에요. 손가락 괜찮아요?
  - new: 등 쳐봐요. 철벽이에요. 손가락 괜찮아요?
- `shop.skin.cindrake-reactor.text`
  - today: 빨간 장갑, 불꽃 대신 크롬 볏 핀과 리액터 코어
  - new: 빨간 장갑판, 불꽃 대신 크롬 볏 핀과 리액터 코어
- `shop.skin.auralynx-prism-mech.text`
  - today: 페리윙클 장갑, V핀 헤드셋, 시안 프리즘 코어
  - new: 페리윙클 장갑판, V핀 헤드셋, 시안 프리즘 코어
- `shop.skin.lumoth-photon.text`
  - today: 민트 장갑, 노랗게 빛나는 두 더듬이와 제트팩
  - new: 민트 장갑판, 노랗게 빛나는 두 더듬이와 제트팩
- `shop.skin.terradon-tank-mk2.text`
  - today: 올리브 장갑, 새싹 대신 레이더와 주황 불빛
  - new: 올리브 장갑판, 새싹 대신 레이더와 주황 불빛
- `shop.skin.duskveil-phantom-os.text`
  - today: 보라 장갑, 후드 더듬이와 초록 코어
  - new: 보라 장갑판, 후드 더듬이와 초록 코어
- `shop.skin.glacelle-cryo-unit.text`
  - today: 얼음빛 하얀 장갑, V핀과 핑크 크라이오 불빛
  - new: 얼음빛 하얀 장갑판, V핀과 핑크 크라이오 불빛
- `shop.skin.halcyra-sniper-drone.text`
  - today: 코발트 장갑, 레이더와 주황 추진기
  - new: 코발트 장갑판, 레이더와 주황 추진기
- `shop.skin.astrabun-warp-unit.text`
  - today: 라일락 장갑, 귀 사이 V핀과 핑크 워프 제트
  - new: 라일락 장갑판, 귀 사이 V핀과 핑크 워프 제트
- `shop.skin.shadopus-stealth-mk.text`
  - today: 남색 스텔스 장갑, 더듬이와 빨간 센서 불빛
  - new: 남색 스텔스 장갑판, 더듬이와 빨간 센서 불빛
- `shop.skin.pangrove-scaleroller.text`
  - today: 초록 장갑 비늘, V핀 헤드셋과 라임 추진기
  - new: 초록 장갑판 비늘, V핀 헤드셋과 라임 추진기
- `shop.skin.pangrove-evergrove.text`
  - today: 검은 가시 장갑, 칼날 왕관과 라임 룬
  - new: 검은 가시 장갑판, 칼날 왕관과 라임 룬
- `shop.skin.wombolder-bulldozer.text`
  - today: 갈색 작업 장갑, 돌 대신 볏 핀과 라임 불빛
  - new: 갈색 중장비 장갑판, 돌 대신 볏 핀과 라임 불빛
- `shop.skin.mystowl-psi-core.text`
  - today: 핑크 장갑, 센서 더듬이와 시안 사이 코어
  - new: 핑크 장갑판, 센서 더듬이와 시안 사이킥 코어
- `shop.skin.tidefin-hydro-frame.text`
  - today: 틸 선체 장갑, 볏 핀 헤드셋과 마젠타 추진기
  - new: 청록 선체 장갑판, 볏 핀 헤드셋과 마젠타 추진기
- `shop.skin.sunbara-solar-mech.text`
  - today: 황갈색 장갑, 유자 대신 레이더와 틸 태양 코어
  - new: 황갈색 장갑판, 유자 대신 레이더와 청록 태양 코어
- `shop.skin.pyranda-afterburner.text`
  - today: 녹빛 장갑, V핀과 시안 애프터버너
  - new: 녹슨 주황빛 장갑판, V핀과 시안 애프터버너
- why: In the Shop, "빨간 장갑", "핑크 장갑", "갈색 작업 장갑" are red gloves, pink gloves, brown work gloves. Pangrove's passive is "leaf gloves" and Wombolder says "Hit my back. They're gloves." The skill texts already say 장갑판, which can only be armour. ("녹빛" also reads as green; the skin is rust-orange.)

**G31. WRONG MEANING** · Cindrake's page

- `skills.bio.cindrake`
  - today: 살아 있는 불꽃 볏을 단 통통한 마그마 영원이에요. 화상을 쌓고, 가까이 붙을수록 제일 아프게 때려요.
  - new: 살아 있는 불꽃 볏을 단 통통한 마그마 도롱뇽이에요. 화상을 쌓고, 가까이 붙을수록 제일 아프게 때려요.
- why: "영원" is a newt in a zoology book, and "eternity" to everyone else: "it is a chubby magma eternity". The Lobby lines already say 도롱뇽.

**G32. UNNATURAL** · Tidefin's page

- `skills.bio.tidefin`
  - today: 강물 띠를 두른 아홀로틀 결투가예요. 제일 빠른 캐릭터! 찌르고, 빠지고, 재생하고, 마무리해요.
  - new: 강물 띠를 두른 우파루파 결투가예요. 제일 빠른 캐릭터! 찌르고, 빠지고, 재생하고, 마무리해요.
- why: The story, the raid and the Lobby all say 우파루파, the name Koreans know.

**G33. WRONG MEANING** · Pyranda's page

- `skills.bio.pyranda`
  - today: 꼬리 끝에 불꽃이 달린 수줍은 레서판다, “불여우”예요. 뒷줄에서 불타는 밤을 던지고, 잡히면 꼬리 속으로 동그랗게 말려요.
  - new: 꼬리 끝에 불꽃이 달린 수줍은 레서판다예요. 영어 별명은 ‘파이어폭스’. 뒷줄에서 불타는 밤을 던지고, 잡히면 꼬리 속으로 동그랗게 말려요.
- why: "불여우" is a set word for a sly, flirting woman. It lands on a shy panda, stated as a fact. (The Lobby line "불여우 아니고 레서판다예요!" denies it, so there it is a joke and works.)

**G34. UNNATURAL** · Voltkit's Thunderstorm

- `skills.text.thunderstorm`
  - today: 조준점에서 가장 가까운 적에게 코트 어디든 번개 네 번이 내리쳐요. 번개마다 마비시켜요.
  - new: 조준점에서 가장 가까운 적에게, 아레나 어디에 있든 번개가 네 번 내리쳐요. 번개마다 마비시켜요.
- why: "번개 네 번이 내리쳐요": 번 counts times, so it can't be the subject.

**G35. UNNATURAL** · Astrabun's Sticky Mochi

- `skills.text.sticky-mochi`
  - today: 쫀득쫀득한 떡! 처음 맞은 적은 0.9초 동안 이동기 봉인(대시도 점프도 불가)돼요.
  - new: 쫀득쫀득한 떡! 처음 맞은 적은 0.9초 동안 이동기가 봉인돼요(대시도 점프도 불가).
- why: "이동기 봉인(대시도 점프도 불가)돼요": the verb is cut in two by a bracket.

**G36. UNNATURAL** · Mossloth's rite

- `skills.rite.mossloth-wide-bubble`
  - today: 넓은 버블
  - new: 넓은 거품
- `skills.rite.mossloth-wide-bubble.text`
  - today: 나무늘보 타임의 버블이 20% 넓어져요.
  - new: 나무늘보 타임의 거품이 20% 넓어져요.
- why: The skill it widens says 거품 (`skills.text.sloth-time`).

**G37. UNNATURAL** · "코트" for the arena

- `skills.text.riptide-wave`
  - today: 물의 벽 두 개가 조준 방향으로 벽을 넘어 코트를 휩쓸며 적을 실어 가요. 벽에 부딪힌 적은 기절해요.
  - new: 물의 벽 두 개가 조준 방향으로 벽을 넘어 아레나를 휩쓸며 적을 실어 가요. 벽에 부딪힌 적은 기절해요.
- `skills.bio.terradon`
  - today: 땅 자체를 움직이는 졸린 바위 거북이에요. 등껍질 속에서 벽을 튕겨 다니고, 코트를 흔들고, 걸어 다니는 산으로 깨어나요.
  - new: 땅 자체를 움직이는 졸린 바위 거북이에요. 등껍질 속에서 벽을 튕겨 다니고, 아레나를 흔들고, 걸어 다니는 산으로 깨어나요.
- `skills.text.focus-shot`
  - today: 잠깐 조준한 뒤 코트를 가로지르는 즉발 광선을 쏴요. 멀수록 피해가 커요. 벽에 막혀요.
  - new: 잠깐 조준한 뒤 아레나를 가로지르는 즉발 광선을 쏴요. 멀수록 피해가 커요. 벽에 막혀요.
- `skills.text.skyline-lance`
  - today: 길게 충전한 뒤 오라의 창이 코트 전체를 꿰뚫어요. 벽과 미끼에 막혀요.
  - new: 길게 충전한 뒤 오라의 창이 아레나 전체를 꿰뚫어요. 벽과 미끼에 막혀요.
- `skills.bio.pangrove`
  - today: 비늘이 살아 있는 잎사귀인 천산갑이에요. 장갑판 세 장이 공격을 받아 내요. 혀로 달라붙고, 코트 아래로 땅굴을 파서 발밑에서 솟아오르고, 장갑판을 칼날로 날리고, 폭풍처럼 휘몰아쳐요.
  - new: 비늘이 살아 있는 잎사귀인 천산갑이에요. 장갑판 세 장이 공격을 받아 내요. 혀로 달라붙고, 바닥 아래로 땅굴을 파서 발밑에서 솟아오르고, 장갑판을 칼날로 날리고, 폭풍처럼 휘몰아쳐요.
- `raid.attack.breaker.tip`
  - today: 거대한 파도가 코트 전체를 덮쳐요. 점프로는 못 넘어요. 지나갈 때 잔잔한 물 레인(괄호 모양 틈)이나 섬에 서요.
  - new: 거대한 파도가 아레나 전체를 덮쳐요. 점프로는 못 넘어요. 지나갈 때 잔잔한 물 레인(괄호 모양 틈)이나 섬에 서요.
- `raid.attack.short-circuit.tip`
  - today: 쌍둥이가 링크를 과충전해요. 점프로 못 넘는 굵은 광선이에요. 발사 때 위에 있던 사람끼리 충격을 나눠요. 아무도 없으면 코트 전체에 방전돼요. 다 같이 올라가요.
  - new: 쌍둥이가 링크를 과충전해요. 점프로 못 넘는 굵은 광선이에요. 발사 때 위에 있던 사람끼리 충격을 나눠요. 아무도 없으면 아레나 전체에 방전돼요. 다 같이 올라가요.
- `welcome.help.practise.text`
  - today: 솔로 연습에선 훈련용 과녁이 있는 코트에서 모든 스킬을 써 볼 수 있어요. AI 대전 쉬움은 부담 없는 첫 실전이에요.
  - new: 솔로 연습에선 훈련용 과녁이 있는 아레나에서 모든 스킬을 써 볼 수 있어요. AI 대전 쉬움은 부담 없는 첫 실전이에요.
- `welcome.help.orbs.text`
  - today: 오브는 코트 위아래에 나와요. 초록은 체력 {heal}% 회복, 금색은 궁극기 충전 {energy}.
  - new: 오브는 아레나 위쪽과 아래쪽에 나와요. 초록은 체력 {heal}% 회복, 금색은 궁극기 충전 {energy}.
- `welcome.controls.raidCourt`
  - today: 레이드에서 코트 전체
  - new: 레이드에서 아레나 전체 보기
- `welcome.controls.raidCourtHint`
  - today: 보스전에서 내 캐릭터를 따라가지 않고 코트 전체를 보여 줘요. 캐릭터는 작게 보여요.
  - new: 보스전에서 내 캐릭터를 따라가지 않고 아레나 전체를 보여 줘요. 캐릭터는 작게 보여요.
- `lobby.practice.fighter.hint`
  - today: 경기장 초기화
  - new: 아레나 초기화
- `lobby.practice.reset`
  - today: 경기장 초기화
  - new: 아레나 초기화
- why: 코트 is a tennis court or a coat ("코트 아래로 땅굴을 파서" digs under a coat). The game's name for the place is 아레나 (24 lines); these say 코트 or 경기장. The Plaza's ball pitch stays 경기장.

### What the fighters say in the Lobby

**G38. WRONG MEANING** · Auralynx

- `quips.auralynx.noted`
  - today: 대충 찌른 거 기억했어요. 곧 돌려줘요.
  - new: 대충 찌른 거 기억했어요. 곧 갚아 줄게요.
- why: "곧 돌려줘요" asks the player to give something back soon. She promises to return the poke.

**G39. WRONG MEANING** · any fighter

- `quips.common.pose`
  - today: 관객 여러분 포즈! 턱 들고, 완벽.
  - new: 관객을 향해 포즈! 턱 들고, 완벽.
- why: "관객 여러분 포즈!" tells the audience to pose.

**G40. WRONG MEANING** · Astrabun

- `quips.astrabun.multitool`
  - today: 이 떡메, 떡도 치고 이겨요. 만능이에요.
  - new: 이 떡메로 떡도 만들고 승리도 만들어요!
- why: "떡(을) 치다" is common vulgar slang for sex. The game is for all ages: never "떡" as the object of "치다". ("떡방아" and the skin "떡메치기" are ordinary words and stay.)

**G41. UNNATURAL** · Duskveil

- `quips.duskveil.jumpScare`
  - today: 깜짝! …귀여운 버전. 그래도 쳐줘요.
  - new: 깜짝! …귀여운 버전. 그래도 인정해 줘요.
- why: "쳐줘요" is first heard as "hit me".

**G42. UNNATURAL** · any fighter

- `quips.common.sayHi`
  - today: 다들한테 안부 전해 줘요. 크게요.
  - new: 친구들한테 안부 전해 줘요. 크게요.
- why: "다들한테" is not a form: 다들 doesn't take 한테.

**G43. UNNATURAL** · Lumoth

- `quips.lumoth.fluffy`
  - today: 네, 이만큼 복슬해요. 데려가는 건 안 돼요.
  - new: 네, 이만큼 복슬복슬해요. 데려가는 건 안 돼요.
- why: "복슬하다" is not a word; 복슬복슬하다 is (the game uses it elsewhere).

### The Shop

**G44. UNNATURAL** · "틸" for the colour teal

- `shop.skin.duskveil-teal-spirit`
  - today: 틸 정령
  - new: 청록 정령
- `shop.skin.halcyra-teal-wing`
  - today: 틸 날개
  - new: 청록 날개
- `shop.skin.duskveil-teal-spirit.text`
  - today: 틸 불꽃, 네이비 후드
  - new: 청록 불꽃, 네이비 후드
- `shop.skin.halcyra-teal-wing.text`
  - today: 틸 깃털, 옅은 황갈색 가슴
  - new: 청록 깃털, 옅은 황갈색 가슴
- `shop.skin.coilemur-copper-wire.text`
  - today: 구릿빛 털, 틸 불꽃
  - new: 구릿빛 털, 청록 불꽃
- `shop.skin.coilemur-tesla-coil.text`
  - today: 빛나는 회로의 건메탈 털, 틸 스킬과 찌릿찌릿 전기
  - new: 빛나는 회로의 건메탈 털, 청록 스킬과 찌릿찌릿 전기
- `shop.skin.tidefin-abyss.text`
  - today: 깊은 네이비에 틸 아가미
  - new: 깊은 네이비에 청록 아가미
- `shop.skin.shadopus-deep-blue.text`
  - today: 깊은 파랑과 틸
  - new: 깊은 파랑과 청록
- `shop.skin.shadopus-anglerlight.text`
  - today: 빛나는 미끼, 심연 틸 스킬과 깜빡임
  - new: 빛나는 미끼, 심해 청록빛 스킬과 깜빡임
- why: Koreans say 청록 (the raid cues do too). "틸 정령" and "틸 날개" read as somebody called Till. The two mech skins with 틸 are in the 장갑 finding above.

**G45. WRONG MEANING** · Voltkit, Storm Revenant

- `shop.skin.voltkit-stormcrown.text`
  - today: 보랏빛 번개가 튀는 흑강철, 번개 왕관과 고글과 스카프를 지키는 목 갑옷
  - new: 보랏빛 번개가 튀는 흑강철, 번개 왕관, 그리고 고글과 스카프 대신 목 갑옷
- why: "고글과 스카프를 지키는 목 갑옷" protects the goggles. English "a gorget for its goggles" means in place of them, as "새싹 대신 레이더" says right on the other skins.

**G46. WRONG MEANING** · skin names with a second meaning

- `shop.skin.wombolder-nova-vanguard`
  - today: 지진 원수
  - new: 지진 사령관
- `shop.skin.coilemur-sun-dynasty`
  - today: 사구 대상
  - new: 사막 대상단
- `shop.skin.tidefin-sun-dynasty`
  - today: 강의 도선사
  - new: 강의 뱃길잡이
- `shop.skin.halcyra-pied`
  - today: 얼룩
  - new: 흑백 무늬
- `shop.skin.mystowl-psi-core`
  - today: 사이 코어
  - new: 사이킥 코어
- `shop.skin.wombolder-saturnine`
  - today: 강철 거수
  - new: 강철 저거너트
- `shop.skin.wombolder-ochre.text`
  - today: 황토와 녹빛
  - new: 황토색과 녹슨 갈색
- why: 원수 is first "enemy" ("earthquake enemy"); 대상 is "target" or "grand prize"; 강의 도선사 starts like "lecture" and 도선사 is a harbour pilot few know; 얼룩 is a stain; 사이 is "between"; 거수 is raising your hand; 녹빛 is greenish.

**G47. UNNATURAL** · Shadopus, Rainy Day

- `shop.skin.shadopus-rainy-day`
  - today: 우산 꼭대기
  - new: 우산 모자
- why: "우산 꼭대기" is the tip of an umbrella, translated from "Brolly Top".

**G48. WRONG MEANING** · title won on the rank road

- `shop.title.international-grandmaster`
  - today: 인터내셔널 GM
  - new: 인터내셔널 그랜드마스터
- why: In Korean games "GM" is the staff (game master): a player would look like an official. The two titles beside it spell 그랜드마스터 out.

**G49. UNNATURAL** · the Spire's seven titles

- `shop.title.earthshaker-of-the-spire`
  - today: 첨탑의 대지 흔들이
  - new: Spire의 땅을 흔드는 자
- `shop.title.tidecaller-of-the-spire`
  - today: 첨탑의 조수 부름이
  - new: Spire의 밀물을 부르는 자
- `shop.title.lanternbane-of-the-spire`
  - today: 첨탑의 등불 끄기
  - new: Spire의 랜턴을 끄는 자
- `shop.title.dreambreaker-of-the-spire`
  - today: 첨탑의 꿈 파괴자
  - new: Spire의 꿈을 깨는 자
- `shop.title.sunbreaker-of-the-spire`
  - today: 첨탑의 태양 파괴자
  - new: Spire의 태양을 깨는 자
- `shop.title.flamebreaker-of-the-spire`
  - today: 첨탑의 불꽃 파괴자
  - new: Spire의 불꽃을 꺼뜨린 자
- `shop.title.stormbreaker-of-the-spire`
  - today: 첨탑의 폭풍 파괴자
  - new: Spire의 폭풍을 잠재운 자
- `shop.title.echo-breaker`
  - today: 메아리 파괴자
  - new: 에코를 깨는 자
- why: "대지 흔들이" and "조수 부름이" are made-up words (흔들이 is a baby's toy, 조수 an assistant), "등불 끄기" is "turning off the lamp". 첨탑 and 메아리 are used nowhere else for the Spire and the Echoes. The raid's titles have the good pattern: "폭풍을 가르는 자".

**G50. UNNATURAL** · title from the garden

- `shop.title.green-thumb`
  - today: 초록 손
  - new: 식물 금손
- why: "초록 손" is the English idiom word for word, and means green hands. 금손 is what Koreans call someone good at making or growing things.

**G51. UNNATURAL** · two pets

- `shop.pet.pet-quillpup-knight.text`
  - today: 한 캐릭터를 지키기로 맹세했어요. 바로 너.
  - new: 한 캐릭터를 지키기로 맹세했어요. 바로 내 캐릭터요.
- `shop.pet.pet-sproutling-sunflower.text`
  - today: 태양처럼 너를 향해 고개를 돌려요.
  - new: 해를 보듯 늘 나를 바라봐요.
- why: 반말 "너" to the player inside polite lines. Also, "태양처럼 너를 향해 고개를 돌려요" makes the pet the sun.

**G52. UNNATURAL** · what a set gives

- `shop.collection.neon-campus.skinText`
  - today: 나만의 동아리, 동아리 소품과 빛나는 포인트
  - new: 캐릭터마다 다른 동아리, 동아리 소품과 빛나는 포인트
- `shop.collection.starlight-idol.skinText`
  - today: 나만의 무대, 시퀸과 큐빅, 의상에 어울리는 무대 조명과 별 궤적
  - new: 캐릭터마다 다른 무대, 시퀸과 큐빅, 의상에 어울리는 무대 조명과 별 궤적
- `shop.collection.rainy-day.skinText`
  - today: 우비와 나만의 비 가리개, 대시하면 빗방울 자국
  - new: 우비와 캐릭터마다 다른 비 가리개, 대시하면 빗방울 자국
- why: "나만의" promises something only I have. It is the fighter's own.

**G53. UNNATURAL** · Goldmend

- `shop.collection.goldmend.skinText`
  - today: 금 테를 두른 하얀 도자기, 오히려 더 예뻐짐: 자기 소품은 도자기와 금으로 새로, 각성 II에 자기 몸 일부가 천사처럼, III에 금빛이 반짝
  - new: 금으로 이어 붙여 더 예뻐진 하얀 도자기. 소품도 도자기와 금으로 새로 만들었어요. 각성 II엔 몸 일부가 천사처럼 변하고, 각성 III엔 금빛이 빛나요
- why: "자기 소품은 도자기와 금으로 새로 … III에 금빛이 반짝" drops its verbs, and 자기 is both "its own" and "porcelain" in a line about porcelain.

**G54. UNNATURAL** · Wa no Kokoro

- `shop.collection.wa-no-kokoro.skinText`
  - today: 이야기 속 소품을 든 일본 전통 풀코스튬 캐릭터, 빛나는 등불과 자수, 등불 고리 착지와 하나비 불꽃놀이 승리 연출
  - new: 이야기 속 소품을 든 일본 전통 풀코스튬 캐릭터, 빛나는 등불과 자수, 등불 고리 착지와 불꽃놀이 승리 연출
- why: 하나비 is Japanese for 불꽃놀이: "fireworks fireworks".

### Players, parties, ranks

**G55. UNNATURAL** · a player's name with "을(를)", "이(가)"

- `hub.seat.kick.aria`
  - today: {name}을(를) 파티에서 내보내기
  - new: {name} 님을 파티에서 내보내기
- `hub.seat.kick.title`
  - today: {name}을(를) 파티에서 내보낼까요?
  - new: {name} 님을 파티에서 내보낼까요?
- `hub.party.kicked`
  - today: {name}을(를) 파티에서 내보냈어요.
  - new: {name} 님을 파티에서 내보냈어요.
- `hub.toast.blocked`
  - today: {name}을(를) 차단했어요.
  - new: {name} 님을 차단했어요.
- `match.result.addFriend.aria`
  - today: {name}을(를) 친구로 추가
  - new: {name} 님을 친구로 추가
- `players.friends.inviteParty`
  - today: {name}을(를) 파티에 초대
  - new: {name} 님을 파티에 초대
- `players.friends.invitedParty`
  - today: {name}을(를) 파티에 초대함
  - new: {name} 님을 파티에 초대함
- `players.friends.inviteRoom`
  - today: {name}을(를) 방에 초대
  - new: {name} 님을 방에 초대
- `players.friends.invitedRoom`
  - today: {name}을(를) 방에 초대함
  - new: {name} 님을 방에 초대함
- `players.friends.removeAsk`
  - today: {name}을(를) 친구에서 삭제할까요?
  - new: {name} 님을 친구에서 삭제할까요?
- `players.friends.isBlocked`
  - today: {name}을(를) 차단했어요.
  - new: {name} 님을 차단했어요.
- `hub.party.promoted`
  - today: 이제 {name}이(가) 파티장이에요.
  - new: 이제 {name} 님이 파티장이에요.
- `hub.party.joined`
  - today: {name}이(가) 파티에 들어왔어요.
  - new: {name} 님이 파티에 들어왔어요.
- `hub.party.kickedBy`
  - today: {name}이(가) 나를 파티에서 내보냈어요.
  - new: {name} 님이 나를 파티에서 내보냈어요.
- `hub.party.askDeclined`
  - today: {name}이(가) 지금은 파티에 받아 줄 수 없대요.
  - new: {name} 님이 지금은 파티에 받아 줄 수 없대요.
- `hub.party.declined`
  - today: {name}이(가) 초대를 거절했어요.
  - new: {name} 님이 초대를 거절했어요.
- `hub.room.pick.locked`
  - today: {name}이(가) {fighter} 확정
  - new: {name} 님이 {fighter} 확정
- `hub.room.pick.looking`
  - today: {name}이(가) {fighter} 보는 중
  - new: {name} 님이 {fighter} 보는 중
- `hub.room.pick.none`
  - today: {name}은(는) 아직 고르지 않았어요
  - new: {name} 님은 아직 고르지 않았어요
- why: "{name}이(가) 파티에 들어왔어요" reads like a form letter, and calling a player by a bare name is blunt in a game that says 님 in the chat, the Plaza and the friend requests. With 님 the particle is always right, so the brackets go. Things (skins, pets) keep theirs.

**G56. UNNATURAL** · 님 stuck to the name

- `hub.room.kick.title`
  - today: {name}님을 내보낼까요?
  - new: {name} 님을 내보낼까요?
- `misc.invite.play`
  - today: {name}님이 같이 놀자고 초대했어요
  - new: {name} 님이 같이 놀자고 초대했어요
- `misc.invite.party`
  - today: {name}님이 자기 파티에 초대했어요
  - new: {name} 님이 자기 파티에 초대했어요
- `misc.invite.readyAsk`
  - today: {name}님이 플레이할 준비 됐는지 물어봐요
  - new: {name} 님이 플레이할 준비 됐는지 물어봐요
- `misc.invite.ask`
  - today: {name}님이 내 파티에 들어오고 싶어 해요
  - new: {name} 님이 내 파티에 들어오고 싶어 해요
- `results.records.together.one`
  - today: {name}님과 함께: {n}매치
  - new: {name} 님과 함께: {n}매치
- `results.records.together.other`
  - today: {name}님과 함께: {n}매치
  - new: {name} 님과 함께: {n}매치
- `results.records.addFriend`
  - today: {name}님을 친구로 추가
  - new: {name} 님을 친구로 추가
- `misc.invite.partyOf`
  - today: {name}님이 {leader}님의 파티에 초대했어요
  - new: {name} 님이 {leader} 님의 파티에 초대했어요
- `hub.honor`
  - today: 👏 {from}님이 GG: 명예 +1 ({n})
  - new: 👏 {from} 님이 GG: 칭찬 +1 ({n})
- `hub.honor.next`
  - today: 👏 {from}님이 GG: 명예 +1 ({n}) · {left}개 더 모으면 코인 {coins}개
  - new: 👏 {from} 님이 GG: 칭찬 +1 ({n}) · {left}개 더 모으면 코인 {coins}개
- why: By the spelling rules 님 after a name is a word of its own, written apart; 23 other lines do. In the last two, "명예" is "칭찬" on the player's own card (`players.honors.*`): the same +1 has two names.

**G57. WRONG MEANING** · the mission for a free-for-all

- `progress.mission.ffa-win`
  - today: 난투전 1승
  - new: 개인전 1승
- `progress.missionHelp.ffa-wins`
  - today: 난투전을 골라 봇 없이 다른 플레이어와 싸워 끝까지 이기세요. 매치는 20초 이상이어야 해요. 1v1과 2v2 승리는 인정되지 않아요.
  - new: 개인전을 골라 봇 없이 다른 플레이어와 싸워 끝까지 이기세요. 매치는 20초 이상이어야 해요. 1v1과 2v2 승리는 인정되지 않아요.
- why: There is no 난투전 to choose: the mode is 개인전 on every button.

**G58. WRONG MEANING** · the season and level roads

- `progress.journey.seasonRoadNote`
  - today: {tiers}티어 · 코스튬 {cosmetics}개 · 티어마다 {coins}코인
  - new: {tiers}티어 · 꾸미기 아이템 {cosmetics}개 · 티어마다 {coins}코인
- `progress.journey.seasonNote`
  - today: 계정에서 얻은 XP는 모두 이번 시즌도 올려 줘요. 보상은 자동으로 들어오고, 얻은 코스튬은 계속 내 거예요. 돌아온 테마에서 겹친 코스튬은 100코인으로 바뀌어요.
  - new: 계정에서 얻은 XP는 모두 이번 시즌도 올려 줘요. 보상은 자동으로 들어오고, 얻은 꾸미기 아이템은 계속 내 거예요. 돌아온 테마에서 겹친 꾸미기 아이템은 100코인으로 바뀌어요.
- `progress.journey.levelsNote`
  - today: 레벨마다 30코인, 레벨 50부터 {max}까지는 100코인. 목표를 달성하면 코스튬과 칭호를 받아요. 레벨은 전투 능력치를 바꾸지 않아요.
  - new: 레벨마다 30코인, 레벨 50부터 {max}까지는 100코인. 목표를 달성하면 꾸미기 아이템과 칭호를 받아요. 레벨은 전투 능력치를 바꾸지 않아요.
- why: 코스튬 is an outfit. The road gives frames, auras and finales, no outfits: a promise it doesn't keep. The Shop and the results say 꾸미기 아이템.

**G59. WRONG MEANING** · adding a friend

- `players.friends.code.hint`
  - today: 친구의 친구 화면에 있는 코드를 물어봐요.
  - new: 친구에게 ‘친구’ 화면에 있는 코드를 물어봐요.
- why: "친구의 친구 화면" is first read as "my friend's friend's screen".

**G60. UNNATURAL** · the rank shield: 방패 / 보호막

- `misc.rank.labelShield`
  - today: 내 랭크: {rank}. 방패 준비됨
  - new: 내 랭크: {rank}. 보호막 준비 완료
- `misc.rank.shieldHeld`
  - today: 방패가 막아 줬어요: {tier}에 그대로 있어요.
  - new: 보호막이 막아 줬어요: {tier}에 그대로 있어요.
- `misc.rank.newTier`
  - today: 새 티어: {tier}! 칭호와 방패를 받았어요.
  - new: 새 티어: {tier}! 칭호와 보호막을 받았어요.
- `misc.rank.newTierCoins`
  - today: 새 티어: {tier}! 칭호, {coins} 코인, 방패를 받았어요.
  - new: 새 티어: {tier}! 칭호, {coins} 코인, 보호막을 받았어요.
- why: The ranks page and the results call it 보호막.

**G61. UNNATURAL** · the rule of that shield

- `players.ranks.rules.shield`
  - today: 새 티어에 오르면 {shield}도 받아요. 그 티어에서 떨어질 첫 패배 때 티어의 첫 단계에서 버텨 줘요.
  - new: 새 티어에 오르면 {shield}도 받아요. 져서 티어가 떨어질 상황을 한 번 막아 주고, 그 티어의 첫 단계에 남겨 줘요.
- why: "그 티어에서 떨어질 첫 패배 때 티어의 첫 단계에서 버텨 줘요" has to be read three times.

**G62. UNNATURAL** · 경기, 대전 for a match

- `misc.pwa.afterMatch`
  - today: 이번 경기 후 업데이트
  - new: 이번 매치 후 업데이트
- `misc.share.label`
  - today: 경기 결과 이미지
  - new: 매치 결과 이미지
- `misc.records.failed`
  - today: 이 경기를 기록에 저장하지 못했어요.
  - new: 이 매치를 기록에 저장하지 못했어요.
- `misc.rank.placingLabel`
  - today: 배치 경기: {of}판 중 {n}판 진행
  - new: 배치고사: {of}판 중 {n}판 진행
- `hub.rooms.emptyLine`
  - today: 첫 방의 주인공이 돼 봐요: 열면 누구나 들어와요. 빠른 대전도 있어요.
  - new: 첫 방의 주인공이 돼 봐요: 열면 누구나 들어와요. 빠른 매치도 있어요.
- why: The button says 빠른 매치, the ranks page 배치고사, everything else 매치.

**G63. UNNATURAL** · no rank yet

- `misc.rank.unrankedLabel`
  - today: 내 랭크: 랭크 없음
  - new: 내 랭크: 언랭크
- why: The player card says 언랭크.

### One name for one thing, elsewhere

**G64. UNNATURAL** · Void Shards in English

- `welcome.shards.gained`
  - today: +{got} Void Shards · {fighter} {have}/{need}
  - new: +{got} 공허의 조각 · {fighter} {have}/{need}
- `welcome.shards.ready`
  - today: +{got} Void Shards · {fighter} {have}/{need}: 신화 해금 준비 완료
  - new: +{got} 공허의 조각 · {fighter} {have}/{need}: 신화 해금 준비 완료
- `welcome.cup.prizeShards`
  - today: 주말 컵: {place}위 · 코인 +{coins}, Void Shards +{shards}
  - new: 주말 컵: {place}위 · 코인 +{coins}, 공허의 조각 +{shards}
- `welcome.cup.prizeChampion`
  - today: 주말 컵 우승! 코인 +{coins}, Void Shards +{shards}, 컵 프레임도 내 거
  - new: 주말 컵 우승! 코인 +{coins}, 공허의 조각 +{shards}, 컵 프레임도 내 거
- `hub.golden.title`
  - today: 골든 아워: 금~일요일, 태평양 시간 오후 6~9시. 플레이어와의 매치에서 코인과 Void Shards가 두 배예요.
  - new: 골든 아워: 금~일요일, 태평양 시간 오후 6~9시. 플레이어와의 매치에서 코인과 공허의 조각이 두 배예요.
- `hub.streak.bounty`
  - today: 플레이어 상대로 {n}연승. 현상금이 걸렸어요: 나를 이기면 코인 {coins}개와 Void Shards {shards}개!
  - new: 플레이어 상대로 {n}연승. 현상금이 걸렸어요: 나를 이기면 코인 {coins}개와 공허의 조각 {shards}개!
- why: 15 other lines, the counter included, say 공허의 조각. A player who earns "Void Shards" looks for them in vain.

**G65. UNNATURAL** · Golden Hour in English

- `players.cup.next`
  - today: 다음 Golden Hour까지 {time}
  - new: 다음 골든 아워까지 {time}
- `players.cup.when`
  - today: 금–일, 태평양 시간 저녁 6–9시(Golden Hour): 플레이어와의 모든 대전이 점수가 돼요.
  - new: 금–일, 태평양 시간 저녁 6–9시(골든 아워): 플레이어와의 모든 매치가 점수가 돼요.
- `players.cup.you.none`
  - today: 아직 점수 없음: Golden Hour에 플레이어와 붙으면 바로 순위표에!
  - new: 아직 점수 없음: 골든 아워에 플레이어와 붙으면 바로 순위표에!
- `players.cup.preview.howText`
  - today: 주말 순위 1위 하기: Golden Hour(금–일, 태평양 시간 저녁 6–9시)에 플레이어와 {min}판 이상 대전해요.
  - new: 주말 순위 1위 하기: 골든 아워(금–일, 태평양 시간 저녁 6–9시)에 플레이어와 {min}판 이상 대전해요.
- why: The Lobby's badge and the fighters' page say 골든 아워.

**G66. UNNATURAL** · the Spire: 탑, 스파이어

- `fighters.skin.howShards`
  - today: {name}(으)로 공허의 조각 {n}개 모으기: 레이드, 탑, 플레이어와의 매치
  - new: {name}(으)로 공허의 조각 {n}개 모으기: 레이드, Spire, 플레이어와의 매치
- `fighters.guide.spire`
  - today: 탑 새 층
  - new: Spire 새 층
- `fighters.toast.playing`
  - today: {name}(으)로 플레이해요. 이 캐릭터로 레이드, 탑, 매치를 하면 공허의 조각이 모여요.
  - new: {name}(으)로 플레이해요. 이 캐릭터로 레이드, Spire, 매치를 하면 공허의 조각이 모여요.
- `server.account.spireSave`
  - today: 탑 진행 상황을 저장하지 못했어요.
  - new: Spire 진행 상황을 저장하지 못했어요.
- `server.account.spireOff`
  - today: 지금은 탑 진행 상황을 불러올 수 없어요.
  - new: 지금은 Spire 진행 상황을 불러올 수 없어요.
- `progress.pets.fair`
  - today: 능력은 봇, 보스, 스파이어에서 통해요. 봇도 같은 종류의 펫을 데려와요. 사람과 싸울 때 펫은 그냥 귀여운 동행이에요. 능력이 잠들어도 펫은 계속 내 거고, 스킨도 영원히 내 거예요.
  - new: 능력은 봇, 보스, Spire에서 통해요. 봇도 같은 종류의 펫을 데려와요. 사람과 싸울 때 펫은 그냥 귀여운 동행이에요. 능력이 잠들어도 펫은 계속 내 거고, 스킨도 영원히 내 거예요.
- `fighters.pet.note`
  - today: 남은 시간은 더해져요. 힘은 봇, 보스, 탑에서 통해요. 플레이어와 싸울 땐 펫이 곁에만 있어요.
  - new: 남은 시간은 더해져요. 능력은 봇, 보스, Spire에서 통해요. 플레이어와 싸울 땐 펫이 곁에만 있어요.
- `fighters.pet.wake`
  - today: 힘 깨우기
  - new: 능력 깨우기
- why: The mode's button says Spire (21 lines). In the last two, the pet's 힘 (strength) is 능력 on the pet page, and "힘 깨우기" sounds like a workout.

**G67. UNNATURAL** · entrance and victory: five names

- `fighters.slot.entrance`
  - today: 입장
  - new: 등장
- `fighters.slot.none.entrance`
  - today: 입장 없음
  - new: 등장 연출 없음
- `fighters.slot.more.entrance`
  - today: 입장 {n}개 더
  - new: 등장 연출 {n}개 더
- `fighters.slot.victory`
  - today: 승리
  - new: 승리 연출
- `results.slot.entrance`
  - today: 등장 효과
  - new: 등장 연출
- `results.slot.victory`
  - today: 승리 포즈
  - new: 승리 연출
- `results.slot.frame`
  - today: 프로필 테두리
  - new: 프레임
- `raid.rewards.soon`
  - today: 보스마다 전용 칭호, 스킨, 오라, 등장 효과, 프로필 테두리, 승리 포즈가 있어요.
  - new: 보스마다 전용 칭호, 스킨, 오라, 등장 연출, 프레임, 승리 연출이 있어요.
- why: "입장" is going into a venue (a ticket gate). The Shop sells 등장, 프레임, 승리 연출. The glossary says 프로필 테두리, but 52 lines and every item's name say 프레임: change the glossary, not the 52.

**G68. UNNATURAL** · the team behind the game

- `chat.mail.from`
  - today: 운영팀이 보냄
  - new: 운영진이 보냄
- `chat.mail.empty`
  - today: 아직 우편이 없어요. 운영팀의 공지와 선물이 여기로 와요.
  - new: 아직 우편이 없어요. 운영진의 공지와 선물이 여기로 와요.
- `hub.report.whatNote`
  - today: 운영팀이 확인해요. 규칙을 어긴 사진은 삭제돼요.
  - new: 운영진이 확인해요. 규칙을 어긴 사진은 삭제돼요.
- `welcome.photoReport.whatText`
  - today: 저희 팀이 확인해요. 규칙을 어긴 사진은 삭제돼요.
  - new: 운영진이 확인해요. 규칙을 어긴 사진은 삭제돼요.
- why: Eight lines say 운영진. "저희 팀" in a team game reads as my team in the match.

**G69. UNNATURAL** · small second names

- `misc.xp.spark`
  - today: 일일 스파크 보너스 {n}
  - new: 데일리 스파크 보너스 {n}
- `server.plaza.bobaOn`
  - today: 버블티 부스트가 아직 켜져 있어요.
  - new: 보바 부스트가 아직 켜져 있어요.
- `chat.refusal.calls`
  - today: 콜은 전투에서만 쓸 수 있어요.
  - new: 신호는 전투에서만 쓸 수 있어요.
- `server.raid.rune`
  - today: 룬은 깨어 있는 드리머만 부를 수 있어요. 부를 때 잠깐씩 쉬어 주세요.
  - new: 룬은 꿈꾸는 자가 깨어 있을 때만 부를 수 있어요. 부를 때 잠깐씩 쉬어 주세요.
- `settings.practice.note`
  - today: 캐릭터, 쿨타임, 타깃, 내 수치.
  - new: 캐릭터, 쿨타임, 과녁, 내 수치.
- `match.phase.lobby`
  - today: 대기실
  - new: 로비
- `match.result.backLobby`
  - today: 대기실로
  - new: 로비로
- why: Against 데일리 스파크 (`progress.*`), 보바 부스트 (`plaza.boba.active`), 신호 (`server.chat.calls*`), 꿈꾸는 자 (raids), 과녁 (`lobby.practice.*`), 로비 (everywhere).

### Help, settings, messages

**G70. WRONG MEANING** · help: stone blocks

- `welcome.help.cover.text`
  - today: 돌 블록은 탄을 막아요. 내 것도 상대 것도요. 돌아가며 싸워요.
  - new: 돌 블록은 탄을 막아요. 내 것도 상대 것도요. 블록을 끼고 싸워요.
- why: "돌아가며 싸워요" is "take turns fighting".

**G71. WRONG MEANING** · the fight's warning when the ring closes

- `match.hud.ring`
  - today: 링 축소 중 · 안쪽에 있어요
  - new: 링 축소 중 · 안쪽으로!
- why: "안쪽에 있어요" states that something is inside. The player outside the ring needs an order.

**G72. WRONG MEANING** · arcade, Crown Chase

- `progress.journey.arcade.crown-chase.text`
  - today: 움직이는 언덕을 쫓아가세요. 아무도 없이 18초 버티거나, 상대편을 쓰러뜨리면 돼요.
  - new: 움직이는 언덕을 쫓아가세요. 상대 없이 18초 동안 차지하거나, 상대편을 쓰러뜨리면 이겨요.
- why: "아무도 없이 18초 버티거나" is "last 18 seconds with nobody there": it doesn't say to hold the hill, and nobody would include you.

**G73. UNNATURAL** · "시작" as a button's name, in a sentence

- `welcome.help.play.text`
  - today: 시작은 위쪽 바의 모드를 시작해요. 빠른 매치는 다른 플레이어를 찾고, 아무도 없으면 연습 봇을 추천해요.
  - new: “시작” 버튼은 바로 위에 보이는 모드를 시작해요. 빠른 매치는 다른 플레이어를 찾고, 아무도 없으면 연습 봇을 추천해요.
- `welcome.tour.play.text`
  - today: 시작에서 모든 모드를 열어요. 솔로든 파티든: 빠른 매치, 봇, 방, 보스 레이드, Spire, 연습.
  - new: “시작” 버튼에서 모든 모드를 열어요. 솔로든 파티든: 빠른 매치, 봇, 방, 보스 레이드, Spire, 연습.
- `lobby.unlock.raids.text`
  - today: 혼자 또는 친구와 보스를 잡아요. 보스마다 착용할 보상을 줘요. 시작에서 찾을 수 있어요.
  - new: 혼자 또는 친구와 보스를 잡아요. 보스마다 착용할 보상을 줘요. “시작” 버튼에서 찾을 수 있어요.
- why: Without quotes it reads "the start starts the mode", "you can find them at the beginning".

**G74. UNNATURAL** · put the game on the home screen

- `misc.fs.openGame`
  - today: 홈 화면에서 {app}을 열고 휴대폰을 가로로 돌리세요.
  - new: 홈 화면에서 {app}를 열고 휴대폰을 가로로 돌리세요.
- `misc.fs.apple.share`
  - today: {share}을 탭하세요(화살표가 있는 네모. 최신 iOS에서는 {more} 버튼 안에 있을 수 있어요).
  - new: {share} 버튼을 탭하세요(화살표가 있는 네모. 최신 iOS에서는 {more} 버튼 안에 있을 수 있어요).
- `misc.fs.apple.add`
  - today: {add}을 고른 뒤 {confirm}.
  - new: {add}를 고른 뒤 {confirm} 버튼을 탭하세요.
- `misc.fs.android.install`
  - today: {install}(또는 {add})을 고르세요.
  - new: {install}(또는 {add}) 버튼을 고르세요.
- why: The words filled in are fixed (`misc.fs.ui.*`): "TussleTails을", "공유을", "홈 화면에 추가을", "앱 설치(또는 홈 화면에 추가)을" are all wrong. `misc.fs.intro` has "TussleTails를".

**G75. UNNATURAL** · the app is out

- `misc.app.outText`
  - today: TussleTails {version}이 App Store에 나왔어요. 최신 파이터, 스킬, 수정 사항이 담겼어요. 코인과 진행 상황은 그대로예요.
  - new: TussleTails {version} 버전이 App Store에 나왔어요. 최신 캐릭터, 스킬, 수정 사항이 담겼어요. 코인과 진행 상황은 그대로예요.
- why: The particle after a version number can't be known ("1.2이"), and 파이터 is 캐릭터 in this game.

**G76. UNNATURAL** · words sent with a shared result

- `misc.share.won`
  - today: TussleTails에서 {versus} 상대로 {mine}–{best}로 이겼어요. 나 이길 수 있을 것 같아?
  - new: TussleTails에서 {versus} 상대로 {mine}–{best} 승리! 저 이길 자신 있어요?
- `misc.share.wonWith`
  - today: TussleTails에서 {fighter}로 {versus} 상대로 {mine}–{best}로 이겼어요. 나 이길 수 있을 것 같아?
  - new: TussleTails에서 {fighter}(으)로 {versus} 상대로 {mine}–{best} 승리! 저 이길 자신 있어요?
- `misc.share.lost`
  - today: TussleTails에서 {versus} 상대로 아깝게 졌어요({mine}–{best}). 재대결 가자!
  - new: TussleTails에서 {versus} 상대로 아깝게 졌어요({mine}–{best}). 재대결 가요!
- why: "Tidefin로", "Voltkit로", "Astrabun로" are wrong; "…로 …로 …로 이겼어요" stumbles; and the player turns from 해요체 to 반말 in the middle of one message.

**G77. UNNATURAL** · after a losing streak

- `match.coach.tryLevel`
  - today: {level}로 도전
  - new: {level}(으)로 도전
- why: The levels are 쉬움, 보통, 어려움: "쉬움로 도전". `results.mastery.easy` has "으로".

**G78. UNNATURAL** · fighter pick, read aloud

- `hub.pick.trickAria`
  - today: {name}: {skill}가 여기서 활약해요
  - new: {name}: 여기서 통하는 스킬 {skill}
- why: "산사태가" is right, "군밤 폭풍가" wrong.

**G79. UNNATURAL** · keys changed

- `welcome.controls.bound`
  - today: 이제 {key} 키는 {action}이에요.
  - new: {action}: 이제 {key} 키예요.
- `welcome.controls.boundTaken`
  - today: 이제 {key} 키는 {action}이에요({from}에서 가져왔어요).
  - new: {action}: 이제 {key} 키예요({from}에서 가져왔어요).
- why: "대시이에요" and "위로 이동이에요": wrong after a vowel.

**G80. UNNATURAL** · a report's intro

- `welcome.report.intro.room`
  - today: 무슨 일이 있었는지 운영진에게 알려 주세요. 현재 화면과 방 코드 {room}은 자동으로 함께 보내져요.
  - new: 무슨 일이 있었는지 운영진에게 알려 주세요. 현재 화면과 방 코드({room})는 자동으로 함께 보내져요.
- `welcome.report.intro.playerRoom`
  - today: 무슨 일이 있었는지 운영진에게 알려 주세요. 현재 화면, 신고 대상, 방 코드 {room}은 자동으로 함께 보내져요.
  - new: 무슨 일이 있었는지 운영진에게 알려 주세요. 현재 화면, 신고 대상, 방 코드({room})는 자동으로 함께 보내져요.
- why: The particle followed the code's last letter; now it follows 코드.

**G81. UNNATURAL** · watching a match

- `match.watch.bannerTouch`
  - today: 방 {code} 관전 중 · ⚙로 그만보기
  - new: 방 {code} 관전 중 · ⚙로 관전 끝내기
- `match.watch.bannerKeys`
  - today: 방 {code} 관전 중 · Esc로 그만보기
  - new: 방 {code} 관전 중 · Esc로 관전 끝내기
- `match.watch.go`
  - today: 시작합니다.
  - new: 시작해요!
- `match.countdown`
  - today: 준비하세요. 움직일 시간!
  - new: 준비하세요. 곧 시작해요!
- why: "그만보기" is written 그만 보기 and is the button of a TV app. "시작합니다." is the only 합니다 in the fight. "움직일 시간!" is "time to move" translated.

**G82. UNNATURAL** · the daily missions' heading

- `progress.missions.kicker`
  - today: 일일 · {time} 후 새로 고침
  - new: 일일 · {time} 후 새 미션
- why: 새로 고침 is a browser's reload.

**G83. UNNATURAL** · the password field

- `welcome.auth.password.placeholder`
  - today: 최소 8
  - new: 8자 이상
- why: "최소 8" lacks the counter; it looks like a cut line.

**G84. UNNATURAL** · starting something while in a room

- `hub.toast.finishRoomFirst`
  - today: 먼저 이 방을 끝내거나 나가 주세요.
  - new: 먼저 이 방의 매치를 끝내거나 나가 주세요.
- why: You can't 끝내다 a room.

**G85. UNNATURAL** · answers from the server

- `server.party.botsFillRoom`
  - today: 봇은 파티 자신의 2v2나 개인전 방에서만 자리를 채워요.
  - new: 봇은 파티가 연 2v2나 개인전 방에서만 자리를 채워요.
- `server.db.petFreeDay`
  - today: 이 무료 날은 이미 썼어요
  - new: 무료 1일은 이미 썼어요
- `server.db.petWake`
  - today: 먼저 이 펫을 깨워 주세요 (무료 날이나 플랜)
  - new: 먼저 이 펫을 깨워 주세요 (무료 1일이나 플랜)
- why: "파티 자신의 방" and "무료 날" are "a party's own room" and "free day" word for word.

**G86. WRONG MEANING** · the Shop: unlocking a Mythical

- `fighters.unlock`
  - today: 해제
  - new: 해금
- `fighters.mythic.ready`
  - today: 신화 해제 가능
  - new: 신화 해금 가능
- `fighters.mythic.readyShort`
  - today: 해제 가능
  - new: 해금 가능
- `fighters.mythic.intro`
  - today: 캐릭터의 공허의 조각 {shards}개로 신화 해제 · {owned}
  - new: 캐릭터의 공허의 조각 {shards}개로 신화 해금 · {owned}
- `fighters.foot.unlockWith`
  - today: {name}의 공허의 조각으로 해제
  - new: {name}의 공허의 조각으로 해금
- `fighters.confirm.unlock`
  - today: 공허의 조각으로 해제
  - new: 공허의 조각으로 해금
- `fighters.testingShards`
  - today: 테스트 중: 해제해도 조각이 안 줄어요
  - new: 테스트 중: 해금해도 조각이 안 줄어요
- `fighters.stars.unlockAt`
  - today: {wins}승에 해제
  - new: {wins}승에 해금
- why: On a screen with 장착 (equip), a bare "해제" is the button that takes an item off: 장착 / 해제 is the usual pair in Korean games. Here it spends 750 shards. The Lobby and the shard message say 해금. ("잠금 해제" on the results is fine: it says what is released.)

## Part 3: the website

Read on `origin/main` 636c1d02, `apps/site/i18n/ko.json`: **241 lines read,
9 findings kept** (1 wrong meaning, 8 unnatural), touching 22 lines. The key of
each line is its English line.

**Verdict.** The best Korean of the three parts: lively, clear, with the right
particles after every English name (checked by script).

- The page also takes lines straight from the game (skill, skin and boss names,
  roles), so the fixes in part 2 reach it when the page is written again.
- **Legal and store texts**: nothing to report. Privacy, support, account and
  the trademark note are in English only. "App Store에서 다운로드 하기" is Apple's own
  badge wording: leave its spacing alone.

### The page's own lines

**W1. WRONG MEANING** · Pangrove's passive on the roster

- `Armor plates`
  - today: 잎사귀 장갑
  - new: 잎사귀 장갑판
- why: "잎사귀 장갑" is "leaf gloves" (same as G30).

**W2. UNNATURAL** · the whole page: 챔피언, 캐릭터, 크리처

- `Champions`
  - today: 챔피언
  - new: 캐릭터
- `The roster`
  - today: 챔피언 목록
  - new: 캐릭터 목록
- `2 champions for every element`
  - today: 속성마다 챔피언 2명
  - new: 속성마다 캐릭터 2명
- `Pick a champion`
  - today: 챔피언 선택
  - new: 캐릭터 선택
- `Previous champion`
  - today: 이전 챔피언
  - new: 이전 캐릭터
- `Next champion`
  - today: 다음 챔피언
  - new: 다음 캐릭터
- `Vietnamese heritage, made with love: 18 figures, 1 for every champion, each with its own story.`
  - today: 사랑을 담아 만든 베트남 전통: 챔피언마다 1명씩 18명의 인물, 저마다 자기 이야기가 있어요.
  - new: 사랑을 담아 만든 베트남 전통: 캐릭터마다 1명씩 18명의 인물, 저마다 자기 이야기가 있어요.
- `Japanese heritage, made with love: 18 figures, 1 for every champion, each with its own story.`
  - today: 사랑을 담아 만든 일본 전통: 챔피언마다 1명씩 18명의 인물, 저마다 자기 이야기가 있어요.
  - new: 사랑을 담아 만든 일본 전통: 캐릭터마다 1명씩 18명의 인물, 저마다 자기 이야기가 있어요.
- `Korean heritage, made with love: 18 figures, 1 for every champion, each with its own story.`
  - today: 사랑을 담아 만든 한국 전통: 챔피언마다 1명씩 18명의 인물, 저마다 자기 이야기가 있어요.
  - new: 사랑을 담아 만든 한국 전통: 캐릭터마다 1명씩 18명의 인물, 저마다 자기 이야기가 있어요.
- `Chinese heritage, made with love: 18 figures, 1 for every champion, each with its own story.`
  - today: 사랑을 담아 만든 중국 전통: 챔피언마다 1명씩 18명의 인물, 저마다 자기 이야기가 있어요.
  - new: 사랑을 담아 만든 중국 전통: 캐릭터마다 1명씩 18명의 인물, 저마다 자기 이야기가 있어요.
- `Mexican heritage, made with love: 18 figures, 1 for every champion, each with its own story.`
  - today: 사랑을 담아 만든 멕시코 전통: 챔피언마다 1명씩 18명의 인물, 저마다 자기 이야기가 있어요.
  - new: 사랑을 담아 만든 멕시코 전통: 캐릭터마다 1명씩 18명의 인물, 저마다 자기 이야기가 있어요.
- `A tiny sidekick follows your champion into battle and around the Plaza, joins your emotes and dances when your side takes a round. 3 kinds, 63 looks to dress them in, and a free day to try each one. A Mythical look brings its own entrance, aura and signature move.`
  - today: 작은 사이드킥이 전투에서도 광장에서도 내 챔피언을 졸졸 따라다니고, 이모트도 같이 하고, 우리 팀이 라운드를 따면 춤춰요. 3종류에 꾸밀 수 있는 외형 63가지, 종류마다 하루 무료 체험도 있어요. 신화 외형은 전용 등장, 오라, 시그니처 동작이 함께 와요.
  - new: 작은 단짝이 전투에서도 광장에서도 내 캐릭터를 졸졸 따라다니고, 이모트도 같이 하고, 우리 팀이 라운드를 따면 춤춰요. 3종류에 꾸밀 수 있는 외형 63가지, 종류마다 하루 무료 체험도 있어요. 신화 외형은 전용 등장, 오라, 시그니처 동작이 함께 와요.
- why: The game and the glossary say 캐릭터 on every button; the site's own Roulette and Shop lines do too. A player who reads "챔피언 목록" here finds no such word in the game. (크리처 stays for the animals, 주말 챔피언 for the title.)

**W3. UNNATURAL** · the looks section

- `Skins with their own entrance and victory, a pet sidekick and a den to call home. Try anything on in the fitting room first: every piece is a glow-up, never extra power.`
  - today: 전용 등장과 피날레가 있는 스킨, 펫 사이드킥, 그리고 내 집 같은 아지트까지. 피팅룸에서 먼저 뭐든 입어 봐요. 모든 아이템은 순수 꾸미기일 뿐, 능력치는 절대 안 올라가요.
  - new: 전용 등장과 피날레가 있는 스킨, 단짝 펫, 그리고 내 집 같은 아지트까지. 피팅룸에서 먼저 뭐든 입어 봐요. 모든 아이템은 순수 꾸미기일 뿐, 능력치는 절대 안 올라가요.
- why: "사이드킥" in Korean is first a side kick, and this is a fighting game: "펫 사이드킥" is a pet's side kick. The pets paragraph above has the same word.

**W4. UNNATURAL** · free-for-all

- `Everyone vs everyone, last one standing takes the round. Feeling lucky? Roulette hands everyone a random fighter every round.`
  - today: 모두가 모두와 싸우고, 마지막까지 살아남으면 라운드 승리. 운 좀 믿어 볼래요? 룰렛은 라운드마다 모두에게 랜덤 캐릭터를 줘요.
  - new: 나 빼고 전부 상대! 마지막까지 살아남으면 라운드 승리. 운 좀 믿어 볼래요? 룰렛은 라운드마다 모두에게 랜덤 캐릭터를 줘요.
- why: "모두가 모두와 싸우고" is "everyone fights everyone" word for word; nobody says it.

**W5. UNNATURAL** · raids

- `Every boss has 1 trick to crack. Start with Cragmuff: beat it once and the other 6 unlock, with outfits, auras and victory poses up for grabs.`
  - today: 보스마다 깨야 할 공략이 1개씩 있어요. Cragmuff부터 시작해요. 한 번 이기면 나머지 6마리가 열리고, 의상, 오라, 승리 포즈를 얻을 수 있어요.
  - new: 보스마다 파훼법이 하나씩 있어요. Cragmuff부터 시작해요. 한 번 이기면 나머지 보스 6마리도 도전할 수 있고, 의상, 오라, 피날레를 얻을 수 있어요.
- why: 공략 is the guide, not the thing you crack; players say 파훼법. "6마리가 열리고" opens six animals. 승리 포즈 is 피날레 in the rest of the page.

**W6. UNNATURAL** · Weekend Cup

- `Every match against real players in Golden Hour (Fri, Sat and Sun, 6 to 9 PM Pacific) counts for the weekend table: 3 points for a win, 1 for a loss. Play 3 to get on the board, the top 10 show in Ranks, and #1 takes the title Weekend Champion plus the Weekend Cup frame: gold laurels, a red ribbon and the Cup on top. Only the Cup gives it, so it's lowkey iconic.`
  - today: 골든 아워(금·토·일, 태평양 시간 오후 6~9시)에 실제 플레이어와 하는 매치는 전부 주말 순위표에 들어가요. 승리 3점, 패배 1점. 3판 하면 순위표에 오르고, 상위 10명은 랭크에 표시돼요. 1등은 칭호 주말 챔피언과 주말 컵 프레임을 받아요: 금빛 월계수, 빨간 리본, 맨 위엔 컵. 컵에서만 얻을 수 있어서 은근 레전드예요.
  - new: 골든 아워(금·토·일, 태평양 시간 오후 6~9시)에 실제 플레이어와 하는 매치는 전부 주말 순위표에 들어가요. 승리 3점, 패배 1점. 3판 하면 순위표에 오르고, 상위 10명은 ‘랭크’ 화면에 이름이 떠요. 1등은 ‘주말 챔피언’ 칭호와 주말 컵 프레임을 받아요: 금빛 월계수, 빨간 리본, 맨 위엔 컵. 컵에서만 얻을 수 있어서 은근 레전드예요.
- why: "랭크에 표시돼요" doesn't say where to look. "칭호 주말 챔피언" is English word order.

**W7. UNNATURAL** · dens

- `Pick the room your Lobby chills in. 8 dens: 3 free, 3 that unlock as you level up and 2 more in the Shop. Your party hangs in the leader's den.`
  - today: 로비에서 쉴 방을 골라요. 아지트 8곳: 무료 3곳, 레벨업하면 열리는 3곳, 상점에 2곳 더. 파티는 리더의 아지트에 모여요.
  - new: 로비에서 쉴 방을 골라요. 아지트 8곳: 무료 3곳, 레벨업하면 열리는 3곳, 상점에 2곳 더. 파티원은 파티장의 아지트에 모여요.
- why: The game says 파티장 (same as G22).

**W8. UNNATURAL** · three picture descriptions

- `A duel in the game on the Bamboo Dojo court: Halcyra fires her Skyline Lance beam past a stone lantern at Coilemur through a storm of lightning`
  - today: 게임 속 대나무 도장 코트의 1대1: 번개 폭풍 속에서 Halcyra가 석등 옆으로 Coilemur에게 지평선 창 빔을 쏴요
  - new: 게임 속 대나무 도장 아레나의 1대1: 번개 폭풍 속에서 Halcyra가 석등 옆으로 Coilemur에게 지평선 창 빔을 쏴요
- `A 2v2 match in the game on the Toy Box court: Voltkit and Tidefin take on Cindrake and Glacelle round the toy chest, their skills lighting up the play-rug town`
  - today: 게임 속 장난감 상자 코트의 2대2 매치: Voltkit과 Tidefin이 장난감 상자 주변에서 Cindrake, Glacelle과 맞붙고, 스킬이 놀이 매트 마을을 환하게 밝혀요
  - new: 게임 속 장난감 상자 아레나의 2대2 매치: Voltkit과 Tidefin이 장난감 상자 주변에서 Cindrake, Glacelle과 맞붙고, 스킬이 놀이 매트 마을을 환하게 밝혀요
- `A raid on Tidelotl in the game: Tidelotl leaps from the pool in the middle of the court as its cone of water sweeps toward the climbers`
  - today: 게임 속 Tidelotl 레이드: 코트 가운데 웅덩이에서 Tidelotl이 뛰어오르고, 부채꼴 물줄기가 도전자들 쪽으로 휩쓸어요
  - new: 게임 속 Tidelotl 레이드: 아레나 가운데 웅덩이에서 Tidelotl이 뛰어오르고, 부채꼴 물줄기가 도전자들 쪽으로 휩쓸어요
- why: 코트 for the arena (same as G37).

**W9. UNNATURAL** · picture description, Inkpurr

- `A raid on Inkpurr in the game: Inkpurr looms over the climbers as ink hands rise from the red-marked tiles`
  - today: 게임 속 Inkpurr 레이드: Inkpurr가 도전자들 위로 드리우고, 빨간 표시 타일에서 먹물 손이 솟아올라요
  - new: 게임 속 Inkpurr 레이드: Inkpurr가 도전자들을 내려다보고, 빨간 표시 타일에서 먹물 손이 솟아올라요
- why: 드리우다 needs something to cast (a shadow); a boss can't 드리우다 by itself.
