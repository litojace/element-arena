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
- A line both readers left alone is not here. Taste alone changes nothing.

`~` in a line is a no-break space: keep it. A key with two "today" lines
reads differently on two branches; both become the new line.

## Part 1: the story

Compared: `docs/native-review/ko.md` on this branch (28 findings, 35 lines) and
`docs/native-review/ko-2.md` on `claude/native-read-ko-2` at 002734c2 (70 lines).
"Today" was read again on the story branches as they stand now.

Heads: `claude/story-ch1-panels` f690c8d2, `claude/story-chapter-3` cf3a23c2, `claude/story-chapter-4` ecb8dec6, `claude/story-chapter-5-comic` 3c752083, `claude/story-chapter-6` 43f7bbc6, `claude/story-chapter-7` 3ef766c7, `claude/story-finale` b038b0c6.

**79 lines change, 10 proposed lines stay as they are.** None is wider than 80 (a
Hangul letter counts 2).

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

**second reader** · The raid's own word is 유도 ("돌진을 기둥으로 25번 유도").

- `story.goal.pillars.grumblecrag`
  - today: 돌진을 기둥에 {n}번 부딪히게 하기
  - new: 돌진을 기둥으로 {n}번 유도하기

**merged** · Both dropped 박기 (wrong actor, vulgar slang). The second reader's 유도, without "Cragmuff의": the goal above has no name either, and 유도 already says who does what.

- `story.goal.feat.grumblecrag`
  - today: 돌진을 전부 기둥에 박기 (3번 이상)
  - new: 돌진을 전부 기둥으로 유도하기 (3번 이상)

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

**first reader** · The game part (G13) names the glow round Prismell's heart 보호막, as the HUD, the how-to and the result screen do; a 방패 is held in the hand. These two go with it.

- `story.goal.pillars.prismatail`
  - today: 방패를 깨는 빛 {n}번 이어 주기
  - new: 보호막을 깨는 빛 {n}번 이어 주기
- `story.goal.feat.prismatail`
  - today: 8초 안에 방패 깨기 3번
  - new: 8초 안에 보호막 깨기 3번

**second reader** · "빌린 기술" doesn't say who borrowed it.

- `story.goal.dodgeBorrowed`
  - today: 엘리트의 빌린 기술에 안 맞기
  - new: 엘리트가 빌려 쓰는 기술에 안 맞기

**second reader** · Both read today's line as "catch a bean". The second reader's names the act, which is what the player sees: the champion leans down and bumps back. It also pairs with the goal below.

- `story.goal.bumpBack`
  - today: 0.5초 안에 콩 받아 주기
  - new: 0.5초 안에 박치기로 답하기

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

**first reader** · Both: 복제 is the act, not the thing. 분신, not the second reader's 복제본: see "Kept as today".

- `story.brief.waves.one`
  - today: 에코 한 무리: 캐릭터의 복제라 스킬도 전부 써요. 모두 돌려보내요.
  - new: 에코 한 무리: 캐릭터의 분신이라 스킬도 전부 써요. 모두 돌려보내요.
- `story.brief.waves.other`
  - today: 에코 {n}웨이브: 캐릭터의 복제라 스킬도 전부 써요. 모두 돌려보내요.
  - new: 에코 {n}웨이브: 캐릭터의 분신이라 스킬도 전부 써요. 모두 돌려보내요.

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

**second reader** · Says what the row is about; the sister label is "얻는 법", and the answer "없어요." fits.

- `storymap.prize.only`
  - today: 다른 데서도?
  - new: 다른 데서 얻는 법

**merged** · Only the first reader had this one ("새 지도" is another, new map). Put more simply than in S24.

- `storymap.offline`
  - today: 별을 불러오지 못했어요. 새 지도를 보여 줄게요.
  - new: 별을 불러오지 못했어요. 우선 별 없이 지도를 보여 줄게요.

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
  - today: 지금은 어긋나 있어요. 키퍼 둘이 자기 음을 찾았어요. 다섯이 남았어요.
  - new: 지금은 어긋나 있어요. 키퍼 둘이 자기 음을 되찾았어요. 다섯이 남았어요.
- `story.ch3.noteBack`
  - today: “미”의 키퍼가 자기 음을 찾았어요. 이제 셋. 넷이 남았어요.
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
  - today: 키퍼 다섯이 자기 음을 찾았어요.
  - new: 키퍼 다섯이 자기 음을 되찾았어요.
- `story.ch6.noteBack`
  - today: “라”의 키퍼가 자기 음을 찾았어요. 이제 여섯. 하나가 남았어요.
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
  - new: 울림은 아직 어긋나 있어요. 그래도 “도”의 키퍼가 음을 되찾았어요. 여섯 남았어요.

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

**second reader** · Two causatives in one clause; the raid's word 유도.

- `story.win.c1-t8`
  - today: Cragmuff가 기둥을 들이받게 해서 지치게 해요. 싸움을 멈추면 그 원 안으로 들어가요.
  - today: Cragmuff가 기둥에 들이받게 해서 지치게 해요. 싸움을 멈추면 그 원 안으로 들어가요.
  - new: Cragmuff를 기둥으로 유도해 지치게 해요. 싸움을 멈추면 그 원 안으로 들어가요.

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

