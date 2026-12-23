# Korean: the second native read

Read blind, Korean first and without the English, then compared with the
English, then each finding looked at a second time. The first reader's list
was not opened. Matters of taste are left out.

"Wrong meaning" is a line a player could take to mean something else.
"Unnatural" is a line nobody would say, a mixed speech level, or two names
for one thing. New lines are at most 80 wide, a Hangul letter counting two,
except where today's line is already longer.

# Part 1: the story

70 lines: 16 wrong meaning, 54 unnatural.

## Goals, rules and results

Read at `claude/story-finale` head `18bee415`.

| Key                               | Today                                                              | What is wrong                                                                                          | New line                                                               | How serious   |
| --------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------- | ------------- |
| `story.goal.hazardHits.one`       | 필드 함정에 최대 1번만 맞기                                        | "최대 N번만 맞기" reads as an instruction to get hit N times; the goal is to be hit no more than that. | 필드 함정에 1번 넘게 안 맞기                                           | wrong meaning |
| `story.goal.hazardHits.other`     | 필드 함정에 최대 {n}번만 맞기                                      | "최대 N번만 맞기" reads as an instruction to get hit N times; the goal is to be hit no more than that. | 필드 함정에 {n}번 넘게 안 맞기                                         | wrong meaning |
| `story.goal.skillHits.one`        | {skill} 최대 1번만 맞기                                            | "최대 N번만 맞기" reads as an instruction to get hit N times; the goal is to be hit no more than that. | {skill}에 1번 넘게 안 맞기                                             | wrong meaning |
| `story.goal.skillHits.other`      | {skill} 최대 {n}번만 맞기                                          | "최대 N번만 맞기" reads as an instruction to get hit N times; the goal is to be hit no more than that. | {skill}에 {n}번 넘게 안 맞기                                           | wrong meaning |
| `story.goal.skillHitsRound.one`   | {skill} 최대 1번만 맞고 한 라운드 승리                             | "최대 N번만 맞기" reads as an instruction to get hit N times; the goal is to be hit no more than that. | {skill}에 1번 넘게 안 맞고 한 라운드 승리                              | wrong meaning |
| `story.goal.skillHitsRound.other` | {skill} 최대 {n}번만 맞고 한 라운드 승리                           | "최대 N번만 맞기" reads as an instruction to get hit N times; the goal is to be hit no more than that. | {skill}에 {n}번 넘게 안 맞고 한 라운드 승리                            | wrong meaning |
| `story.goal.pillars.grumblecrag`  | 돌진을 기둥에 {n}번 부딪히게 하기                                  | A charge cannot be "made to bump" a pillar; the raid says 유도 (bait).                                 | 돌진을 기둥으로 {n}번 유도하기                                         | unnatural     |
| `story.goal.feat.grumblecrag`     | 돌진을 전부 기둥에 박기 (3번 이상)                                 | Reads as the player charging into every pillar. Cragmuff does the charging; the player baits it.       | Cragmuff의 돌진을 전부 기둥으로 유도하기 (3번 이상)                    | wrong meaning |
| `story.goal.pillars.tidewyrm`     | Tidelotl 섬에 {n}번 좌초시키기                                     | No object particle: reads "strand (someone) on Tidelotl Island".                                       | Tidelotl을 섬에 {n}번 좌초시키기                                       | wrong meaning |
| `story.goal.pillars.somnara`      | 맞는 룬 직접 {n}번 밟기                                            | 맞는 also means "being hit". The raid calls it 정답 룬.                                                | 정답 룬을 직접 {n}번 밟기                                              | unnatural     |
| `story.goal.pillars.storm-twins`  | 내 극성 표식 {n}번 없애기                                          | The raid calls this 상쇄; 없애기 is a second name for one mechanic.                                    | 내 극성 표식 {n}번 상쇄하기                                            | unnatural     |
| `story.goal.answer.polarity`      | 우리 편 옆에서 극성 {n}번 없애기                                   | Same: 상쇄.                                                                                            | 우리 편 옆에서 극성 {n}번 상쇄하기                                     | unnatural     |
| `story.goal.dodgeBorrowed`        | 엘리트의 빌린 기술에 안 맞기                                       | "The elite's borrowed move" word for word; not clear who borrowed it.                                  | 엘리트가 빌려 쓰는 기술에 안 맞기                                      | unnatural     |
| `story.goal.bumpBack`             | 0.5초 안에 콩 받아 주기                                            | 콩 받아 주기 reads "catch the beans". The answer is a swing within half a second of a headbutt.        | 0.5초 안에 박치기로 답하기                                             | wrong meaning |
| `story.goal.landsUnder`           | {s}초 안에 맞아 주기                                               | "Let yourself be hit" by what? Fawnfare's headbutt is missing.                                         | {s}초 안에 박치기 맞아 주기                                            | wrong meaning |
| `story.brief.waves.one`           | 에코 한 무리: 캐릭터의 복제라 스킬도 전부 써요. 모두 돌려보내요.   | 복제 is the act of copying; the thing is 복제본.                                                       | 에코 한 무리: 캐릭터의 복제본이라 스킬도 전부 써요. 모두 돌려보내요.   | unnatural     |
| `story.brief.waves.other`         | 에코 {n}웨이브: 캐릭터의 복제라 스킬도 전부 써요. 모두 돌려보내요. | Same.                                                                                                  | 에코 {n}웨이브: 캐릭터의 복제본이라 스킬도 전부 써요. 모두 돌려보내요. | unnatural     |
| `story.result.lost`               | 이번엔 아쉽네.                                                     | 반말 in an interface line; the whole game interface is 해요체.                                         | 이번엔 아쉬워요.                                                       | unnatural     |
| `story.result.lostNote`           | 잃은 건 없어. 언제든 다시 도전해.                                  | 반말 in an interface line; the whole game interface is 해요체.                                         | 잃은 건 없어요. 언제든 다시 도전해요.                                  | unnatural     |
| `story.result.unavailable`        | 이번엔 별을 저장하지 못했어. 다시 이기면 남길 수 있어.             | 반말 in an interface line; the whole game interface is 해요체.                                         | 이번엔 별을 저장하지 못했어요. 다시 이기면 남길 수 있어요.             | unnatural     |
| `story.result.kickerFinale`       | 스토리 · 마지막 장 · {stage}                                       | Chapter 7 announces it as 최종장. 마지막 장 is a second name and also means "the last page".           | 최종장                                                                 | unnatural     |

