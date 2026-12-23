# Korean: the agreed list

Two native readers read every Korean line apart from each other: the first in
[ko.md](ko.md), the second in `ko-2.md` on `claude/native-read-ko-2`. This is
the one list to apply: each key with today's line and the new one, and why
that line won. The clearer line for a player wins.

Rules used for every choice:

- One name for one thing. A skill has its name from the Skills screen
  everywhere; a boss attack has the raid's name, in the Spire and the story too.
- The game has no helper that picks a particle after a name, so a name or a
  number that changes is followed by a word with a known ending (님, 버튼, 번).
- An Echo is a 복제본; 분신 is Inkpurr's copies and Tidefin's double.
- A line both readers left alone is not here. Taste alone changes nothing.

A key with two "today" lines reads differently on two branches; both become
the new line.

| Part    | Lines to change | Both readers alike | First reader's | Second reader's | Merged | Story set, six languages |
| ------- | --------------- | ------------------ | -------------- | --------------- | ------ | ------------------------ |
| Story   | 95              | 9                  | 20             | 51              | 0      | 15                       |
| Game    | 378             | 104                | 168            | 75              | 22     | 9                        |
| Website | 27              | 11                 | 9              | 5               | 2      | 0                        |
| **All** | **500**         | **124**            | **197**        | **131**         | **24** | **24**                   |

## Part 1: the story

Three lists: part 1 of `ko.md` (35 lines), part 1 of `ko-2.md` (70 lines) and the set
the story-languages session settled from both on `claude/story-languages` (51bf6f42,
`docs/story/read-through/*-words.txt`). The chapter sessions are already putting that set
in, so **the set is what goes in**, and this part follows it. 63 of the lines were word for
word the same when settled here apart from it; the rest are taken from it.

**95 lines change, 3 proposed lines stay. Three lines need the set to change**: the
shield round Prismell's heart is 보호막, not 방패, in `story.goal.pillars.prismatail`,
`story.goal.feat.prismatail` and `story.win.c5-t8`.

"Today" was read on `story-ch1-panels` f690c8d2, `story-chapter-3` 3f7cb5b6, `story-chapter-4` ecb8dec6, `story-chapter-5-comic` 3c752083, `story-chapter-6` f302fad0, `story-chapter-7` 3ef766c7, `story-finale` b038b0c6.

### Goals

**second reader** · "최대 N번만 맞기" asks to be hit N times. The new form matches the sister goals ("… 안 맞기").

- `story.goal.hazardHits.one`
  - today: 필드 함정에 최대 1번만 맞기
  - new: 필드 함정에 1번 넘게 안 맞기
- `story.goal.hazardHits.other`
  - today: 필드 함정에 최대 {n}번만 맞기
  - new: 필드 함정에 {n}번 넘게 안 맞기
- `story.goal.skillHits.one`
  - today: {skill} 최대 1번만 맞기
  - new: {skill}에 1번 넘게 안 맞기
- `story.goal.skillHits.other`
  - today: {skill} 최대 {n}번만 맞기
  - new: {skill}에 {n}번 넘게 안 맞기
- `story.goal.skillHitsRound.one`
  - today: {skill} 최대 1번만 맞고 한 라운드 승리
  - new: {skill}에 1번 넘게 안 맞고 한 라운드 승리
- `story.goal.skillHitsRound.other`
  - today: {skill} 최대 {n}번만 맞고 한 라운드 승리
  - new: {skill}에 {n}번 넘게 안 맞고 한 라운드 승리

**the story set** · The raid's own word is 유도 ("돌진을 기둥으로 25번 유도").

- `story.goal.pillars.grumblecrag`
  - today: 돌진을 기둥에 {n}번 부딪히게 하기
  - new: Cragmuff의 돌진을 기둥으로 {n}번 유도하기

**second reader** · Both dropped 박기 (wrong actor, vulgar slang); 유도 is the raid's word.

- `story.goal.feat.grumblecrag`
  - today: 돌진을 전부 기둥에 박기 (3번 이상)
  - new: Cragmuff의 돌진을 전부 기둥으로 유도하기 (3번 이상)

**second reader** · Without 을 it reads "on Tidelotl Island".

- `story.goal.pillars.tidewyrm`
  - today: Tidelotl 섬에 {n}번 좌초시키기
  - new: Tidelotl을 섬에 {n}번 좌초시키기

**second reader** · 맞는 also means "being hit"; the raid's goals say 정답 룬.

- `story.goal.pillars.somnara`
  - today: 맞는 룬 직접 {n}번 밟기
  - new: 정답 룬을 직접 {n}번 밟기

**second reader** · One name for one mechanic: the raid says 상쇄.

- `story.goal.pillars.storm-twins`
  - today: 내 극성 표식 {n}번 없애기
  - new: 내 극성 표식 {n}번 상쇄하기
- `story.goal.answer.polarity`
  - today: 우리 편 옆에서 극성 {n}번 없애기
  - new: 우리 편 옆에서 극성 {n}번 상쇄하기

**first reader, against the set** · **The set still says 방패.** Both readers name the glow round Prismell's heart 보호막, as the HUD, the how-to and the result screen do (part 2); a 방패 is held in the hand.

- `story.goal.pillars.prismatail`
  - today: 방패를 깨는 빛 {n}번 이어 주기
  - new: 보호막을 깨는 빛 {n}번 이어 주기
- `story.goal.feat.prismatail`
  - today: 8초 안에 방패 깨기 3번
  - new: 8초 안에 보호막 깨기 3번

**the story set** · "빌린 기술" doesn't say who borrowed it; an Echo that borrows a Keeper's move is 대장 everywhere.

- `story.goal.dodgeBorrowed`
  - today: 엘리트의 빌린 기술에 안 맞기
  - new: 대장이 빌려 쓰는 기술에 한 번도 안 맞기

**the story set** · Both read today's line as "catch a bean". The set's line says when and what.

- `story.goal.bumpBack`
  - today: 0.5초 안에 콩 받아 주기
  - new: 박치기를 받으면 0.5초 안에 되받아 주기

**second reader** · Hit by what? The headbutt was missing.

- `story.goal.landsUnder`
  - today: {s}초 안에 맞아 주기
  - new: {s}초 안에 박치기 맞아 주기

**first reader** · "계속 … 초과로 지키기" is form-filling Korean.

- `story.goal.escortAbove.mortar`
  - today: 절구 체력을 계속 {pct}% 초과로 지키기
  - new: 절구 체력을 끝까지 {pct}% 넘게 지키기
- `story.goal.escortAbove.fawnfare`
  - today: 그 아이 체력을 계속 {pct}% 초과로 지키기
  - new: 그 아이 체력을 끝까지 {pct}% 넘게 지키기

### Briefs, rules, results

**second reader** · Both: 복제 is the act, not the thing. The first reader wrote 분신; the set gives 분신 to Inkpurr's copies and 복제본 to Echoes, in chapter 1 too, so each word means one thing.

- `story.brief.waves.one`
  - today: 에코 한 무리: 캐릭터의 복제라 스킬도 전부 써요. 모두 돌려보내요.
  - new: 에코 한 무리: 캐릭터의 복제본이라 스킬도 전부 써요. 모두 돌려보내요.
- `story.brief.waves.other`
  - today: 에코 {n}웨이브: 캐릭터의 복제라 스킬도 전부 써요. 모두 돌려보내요.
  - new: 에코 {n}웨이브: 캐릭터의 복제본이라 스킬도 전부 써요. 모두 돌려보내요.

**first reader** · 반말 order from the interface. On `story-ch1-panels` the same words sit in `story.rule.noUltimate`: change them there too.

- `story.rule.noUltimate.c1`
  - today: 이 스테이지는 궁극기 금지. 쉿, 산을 깨우지 마.
  - new: 이 스테이지는 궁극기 금지. 쉿, 산을 깨우지 마요.

**both readers** · 해요체. "아쉽네요" (first) over "아쉬워요" (second): it is what one says to somebody who lost.

- `story.result.lost`
  - today: 이번엔 아쉽네.
  - new: 이번엔 아쉽네요.

**both readers** · 해요체; both wrote the same line.

- `story.result.lostNote`
  - today: 잃은 건 없어. 언제든 다시 도전해.
  - new: 잃은 건 없어요. 언제든 다시 도전해요.
- `story.result.unavailable`
  - today: 이번엔 별을 저장하지 못했어. 다시 이기면 남길 수 있어.
  - new: 이번엔 별을 저장하지 못했어요. 다시 이기면 남길 수 있어요.

**second reader** · One name for the finale. 최종장 over the first reader's 마지막 장 (S15 is dropped): it is the usual word for a final chapter, and 마지막 장 also means "the last page". `story.ch7.lastNote.next` already says it. In the results line only the name changes; 스토리 and {stage} stay (the second list shows the bare name there).

- `story.result.kickerFinale`
  - today: 스토리 · 마지막 장 · {stage}
  - new: 스토리 · 최종장 · {stage}
- `story.finale.kicker`
  - today: 마지막 장
  - new: 최종장

### Story map

**both readers** · 해요체; both wrote the same lines.

- `storymap.done`
  - today: 챕터 클리어! 놓친 별 주우러 가자.
  - new: 챕터 클리어! 놓친 별 주우러 가요.
- `storymap.comic.line`
  - today: 모든 건 여기서 시작돼. 간식 챙겨.
  - new: 모든 건 여기서 시작돼요. 간식 챙겨요.
- `storymap.comic.next`
  - today: 그다음 이야기. 싸움 없이 읽기만 해.
  - new: 그다음 이야기예요. 싸움 없이 읽기만 해요.

**first reader** · Both dropped 당신. Nearly the same line; "이제 다" is the livelier one.

- `storymap.chest.got`
  - today: 열었어요. 전부 당신 거예요.
  - new: 열었어요. 이제 다 내 거예요!

**first reader** · "다른 데서는? 없어요." joins up; 도 expects a yes.

- `storymap.prize.only`
  - today: 다른 데서도?
  - new: 다른 데서는?

**the story set** · "새 지도" is another, new map. Changed in all six languages (`six-languages.md`).

- `storymap.offline`
  - today: 별을 불러오지 못했어요. 새 지도를 보여 줄게요.
  - new: 별을 불러오지 못했어요. 지금은 별 없이 지도만 보여 줄게요.

**first reader** · Glossary: 1대1.

- `storymap.kind.duel`
  - today: 1:1
  - new: 1대1

### The Keepers' notes, every chapter

**second reader** · The Keepers get their own note back: 되찾다, as chapter 7 says ("키퍼들 음을 되찾아 준다"). 찾다 stays for Fawnfare, who never had one (`story.finale.scaredToSing`), and for the hunt for the wrong note.

- `story.ch2.before.count`
  - today: 지금은 어긋나 있어요. 키퍼 하나가 자기 음을 찾았어요. 여섯이 남았어요.
  - new: 지금은 어긋나 있어요. 키퍼 하나가 자기 음을 되찾았어요. 여섯이 남았어요.
- `story.ch2.noteBack`
  - today: “레”의 키퍼가 자기 음을 찾았어요. 이제 둘. 다섯이 남았어요.
  - new: “레”의 키퍼가 자기 음을 되찾았어요. 이제 둘. 다섯이 남았어요.
- `story.ch3.before.count`
  - today: already the new line on its branch
  - new: 지금은 어긋나 있어요. 키퍼 둘이 자기 음을 되찾았어요. 다섯이 남았어요.
- `story.ch3.noteBack`
  - today: already the new line on its branch
  - new: “미”의 키퍼가 자기 음을 되찾았어요. 이제 셋. 넷이 남았어요.
- `story.ch4.before.count`
  - today: 지금은 어긋나 있어요. 키퍼 셋이 자기 음을 찾았는데도 별로 나아지지 않아요.
  - new: 지금은 어긋나 있어요. 키퍼 셋이 자기 음을 되찾았는데도 별로 나아지지 않아요.
- `story.ch4.noteBack`
  - today: “파”의 키퍼가 자기 음을 찾았어요. 이제 넷. 셋이 남았어요.
  - new: “파”의 키퍼가 자기 음을 되찾았어요. 이제 넷. 셋이 남았어요.
- `story.ch5.before.count`
  - today: 키퍼 넷이 자기 음을 찾았어요.
  - new: 키퍼 넷이 자기 음을 되찾았어요.
- `story.ch5.noteBack`
  - today: “솔”의 키퍼가 자기 음을 찾았어요. 이제 다섯. 둘이 남았어요.
  - new: “솔”의 키퍼가 자기 음을 되찾았어요. 이제 다섯. 둘이 남았어요.
- `story.ch6.before.count`
  - today: already the new line on its branch
  - new: 키퍼 다섯이 자기 음을 되찾았어요.