**merged** · The second reader's line, with the raid's 유도 in place of 유인.

- `story.win.c2-t8`
  - today: Tidelotl을 섬에 좌초시켜요. 그다음 친구들의 거품과 왕의 거품을 터뜨려요.
  - new: Tidelotl을 섬으로 유도해 좌초시켜요. 그다음 친구들과 왕이 갇힌 거품을 터뜨려요.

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
  - today: 분신들이 놀재요. 모두의 얼굴을 바꿔 놓을 테니 자기를 찾아보래요.
  - new: 분신들이 놀재요. 모두 얼굴을 바꿔 놓을 테니, 각자 자기를 찾아보래요.

**second reader** · "With all my eyes" word for word; the new line is a Korean idiom and keeps the joke.

- `story.ch3.gate.proud`
  - today: 봤어요. 제 눈 전부로요.
  - new: 봤어요. 눈이란 눈은 다 뜨고요.

**first reader** · "그쪽보다 저쪽이" is two pointing words in a row.

- `story.ch3.workshop.goodSide`
  - today: 너무하네요. 그쪽보다 저쪽이 더 잘 나왔어요.
  - new: 너무하네요. 본인보다 그림자가 더 잘 나왔어요.

**second reader** · The page counts 랜턴 one line earlier.

- `story.ch3.note.oneShadow`
  - today: 등불이 모두 켜졌어요. 그림자는 누구나 딱 하나씩.
  - new: 랜턴이 모두 켜졌어요. 그림자는 누구나 딱 하나씩.

**second reader** · 멈추고 alone reads "stand still"; `story.line.c3StopHitting` says 그만 때려요.

- `story.win.c3-t8`
  - today: 그림자 있는 쪽을 때려요. 랜턴이 다 꺼지면 멈추고, 빛을 비추며 곁에 있어요.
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

**merged** · Halcyra speaks 해요체. "빛줄기요?" from the second reader, "고맙단 말은 됐어요" from the first: it keeps "You're welcome".

- `story.line.c5LanesCut`
  - today: Halcyra: 빛줄기? 잘랐어. 고맙단 말은 됐어.
  - new: Halcyra: 빛줄기요? 잘랐어요. 고맙단 말은 됐어요.

**both readers** · Same line.

- `story.line.c5Again`
  - today: Halcyra: 빗나갔네. 조준하고, 숨 쉬고, 다시.
  - new: Halcyra: 빗나갔네요. 조준하고, 숨 쉬고, 다시.

**second reader** · Both: 해요체. The second reader's answers the chapter's own words, "스타는 빛을 줄이지 않아요".

- `story.line.c5Dims`
  - today: Prismell의 빛이 잦아든다.
  - new: Prismell이 빛을 줄여요.

### Chapters 6 and 7

**both readers** · Same line.

- `story.ch6.ring.title`
  - today: 구 초
  - new: 9초

**first reader** · No subject: it read as being about Cindrake, who did say it.

- `story.ch6.landing.neverSaid`
  - today: 끄겠다는 말, 한 번도 안 했죠. 다 듣고 있었어요.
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

**second reader** · 잡아요 reads "grab it"; the player stands under the falling lantern.

- `story.line.finaleNoteMi`
  - today: 그림자 있는 등불을 잡아요.
  - new: 그림자 있는 등불을 밑에서 받아요.

**first reader** · "가만히 있어도 돼" gives permission; English is a cheeky request.

- `story.line.finaleHoldStill`
  - today: Wombolder: 가만히 있어도 돼. 그게 예의야.
  - new: Wombolder: 가만히 좀 있어 주면 안 돼? 그게 예의야.

### Kept as today

- `story.ch4.edge.echoesToo`, `story.ch5.dojo.echoes`, `story.ch6.canyon.twoEchoes`, `story.ch7.roof.wakesEchoes` (second: 분신 → 복제본). An Echo stays 분신. Chapter 1 introduces it with that word (`story.ch1.shh.onlyACopy`, `story.why.c1-t2`) and the second list leaves those two, so the change would give Echoes two names. 복제본 is a duplicate of a file or a painting; no friend says it aloud. Chapter 3, the one place where both kinds meet, tells them apart in words ("Inkpurr의 분신이 아니에요").
- `story.win.c5-t8` (second: 보호막 → 방패). The other way round: 보호막 everywhere (game part, G13). The two goals change instead.
- `story.name.c5-t5` (second: 프리즘 창 → 프리즘 빛줄기). A boss attack keeps the raid's name in the story: `raid.attack.prism-lance` is 프리즘 창.
- `story.ch5.mirrors.hush`, `story.ch5.mirrors.nobodyAsked` (second: 꽃잎아 → 우리 꽃잎). Madame Sunny calls a child, and an older speaker's -아 before a 해요체 line is ordinary ("얘야, 그러면 안 돼요"). "우리 꽃잎" isn't used to call somebody.
- `story.line.c5NotLooking` (second: 안 봐요. 안 봐요. 버텨요.). Lumoth is talking to themself. "안 본다, 안 본다" is what Koreans mutter with their eyes shut; in 해요체 it would be said to somebody.
- `story.ch7.lastNote.next` (first: 최종장 → 마지막 장). 최종장 won (see the results above).