## World map, cards and chest

Read at `claude/story-finale` head `18bee415`.

| Key                   | Today                               | What is wrong                                                                                      | New line                                  | How serious |
| --------------------- | ----------------------------------- | -------------------------------------------------------------------------------------------------- | ----------------------------------------- | ----------- |
| `storymap.done`       | 챕터 클리어! 놓친 별 주우러 가자.   | 반말 in an interface line; the whole game interface is 해요체.                                     | 챕터 클리어! 놓친 별 주우러 가요.         | unnatural   |
| `storymap.comic.line` | 모든 건 여기서 시작돼. 간식 챙겨.   | 반말 in an interface line; the whole game interface is 해요체.                                     | 모든 건 여기서 시작돼요. 간식 챙겨요.     | unnatural   |
| `storymap.comic.next` | 그다음 이야기. 싸움 없이 읽기만 해. | 반말 in an interface line; the whole game interface is 해요체.                                     | 그다음 이야기예요. 싸움 없이 읽기만 해요. | unnatural   |
| `storymap.chest.got`  | 열었어요. 전부 당신 거예요.         | 당신 to a player is stiff, and can sound like picking a fight.                                     | 열었어요. 전부 내 거예요!                 | unnatural   |
| `storymap.prize.only` | 다른 데서도?                        | The label asks "Elsewhere too?" and the line under it answers "None." Name what the line is about. | 다른 데서 얻는 법                         | unnatural   |

## Chapter 1

Read at `claude/story-chapter-3` head `5906c080`.

| Key                  | Today                                                                             | What is wrong                                                                                           | New line                                                                        | How serious |
| -------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ----------- |
| `story.win.c1-t8`    | Cragmuff가 기둥을 들이받게 해서 지치게 해요. 싸움을 멈추면 그 원 안으로 들어가요. | "Make Cragmuff ram a pillar to tire him": two causatives in one clause, read twice. The raid says 유도. | Cragmuff를 기둥으로 유도해 지치게 해요. 싸움을 멈추면 그 원 안으로 들어가요.    | unnatural   |
| `story.ch1.noteBack` | 울림은 아직 어긋나요. 그래도 “도”의 키퍼는 음을 찾았어요. 이제 여섯 남았어요.     | "어긋나요" is a habit, not the state now; 찾았어요 as in the group below.                               | 울림은 아직 어긋나 있어요. 그래도 “도”의 키퍼가 음을 되찾았어요. 여섯 남았어요. | unnatural   |