- `story.ch6.noteBack`
  - today: already the new line on its branch
  - new: “라”의 키퍼가 자기 음을 되찾았어요. 이제 여섯. 하나가 남았어요.
- `story.ch7.previously.count`
  - today: 키퍼 여섯이 자기 음을 찾았어요.
  - new: 키퍼 여섯이 자기 음을 되찾았어요.
- `story.ch7.noteBack`
  - today: “시”의 키퍼가 자기 음을 찾았어요. 이제 일곱. 모두 찾았어요.
  - new: “시”의 키퍼가 자기 음을 되찾았어요. 이제 일곱. 모두 되찾았어요.
- `story.finale.previously.count`
  - today: 키퍼 일곱이 모두 자기 음을 찾았어요.
  - new: 키퍼 일곱이 모두 자기 음을 되찾았어요.

**second reader** · The same, and "어긋나 있어요" for a state, as in chapters 2 to 4.

- `story.ch1.noteBack`
  - today: 울림은 아직 어긋나요. 그래도 “도”의 키퍼는 음을 찾았어요. 이제 여섯 남았어요.
  - new: 울림은 아직 어긋나 있어요. 그래도 “도”의 키퍼가 음을 되찾았어요. 남은 건 여섯.

### Chapter 1

**first reader** · "소리친 메아리" makes the echo the one who shouted.

- `story.ch1.shh.anEcho`
  - today: 아, 에코구나. 대련이 뜨거우면 하나 남아. 협곡에서 소리친 메아리처럼.
  - new: 아, 에코구나. 대련이 뜨거우면 하나 남아. 협곡에 울리는 메아리처럼.

**first reader** · "그쪽" points at nothing here and often means "you" in this story.

- `story.ch1.goodbye.sprout`
  - today: 저도 남을게요. 새싹이 아직도 그쪽만 가리켜요. 별일 아니겠죠.
  - new: 저도 남을게요. 새싹이 아직도 같은 쪽만 가리켜요. 별일 아니겠죠.

**first reader** · Chapter 2's own title.

- `story.ch1.oneNight.next`
  - today: 2장 · 썰물 · 곧 공개
  - new: 2장 · 물이 빠지면 · 곧 공개

**the story set** · Two causatives in one clause; the raid's word 유도.

- `story.win.c1-t8`
  - today: Cragmuff가 기둥을 들이받게 해서 지치게 해요. 싸움을 멈추면 그 원 안으로 들어가요.
  - today: Cragmuff가 기둥에 들이받게 해서 지치게 해요. 싸움을 멈추면 그 원 안으로 들어가요.
  - new: 돌진을 기둥으로 유도해 지치게 해요. Cragmuff가 싸움을 멈추면 그 원 안으로 들어가요.

### Chapter 2

**second reader** · Both: nobody greets with "좋은 오후예요". "안녕하세요" over "어서 와요": the speaker is adrift, not at a door.

- `story.ch2.opening.holdOn`
  - today: 좋은 오후예요. 뭐라도 꽉 잡는 게 좋을 거예요.
  - new: 안녕하세요. 뭐라도 꽉 잡는 게 좋을 거예요.

**second reader** · -주마 is the speaker's own promise, so the waves can't be its subject. The first reader missed it.

- `story.ch2.idol.myWaves`
  - today: 안 가겠다고? 그럼 짐의 파도가 배웅해 주마!
  - new: 안 가겠다고? 그럼 짐의 파도로 배웅해 주마!

**first reader** · English thanks the player: "You're a treasure."

- `story.ch2.pearls.allOfThem`
  - today: 하나도 빠짐없이 다 있네요! 진짜 보물은 여기 있었네요. 차 마시고 가요, 꼭.
  - new: 하나도 빠짐없이 다 있네요! 진짜 보물은 그쪽이에요. 차 마시고 가요, 꼭.

**first reader** · "하나도 안 멋져요" loses the ice fox's pun and sounds unkind.

- `story.ch2.ice.alone`
  - today: 그래서 다들 떠났어요. 이제 Tidelotl 혼자예요. 하나도 안 멋져요.
  - new: 그래서 다들 떠났어요. 이제 Tidelotl 혼자예요. 그건 너무 춥잖아요.

**second reader** · Says how to strand it, and whose bubbles.

- `story.win.c2-t8`
  - today: Tidelotl을 섬에 좌초시켜요. 그다음 친구들의 거품과 왕의 거품을 터뜨려요.
  - new: Tidelotl을 섬으로 유인해 좌초시켜요. 그다음 친구들과 왕이 갇힌 거품을 터뜨려요.

**second reader** · Particle and word order.

- `story.line.c2TidefinHoldStill`
  - today: Tidefin: 계속 공격 연타해요! 지금 가요!
  - new: Tidefin: 공격을 계속 연타해요! 지금 가요!
- `story.line.c2GlacelleHoldStill`
  - today: Glacelle: 계속 공격 연타해요. 저한테 맡겨요.
  - new: Glacelle: 공격을 계속 연타해요. 저한테 맡겨요.

### Chapter 3

**first reader** · In reported speech 자기 is the speaker: "find us, the copies".

- `story.ch3.row.game`
  - today: already the new line on its branch
  - new: 분신들이 놀재요. 모두 얼굴을 바꿔 놓을 테니, 각자 자기를 찾아보래요.

**second reader** · "With all my eyes" word for word; the new line is a Korean idiom and keeps the joke.

- `story.ch3.gate.proud`
  - today: already the new line on its branch
  - new: 봤어요. 눈이란 눈은 다 뜨고요.

**first reader** · "그쪽보다 저쪽이" is two pointing words in a row.

- `story.ch3.workshop.goodSide`
  - today: already the new line on its branch
  - new: 너무하네요. 본인보다 그림자가 더 잘 나왔어요.

**second reader** · The page counts 랜턴 one line earlier.

- `story.ch3.note.oneShadow`
  - today: already the new line on its branch
  - new: 랜턴이 모두 켜졌어요. 그림자는 누구나 딱 하나씩.

**second reader** · 멈추고 alone reads "stand still"; `story.line.c3StopHitting` says 그만 때려요.

- `story.win.c3-t8`
  - today: already the new line on its branch
  - new: 그림자 있는 쪽을 때려요. 랜턴이 다 꺼지면 그만 때리고, 빛을 비추며 곁을 지켜요.

### Chapter 4

**second reader** · 다리 is a bridge and a leg: "sitting on our legs".

- `story.ch4.roof.onTheBridge`
  - today: 게다가 우리 다리 위에 떡하니 앉았네요. 그러니 뚫고 가요.
  - new: 게다가 하필 우리가 건널 다리에 앉았네요. 그러니 뚫고 가요.

**second reader** · Mystowl knows what YOU will do.

- `story.why.c4-t6`
  - today: Mystowl은 뭘 할지 다 알아요. 그러니 다른 걸 해요.
  - new: Mystowl은 내가 뭘 할지 다 알아요. 그러니 다른 걸 해요.

### Chapter 5

**both readers** · Lumoth speaks 해요체; same line.

- `story.line.c5Sharing`
  - today: Lumoth: 나누면 사랑이지!
  - new: Lumoth: 나누면 사랑이죠!

**second reader** · Halcyra speaks 해요체.

- `story.line.c5LanesCut`
  - today: Halcyra: 빛줄기? 잘랐어. 고맙단 말은 됐어.
  - new: Halcyra: 빛줄기요? 잘랐어요. 인사는 됐어요.

**both readers** · Same line.

- `story.line.c5Again`
  - today: Halcyra: 빗나갔네. 조준하고, 숨 쉬고, 다시.
  - new: Halcyra: 빗나갔네요. 조준하고, 숨 쉬고, 다시.

**first reader** · Both: 해요체.

- `story.line.c5Dims`
  - today: Prismell의 빛이 잦아든다.
  - new: Prismell의 빛이 잦아들어요.

### Chapters 6 and 7

**both readers** · Same line.

- `story.ch6.ring.title`
  - today: already the new line on its branch
  - new: 9초

**first reader** · No subject: it read as being about Cindrake, who did say it.

- `story.ch6.landing.neverSaid`
  - today: already the new line on its branch
  - new: 그쪽은 끄겠다는 말, 한 번도 안 했죠. 다 듣고 있었어요.

**second reader** · English gives Rinse no "ma'am"; 아주머니 can sound rude, and nobody else says it.

- `story.ch7.opening.onYourNose`
  - today: 아주머니 코에 양말이 붙었어요.
  - new: 코에 양말이 붙었어요.

**first reader** · It is the Plaza's fountain of chapters 4 and 5.

- `story.ch7.tram.gettingWorse`
  - today: 집 앞 분수가 자꾸 박자를 놓쳐. 점점 심해지고 있어.
  - new: 광장 분수가 자꾸 박자를 놓쳐. 점점 심해지고 있어.

### Finale

**second reader** · Terradon to Wombolder: -구나, -단다, as in chapter 1.

- `story.finale.likeThisSpot`
  - today: 이 자리가 좋네. 따뜻하고, 웅웅 울리는 게 자장가 같거든.
  - new: 이 자리가 좋구나. 따뜻하고, 웅웅 울리는 게 자장가 같단다.

**first reader** · "눈에 흙이 들어가다" is a set phrase for being dead and buried. **The most important line of this part.**

- `story.finale.dirtInMyEye`
  - today: 눈에 흙이 들어갔어.
  - new: 눈에 먼지가 들어갔어.

**second reader** · 나도다 is missing its verb. Goes right after the line above.

- `story.finale.soHaveI`
  - today: …흥. 나도다.
  - new: …흥. 나도 들어갔다.

**the story set** · 잡아요 reads "grab it"; the player stands under the falling lantern.

- `story.line.finaleNoteMi`
  - today: 그림자 있는 등불을 잡아요.
  - new: 그림자 있는 등불 밑에 서요.

**first reader** · "가만히 있어도 돼" gives permission; English is a cheeky request.

- `story.line.finaleHoldStill`
  - today: Wombolder: 가만히 있어도 돼. 그게 예의야.
  - new: Wombolder: 가만히 좀 있어 주면 안 돼? 그게 예의야.

### Taken from the set, though the first reader had left them

**second reader** · An Echo is a 복제본, a 분신 is Inkpurr's: one word for one thing, chapter 1 included (next).

- `story.ch4.edge.echoesToo`
  - today: 게다가 에코들이 쫓고 있어요. 옛 대련이 남긴 분신들이요.
  - new: 게다가 에코들이 쫓고 있어요. 옛 대련이 남긴 복제본들이요.
- `story.ch5.dojo.echoes`
  - today: 에코다! 예전 대련이 남긴 분신이에요. 빛나는 건 다 좋아해요.
  - new: 에코다! 예전 대련이 남긴 복제본이에요. 빛나는 건 다 좋아해요.
- `story.ch6.canyon.twoEchoes`
  - today: already the new line on its branch
  - new: 게다가 에코 둘이 거기서 놀고 있어요. 대련하고 나면 남는 복제본 있잖아요.
- `story.ch7.roof.wakesEchoes`
  - today: 전기가 밀려와요! 에코가 깨어나요. 대련하고 나면 남는 분신들이요.
  - new: 전기가 밀려와요! 에코가 깨어나요. 대련하고 나면 남는 복제본들이요.

**the story set** · The same word where chapter 1 introduces Echoes.

- `story.ch1.shh.onlyACopy`
  - today: 그냥 분신이야. 얼굴도 싸우는 것도 나랑 똑같은데, 내가 아니야.
  - new: 그냥 복제본이야. 얼굴도 싸우는 것도 나랑 똑같은데, 내가 아니야.
- `story.why.c1-t2`
  - today: 에코는 보라색 분신이에요. 조용히 싸워요. 천장이 무너져요!
  - new: 에코는 보라색 복제본이에요. 조용히 싸워요. 천장이 무너져요!

**second reader** · Madame Sunny keeps 해요체 throughout.

- `story.ch5.mirrors.hush`
  - today: 쉿, 꽃잎아. 그 얘기는 안 하는 거예요.
  - new: 쉿, 우리 꽃잎. 그 얘기는 안 하는 거예요.
- `story.ch5.mirrors.nobodyAsked`
  - today: …아무도 Prismell한테 안 물어봤거든요, 꽃잎아.
  - new: …아무도 Prismell한테 안 물어봤거든요, 우리 꽃잎.

**second reader** · Lumoth keeps 해요체 throughout.

- `story.line.c5NotLooking`
  - today: Lumoth: 안 본다. 안 본다. 버틴다.
  - new: Lumoth: 안 봐요. 안 봐요. 버텨요.

**the story set** · A boss attack keeps the raid's name (`raid.attack.falling-stars`).

- `story.name.c4-t5`
  - today: 떨어지는 별
  - new: 별똥별

**the story set** · From the story session, not from either reader. Read here as a native: all six are right.

- `story.goal.roundFromBelow`
  - today: 체력 {pct}% 미만에서 한 라운드 승리
  - new: 체력 {pct}% 미만까지 떨어지고도 라운드 승리
- `story.goal.roundElements`
  - today: 서로 다른 속성 {n}개로 라운드 승리
  - new: 서로 다른 속성으로 {n}라운드 승리
- `story.goal.feat.gloomshade`
  - today: 아무도 분신 안 치기
  - new: 내 손으로 분신 안 치기
- `story.stage.encore`
  - today: {stage} · Encore
  - new: {stage} · 앙코르
- `story.ch1.planA.ourNote`
  - today: 일곱 고장에 음도 일곱. 여기는 그 첫 음, “도”를 맡았지.
  - new: 일곱 고장에 음도 일곱, 키퍼도 일곱. 여기는 그 첫 음, “도”를 맡았지.
- `story.ch1.shh.underground`
  - today: 그럼 플랜~A는 땅 밑으로. 내가 팔 테니까 따라와. 궁극기는 금지!
  - new: 그럼 플랜 A는 땅 밑으로. 내가 팔 테니까 따라와. 궁극기는 금지, 시끄러워!

### Kept as today

- `story.win.c5-t8` (set: 보호막 → 방패). **Ask the story session to leave it.** Both readers settled 보호막 for the glow round Prismell's heart in the raid (part 2), and the two goals above change to match.
- `story.name.c5-t5` (second: 프리즘 창 → 프리즘 빛줄기). A boss attack keeps the raid's name in the story (`raid.attack.prism-lance`); the set now says so too.
- `story.ch7.lastNote.next` (first: 최종장 → 마지막 장). 최종장 won (see the results above).

## Part 2: the game

Compared: part 2 of `ko.md` (86 findings, 319 lines) and part 2 of `ko-2.md` at
f40339a8 (233 lines). "Today" is main at 636c1d02.

**378 lines change, 1 proposed line stays.** 104 of them both readers wrote word for
word the same. The `storymap.*` lines are in part 1.

### The raid and the Spire

**merged** · "부활하려고" means reviving oneself (both). Same words as the Spire's "Reads you" lines; the second reader's "보스가 팀원을 살리려고 …" can be read as the boss saving a teammate. 프리즘 창 in full and 아레나 come from the first reader.

- `raid.chapter.ascendant.grumblecrag.2.detail`
  - today: 내려치기가 도중에 연사나 분화로 바뀔 수 있어요. 새 경고는 전부 표시되니, 지금 그려진 걸 보고 반응해요. 부활하려고 숙인 사람을 노려요. 연사는 분화로 이어져요.
  - new: 내려치기가 도중에 연사나 분화로 바뀔 수 있어요. 새 경고는 전부 표시되니, 지금 그려진 걸 보고 반응해요. 팀원을 살리려고 무릎 꿇은 사람을 노려요. 연사는 분화로 이어져요.
- `raid.chapter.ascendant.tidewyrm.2.detail`
  - today: 잠수 물결이 가라앉아 간헐천 라인으로 바뀔 수 있어요. 새 경고는 전부 표시되니, 지금 그려진 걸 보고 반응해요. 파도 벽이 지나가면 발밑에서 간헐천이 솟아요. 부활하려고 숙인 사람을 노려요.
  - new: 잠수 물결이 가라앉아 간헐천 라인으로 바뀔 수 있어요. 새 경고는 전부 표시되니, 지금 그려진 걸 보고 반응해요. 파도 벽이 지나가면 발밑에서 간헐천이 솟아요. 팀원을 살리려고 무릎 꿇은 사람을 노려요.
- `raid.chapter.ascendant.gloomshade.2.detail`
  - today: 밤의 장막이 내리면 모든 몸이 덮치고, 꺼진 랜턴의 어둠이 그 빛에 있던 사람에게 돌진해요. 팀원이 가까우면 덮치기에서 그림자 손이 나올 수도 있어요. 어느 원 밖이든 닿는 거리에 밝은 타일이 꼭 있어요. 부활하려고 숙인 사람을 노려요.
  - new: 밤의 장막이 내리면 모든 몸이 덮치고, 꺼진 랜턴의 어둠이 그 빛에 있던 사람에게 돌진해요. 팀원이 가까우면 덮치기에서 그림자 손이 나올 수도 있어요. 어느 원 밖이든 닿는 거리에 밝은 타일이 꼭 있어요. 팀원을 살리려고 무릎 꿇은 사람을 노려요.
- `raid.chapter.ascendant.somnara.2.detail`
  - today: 코 내려치기가 도중에 별똥별로 바뀔 수 있어요. 새 경고는 전부 표시되니, 지금 그려진 걸 보고 반응해요. 악몽은 잘못 밟은 사람에게 별을 떨어뜨리고, 꿈의 조수가 닿으면 깨어 있는 발판에서 자장가가 울려요. 부활하려고 숙인 사람을 노려요.
  - new: 코 내려치기가 도중에 별똥별로 바뀔 수 있어요. 새 경고는 전부 표시되니, 지금 그려진 걸 보고 반응해요. 악몽은 잘못 밟은 사람에게 별을 떨어뜨리고, 꿈의 조수가 닿으면 깨어 있는 발판에서 자장가가 울려요. 팀원을 살리려고 무릎 꿇은 사람을 노려요.
- `raid.chapter.ascendant.prismatail.2.detail`
  - today: 프리즘 창이 도중에 후광 압착으로 휠 수 있어요. 새 경고는 전부 표시되니, 지금 그려진 걸 보고 반응해요. 일식이 닿으면 옛 빛 속에 있던 사람에게 창이 날아가요. 후광이 조이는 동안에도 창이 올 수 있어요. 부활하려고 숙인 사람을 노려요.
  - new: 프리즘 창이 도중에 후광 압착으로 휠 수 있어요. 새 경고는 전부 표시되니, 지금 그려진 걸 보고 반응해요. 일식이 닿으면 옛 빛 속에 있던 사람에게 프리즘 창이 날아가요. 후광이 조이는 동안에도 프리즘 창이 올 수 있어요. 팀원을 살리려고 무릎 꿇은 사람을 노려요.
- `raid.chapter.ascendant.emberwing.2.detail`
  - today: 급강하가 도중에 불끄기 돌풍으로 바뀔 수 있어요. 새 경고는 전부 표시되니, 지금 그려진 걸 보고 반응해요. 심지에 불을 붙이면 Lumiwick이 새 불꽃 하나에 바람을 불어요. 불지기는 버텨요. 버틴 불지기에겐 불씨가 떨어져요. 부활하려고 숙인 사람을 노려요.
  - new: 급강하가 도중에 불끄기 돌풍으로 바뀔 수 있어요. 새 경고는 전부 표시되니, 지금 그려진 걸 보고 반응해요. 심지에 불을 붙이면 Lumiwick이 새 불꽃 하나에 바람을 불어요. 불지기는 버텨요. 버틴 불지기에겐 불씨가 떨어져요. 팀원을 살리려고 무릎 꿇은 사람을 노려요.
- `raid.chapter.ascendant.storm-twins.2.detail`
  - today: 합선으로 링크가 과충전돼 점프로 못 넘는 굵은 광선이 돼요. 다 같이 올라가 충격을 나누지 않으면 코트 전체에 방전돼요. 나눈 자리는 정전기가 되니 내려와요. 2명이 서 있으면 미러 차지 중에도 공격이 계속되고, 3명이면 쌍둥이가 연쇄와 박수를 둘 다 써요. 쌍둥이 돌격이 도중에 링크 빔으로 바뀌기도 해요. 새 경고는 전부 표시돼요. 부활하려고 숙인 사람을 노려요.
  - new: 합선으로 링크가 과충전돼 점프로 못 넘는 굵은 광선이 돼요. 다 같이 올라가 충격을 나누지 않으면 아레나 전체에 방전돼요. 나눈 자리는 정전기가 되니 내려와요. 2명이 서 있으면 미러 차지 중에도 공격이 계속되고, 3명이면 쌍둥이가 연쇄와 박수를 둘 다 써요. 쌍둥이 돌격이 도중에 링크 빔으로 바뀌기도 해요. 새 경고는 전부 표시돼요. 팀원을 살리려고 무릎 꿇은 사람을 노려요.

**second reader** · Names the one who reads you.

- `raid.chapter.ascendant.grumblecrag.1.detail`
  - today: 움직임을 읽혀요. 늘 피하던 곳에 분화가 오고, 멈춰서 공격하면 발 구르기가 날아와요. 눈사태 돌진은 레인을 따라 바닥을 가르니, 분화할 때까지 빛나는 선은 밟지 마요.
  - new: 보스가 내 움직임을 읽어요. 늘 피하던 곳에 분화가 오고, 멈춰서 공격하면 발 구르기가 날아와요. 눈사태 돌진은 레인을 따라 바닥을 가르니, 분화할 때까지 빛나는 선은 밟지 마요.

**second reader** · 유도 is the raid's own word, and it goes in every line that said 박기 (the first reader's 부딪히게 하기 is dropped from the two how-to lines too).

- `raid.reward.rockslide-flex.goal`
  - today: 업적: 한 번의 도전에서 돌진을 전부 기둥에 박기 (3번 이상)
  - new: 업적: 한 번의 도전에서 돌진을 전부 기둥으로 유도하기 (3번 이상)
- `raid.how.grumblecrag.1`
  - today: 기둥에 박게 하기
  - new: 기둥으로 유도하기
- `raid.how.grumblecrag.3.action.team`
  - today: 쓰러진 팀원 옆에 서서 부활시켜요. 갑옷이 돌아오면 다시 기둥에 박게 해요.
  - new: 쓰러진 팀원 옆에 서서 부활시켜요. 갑옷이 돌아오면 다시 기둥으로 유도해요.

**first reader** · "기둥에 깨진 갑옷이 … 열려 있어요" needs a second read.

- `raid.trait.fractured.text`
  - today: 낙석이 늘어요. 기둥이 갑옷을 더 오래 깨요.
  - new: 낙석이 늘어요. 기둥에 부딪히면 갑옷이 더 오래 깨져 있어요.

**second reader** · 밤 (chestnut) also means night: "밤이 떨어진 자리" reads "where night fell".

- `raid.perk.emberwing.pyranda`
  - today: 떨어진 화로를 켜요.
  - new: 착탄한 자리의 화로를 켜요.

**second reader** · Pangrove's own page says 혀로 달라붙고.

- `raid.perk.tidewyrm.pangrove`
  - today: 좌초한 Tidelotl을 물면 그로기가 더 쌓여요.
  - new: 좌초한 Tidelotl에게 혀로 달라붙으면 그로기가 더 쌓여요.

**first reader** · 천창 and 프리즘 창 in full: 창 alone is a window or a lance, and both are in these lines.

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

**first reader** · Both use the raid's names (잠수, 랜턴, 발판, 꿈의 조수, 섬광, 불끄기 돌풍, 미러 차지, 합선). The first reader's also says 링 as the raid does (자장가 링, 불꽃 링) and turns the ending "새 공격, 콤보, 더 적은 빈틈", a list translated word for word, into a sentence. Zones 2 to 7 here; zone 1 is among the first reader's own lines.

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

**second reader** · The attack is 땅 내려치기.

- `spire.zone.1.bossReads`
  - today: 분출은 평소 피하던 곳에 떨어지고, 가만히 서서 공격하면 짓밟기가 와요. 내려찍기가 중간에 다른 공격으로 바뀔 수도 있고 (전부 표시돼요), 부활하려고 무릎 꿇은 사람을 노려요.
  - new: 분화는 평소 피하던 곳에 떨어지고, 가만히 서서 공격하면 발 구르기가 와요. 땅 내려치기가 중간에 다른 공격으로 바뀔 수도 있고 (전부 표시돼요), 팀원을 살리려고 무릎 꿇은 사람을 노려요.

**first reader** · The raid's name is 추격 분화.

- `spire.mechanic.eruption.borrowed`
  - today: Cragmuff의 분출
  - new: Cragmuff의 추격 분화

**first reader** · No particle helper: 님 after a name takes 을 and 이.

- `raid.cue.eruption`
  - today: 분출이 {name}를 쫓아요, 자리 비켜 줘요!
  - new: 분화가 {name} 님을 쫓아요, 자리를 비켜 줘요!
- `raid.cue.ripple`
  - today: 물결이 {name}를 따라가요. 섬 근처 자리를 비켜 줘요.
  - new: 물결이 {name} 님을 따라가요. 섬 근처 자리를 비켜 줘요.