## Chapter 2

Read at `claude/story-chapter-3` head `5906c080`.

| Key                              | Today                                                                    | What is wrong                                                                                                                                                            | New line                                                                        | How serious   |
| -------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- | ------------- |
| `story.ch2.before.count`         | 지금은 어긋나 있어요. 키퍼 하나가 자기 음을 찾았어요. 여섯이 남았어요.   | "음을 찾았어요" is "found a note", and the plot also has characters finding the wrong note. The keeper is back in tune: 되찾았어요 (chapter 7 already says 음을 되찾아). | 지금은 어긋나 있어요. 키퍼 하나가 자기 음을 되찾았어요. 여섯이 남았어요.        | unnatural     |
| `story.ch2.opening.holdOn`       | 좋은 오후예요. 뭐라도 꽉 잡는 게 좋을 거예요.                            | Nobody greets with 좋은 오후예요; it is "Good afternoon" word for word.                                                                                                  | 안녕하세요. 뭐라도 꽉 잡는 게 좋을 거예요.                                      | unnatural     |
| `story.ch2.idol.myWaves`         | 안 가겠다고? 그럼 짐의 파도가 배웅해 주마!                               | ‑주마 is a promise by the speaker, so "my waves" cannot be its subject.                                                                                                  | 안 가겠다고? 그럼 짐의 파도로 배웅해 주마!                                      | unnatural     |
| `story.ch2.noteBack`             | “레”의 키퍼가 자기 음을 찾았어요. 이제 둘. 다섯이 남았어요.              | "음을 찾았어요" is "found a note", and the plot also has characters finding the wrong note. The keeper is back in tune: 되찾았어요 (chapter 7 already says 음을 되찾아). | “레”의 키퍼가 자기 음을 되찾았어요. 이제 둘. 다섯이 남았어요.                   | unnatural     |
| `story.win.c2-t8`                | Tidelotl을 섬에 좌초시켜요. 그다음 친구들의 거품과 왕의 거품을 터뜨려요. | Reads as the friends' own bubbles and the king's own bubble, not the ones they are trapped in; and does not say how to strand him.                                       | Tidelotl을 섬으로 유인해 좌초시켜요. 그다음 친구들과 왕이 갇힌 거품을 터뜨려요. | wrong meaning |
| `story.line.c2TidefinHoldStill`  | Tidefin: 계속 공격 연타해요! 지금 가요!                                  | Missing particle and odd order.                                                                                                                                          | Tidefin: 공격을 계속 연타해요! 지금 가요!                                       | unnatural     |
| `story.line.c2GlacelleHoldStill` | Glacelle: 계속 공격 연타해요. 저한테 맡겨요.                             | Same.                                                                                                                                                                    | Glacelle: 공격을 계속 연타해요. 저한테 맡겨요.                                  | unnatural     |

## Chapter 3

Read at `claude/story-chapter-4` head `ecb8dec6`.

| Key                        | Today                                                                      | What is wrong                                                                                                                                                            | New line                                                                        | How serious   |
| -------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- | ------------- |
| `story.win.c3-t8`          | 그림자 있는 쪽을 때려요. 랜턴이 다 꺼지면 멈추고, 빛을 비추며 곁에 있어요. | 멈추고 alone reads "stand still"; it means stop hitting.                                                                                                                 | 그림자 있는 쪽을 때려요. 랜턴이 다 꺼지면 그만 때리고, 빛을 비추며 곁을 지켜요. | wrong meaning |
| `story.ch3.before.count`   | 지금은 어긋나 있어요. 키퍼 둘이 자기 음을 찾았어요. 다섯이 남았어요.       | "음을 찾았어요" is "found a note", and the plot also has characters finding the wrong note. The keeper is back in tune: 되찾았어요 (chapter 7 already says 음을 되찾아). | 지금은 어긋나 있어요. 키퍼 둘이 자기 음을 되찾았어요. 다섯이 남았어요.          | unnatural     |
| `story.ch3.gate.proud`     | 봤어요. 제 눈 전부로요.                                                    | "With all of my eyes" word for word.                                                                                                                                     | 봤어요. 눈이란 눈은 다 뜨고요.                                                  | unnatural     |
| `story.ch3.note.oneShadow` | 등불이 모두 켜졌어요. 그림자는 누구나 딱 하나씩.                           | The line just before counts 랜턴; one name on one page.                                                                                                                  | 랜턴이 모두 켜졌어요. 그림자는 누구나 딱 하나씩.                                | unnatural     |
| `story.ch3.noteBack`       | “미”의 키퍼가 자기 음을 찾았어요. 이제 셋. 넷이 남았어요.                  | "음을 찾았어요" is "found a note", and the plot also has characters finding the wrong note. The keeper is back in tune: 되찾았어요 (chapter 7 already says 음을 되찾아). | “미”의 키퍼가 자기 음을 되찾았어요. 이제 셋. 넷이 남았어요.                     | unnatural     |