- `raid.cue.prison`
  - today: 거품이 {name}를 감싸요!
  - new: 거품이 {name} 님을 감싸요!

**second reader** · The raid calls the path 레인.

- `raid.cue.avalanche`
  - today: 눈사태! 경로를 비워요, 용암으로 갈라져요!
  - new: 눈사태! 레인을 비워요, 마그마로 갈라져요!
- `raid.cue.fissure`
  - today: 경로가 분출해요! 용암 줄 밟지 마요!
  - new: 레인이 분화해요! 마그마 선은 밟지 마요!

**second reader** · 분신 is Inkpurr's; an Echo is a 복제본, as in the story.

- `spire.how.wavesText`
  - today: 캐릭터의 그림자 복제로, 스킬도 전부 그대로예요. 모든 웨이브를 물리치면 계단이 열려요.
  - new: 캐릭터의 그림자 복제본으로, 스킬도 전부 그대로예요. 모든 웨이브를 물리치면 계단이 열려요.
- `spire.brief.lead`
  - today: 에코는 캐릭터의 그림자 복제로, 스킬도 전부 그대로예요. 매치처럼 준비 동작을 읽고, 모든 웨이브를 물리쳐 계단을 열어요.
  - new: 에코는 캐릭터의 그림자 복제본으로, 스킬도 전부 그대로예요. 매치처럼 준비 동작을 읽고, 모든 웨이브를 물리쳐 계단을 열어요.

**merged** · The rest of the raid says 룬을 부르다, so not 알리다; the second reader's word order and ending.

- `server.raid.rune`
  - today: 룬은 깨어 있는 드리머만 부를 수 있어요. 부를 때 잠깐씩 쉬어 주세요.
  - new: 룬은 깨어 있는 꿈꾸는 자만 불러 줄 수 있어요. 한 번 부른 뒤엔 잠깐 쉬어 주세요.

**merged** · The second reader was right that 무릎을 꿇다 lacked its particles. Turned round, it needs none after the boss's name.

- `spire.cue.bossCleared`
  - today: {boss} 무릎 꿇었어요! {floor}층 클리어.
  - new: 무릎 꿇은 {boss}! {floor}층 클리어.

### Skills, looks and titles

**second reader** · A skill hits: 들어가다, as Wombolder's combo already says.

- `skills.combo.terradon.text`
  - today: 여진이 적을 흔들어요. 등껍질 튕기기는 흔들린 적에게 30% 더 세게 맞고 0.8초 기절시켜요.
  - new: 여진이 적을 흔들어요. 등껍질 튕기기는 흔들린 적에게 30% 더 세게 들어가고 0.8초 기절시켜요.
- `skills.combo.glacelle.text`
  - today: 블랙 아이스가 적을 오싹하게 해요. 서리꽃은 오싹한 대상에게 30% 더 세게 맞고 더 오래 얼려요.
  - new: 블랙 아이스가 적을 오싹하게 해요. 서리꽃은 오싹한 대상에게 30% 더 세게 들어가고 더 오래 얼려요.

**merged** · The slot is 등장 in the wardrobe, on the Journey and in the results; the finale is 피날레, as 30 Shop and raid names already say. 등장 연출 stays in the raid rewards' own names.

- `fighters.slot.none.entrance`
  - today: 입장 없음
  - new: 등장 없음
- `fighters.slot.more.entrance`
  - today: 입장 {n}개 더
  - new: 등장 {n}개 더
- `fighters.slot.victory`
  - today: 승리
  - new: 피날레
- `fighters.slot.none.victory`
  - today: 승리 연출 없음
  - new: 피날레 없음
- `fighters.slot.more.victory`
  - today: 승리 연출 {n}개 더
  - new: 피날레 {n}개 더
- `results.slot.victory`
  - today: 승리 포즈
  - new: 피날레
- `results.slot.entrance`
  - today: 등장 효과
  - new: 등장
- `raid.rewards.soon`
  - today: 보스마다 전용 칭호, 스킨, 오라, 등장 효과, 프로필 테두리, 승리 포즈가 있어요.
  - new: 보스마다 전용 칭호, 스킨, 오라, 등장 연출, 프레임, 피날레가 있어요.

**second reader** · Both replaced 첨탑 with Spire and dropped 흔들이 and 끄기. 파괴자 was fine and stays.

- `shop.title.earthshaker-of-the-spire`
  - today: 첨탑의 대지 흔들이
  - new: Spire의 대지를 흔드는 자
- `shop.title.lanternbane-of-the-spire`
  - today: 첨탑의 등불 끄기
  - new: Spire의 랜턴 천적
- `shop.title.dreambreaker-of-the-spire`
  - today: 첨탑의 꿈 파괴자
  - new: Spire의 꿈 파괴자
- `shop.title.sunbreaker-of-the-spire`
  - today: 첨탑의 태양 파괴자
  - new: Spire의 태양 파괴자
- `shop.title.flamebreaker-of-the-spire`
  - today: 첨탑의 불꽃 파괴자
  - new: Spire의 불꽃 파괴자
- `shop.title.stormbreaker-of-the-spire`
  - today: 첨탑의 폭풍 파괴자
  - new: Spire의 폭풍 파괴자
- `shop.title.echo-breaker`
  - today: 메아리 파괴자
  - new: 에코 파괴자

**first reader** · 조수 is the tide and also an assistant: "one who calls an assistant".

- `shop.title.tidecaller-of-the-spire`
  - today: 첨탑의 조수 부름이
  - new: Spire의 밀물을 부르는 자

**merged** · Shorter, in the card's own style (a noun phrase, no 해요체), and not "자기 몸".

- `shop.collection.goldmend.skinText`
  - today: 금 테를 두른 하얀 도자기, 오히려 더 예뻐짐: 자기 소품은 도자기와 금으로 새로, 각성 II에 자기 몸 일부가 천사처럼, III에 금빛이 반짝
  - new: 금 테를 두르고 오히려 더 예뻐진 하얀 도자기: 소품까지 도자기와 금으로 새로, 각성 II엔 몸 일부가 천사처럼, III엔 금빛이 반짝

**first reader** · The sunflower turns to the sun; "늘 나를" is warmer than "나만".

- `shop.pet.pet-sproutling-sunflower.text`
  - today: 태양처럼 너를 향해 고개를 돌려요.
  - new: 해를 보듯 늘 나를 바라봐요.

### Every other screen

**first reader** · Glossary: 매치.

- `players.cup.when`
  - today: 금–일, 태평양 시간 저녁 6–9시(Golden Hour): 플레이어와의 모든 대전이 점수가 돼요.
  - new: 금–일, 태평양 시간 저녁 6–9시(골든 아워): 플레이어와의 모든 매치가 점수가 돼요.

**second reader** · Smaller change, same meaning.

- `misc.rank.labelShield`
  - today: 내 랭크: {rank}. 방패 준비됨
  - new: 내 랭크: {rank}. 보호막 준비됨
- `progress.journey.seasonNote`
  - today: 계정에서 얻은 XP는 모두 이번 시즌도 올려 줘요. 보상은 자동으로 들어오고, 얻은 코스튬은 계속 내 거예요. 돌아온 테마에서 겹친 코스튬은 100코인으로 바뀌어요.
  - new: 계정에서 얻은 XP는 모두 이번 시즌도 올려 줘요. 보상은 자동으로 들어오고, 얻은 꾸미기 아이템은 계속 내 거예요. 돌아온 테마에서 겹친 아이템은 100코인으로 바뀌어요.
- `server.db.petWake`
  - today: 먼저 이 펫을 깨워 주세요 (무료 날이나 플랜)
  - new: 먼저 이 펫을 깨워 주세요 (무료 1일 또는 플랜)

**second reader** · 코인 {n}개 in a sentence, as elsewhere.

- `misc.rank.newTierCoins`
  - today: 새 티어: {tier}! 칭호, {coins} 코인, 방패를 받았어요.
  - new: 새 티어: {tier}! 칭호, 코인 {coins}개, 보호막을 받았어요.

**second reader** · Keeps "this": the free day is each pet's own.

- `server.db.petFreeDay`
  - today: 이 무료 날은 이미 썼어요
  - new: 이 펫의 무료 1일은 이미 썼어요

**first reader** · 버전 after the number: 1.1이 but 1.2가.

- `misc.app.outText`
  - today: TussleTails {version}이 App Store에 나왔어요. 최신 파이터, 스킬, 수정 사항이 담겼어요. 코인과 진행 상황은 그대로예요.
  - new: TussleTails {version} 버전이 App Store에 나왔어요. 최신 캐릭터, 스킬, 수정 사항이 담겼어요. 코인과 진행 상황은 그대로예요.

**first reader** · 님 after a name has its space, as in most of the game.

- `hub.honor`
  - today: 👏 {from}님이 GG: 명예 +1 ({n})
  - new: 👏 {from} 님이 GG: 칭찬 +1 ({n})
- `hub.honor.next`
  - today: 👏 {from}님이 GG: 명예 +1 ({n}) · {left}개 더 모으면 코인 {coins}개
  - new: 👏 {from} 님이 GG: 칭찬 +1 ({n}) · {left}개 더 모으면 코인 {coins}개

**first reader** · No particle after a name, a key or a code that changes.

- `hub.pick.trickAria`
  - today: {name}: {skill}가 여기서 활약해요
  - new: {name}: 여기서 통하는 스킬 {skill}
- `welcome.controls.bound`
  - today: 이제 {key} 키는 {action}이에요.
  - new: {action}: 이제 {key} 키예요.
- `welcome.report.intro.room`
  - today: 무슨 일이 있었는지 운영진에게 알려 주세요. 현재 화면과 방 코드 {room}은 자동으로 함께 보내져요.
  - new: 무슨 일이 있었는지 운영진에게 알려 주세요. 현재 화면과 방 코드({room})는 자동으로 함께 보내져요.

**first reader** · Shorter, and sounds like a message to a friend.

- `misc.share.won`
  - today: TussleTails에서 {versus} 상대로 {mine}–{best}로 이겼어요. 나 이길 수 있을 것 같아?
  - new: TussleTails에서 {versus} 상대로 {mine}–{best} 승리! 저 이길 자신 있어요?

**merged** · The same, without the "(으)로" a friend would see.

- `misc.share.wonWith`
  - today: TussleTails에서 {fighter}로 {versus} 상대로 {mine}–{best}로 이겼어요. 나 이길 수 있을 것 같아?
  - new: TussleTails에서 {fighter} 골라 {versus} 상대로 {mine}–{best} 승리! 저 이길 자신 있어요?

**second reader** · What one says for a rematch.

- `misc.share.lost`
  - today: TussleTails에서 {versus} 상대로 아깝게 졌어요({mine}–{best}). 재대결 가자!
  - new: TussleTails에서 {versus} 상대로 아깝게 졌어요({mine}–{best}). 재대결해요!

**second reader** · "Here we go!"

- `match.watch.go`
  - today: 시작합니다.
  - new: 자, 시작해요!

**merged** · 쉬움, 보통 and 어려움 all take 으로: no brackets needed.

- `match.coach.tryLevel`
  - today: {level}로 도전
  - new: {level}으로 도전

**merged** · The second reader's 선물 나눠 줘서; "+{coins} 코인" stays, as in the toasts beside it.

- `plaza.toast.thanks`
  - today: 나눔 고마워요! +{coins} 코인
  - new: 선물 나눠 줘서 고마워요! +{coins} 코인

**merged** · The button says 시작; quotes, as in the other lines that name it.

- `quips.common.letsGo`
  - today: 가요! 아, PLAY는 먼저 눌러 주세요.
  - new: 가요! 아, “시작”은 먼저 눌러 주세요.

### Lines that change in all six languages

**six languages** · The Korean line of `six-languages.md` on `claude/story-languages` (51bf6f42), where the English changes too. Read here as a native; the reasons are there.

- `progress.journey.arcade.crown-chase.text`
  - today: 움직이는 언덕을 쫓아가세요. 아무도 없이 18초 버티거나, 상대편을 쓰러뜨리면 돼요.
  - new: 움직이는 금색 원을 쫓아가세요. 상대의 방해 없이 18초 동안 차지하거나, 상대편을 쓰러뜨리면 돼요.
- `match.arena.shifting-ruins.tip`
  - today: 가운데 장난감 상자는 7초 올라와 있다가 5초 가라앉아요. 먼저 흔들리니 엄폐물이 생겼다 사라져요.
  - new: 가운데 장난감 상자는 7초 올라와 있다가 5초 가라앉아요. 흔들리면 곧 다시 올라온다는 신호예요.
- `raid.how.prismatail.3.action`
  - today: 심장 열림이 뜨자마자 가장 센 스킬을 써요.
  - new: 심장 노출이 뜨자마자 가장 센 스킬을 써요.