## Chapter 4

Read at `claude/story-chapter-4` head `ecb8dec6`.

| Key                          | Today                                                                      | What is wrong                                                                                                                                                            | New line                                                                     | How serious   |
| ---------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------- | ------------- |
| `story.ch4.before.count`     | 지금은 어긋나 있어요. 키퍼 셋이 자기 음을 찾았는데도 별로 나아지지 않아요. | "음을 찾았어요" is "found a note", and the plot also has characters finding the wrong note. The keeper is back in tune: 되찾았어요 (chapter 7 already says 음을 되찾아). | 지금은 어긋나 있어요. 키퍼 셋이 자기 음을 되찾았는데도 별로 나아지지 않아요. | unnatural     |
| `story.ch4.roof.onTheBridge` | 게다가 우리 다리 위에 떡하니 앉았네요. 그러니 뚫고 가요.                   | 다리 is bridge and legs: reads "it is sitting on our legs".                                                                                                              | 게다가 하필 우리가 건널 다리에 앉았네요. 그러니 뚫고 가요.                   | wrong meaning |
| `story.ch4.edge.echoesToo`   | 게다가 에코들이 쫓고 있어요. 옛 대련이 남긴 분신들이요.                    | 분신 is the raid's word for Inkpurr's copies, and chapter 3 says these are not Inkpurr's 분신. An Echo is a copy left behind: 복제본.                                    | 게다가 에코들이 쫓고 있어요. 옛 대련이 남긴 복제본들이요.                    | unnatural     |
| `story.ch4.noteBack`         | “파”의 키퍼가 자기 음을 찾았어요. 이제 넷. 셋이 남았어요.                  | "음을 찾았어요" is "found a note", and the plot also has characters finding the wrong note. The keeper is back in tune: 되찾았어요 (chapter 7 already says 음을 되찾아). | “파”의 키퍼가 자기 음을 되찾았어요. 이제 넷. 셋이 남았어요.                  | unnatural     |
| `story.why.c4-t6`            | Mystowl은 뭘 할지 다 알아요. 그러니 다른 걸 해요.                          | No subject: reads as Mystowl knowing what to do. It knows what YOU will do.                                                                                              | Mystowl은 내가 뭘 할지 다 알아요. 그러니 다른 걸 해요.                       | wrong meaning |

## Chapter 5

Read at `claude/story-chapter-5-comic` head `3c752083`.