- `raid.reward.feather-fall.goal`
  - today: 업적: 이륙 20초 안에 Lumiwick 떨어뜨리기 3번
  - new: 업적: 한 번의 도전에서 이륙 20초 안에 Lumiwick 3번 떨어뜨리기
- `raid.reward.rainbow-fan.goal`
  - today: 업적: 8초 안에 방패 깨기 3번
  - new: 업적: 한 번의 도전에서 빛이 켜지고 8초 안에 보호막 3번 깨기
- `shop.reward.void-frame.text`
  - today: 흑강철, 보라 룬, 교차한 검. 공허의 기사 16개를 모두 모아요
  - new: 흑강철, 보라 룬, 교차한 검. 공허의 기사를 모두 모아요
- `shop.reward.cyber-frame.text`
  - today: 크롬 판, 네온 회로와 V핀. 사이버 메카 16개를 모두 모아요
  - new: 크롬 판, 네온 회로와 V핀. 사이버 메카를 모두 모아요
- `shop.reward.element-master-frame.text`
  - today: 8가지 원소 보석을 모두 박은 무지갯빛 왕관
  - new: 원소 보석을 박은 무지갯빛 왕관

**six languages** · The picture will read its number from the code, so the line takes {s}.

- `raid.art.standInside`
  - today: 안에 서기 · 1.5초
  - new: 안에 서기 · {s}초

### Both readers wrote the same line

**both readers** · Word for word the same in both lists. The `raid.skill.*` lines go away once raids read `skills.name.*` (`six-languages.md`); until then, these.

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
- `raid.info.prismatail.blurb`
  - today: 빛을 무지개로 쪼개는 프리즘 수정 소용돌이 껍데기를 가진, 자존심 세고 반짝이는 달팽이. 심장은 방패 너머 소용돌이에서 빛나요. 햇빛을 플레이어에서 플레이어로 넘겨 심장에 닿게 하고 방패를 깨요.
  - new: 빛을 무지개로 쪼개는 프리즘 수정 소용돌이 껍데기를 가진, 자존심 세고 반짝이는 달팽이. 심장은 보호막 너머 소용돌이에서 빛나요. 햇빛을 플레이어에서 플레이어로 넘겨 심장에 닿게 하고 보호막을 깨요.
- `raid.how.emberwing.goal`
  - today: 화로 세 개를 동시에 켜서 Lumiwick를 떨어뜨려요.
  - new: 화로 세 개를 동시에 켜서 Lumiwick을 떨어뜨려요.
- `raid.tip.emberwing`
  - today: 화로 세 개를 같이 켜서 Lumiwick를 떨어뜨려요. 솔로면 불이 더 오래 가요. 열기 표식엔 흩어지고 궁극기는 열린 심장을 위해 아껴요.
  - new: 화로 세 개를 같이 켜서 Lumiwick을 떨어뜨려요. 솔로면 불이 더 오래 가요. 열기 표식엔 흩어지고 궁극기는 열린 심장을 위해 아껴요.
- `raid.how.emberwing.3.action`
  - today: Lumiwick가 땅에 있는 동안 가장 센 스킬을 써요.
  - new: Lumiwick이 땅에 있는 동안 가장 센 스킬을 써요.
- `raid.brief.soloStart`
  - today: 솔로 출전. 팁은 확인했고, 아레나를 불러오는 중. 가 보자!
  - new: 솔로 출전. 팁은 확인했고, 아레나를 불러오는 중. 가 봐요!
- `raid.playHow.party.leader`
  - today: 리더가 시작하면 모두 따라 들어가 준비해요.
  - new: 파티장이 시작하면 모두 따라 들어가 준비해요.
- `hub.den.guest`
  - today: 파티 중엔 리더의 아지트에서 놀아요. 나가면 내 아지트로 돌아와요
  - new: 파티 중엔 파티장의 아지트에서 놀아요. 나가면 내 아지트로 돌아와요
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
- `raid.cue.eruptionYou`
  - today: 분출이 쫓아와요! 팀에서 멀리 계속 달려요!
  - new: 분화가 쫓아와요! 팀에서 멀리 계속 달려요!
- `raid.cue.slamTeach`
  - today: 땅 내려찍기! 링이 차면 점프!
  - new: 땅 내려치기! 링이 차면 점프!
- `skills.bio.tidefin`
  - today: 강물 띠를 두른 아홀로틀 결투가예요. 제일 빠른 캐릭터! 찌르고, 빠지고, 재생하고, 마무리해요.
  - new: 강물 띠를 두른 우파루파 결투가예요. 제일 빠른 캐릭터! 찌르고, 빠지고, 재생하고, 마무리해요.
- `skills.text.sticky-mochi`
  - today: 쫀득쫀득한 떡! 처음 맞은 적은 0.9초 동안 이동기 봉인(대시도 점프도 불가)돼요.
  - new: 쫀득쫀득한 떡! 처음 맞은 적은 0.9초 동안 이동기가 봉인돼요(대시도 점프도 불가).
- `skills.rite.mossloth-wide-bubble`
  - today: 넓은 버블
  - new: 넓은 거품
- `skills.rite.mossloth-wide-bubble.text`
  - today: 나무늘보 타임의 버블이 20% 넓어져요.
  - new: 나무늘보 타임의 거품이 20% 넓어져요.
- `shop.pet.pet-quillpup-knight.text`
  - today: 한 캐릭터를 지키기로 맹세했어요. 바로 너.
  - new: 한 캐릭터를 지키기로 맹세했어요. 바로 내 캐릭터요.
- `progress.mission.ffa-win`
  - today: 난투전 1승
  - new: 개인전 1승
- `progress.missionHelp.ffa-wins`
  - today: 난투전을 골라 봇 없이 다른 플레이어와 싸워 끝까지 이기세요. 매치는 20초 이상이어야 해요. 1v1과 2v2 승리는 인정되지 않아요.
  - new: 개인전을 골라 봇 없이 다른 플레이어와 싸워 끝까지 이기세요. 매치는 20초 이상이어야 해요. 1v1과 2v2 승리는 인정되지 않아요.
- `progress.journey.seasonRoadNote`
  - today: {tiers}티어 · 코스튬 {cosmetics}개 · 티어마다 {coins}코인
  - new: {tiers}티어 · 꾸미기 아이템 {cosmetics}개 · 티어마다 {coins}코인
- `progress.journey.levelsNote`
  - today: 레벨마다 30코인, 레벨 50부터 {max}까지는 100코인. 목표를 달성하면 코스튬과 칭호를 받아요. 레벨은 전투 능력치를 바꾸지 않아요.
  - new: 레벨마다 30코인, 레벨 50부터 {max}까지는 100코인. 목표를 달성하면 꾸미기 아이템과 칭호를 받아요. 레벨은 전투 능력치를 바꾸지 않아요.
- `misc.rank.shieldHeld`
  - today: 방패가 막아 줬어요: {tier}에 그대로 있어요.
  - new: 보호막이 막아 줬어요: {tier}에 그대로 있어요.
- `misc.rank.newTier`
  - today: 새 티어: {tier}! 칭호와 방패를 받았어요.
  - new: 새 티어: {tier}! 칭호와 보호막을 받았어요.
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
- `misc.rank.unrankedLabel`
  - today: 내 랭크: 랭크 없음
  - new: 내 랭크: 언랭크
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
- `players.cup.next`
  - today: 다음 Golden Hour까지 {time}
  - new: 다음 골든 아워까지 {time}
- `players.cup.you.none`
  - today: 아직 점수 없음: Golden Hour에 플레이어와 붙으면 바로 순위표에!
  - new: 아직 점수 없음: 골든 아워에 플레이어와 붙으면 바로 순위표에!
- `players.cup.preview.howText`
  - today: 주말 순위 1위 하기: Golden Hour(금–일, 태평양 시간 저녁 6–9시)에 플레이어와 {min}판 이상 대전해요.
  - new: 주말 순위 1위 하기: 골든 아워(금–일, 태평양 시간 저녁 6–9시)에 플레이어와 {min}판 이상 대전해요.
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
- `fighters.slot.entrance`
  - today: 입장
  - new: 등장
- `results.slot.frame`
  - today: 프로필 테두리
  - new: 프레임
- `misc.xp.spark`
  - today: 일일 스파크 보너스 {n}
  - new: 데일리 스파크 보너스 {n}
- `match.countdown`
  - today: 준비하세요. 움직일 시간!
  - new: 준비하세요. 곧 시작해요!
- `welcome.auth.password.placeholder`
  - today: 최소 8
  - new: 8자 이상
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

### Only the second reader had these: taken

**second reader** · "한 걸음으로 쳐요" reads "hits with one step".

- `raid.perk.somnara.tidefin`
  - today: 분신이 룬 발판을 밟으면 한 걸음으로 쳐요.
  - new: 분신이 룬 발판을 밟아도 한 걸음으로 인정돼요.

**second reader** · "(나 바로 옆)" reads "(right next to me)", and 쳐요 again reads "hit".

- `raid.perk.somnara.astrabun`
  - today: 룬 발판 위 (나 바로 옆)에 착지하면 밟은 걸로 쳐요.
  - new: 룬 발판 위나 바로 옆에 착지하면 밟은 것으로 인정돼요.

**second reader** · "Sees through the copies" and "aim at"; the ray passes through copies and marks the real one it is aimed at.

- `raid.perk.gloomshade.mystowl`
  - today: 분신을 꿰뚫어 봐요. 진짜 Inkpurr를 노리면 모두에게 표시돼요.
  - new: 광선이 분신은 그냥 통과해요. 진짜 Inkpurr를 겨누면 모두에게 표시돼요.

**second reader** · 분신하다 as a verb is "to set oneself on fire" (焚身). Never use it as a verb.

- `raid.chapter.ascendant.gloomshade.1.detail`
  - today: 일찍 분신해요. 밤의 장막이 정원을 어둡게 해요. 안전한 곳은 켜진 랜턴과 달빛 웅덩이뿐이고, 웅덩이는 지금 선 곳엔 안 생겨요. 몸들이 차례로 덮치고 진짜는 마지막에 착지해요. 돌진의 끝은 쫓던 상대를 덮치기.
  - new: 초반부터 분신을 만들어요. 밤의 장막이 정원을 어둡게 해요. 안전한 곳은 켜진 랜턴과 달빛 웅덩이뿐이고, 웅덩이는 지금 선 곳엔 안 생겨요. 몸들이 차례로 덮치고 진짜는 마지막에 착지해요. 돌진의 끝은 쫓던 상대를 덮치기.

**second reader** · "A challenge with the same character" (as a partner).

- `raid.result.soloAgain`
  - today: 같은 캐릭터와 도전 · 의식은 새로 고르기
  - new: 같은 캐릭터로 같은 도전 · 의식은 새로 고르기

**second reader** · 힐 is healing; the role is for the most revives.

- `raid.role.revives`
  - today: 힐 담당
  - new: 부활 담당

**second reader** · 알림 is a push notification: "listen to the notification". A teammate calls the rune.

- `raid.attack.dream-tide.summary`
  - today: 알림을 들어요. 하나뿐인 깨어 있는 발판에 서요.
  - new: 팀원의 신호를 들어요. 하나뿐인 깨어 있는 발판에 서요.
- `raid.attack.nightmare.tip`
  - today: 룬을 틀리거나 시간이 끝나면 팀 전체로 폭발이 퍼져요. 새 꿈꾸는 자에게 새 순서가 나오니 알림을 들어요.
  - new: 룬을 틀리거나 시간이 끝나면 팀 전체로 폭발이 퍼져요. 새 꿈꾸는 자에게 새 순서가 나오니 신호를 잘 들어요.
- `raid.chapter.ascendant.somnara.1.objective`
  - today: 꿈의 조수엔 알림을 들어요. 쌍둥이 꿈을 나눠요.
  - new: 꿈의 조수엔 신호를 들어요. 쌍둥이 꿈을 나눠요.
- `raid.cue.tideCalled`
  - today: {rune} 알림! 꿈의 조수 전에 그 발판으로!
  - new: {rune} 신호! 꿈의 조수 전에 그 발판으로!
- `raid.cue.runeCalled`
  - today: {rune} 알림, 그 룬 발판으로 ({step}/{length})!
  - new: {rune} 신호! 그 룬 발판으로 ({step}/{length})!

**second reader** · "Between parties of two." It is the two players of one party against each other.

- `hub.modes.duel.line`
  - today: 2인 파티끼리 정면 승부
  - new: 우리 파티 둘이서 정면 승부

**second reader** · "All at once"; the number is for each hit.

- `fighters.skill.perHit`
  - today: 한 번에 {damage}
  - new: 1타당 {damage}

**second reader** · 커플 is a romantic couple; any two players do these.

- `server.plaza.pairEmote`
  - today: 커플 이모트를 골라 주세요.
  - new: 둘이 하는 이모트를 골라 주세요.
- `plaza.ask.aria`
  - today: 커플 이모트 신청
  - new: 둘이 하는 이모트 신청

**second reader** · 대충요 is "carelessly". "Sorta" is 비슷한 거요.

- `quips.lumoth.eyespot`
  - today: 눈무늬 섬광! 날개에 눈 있어요. 대충요.
  - new: 눈무늬 섬광! 날개에 눈 있어요. 비슷한 거요.

**second reader** · The raid's attack is 급강하 폭격; the English takes the raid's name too.

- `spire.floor.55.description`
  - today: 에코 대장 Cindrake · 지원군과 불씨 급강하
  - new: 에코 대장 Cindrake · 지원군과 급강하 폭격
- `spire.mechanic.dive.borrowed`
  - today: Lumiwick의 불씨 급강하
  - new: Lumiwick의 급강하 폭격
- `spire.mechanic.dive.cue`
  - today: 불씨 급강하 — 빨간 줄에서 벗어나요!
  - new: 급강하 폭격 — 빨간 줄에서 벗어나요!

**second reader** · The attack is 더블 슬램.

- `raid.chapter.grumblecrag.3.detail`
  - today: 코어는 열린 채지만 공격이 빨라지고 이어져요. 더블 내려치기에서 낙석, 연사에서 분화로.
  - new: 코어는 열린 채지만 공격이 빨라지고 이어져요. 더블 슬램에서 낙석, 연사에서 분화로.

**second reader** · 결투 is used nowhere else; the mode is 1대1 (glossary).

- `hub.mode.duel`
  - today: 1v1 결투
  - new: 1대1
- `hub.modes.duel`
  - today: 1v1 결투
  - new: 1대1

**second reader** · Teams is 팀전 (glossary); its neighbors on the board are mode names.

- `plaza.led.mode.teams`
  - today: 2대2
  - new: 팀전

**second reader** · The mode is 솔로 연습.

- `progress.missions.saveNote`
  - today: 매치나 레이드를 끝까지 마쳐야 진행도가 저장돼요. 솔로 테스트 모드는 인정되지 않아요.
  - new: 매치나 레이드를 끝까지 마쳐야 진행도가 저장돼요. 솔로 연습은 인정되지 않아요.

**second reader** · The raid title says 리바이어던, the usual spelling.

- `shop.pet.pet-shellkin-leviathan`
  - today: 태고의 리바이어선
  - new: 태고의 리바이어던
- `skills.rite.shadopus-leviathan`
  - today: 리바이어선
  - new: 리바이어던

**second reader** · The raid's results say 쓰러짐.

- `spire.end.downs`
  - today: 다운
  - new: 쓰러짐

**second reader** · The skin is 스노볼 (the standard spelling).

- `quips.glacelle.snowGlobe`
  - today: 빙글! 이제 저는 스노우볼이에요.
  - new: 빙글! 이제 저는 스노볼이에요.

**second reader** · Stray space.

- `hub.update.soon`
  - today: 업데이트: 약 {minutes} 분 뒤 서버가 재시작돼요. 매치를 끝내고 업데이트해요.
  - new: 업데이트: 약 {minutes}분 뒤 서버가 재시작돼요. 매치를 끝내고 업데이트해요.

**second reader** · "가루가 나는 Lumiwick": 나는 (flying / I) makes you read it twice.

- `raid.perk.emberwing.lumoth`
  - today: 날개 가루가 나는 Lumiwick에게 피해를 온전히 줘요.
  - new: 날고 있는 Lumiwick에게도 날개 가루 피해가 온전히 들어가요.
- `raid.perk.emberwing.halcyra`
  - today: 내 사격이 나는 Lumiwick에게 피해를 온전히 줘요.
  - new: 날고 있는 Lumiwick에게도 사격 피해가 온전히 들어가요.
- `raid.perk.emberwing.astrabun`
  - today: 낙하 공격이 나는 Lumiwick에게 닿아, 피해를 온전히 주고 그로기 +20.
  - new: 낙하 공격이 날고 있는 Lumiwick에게도 닿아요. 피해는 온전히, 그로기 +20.

**second reader** · "(px)" is a pixel count; players measure in meters.

- `raid.buff.polished.unit`
  - today: 릴레이 거리(px)
  - new: 릴레이 거리

**second reader** · 사리 is also the extra noodles in a stew. 한사리 is the tide only.

- `raid.trait.spring-tide`
  - today: 사리
  - new: 한사리

**second reader** · 떨어진 술 first reads "spilled liquor", and the line stops at a number.

- `raid.trait.molting.text`
  - today: 급강하가 늘지만, 떨어진 술 장식으로 궁극기 게이지 10.
  - new: 급강하가 늘지만, 떨어진 장식이 궁극기 게이지를 10 채워 줘요.

**second reader** · 한 명에 for a person wants 에게; 기준 is what a game says.

- `raid.playHow.solo.health`
  - today: 보스 체력은 한 명에 맞춰져요.
  - new: 보스 체력은 한 명 기준이에요.

**second reader** · 반말 (가자, 비겼다) among 해요체 lines.

- `hub.pick.starting`
  - today: 다 모였어요. 가자!
  - new: 다 모였어요. 가요!
- `quips.common.boop`
  - today: 콕 받았어요. 콕 돌려줬어요. 비겼다.
  - new: 콕 받았어요. 콕 돌려줬어요. 비겼어요.

**second reader** · "그 달 지팡이" is "its moon staff" word for word.

- `shop.pet.pet-shellkin-moontide.text`
  - today: 그 달 지팡이가 밀물과 썰물을 불러요.
  - new: 달 지팡이로 밀물과 썰물을 불러요.

**second reader** · The skill "is a flame for 0.5 seconds": the sentence lacks its verb.

- `skills.text.crest-flare`
  - today: 0.5초 동안 짧은 원뿔 모양 불길이에요. 화상을 입혀요.
  - new: 0.5초 동안 짧은 원뿔 모양으로 불을 뿜어요. 화상을 입혀요.

**second reader** · "Turns pressure into a speed race" says nothing; every fight becomes a race.

- `skills.bio.lumoth`
  - today: 반짝이는 가루를 흩뿌리는 복슬복슬 나방이에요. 어떤 거리에서도 균형 잡혀 있고, 점화로 압박을 스피드 승부로 바꿔요.
  - new: 반짝이는 가루를 흩뿌리는 복슬복슬 나방이에요. 어떤 거리에서도 균형 잡혀 있고, 점화를 켜면 모든 싸움이 스피드 승부가 돼요.

**second reader** · "One rival" word for word.

- `match.result.aRival`
  - today: 한 라이벌
  - new: 라이벌

**second reader** · Two 에 in a row: read twice.

- `lobby.party.listed`
  - today: 방 목록에 모두에게 공개 중: {plan}.
  - new: 방 목록에 공개 중, 누구나 참가 가능: {plan}.

**second reader** · "Now it is my turn"; the line invites the player to have a go.

- `progress.journey.arcade.move`
  - today: 이제 내 차례
  - new: 도전해 봐요

**second reader** · As a button it reads as a label, "party leader". Games say 위임 for handing it over.

- `hub.seat.promote`
  - today: 파티장
  - new: 파티장 위임

**second reader** · A column of ratings headed "Start", the word on the PLAY button.

- `players.ranks.road.from`
  - today: 시작
  - new: 시작 점수

**second reader** · 다시 alone is "again" (redo).

- `welcome.auth.confirmPassword.placeholder`
  - today: 다시
  - new: 한 번 더 입력

**second reader** · 누르기 is a press; this one is held.

- `welcome.controls.action.basic`
  - today: 기본 공격(누르기)
  - new: 기본 공격(꾹 누르기)

### Only the first reader had these: taken

**first reader** · G2 in [ko.md](ko.md).

- `raid.perk.gloomshade.pyranda`
  - today: 꺼진 랜턴에 박격이 떨어지면 다시 켜요.
  - new: 꺼진 랜턴에 군밤 박격포가 떨어지면 다시 켜져요.

**first reader** · G5 in [ko.md](ko.md).

- `raid.trait.bickering.text`
  - today: 쌍둥이가 잘 떨어지지만 링크 빔 피해가 줄어요.
  - new: 쌍둥이 사이가 더 멀어지지만 링크 빔 피해가 줄어요.

**first reader** · G6 in [ko.md](ko.md).

- `raid.attack.scorched-earth.tip`
  - today: 번지는 불을 피해요. Lumiwick을 떨어뜨리면 불이 전부 줄어들어요. Tidefin의 역류는 지나간 길의 불을 꺼요.
  - new: 번지는 불을 피해요. Lumiwick을 떨어뜨리면 불이 전부 줄어들어요. Tidefin의 강물 대시는 지나간 길의 불을 꺼요.

**first reader** · G9 in [ko.md](ko.md).

- `raid.info.grumblecrag.blurb`
  - today: 이끼 낀 돌 털을 두른, 투덜이 고집쟁이 산양. 돌돌 말린 뿔은 빛나는 호박 수정이에요. 돌진을 기둥에 박게 해서 비틀거리게 하고, 가슴의 수정 코어를 때려요.
  - new: 이끼 낀 돌 털을 두른, 투덜이 고집쟁이 산양. 돌돌 말린 뿔은 빛나는 호박 수정이에요. 돌진을 기둥으로 유도해서 비틀거리게 하고, 가슴의 수정 코어를 때려요.
- `raid.chapter.grumblecrag.1.detail`
  - today: 경고 모양을 익혀요. 돌진을 기둥에 박게 해서 코어를 열고, 바위 연사는 기둥 뒤에서 버텨요.
  - new: 경고 모양을 익혀요. 돌진을 기둥으로 유도해서 코어를 열고, 바위 연사는 기둥 뒤에서 버텨요.
- `raid.chapter.ascendant.grumblecrag.3.detail`
  - today: 금 간 코어에 이제 추가 피해가 안 들어가요. 돌진을 기둥에 박아서 열어요. 더블 슬램이 낙석을 부르고, 운석이 분화로 흩어지고, 가시 링이 조여 와요.
  - new: 금 간 코어에 이제 추가 피해가 안 들어가요. 돌진을 기둥으로 유도해서 열어요. 더블 슬램이 낙석을 부르고, 운석이 분화로 흩어지고, 가시 링이 조여 와요.

**first reader** · G10 in [ko.md](ko.md).

- `raid.info.gloomshade.blurb`
  - today: 초승달 꼬리를 가진, 동글동글 고양이 귀 살아 있는 잉크 정령. 랜턴을 켜 두고, 분신 사이에서 진짜를 찾고, 저주가 스며들면 흩어져요.
  - new: 고양이 귀에 초승달 꼬리를 단, 동글동글한 살아 있는 잉크 정령. 랜턴을 켜 두고, 분신 사이에서 진짜를 찾고, 저주가 스며들면 흩어져요.

**first reader** · G12 in [ko.md](ko.md).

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

**first reader** · G15 in [ko.md](ko.md).

- `raid.cue.splash`
  - today: 착수해요, 링에서 나가요!
  - new: 물보라가 쳐요, 링에서 나가요!

**first reader** · G17 in [ko.md](ko.md).

- `raid.start.locked`
  - today: Cragmuff를 한 번 클리어하면 {boss}가 열려요.
  - new: Cragmuff를 한 번 클리어하면 {boss} 레이드가 열려요.

**first reader** · G18 in [ko.md](ko.md).

- `raid.cue.breaker`
  - today: 파도 벽! 잔잔한 물길(이나 섬)으로, 점프로는 못 넘어요!
  - new: 파도 벽! 잔잔한 물길이나 섬으로, 점프로는 못 넘어요!

**first reader** · G19 in [ko.md](ko.md).

- `raid.cue.pounceYou`
  - today: 나한테 덮쳐요, 원에서 나가요 (마지막 도약이 진짜)!
  - new: 나를 덮쳐요, 원에서 나가요 (마지막 도약이 진짜)!

**first reader** · G21 in [ko.md](ko.md).

- `raid.rites.kicker`
  - today: {kicker} · {n}장
  - new: {kicker} · 제{n}장

**first reader** · G22 in [ko.md](ko.md).

- `raid.playHow.party.revive`
  - today: 쓰러진 동료는 기어 다녀요. 가까이 서 있으면 부활시켜요.
  - new: 쓰러진 팀원은 기어 다녀요. 가까이 서 있으면 부활시켜요.

**first reader** · G24 in [ko.md](ko.md).