| Key                             | Today                                                                             | What is wrong                                                                                                                                                            | New line                                                                        | How serious |
| ------------------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- | ----------- |
| `story.ch5.before.count`        | 키퍼 넷이 자기 음을 찾았어요.                                                     | "음을 찾았어요" is "found a note", and the plot also has characters finding the wrong note. The keeper is back in tune: 되찾았어요 (chapter 7 already says 음을 되찾아). | 키퍼 넷이 자기 음을 되찾았어요.                                                 | unnatural   |
| `story.ch5.dojo.echoes`         | 에코다! 예전 대련이 남긴 분신이에요. 빛나는 건 다 좋아해요.                       | 분신 is the raid's word for Inkpurr's copies, and chapter 3 says these are not Inkpurr's 분신. An Echo is a copy left behind: 복제본.                                    | 에코다! 예전 대련이 남긴 복제본이에요. 빛나는 건 다 좋아해요.                   | unnatural   |
| `story.ch5.mirrors.hush`        | 쉿, 꽃잎아. 그 얘기는 안 하는 거예요.                                             | 꽃잎아 is a 반말 call inside a 해요체 line.                                                                                                                              | 쉿, 우리 꽃잎. 그 얘기는 안 하는 거예요.                                        | unnatural   |
| `story.ch5.mirrors.nobodyAsked` | …아무도 Prismell한테 안 물어봤거든요, 꽃잎아.                                     | Same.                                                                                                                                                                    | …아무도 Prismell한테 안 물어봤거든요, 우리 꽃잎.                                | unnatural   |
| `story.ch5.noteBack`            | “솔”의 키퍼가 자기 음을 찾았어요. 이제 다섯. 둘이 남았어요.                       | "음을 찾았어요" is "found a note", and the plot also has characters finding the wrong note. The keeper is back in tune: 되찾았어요 (chapter 7 already says 음을 되찾아). | “솔”의 키퍼가 자기 음을 되찾았어요. 이제 다섯. 둘이 남았어요.                   | unnatural   |
| `story.line.c5Sharing`          | Lumoth: 나누면 사랑이지!                                                          | Lumoth speaks 해요체 everywhere else.                                                                                                                                    | Lumoth: 나누면 사랑이죠!                                                        | unnatural   |
| `story.line.c5LanesCut`         | Halcyra: 빛줄기? 잘랐어. 고맙단 말은 됐어.                                        | Halcyra speaks 해요체 everywhere else.                                                                                                                                   | Halcyra: 빛줄기요? 잘랐어요. 인사는 됐어요.                                     | unnatural   |
| `story.line.c5NotLooking`       | Lumoth: 안 본다. 안 본다. 버틴다.                                                 | Same as c5Sharing.                                                                                                                                                       | Lumoth: 안 봐요. 안 봐요. 버텨요.                                               | unnatural   |
| `story.line.c5Again`            | Halcyra: 빗나갔네. 조준하고, 숨 쉬고, 다시.                                       | Same as c5LanesCut.                                                                                                                                                      | Halcyra: 빗나갔네요. 조준하고, 숨 쉬고, 다시.                                   | unnatural   |
| `story.line.c5Dims`             | Prismell의 빛이 잦아든다.                                                         | 해라체 narration among 해요체 lines.                                                                                                                                     | Prismell이 빛을 줄여요.                                                         | unnatural   |
| `story.win.c5-t8`               | 천창의 빛을 Prismell의 심장까지 이어 보호막을 깨요. 그다음 큰 창문을 계속 비춰요. | The raid and the goals call it 방패, not 보호막.                                                                                                                         | 천창의 빛을 Prismell의 심장까지 이어 방패를 깨요. 그다음 큰 창문을 계속 비춰요. | unnatural   |
| `story.name.c5-t5`              | 프리즘 창                                                                         | 창 is lance or window, and this chapter is about a big window. The comic says 빛줄기.                                                                                    | 프리즘 빛줄기                                                                   | unnatural   |

## Chapter 6

Read at `claude/story-chapter-6` head `ea72a08e`.

| Key                          | Today                                                                  | What is wrong                                                                                                                                                            | New line                                                                 | How serious |
| ---------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------ | ----------- |
| `story.ch6.before.count`     | 키퍼 다섯이 자기 음을 찾았어요.                                        | "음을 찾았어요" is "found a note", and the plot also has characters finding the wrong note. The keeper is back in tune: 되찾았어요 (chapter 7 already says 음을 되찾아). | 키퍼 다섯이 자기 음을 되찾았어요.                                        | unnatural   |
| `story.ch6.ring.title`       | 구 초                                                                  | Seconds are counted in digits; 구 초 is read twice. Chapter 1 writes 4초.                                                                                                | 9초                                                                      | unnatural   |
| `story.ch6.canyon.twoEchoes` | 게다가 에코 둘이 거기서 놀고 있어요. 대련하고 나면 남는 분신 있잖아요. | 분신 is the raid's word for Inkpurr's copies, and chapter 3 says these are not Inkpurr's 분신. An Echo is a copy left behind: 복제본.                                    | 게다가 에코 둘이 거기서 놀고 있어요. 대련하고 나면 남는 복제본 있잖아요. | unnatural   |
| `story.ch6.noteBack`         | “라”의 키퍼가 자기 음을 찾았어요. 이제 여섯. 하나가 남았어요.          | "음을 찾았어요" is "found a note", and the plot also has characters finding the wrong note. The keeper is back in tune: 되찾았어요 (chapter 7 already says 음을 되찾아). | “라”의 키퍼가 자기 음을 되찾았어요. 이제 여섯. 하나가 남았어요.          | unnatural   |