- `spire.zone.1.bossLead`
  - today: 진화한 Cragmuff. 레이드 규칙은 그대로예요 (돌진을 기둥으로 유도하고, 코어가 열리면 때려요). 대신 더 세졌어요: 새 공격, 콤보, 더 적은 빈틈.
  - new: 진화한 Cragmuff. 레이드 규칙은 그대로예요 (돌진을 기둥으로 유도하고, 코어가 열리면 때려요). 대신 더 세졌어요: 새 공격이 생기고, 콤보는 늘고, 빈틈은 줄었어요.

**first reader** · G28 in [ko.md](ko.md).

- `spire.state.raidFirst`
  - today: 먼저 그 레이드 클리어
  - new: 먼저 이 보스의 레이드 클리어

**first reader** · G30 in [ko.md](ko.md).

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

**first reader** · G31 in [ko.md](ko.md).

- `skills.bio.cindrake`
  - today: 살아 있는 불꽃 볏을 단 통통한 마그마 영원이에요. 화상을 쌓고, 가까이 붙을수록 제일 아프게 때려요.
  - new: 살아 있는 불꽃 볏을 단 통통한 마그마 도롱뇽이에요. 화상을 쌓고, 가까이 붙을수록 제일 아프게 때려요.

**first reader** · G33 in [ko.md](ko.md).

- `skills.bio.pyranda`
  - today: 꼬리 끝에 불꽃이 달린 수줍은 레서판다, “불여우”예요. 뒷줄에서 불타는 밤을 던지고, 잡히면 꼬리 속으로 동그랗게 말려요.
  - new: 꼬리 끝에 불꽃이 달린 수줍은 레서판다예요. 영어 별명은 ‘파이어폭스’. 뒷줄에서 불타는 밤을 던지고, 잡히면 꼬리 속으로 동그랗게 말려요.

**first reader** · G34 in [ko.md](ko.md).

- `skills.text.thunderstorm`
  - today: 조준점에서 가장 가까운 적에게 코트 어디든 번개 네 번이 내리쳐요. 번개마다 마비시켜요.
  - new: 조준점에서 가장 가까운 적에게, 아레나 어디에 있든 번개가 네 번 내리쳐요. 번개마다 마비시켜요.

**first reader** · G37 in [ko.md](ko.md).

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

**first reader** · G38 in [ko.md](ko.md).

- `quips.auralynx.noted`
  - today: 대충 찌른 거 기억했어요. 곧 돌려줘요.
  - new: 대충 찌른 거 기억했어요. 곧 갚아 줄게요.

**first reader** · G39 in [ko.md](ko.md).

- `quips.common.pose`
  - today: 관객 여러분 포즈! 턱 들고, 완벽.
  - new: 관객을 향해 포즈! 턱 들고, 완벽.

**first reader** · G40 in [ko.md](ko.md).

- `quips.astrabun.multitool`
  - today: 이 떡메, 떡도 치고 이겨요. 만능이에요.
  - new: 이 떡메로 떡도 만들고 승리도 만들어요!

**first reader** · G41 in [ko.md](ko.md).

- `quips.duskveil.jumpScare`
  - today: 깜짝! …귀여운 버전. 그래도 쳐줘요.
  - new: 깜짝! …귀여운 버전. 그래도 인정해 줘요.

**first reader** · G42 in [ko.md](ko.md).

- `quips.common.sayHi`
  - today: 다들한테 안부 전해 줘요. 크게요.
  - new: 친구들한테 안부 전해 줘요. 크게요.

**first reader** · G43 in [ko.md](ko.md).

- `quips.lumoth.fluffy`
  - today: 네, 이만큼 복슬해요. 데려가는 건 안 돼요.
  - new: 네, 이만큼 복슬복슬해요. 데려가는 건 안 돼요.

**first reader** · G44 in [ko.md](ko.md).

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

**first reader** · G45 in [ko.md](ko.md).

- `shop.skin.voltkit-stormcrown.text`
  - today: 보랏빛 번개가 튀는 흑강철, 번개 왕관과 고글과 스카프를 지키는 목 갑옷
  - new: 보랏빛 번개가 튀는 흑강철, 번개 왕관, 그리고 고글과 스카프 대신 목 갑옷

**first reader** · G46 in [ko.md](ko.md).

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

**first reader** · G47 in [ko.md](ko.md).

- `shop.skin.shadopus-rainy-day`
  - today: 우산 꼭대기
  - new: 우산 모자

**first reader** · G48 in [ko.md](ko.md).

- `shop.title.international-grandmaster`
  - today: 인터내셔널 GM
  - new: 인터내셔널 그랜드마스터

**first reader** · G50 in [ko.md](ko.md).

- `shop.title.green-thumb`
  - today: 초록 손
  - new: 식물 금손

**first reader** · G52 in [ko.md](ko.md).

- `shop.collection.neon-campus.skinText`
  - today: 나만의 동아리, 동아리 소품과 빛나는 포인트
  - new: 캐릭터마다 다른 동아리, 동아리 소품과 빛나는 포인트
- `shop.collection.starlight-idol.skinText`
  - today: 나만의 무대, 시퀸과 큐빅, 의상에 어울리는 무대 조명과 별 궤적
  - new: 캐릭터마다 다른 무대, 시퀸과 큐빅, 의상에 어울리는 무대 조명과 별 궤적
- `shop.collection.rainy-day.skinText`
  - today: 우비와 나만의 비 가리개, 대시하면 빗방울 자국
  - new: 우비와 캐릭터마다 다른 비 가리개, 대시하면 빗방울 자국

**first reader** · G54 in [ko.md](ko.md).

- `shop.collection.wa-no-kokoro.skinText`
  - today: 이야기 속 소품을 든 일본 전통 풀코스튬 캐릭터, 빛나는 등불과 자수, 등불 고리 착지와 하나비 불꽃놀이 승리 연출
  - new: 이야기 속 소품을 든 일본 전통 풀코스튬 캐릭터, 빛나는 등불과 자수, 등불 고리 착지와 불꽃놀이 승리 연출

**first reader** · G55 in [ko.md](ko.md).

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

**first reader** · G56 in [ko.md](ko.md).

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

**first reader** · G59 in [ko.md](ko.md).

- `players.friends.code.hint`
  - today: 친구의 친구 화면에 있는 코드를 물어봐요.
  - new: 친구에게 ‘친구’ 화면에 있는 코드를 물어봐요.

**first reader** · G61 in [ko.md](ko.md).

- `players.ranks.rules.shield`
  - today: 새 티어에 오르면 {shield}도 받아요. 그 티어에서 떨어질 첫 패배 때 티어의 첫 단계에서 버텨 줘요.
  - new: 새 티어에 오르면 {shield}도 받아요. 져서 티어가 떨어질 상황을 한 번 막아 주고, 그 티어의 첫 단계에 남겨 줘요.

**first reader** · G68 in [ko.md](ko.md).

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

**first reader** · G69 in [ko.md](ko.md).

- `server.plaza.bobaOn`
  - today: 버블티 부스트가 아직 켜져 있어요.
  - new: 보바 부스트가 아직 켜져 있어요.
- `chat.refusal.calls`
  - today: 콜은 전투에서만 쓸 수 있어요.
  - new: 신호는 전투에서만 쓸 수 있어요.
- `settings.practice.note`
  - today: 캐릭터, 쿨타임, 타깃, 내 수치.
  - new: 캐릭터, 쿨타임, 과녁, 내 수치.
- `match.phase.lobby`
  - today: 대기실
  - new: 로비
- `match.result.backLobby`
  - today: 대기실로
  - new: 로비로

**first reader** · G70 in [ko.md](ko.md).

- `welcome.help.cover.text`
  - today: 돌 블록은 탄을 막아요. 내 것도 상대 것도요. 돌아가며 싸워요.
  - new: 돌 블록은 탄을 막아요. 내 것도 상대 것도요. 블록을 끼고 싸워요.

**first reader** · G71 in [ko.md](ko.md).

- `match.hud.ring`
  - today: 링 축소 중 · 안쪽에 있어요
  - new: 링 축소 중 · 안쪽으로!

**first reader** · G73 in [ko.md](ko.md).

- `welcome.help.play.text`
  - today: 시작은 위쪽 바의 모드를 시작해요. 빠른 매치는 다른 플레이어를 찾고, 아무도 없으면 연습 봇을 추천해요.
  - new: “시작” 버튼은 바로 위에 보이는 모드를 시작해요. 빠른 매치는 다른 플레이어를 찾고, 아무도 없으면 연습 봇을 추천해요.
- `welcome.tour.play.text`
  - today: 시작에서 모든 모드를 열어요. 솔로든 파티든: 빠른 매치, 봇, 방, 보스 레이드, Spire, 연습.
  - new: “시작” 버튼에서 모든 모드를 열어요. 솔로든 파티든: 빠른 매치, 봇, 방, 보스 레이드, Spire, 연습.
- `lobby.unlock.raids.text`
  - today: 혼자 또는 친구와 보스를 잡아요. 보스마다 착용할 보상을 줘요. 시작에서 찾을 수 있어요.
  - new: 혼자 또는 친구와 보스를 잡아요. 보스마다 착용할 보상을 줘요. “시작” 버튼에서 찾을 수 있어요.

**first reader** · G74 in [ko.md](ko.md).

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

**first reader** · G79 in [ko.md](ko.md).

- `welcome.controls.boundTaken`
  - today: 이제 {key} 키는 {action}이에요({from}에서 가져왔어요).
  - new: {action}: 이제 {key} 키예요({from}에서 가져왔어요).

**first reader** · G80 in [ko.md](ko.md).

- `welcome.report.intro.playerRoom`
  - today: 무슨 일이 있었는지 운영진에게 알려 주세요. 현재 화면, 신고 대상, 방 코드 {room}은 자동으로 함께 보내져요.
  - new: 무슨 일이 있었는지 운영진에게 알려 주세요. 현재 화면, 신고 대상, 방 코드({room})는 자동으로 함께 보내져요.

**first reader** · G81 in [ko.md](ko.md).

- `match.watch.bannerTouch`
  - today: 방 {code} 관전 중 · ⚙로 그만보기
  - new: 방 {code} 관전 중 · ⚙로 관전 끝내기
- `match.watch.bannerKeys`
  - today: 방 {code} 관전 중 · Esc로 그만보기
  - new: 방 {code} 관전 중 · Esc로 관전 끝내기

**first reader** · G82 in [ko.md](ko.md).

- `progress.missions.kicker`
  - today: 일일 · {time} 후 새로 고침
  - new: 일일 · {time} 후 새 미션

**first reader** · G84 in [ko.md](ko.md).

- `hub.toast.finishRoomFirst`
  - today: 먼저 이 방을 끝내거나 나가 주세요.
  - new: 먼저 이 방의 매치를 끝내거나 나가 주세요.

**first reader** · G85 in [ko.md](ko.md).

- `server.party.botsFillRoom`
  - today: 봇은 파티 자신의 2v2나 개인전 방에서만 자리를 채워요.
  - new: 봇은 파티가 연 2v2나 개인전 방에서만 자리를 채워요.

### Kept as today

- `spire.zone.3.name` (second: 등불 마당 → 랜턴 정원). The raid has no line that says 랜턴 정원 (it only says 정원); the story calls the place 등불 마당 (`story.ch3.yard.name`).

## Part 3: the website