## Chapter 7

Read at `claude/story-chapter-7` head `805d575c`.

| Key                            | Today                                                            | What is wrong                                                                                                                                                                                            | New line                                                           | How serious   |
| ------------------------------ | ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------- |
| `story.ch7.previously.count`   | 키퍼 여섯이 자기 음을 찾았어요.                                  | "음을 찾았어요" is "found a note", and the plot also has characters finding the wrong note. The keeper is back in tune: 되찾았어요 (chapter 7 already says 음을 되찾아).                                 | 키퍼 여섯이 자기 음을 되찾았어요.                                  | unnatural     |
| `story.ch7.opening.onYourNose` | 아주머니 코에 양말이 붙었어요.                                   | 아주머니 ("ma'am, auntie") is added: the English gives Rinse no such age or role, and it can sound rude.                                                                                                 | 코에 양말이 붙었어요.                                              | wrong meaning |
| `story.ch7.roof.wakesEchoes`   | 전기가 밀려와요! 에코가 깨어나요. 대련하고 나면 남는 분신들이요. | 분신 is the raid's word for Inkpurr's copies, and chapter 3 says these are not Inkpurr's 분신. An Echo is a copy left behind: 복제본.                                                                    | 전기가 밀려와요! 에코가 깨어나요. 대련하고 나면 남는 복제본들이요. | unnatural     |
| `story.ch7.noteBack`           | “시”의 키퍼가 자기 음을 찾았어요. 이제 일곱. 모두 찾았어요.      | "음을 찾았어요" is "found a note", and the plot also has characters finding the wrong note. The keeper is back in tune: 되찾았어요 (chapter 7 already says 음을 되찾아). "모두 찾았어요" at the end too. | “시”의 키퍼가 자기 음을 되찾았어요. 이제 일곱. 모두 되찾았어요.    | unnatural     |

## Finale

Read at `claude/story-finale` head `18bee415`.

| Key                             | Today                                                   | What is wrong                                                                                                                                                            | New line                                                  | How serious   |
| ------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------- | ------------- |
| `story.line.finaleNoteMi`       | 그림자 있는 등불을 잡아요.                              | 잡아요 reads "grab it / chase it". The player has to stand under the falling lantern that has a shadow.                                                                  | 그림자 있는 등불을 밑에서 받아요.                         | wrong meaning |
| `story.finale.kicker`           | 마지막 장                                               | See result.kickerFinale: chapter 7 says 최종장.                                                                                                                          | 최종장                                                    | unnatural     |
| `story.finale.previously.count` | 키퍼 일곱이 모두 자기 음을 찾았어요.                    | "음을 찾았어요" is "found a note", and the plot also has characters finding the wrong note. The keeper is back in tune: 되찾았어요 (chapter 7 already says 음을 되찾아). | 키퍼 일곱이 모두 자기 음을 되찾았어요.                    | unnatural     |
| `story.finale.likeThisSpot`     | 이 자리가 좋네. 따뜻하고, 웅웅 울리는 게 자장가 같거든. | Terradon speaks ~구나, ~란다 to the young ones; ~네, ~거든 is a young voice.                                                                                             | 이 자리가 좋구나. 따뜻하고, 웅웅 울리는 게 자장가 같단다. | unnatural     |
| `story.finale.soHaveI`          | …흥. 나도다.                                            | 나도다 is not a sentence anyone says; the verb is missing.                                                                                                               | …흥. 나도 들어갔다.                                       | unnatural     |

## English lines that can mislead

| Key                        | What a player could misread                                                                                  |
| -------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `story.line.finaleNoteMi`  | "Catch the one with a shadow." sounds like chasing or grabbing. The player stands under the falling lantern. |
| `story.goal.dodgeBorrowed` | "The elite's borrowed move" does not say which move, or that the elite borrowed it.                          |
| `story.goal.answer.*`      | "The captain" here is "the elite" in other goals: one foe, two names.                                        |
| `story.goal.hazard*`       | "The hazard" does not say which: rocks, stars, embers or the tide.                                           |
| "copies"                   | Used for the Echoes and for Inkpurr's copies, though chapter 3 needs the two apart.                          |