Compared: part 3 of `ko.md` (22 lines) and part 3 of `ko-2.md` at f40339a8 (19
lines). "Today" is `apps/site/i18n/ko.json` on main at 636c1d02; the key is the
English line. The site also takes lines straight from the game, so rebuild it after
part 2 goes in. Its tables also get two words they lack: Close (a champion's reach) 근거리
and Support (the role) 서포터, as the game says them (`six-languages.md`).

**27 lines change.**

### Settled between the two

**merged** · 단짝 from the first reader (사이드킥 means little in Korean), "동작까지 갖췄어요" from the second ("함께 와요" is "come with" word for word).

- `A tiny sidekick follows your champion into battle and around the Plaza, joins your emotes and dances when your side takes a round. 3 kinds, 63 looks to dress them in, and a free day to try each one. A Mythical look brings its own entrance, aura and signature move.`
  - today: 작은 사이드킥이 전투에서도 광장에서도 내 챔피언을 졸졸 따라다니고, 이모트도 같이 하고, 우리 팀이 라운드를 따면 춤춰요. 3종류에 꾸밀 수 있는 외형 63가지, 종류마다 하루 무료 체험도 있어요. 신화 외형은 전용 등장, 오라, 시그니처 동작이 함께 와요.
  - new: 작은 단짝이 전투에서도 광장에서도 내 캐릭터를 졸졸 따라다니고, 이모트도 같이 하고, 우리 팀이 라운드를 따면 춤춰요. 3종류에 꾸밀 수 있는 외형 63가지, 종류마다 하루 무료 체험도 있어요. 신화 외형은 전용 등장, 오라, 시그니처 동작까지 갖췄어요.

**merged** · The second reader's "알아내야 할 비법" (plainer than the first reader's 파훼법, a raider's word, for somebody who has never played). The rest is the first reader's: 피날레 is the game's name for a victory.

- `Every boss has 1 trick to crack. Start with Cragmuff: beat it once and the other 6 unlock, with outfits, auras and victory poses up for grabs.`
  - today: 보스마다 깨야 할 공략이 1개씩 있어요. Cragmuff부터 시작해요. 한 번 이기면 나머지 6마리가 열리고, 의상, 오라, 승리 포즈를 얻을 수 있어요.
  - new: 보스마다 알아내야 할 비법이 하나씩 있어요. Cragmuff부터 시작해요. 한 번 이기면 나머지 보스 6마리도 도전할 수 있고, 의상, 오라, 피날레를 얻을 수 있어요.

**first reader** · Both: 파티장. "파티는 파티장의" stumbles.

- `Pick the room your Lobby chills in. 8 dens: 3 free, 3 that unlock as you level up and 2 more in the Shop. Your party hangs in the leader's den.`
  - today: 로비에서 쉴 방을 골라요. 아지트 8곳: 무료 3곳, 레벨업하면 열리는 3곳, 상점에 2곳 더. 파티는 리더의 아지트에 모여요.
  - new: 로비에서 쉴 방을 골라요. 아지트 8곳: 무료 3곳, 레벨업하면 열리는 3곳, 상점에 2곳 더. 파티원은 파티장의 아지트에 모여요.

### Both readers wrote the same line

**both readers** · The game says 캐릭터, never 챔피언.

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

### Only the second reader had these: taken

**second reader** · "Is charged by the gauge". The gauge is what fills; then the skill can be used.

- `Charges from the ultimate meter`
  - today: 궁극기 게이지로 충전돼요
  - new: 궁극기 게이지가 차면 쓸 수 있어요

**second reader** · "A bounty hangs on my head" word for word.

- `Best of 5. In the last minute the ring closes in, so no running forever. Win 3 in a row and you're the main character: there's a bounty on your head.`
  - today: 5판 3선승. 마지막 1분엔 링이 좁아져서 계속 도망칠 순 없어요. 3연승하면 주인공 등극: 내 머리에 현상금이 걸려요.
  - new: 5판 3선승. 마지막 1분엔 링이 좁아져서 계속 도망칠 순 없어요. 3연승하면 주인공 등극: 나에게 현상금이 걸려요.

**second reader** · 함께 와요 is "come with" word for word.

- `Comes with its own entrance and victory.`
  - today: 전용 등장과 피날레가 함께 와요.
  - new: 전용 등장과 피날레도 들어 있어요.

**second reader** · The game says 맥, the Korean word; 바쿠 is the Japanese one.

- `A raid on Snoozaku in the game: four climbers round the sleepy baku on the cloud floor`
  - today: 게임 속 Snoozaku 레이드: 구름 바닥 위에서 졸린 바쿠를 둘러싼 도전자 네 명
  - new: 게임 속 Snoozaku 레이드: 구름 바닥 위에서 졸린 맥을 둘러싼 도전자 네 명

**second reader** · 리바이어던 is the usual spelling (the game's skin name needs the same fix, Part 2).

- `Shellkin in Ancient Leviathan, on the Shop's Pets stage`
  - today: 상점 펫 무대 위, 태고의 리바이어선 차림의 Shellkin
  - new: 상점 펫 무대 위, 태고의 리바이어던 차림의 Shellkin

### Only the first reader had these: taken

**first reader** · W1 in [ko.md](ko.md).

- `Armor plates`
  - today: 잎사귀 장갑
  - new: 잎사귀 장갑판

**first reader** · W3 in [ko.md](ko.md).

- `Skins with their own entrance and victory, a pet sidekick and a den to call home. Try anything on in the fitting room first: every piece is a glow-up, never extra power.`
  - today: 전용 등장과 피날레가 있는 스킨, 펫 사이드킥, 그리고 내 집 같은 아지트까지. 피팅룸에서 먼저 뭐든 입어 봐요. 모든 아이템은 순수 꾸미기일 뿐, 능력치는 절대 안 올라가요.
  - new: 전용 등장과 피날레가 있는 스킨, 단짝 펫, 그리고 내 집 같은 아지트까지. 피팅룸에서 먼저 뭐든 입어 봐요. 모든 아이템은 순수 꾸미기일 뿐, 능력치는 절대 안 올라가요.

**first reader** · W4 in [ko.md](ko.md).

- `Everyone vs everyone, last one standing takes the round. Feeling lucky? Roulette hands everyone a random fighter every round.`
  - today: 모두가 모두와 싸우고, 마지막까지 살아남으면 라운드 승리. 운 좀 믿어 볼래요? 룰렛은 라운드마다 모두에게 랜덤 캐릭터를 줘요.
  - new: 나 빼고 전부 상대! 마지막까지 살아남으면 라운드 승리. 운 좀 믿어 볼래요? 룰렛은 라운드마다 모두에게 랜덤 캐릭터를 줘요.

**first reader** · W6 in [ko.md](ko.md).

- `Every match against real players in Golden Hour (Fri, Sat and Sun, 6 to 9 PM Pacific) counts for the weekend table: 3 points for a win, 1 for a loss. Play 3 to get on the board, the top 10 show in Ranks, and #1 takes the title Weekend Champion plus the Weekend Cup frame: gold laurels, a red ribbon and the Cup on top. Only the Cup gives it, so it's lowkey iconic.`
  - today: 골든 아워(금·토·일, 태평양 시간 오후 6~9시)에 실제 플레이어와 하는 매치는 전부 주말 순위표에 들어가요. 승리 3점, 패배 1점. 3판 하면 순위표에 오르고, 상위 10명은 랭크에 표시돼요. 1등은 칭호 주말 챔피언과 주말 컵 프레임을 받아요: 금빛 월계수, 빨간 리본, 맨 위엔 컵. 컵에서만 얻을 수 있어서 은근 레전드예요.
  - new: 골든 아워(금·토·일, 태평양 시간 오후 6~9시)에 실제 플레이어와 하는 매치는 전부 주말 순위표에 들어가요. 승리 3점, 패배 1점. 3판 하면 순위표에 오르고, 상위 10명은 ‘랭크’ 화면에 이름이 떠요. 1등은 ‘주말 챔피언’ 칭호와 주말 컵 프레임을 받아요: 금빛 월계수, 빨간 리본, 맨 위엔 컵. 컵에서만 얻을 수 있어서 은근 레전드예요.

**first reader** · W8 in [ko.md](ko.md).

- `A duel in the game on the Bamboo Dojo court: Halcyra fires her Skyline Lance beam past a stone lantern at Coilemur through a storm of lightning`
  - today: 게임 속 대나무 도장 코트의 1대1: 번개 폭풍 속에서 Halcyra가 석등 옆으로 Coilemur에게 지평선 창 빔을 쏴요
  - new: 게임 속 대나무 도장 아레나의 1대1: 번개 폭풍 속에서 Halcyra가 석등 옆으로 Coilemur에게 지평선 창 빔을 쏴요
- `A 2v2 match in the game on the Toy Box court: Voltkit and Tidefin take on Cindrake and Glacelle round the toy chest, their skills lighting up the play-rug town`
  - today: 게임 속 장난감 상자 코트의 2대2 매치: Voltkit과 Tidefin이 장난감 상자 주변에서 Cindrake, Glacelle과 맞붙고, 스킬이 놀이 매트 마을을 환하게 밝혀요
  - new: 게임 속 장난감 상자 아레나의 2대2 매치: Voltkit과 Tidefin이 장난감 상자 주변에서 Cindrake, Glacelle과 맞붙고, 스킬이 놀이 매트 마을을 환하게 밝혀요
- `A raid on Tidelotl in the game: Tidelotl leaps from the pool in the middle of the court as its cone of water sweeps toward the climbers`
  - today: 게임 속 Tidelotl 레이드: 코트 가운데 웅덩이에서 Tidelotl이 뛰어오르고, 부채꼴 물줄기가 도전자들 쪽으로 휩쓸어요
  - new: 게임 속 Tidelotl 레이드: 아레나 가운데 웅덩이에서 Tidelotl이 뛰어오르고, 부채꼴 물줄기가 도전자들 쪽으로 휩쓸어요

**first reader** · W9 in [ko.md](ko.md).

- `A raid on Inkpurr in the game: Inkpurr looms over the climbers as ink hands rise from the red-marked tiles`
  - today: 게임 속 Inkpurr 레이드: Inkpurr가 도전자들 위로 드리우고, 빨간 표시 타일에서 먹물 손이 솟아올라요
  - new: 게임 속 Inkpurr 레이드: Inkpurr가 도전자들을 내려다보고, 빨간 표시 타일에서 먹물 손이 솟아올라요

## Before it goes in

**Not seen on a screen yet.** These new lines are at least a fifth wider than today's.
Look at them at 667×375 (width: a Hangul letter counts 2):

| Key                                             | Today | New |
| ----------------------------------------------- | ----- | --- |
| `story.ch1.planA.ourNote`                       | 54    | 67  |
| `raid.cue.eclipse`                              | 52    | 63  |
| `storymap.offline`                              | 46    | 58  |
| `shop.collection.rainy-day.skinText`            | 45    | 54  |
| `raid.reward.feather-fall.goal`                 | 44    | 61  |
| `raid.trait.fractured.text`                     | 42    | 58  |
| `raid.perk.tidewyrm.pangrove`                   | 42    | 55  |
| `shop.collection.neon-campus.skinText`          | 42    | 51  |
| `story.line.finaleHoldStill`                    | 41    | 50  |
| `shop.pet.pet-quillpup-knight.text`             | 41    | 50  |
| `raid.perk.gloomshade.pyranda`                  | 38    | 47  |
| `story.goal.roundFromBelow`                     | 35    | 43  |
| `lobby.party.listed`                            | 35    | 44  |
| `story.goal.feat.grumblecrag`                   | 34    | 51  |
| `hub.toast.finishRoomFirst`                     | 34    | 41  |
| `story.goal.pillars.grumblecrag`                | 33    | 41  |
| `shop.skin.pyranda-afterburner.text`            | 32    | 41  |
| `raid.chapter.ascendant.prismatail.2.objective` | 31    | 38  |
| `story.goal.dodgeBorrowed`                      | 28    | 39  |
| `plaza.toast.thanks`                            | 28    | 38  |
| `raid.reward.rainbow-fan.goal`                  | 28    | 59  |
| `misc.fs.apple.add`                             | 26    | 42  |
| `server.db.petFreeDay`                          | 24    | 30  |
| `raid.cue.splash`                               | 24    | 29  |
| `Charges from the ultimate meter`               | 24    | 33  |
| `story.goal.bumpBack`                           | 23    | 38  |
| `spire.state.raidFirst`                         | 21    | 28  |
| `story.goal.landsUnder`                         | 20    | 27  |
| `story.ch1.oneNight.next`                       | 20    | 27  |
| `welcome.controls.raidCourt`                    | 20    | 27  |
| `raid.perk.emberwing.pyranda`                   | 19    | 26  |
| `shop.title.earthshaker-of-the-spire`           | 18    | 24  |
| `shop.title.tidecaller-of-the-spire`            | 18    | 24  |
| `plaza.ask.aria`                                | 16    | 21  |
| `spire.mechanic.eruption.borrowed`              | 15    | 20  |
| `shop.title.international-grandmaster`          | 13    | 23  |
| `story.finale.soHaveI`                          | 12    | 19  |
| `shop.skin.wombolder-ochre.text`                | 11    | 18  |
| `raid.skill.haunted-lantern`                    | 9     | 14  |
| `shop.skin.wombolder-saturnine`                 | 9     | 13  |
| `hub.seat.promote`                              | 6     | 11  |
| `players.ranks.road.from`                       | 4     | 9   |
| `welcome.auth.confirmPassword.placeholder`      | 4     | 13  |
| `shop.skin.halcyra-pied`                        | 4     | 9   |

The seven `spire.zone.*.bossLead` lines and `raid.chapter.ascendant.prismatail.2.detail`
grow less, but they are the longest texts here: look at those too.

**Left alone on purpose.** 30 lines still write a particle as "을(를)" or "(으)로" after a name that
changes, once this list is in. Neither reader took them up; they are correct, only stiff.

**For the docs:** the glossary in `docs/localization.md` still says 프로필 테두리; the game says
프레임. Its "What an Echo is" table on `claude/story-languages` still says 분신 in Korean; the
settled word is 복제본.
