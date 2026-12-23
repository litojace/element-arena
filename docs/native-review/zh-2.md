# Simplified Chinese: the second, blind reading (account 2)

Asked for on issue #320 (owner, 23 Dec). Read by a Claude session that did
not write these lines, Chinese first, English after; the first reader's
list and `docs/story/read-through/` were not opened. No game file is
changed here.

**Seriousness.** WRONG MEANING: a player learns something false or misses
what they need. UNNATURAL: a native reader stops, or nobody would say it,
or one thing has two names. TASTE changes nothing, so it isn't listed.

## Part 1: the story

Read: 1,542 lines (chapters 1 to 7, the finale, the shared words, the
world map and notebook). Kept: 54 findings, 94 lines (many are one word
repeated). Gone over twice.

| Part | Head read |
| --- | --- |
| Chapter 1 | `claude/story-ch1-panels` 5f7fa8a1 |
| Chapters 2, 3 | `claude/story-chapter-3` 4cda9d67 |
| Chapter 4 | `claude/story-chapter-4` b6e2736a |
| Chapter 5 | `claude/story-chapter-5-comic` 5e17b76b (newer words than `-5-words`) |
| Chapter 6 | `claude/story-chapter-6` a8678b52 |
| Chapter 7 | `claude/story-chapter-7` 9cdc39a6 |
| Finale, shared words, map | `claude/story-finale` c443172a |

**Overall.** The story reads well: the jokes land in Chinese, the Keepers
each keep one voice from start to end (Tidelotl's 朕, Snoozaku's 唔……,
Prismell's 亲爱的, Pyranda's stutter), 你/您 is right, and the finale's
puns are remade, not translated (是走了！不是走调！). Every bubble is within
80 and every new line below too; cards within 64. What is left is mostly:

1. **Star goals and rules** (S1 to S11): the weakest words in the story
   mode, written like a spec. The only wrong meanings are here and in
   chapter 2's guide.
2. **One thing, two names:** 局/回合, 分身/复制体, 纸条/字条, 剧情/故事,
   哆/DO, 切磋/过招, 找回了音/找回了自己的音.
3. **“Something” and “somebody” as a bare 有什么 / 有谁**, and 去找到它:
   English showing through, in chapters 2, 4, 5, 6, 7 and the finale.

Looked at twice and dropped as taste: 屏着呼吸/憋着气, 慌成一团,
我来当我自己, 很吵。是错的。 (it sets up 错音), 一个高得多的地方, 那道大光,
命中大招, 每个人都正好有一个影子.

### S1. Star goals on a stage's card and results, all chapters — WRONG MEANING

“赢下一局” parses two ways: “win a round” (赢下／一局) and “win the NEXT round” (赢／下一局), and the second is the everyday phrase. A goal must not be a riddle. Dropping 下 removes the second reading.

File: `areas/story/zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.goal.roundAbove` | 以 {pct}% 以上血量赢下一局 | 以 {pct}% 以上血量赢一局 |
| `story.goal.roundFromBelow` | 在 {pct}% 以下血量时赢下一局 | 在 {pct}% 以下血量时赢一局 |
| `story.goal.teamUltimates` | 赢下一局，且己方每人都命中大招 | 赢一局，且己方每人都命中大招 |
| `story.goal.skillHitsRound.none` | 赢下一局且不被{skill}击中 | 赢一局，且不被{skill}击中 |
| `story.goal.skillHitsRound.one` | 赢下一局，被{skill}击中最多 1 次 | 赢一局，最多被{skill}击中 1 次 |
| `story.goal.skillHitsRound.other` | 赢下一局，被{skill}击中最多 {n} 次 | 赢一局，最多被{skill}击中 {n} 次 |
| `story.goal.noDashRound` | 不冲刺赢下一局 | 不用冲刺赢一局 |

### S2. Star goals — WRONG MEANING

English: “Win ROUNDS as {n} different elements” (one round with each). The Chinese says win ONE round (or the next one) using {n} elements, which cannot be done.

File: `areas/story/zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.goal.roundElements` | 用 {n} 种不同元素赢下一局 | 用 {n} 种不同元素各赢一局 |

### S3. Star goals — UNNATURAL

“被…击中最多 1 次” puts 最多 after the verb, English word order. Chinese puts the limit first.

File: `areas/story/zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.goal.hazardHits.one` | 被场地陷阱击中最多 1 次 | 最多被场地陷阱击中 1 次 |
| `story.goal.hazardHits.other` | 被场地陷阱击中最多 {n} 次 | 最多被场地陷阱击中 {n} 次 |
| `story.goal.skillHits.one` | 被{skill}击中最多 1 次 | 最多被{skill}击中 1 次 |
| `story.goal.skillHits.other` | 被{skill}击中最多 {n} 次 | 最多被{skill}击中 {n} 次 |

### S4. Star goals, Cragmuff (on the chapter 1 branch the key is story.goal.pillars) — UNNATURAL

“引冲撞撞上” (“bait charge-ram-ram-onto”) has to be read twice. The feat goal beside it says 石柱, so use that word too.

File: `areas/story/zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.goal.pillars.grumblecrag` | 引冲撞撞上 {n} 根柱子 | 引它撞上 {n} 根石柱 |

### S5. Star goals, Prismell — UNNATURAL

Garden path: reads as “relay to smash the shield's sunlight”, as if the sunlight belonged to the shield.

File: `areas/story/zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.goal.pillars.prismatail` | 接力打碎护盾的阳光 ×{n} | 传递能破盾的阳光 ×{n} |

### S6. Star goals, Lumiwick — UNNATURAL

“起飞 20 秒内击落 Lumiwick” does not say who takes off; it reads as if the player does.

File: `areas/story/zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.goal.feat.emberwing` | 起飞 20 秒内击落 Lumiwick，共 3 次 | Lumiwick 起飞后 20 秒内把它打落，共 3 次 |

### S7. Star goals, the Storm Twins — UNNATURAL

双子 already means the pair, so “两个双子” is “two pairs of twins”.

File: `areas/story/zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.goal.feat.storm-twins` | 2 秒内先后击败两个双子 | 2 秒内先后击败 Fizz 和 Crackle |

### S8. Stage rules on the card — UNNATURAL

Round is 局 in the glossary and in every star goal on the same card, but 回合 here. Two words for one thing on one screen (回合 also suggests turn-based).

File: `areas/story/zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.rule.crown` | 独占场中央的圆圈就能赢下这一回合。 | 独占场中央的圆圈就能赢下这一局。 |
| `story.rule.random` | 惊喜！每回合随机换英雄。 | 惊喜！每局随机换英雄。 |
| `story.rule.crown-chase` | 独占移动的圆圈就能赢下这一回合。 | 独占移动的圆圈就能赢下这一局。 |

### S9. Chapter 3, stage 2's rule — UNNATURAL

Same: 回合 for 局.

File: `areas/story/c3-zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.rule.random.c3` | 分身们替你选英雄，每回合换一个！ | 分身们替你选英雄，每局换一个！ |

### S10. Chapter 5, Trinket's doorstep, p. unless/parade — UNNATURAL

Same: 回合 for 局 (Trinket is announcing the stage's rule).

File: `areas/story/c5-zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.ch5.doorstep.parade` | 换装游行！每一回合，大家都变成别人！ | 换装游行！每一局，大家都变成别人！ |

### S11. Stage briefing, wave stages — UNNATURAL

Echoes are the owner's “violet copies”: chapter 1's card says 紫色分身, this says 复制体 (a lab word). And 把它们全送走 is a euphemism for seeing off the dead; elsewhere the story says 请走.

File: `areas/story/zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.brief.waves.one` | 一波回响：英雄的复制体，技能一个不少。把它们全送走。 | 一波回响：英雄的紫色分身，技能一个不少。把它们全请走。 |
| `story.brief.waves.other` | {n} 波回响：英雄的复制体，技能一个不少。把它们全送走。 | {n} 波回响：英雄的紫色分身，技能一个不少。把它们全请走。 |

### S12. World map and stage names — UNNATURAL

“Encore” is left in English in the middle of Chinese lines (Japanese and Korean translate it). Most Chinese players won't know the word; 返场 is what a performer's encore is called and fits the music theme.

File: `areas/story/zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.stage.encore` | {stage} · Encore | {stage} · 返场 |
| `storymap.encore` | Encore | 返场 |
| `storymap.encore.play` | Encore | 返场 |
| `storymap.encore.opens` | 三颗星解锁 Encore | 三颗星解锁返场 |
| `storymap.encore.won` | Encore · 已通关 | 返场 · 已通关 |

### S13. World map, the finale's stage type — UNNATURAL

The story's own word for a tussle is 切磋, dozens of times, and the scene it points to says 第一次切磋. 过招 is a second name for it.

File: `areas/storymap/zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `storymap.kind.first-tussle` | 第一次过招 | 第一次切磋 |

### S14. World map, stage type — UNNATURAL

The game's 2v2 mode is 组队 (PLAY screen, glossary). 团战 is a MOBA's big team fight, not a mode name.

File: `areas/storymap/zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `storymap.kind.teams` | 团战 | 组队 |

### S15. World map, prize sheet — UNNATURAL

The mode is 剧情 on the map's kicker and 剧情模式 in the Shop; here it is 故事模式.

File: `areas/storymap/zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `storymap.prize.onlyLine` | 没有。故事模式限定，尽情炫吧。 | 没有。剧情模式限定，尽情炫吧。 |

### S16. World map, the seven notes — UNNATURAL

The story sings 哆来咪发索拉西 (story.note.*), the map writes DO RE MI… and ends in SI. A player cannot match 索 to SOL at a glance. One name for one note; Japanese and Korean already use their own syllables on the map (ソ, 솔).

File: `areas/storymap/zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `storymap.note.1` | DO | 哆 |
| `storymap.note.2` | RE | 来 |
| `storymap.note.3` | MI | 咪 |
| `storymap.note.4` | FA | 发 |
| `storymap.note.5` | SOL | 索 |
| `storymap.note.6` | LA | 拉 |
| `storymap.note.7` | SI | 西 |

### S17. Chapter 1, the note's page — UNNATURAL

“找回了音” stops short: 音 alone after 找回 wants an owner. The finale already says it right (“七只守音兽都找回了自己的音”); the refrain should be the same line all the way.

File: `areas/story/c1-zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.ch1.noteBack` | 共鸣还在跑调。不过“哆”的守音兽找回了音。这是第一只，还有六只。 | 共鸣还在跑调。不过“哆”的守音兽找回了自己的音。这是第一只，还有六只。 |

### S18. Chapter 2, the note's page — UNNATURAL

“找回了音” stops short: 音 alone after 找回 wants an owner. The finale already says it right (“七只守音兽都找回了自己的音”); the refrain should be the same line all the way. Same as chapter 1.

File: `areas/story/c2-zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.ch2.noteBack` | “来”的守音兽找回了音。这是第二只，还有五只。 | “来”的守音兽找回了自己的音。这是第二只，还有五只。 |

### S19. Chapter 3, the note's page — UNNATURAL

“找回了音” stops short: 音 alone after 找回 wants an owner. The finale already says it right (“七只守音兽都找回了自己的音”); the refrain should be the same line all the way. Same as chapter 1.

File: `areas/story/c3-zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.ch3.noteBack` | “咪”的守音兽找回了音。这是第三只，还有四只。 | “咪”的守音兽找回了自己的音。这是第三只，还有四只。 |

### S20. Chapter 4, the note's page — UNNATURAL

“找回了音” stops short: 音 alone after 找回 wants an owner. The finale already says it right (“七只守音兽都找回了自己的音”); the refrain should be the same line all the way. Same as chapter 1.

File: `areas/story/c4-zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.ch4.noteBack` | “发”的守音兽找回了音。这是第四只，还有三只。 | “发”的守音兽找回了自己的音。这是第四只，还有三只。 |

### S21. Chapter 5, the note's page — UNNATURAL

“找回了音” stops short: 音 alone after 找回 wants an owner. The finale already says it right (“七只守音兽都找回了自己的音”); the refrain should be the same line all the way. Same as chapter 1.

File: `areas/story/c5-zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.ch5.noteBack` | “索”的守音兽找回了音。这是第五只，还有两只。 | “索”的守音兽找回了自己的音。这是第五只，还有两只。 |

### S22. Chapter 6, the note's page — UNNATURAL

“找回了音” stops short: 音 alone after 找回 wants an owner. The finale already says it right (“七只守音兽都找回了自己的音”); the refrain should be the same line all the way. Same as chapter 1.

File: `areas/story/c6-zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.ch6.noteBack` | “拉”的守音兽找回了音。这是第六只，还有一只。 | “拉”的守音兽找回了自己的音。这是第六只，还有一只。 |

### S23. Chapter 7, the note's page — UNNATURAL

“找回了音” stops short: 音 alone after 找回 wants an owner. The finale already says it right (“七只守音兽都找回了自己的音”); the refrain should be the same line all the way. Same as chapter 1.

File: `areas/story/c7-zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.ch7.noteBack` | “西”的守音兽找回了音。七个音都齐了，一个也不差。 | “西”的守音兽找回了自己的音。七个音都齐了，一个也不差。 |

### S24. Chapters 2 and 3, “the story so far” page — UNNATURAL

The same refrain as noteBack.

File: `areas/story/c2-zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.ch2.before.count` | 如今它跑调了。一只守音兽已经找回了音。还有六只。 | 如今它跑调了。一只守音兽已经找回了自己的音。还有六只。 |
| `story.ch3.before.count` | 如今它跑调了。两只守音兽已经找回了音。还有五只。 | 如今它跑调了。两只守音兽已经找回了自己的音。还有五只。 |

### S25. Chapter 4, “the story so far” page — UNNATURAL

The same refrain.

File: `areas/story/c4-zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.ch4.before.count` | 如今它跑调了。三只守音兽已经找回了音，可还是没好多少。 | 如今它跑调了。三只守音兽已经找回了自己的音，可还是没好多少。 |

### S26. Chapter 5, “the story so far” page — UNNATURAL

The same refrain.

File: `areas/story/c5-zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.ch5.before.count` | 四只守音兽已经找回了音。 | 四只守音兽已经找回了自己的音。 |

### S27. Chapter 6, “the story so far” page — UNNATURAL

The same refrain.

File: `areas/story/c6-zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.ch6.before.count` | 五只守音兽已经找回了音。 | 五只守音兽已经找回了自己的音。 |

### S28. Chapter 7, “the story so far” page — UNNATURAL

The same refrain.

File: `areas/story/c7-zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.ch7.previously.count` | 六只守音兽已经找回了音。 | 六只守音兽已经找回了自己的音。 |

### S29. Chapter 1, the gate, title — UNNATURAL

“老规矩敲门” lacks 按: it reads as “old rule knocks on the door”.

File: `areas/story/c1-zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.ch1.knock.title` | 老规矩敲门 | 按老规矩敲门 |

### S30. Chapter 1, last page (Acorn's well) — UNNATURAL

“井里” (a place) cannot be the one who hums and answers. The hook of the chapter should not be the line you read twice.

File: `areas/story/c1-zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.ch1.oneNight.hummedBack` | 这一次，井里哼着歌回应了。 | 这一次，井里有个声音哼了回来。 |

### S31. Chapter 1, last page, teaser — UNNATURAL

The chapter it announces is called 退潮的时候 (story.ch2.title). The teaser calls it 退潮. In English both are “Tide's Out”.

File: `areas/story/c1-zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.ch1.oneNight.next` | 第2章 · 退潮 · 敬请期待 | 第2章 · 退潮的时候 · 敬请期待 |

### S32. Chapter 2, how to win Tidelotl's stage — WRONG MEANING

The guide must say HOW: English “Lead Tidelotl's DIVE onto an island to strand it.” The Chinese only says “make Tidelotl run aground on the island”, so the dive to bait is lost.

File: `areas/story/c2-zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.win.c2-t8` | 让Tidelotl搁浅在岛上。然后戳破朋友们的泡泡，还有国王的泡泡。 | 引Tidelotl扑上小岛，让它搁浅。再戳破泡泡，救出朋友和国王。 |

### S33. Chapter 2, night, Glacelle — UNNATURAL

“总得有谁” is not said; the same phrase everywhere else in the story is 总得有人.

File: `areas/story/c2-zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.ch2.night.longerSlide` | 你们俩去吧。总得有谁给Tidelotl修一个更长的滑梯。 | 你们俩去吧。总得有人给Tidelotl修一个更长的滑梯。 |

### S34. Chapter 3, “last time” caption — UNNATURAL

The same note is 纸条 in chapter 2 (“里面有张纸条”, “一张旧纸条说”) and in the finale; here 字条.

File: `areas/story/c3-zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.ch3.previously` | 上回：潮水回家了。旧字条上说，曾有位园丁修好过共鸣。 | 上回：潮水回家了。旧纸条上说，曾有位园丁修好过共鸣。 |

### S35. Chapter 3, Shadopus's introduction and its twin line — UNNATURAL

“零个目击者” is a counted-out translation. Shadopus's own Lobby line already has it right: “八只手，零目击者。” A catchphrase must be one phrase.

File: `areas/story/c3-zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.ch3.row.witnesses` | 我是Shadopus。八只手，零个目击者。 | 我是Shadopus。八只手，零目击者。 |
| `story.ch3.twin.shadopus` | 八只手，十六只手。零个目击者。 | 八只手，十六只手。零目击者。 |

### S36. Chapter 3, Wick the lamplighter: titles, stage name and dialogue — UNNATURAL

“点灯的” is how you call a tradesman from across the street, and as a title it looks like half a sentence (“the one that lights…”). 点灯人 is the word (the lamplighter in The Little Prince).

File: `areas/story/c3-zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.ch3.wick.title` | 点灯的 | 点灯人 |
| `story.name.c3-s1` | 点灯的 | 点灯人 |
| `story.ch3.wick.scared` | 我是点灯的。我怕黑。 | 我是点灯人。我怕黑。 |
| `story.ch3.wick.why` | 所以我才当了点灯的。 | 所以我才当了点灯人。 |
| `story.ch3.wick.imWick` | 我是Wick，点灯的。 | 我是Wick，点灯人。 |
| `story.ch3.roof.lamplighter` | 看，点灯的又点亮了几盏。 | 看，点灯人又点亮了几盏。 |

### S37. Chapter 4, Auralynx; it returns in chapter 7 — UNNATURAL

A Chinese sentence is short of a 字, not a 词 (“少了最后一个字”). 词 follows English “word”.

File: `areas/story/c4-zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.ch4.opening.lastWord` | 共鸣听起来，像一句话少了最后一个词。 | 共鸣听起来，像一句话少了最后一个字。 |

### S38. Chapter 7, Auralynx and Voltkit on the transformer — UNNATURAL

As in chapter 4; the two chapters must keep the same word.

File: `areas/story/c7-zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.ch7.listen.lastWord` | 就算七个音都响，共鸣还是像一句话少了最后一个词。 | 就算七个音都响，共鸣还是像一句话少了最后一个字。 |
| `story.ch7.listen.whatWord` | 那到底是哪个词？！ | 那到底是哪个字？！ |

### S39. Chapter 4: 麻糬 (and the same word in the game's skills and quips) — UNNATURAL

麻糬 is the Taiwan spelling; the character 糬 is not in GB 2312, the mainland's basic character set, and many players can't read it. Mainland shops, menus and games write 麻薯. Change every place together (story, skills, quips), as Astrabun's skill is named after it.

File: `areas/story/c4-zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.ch4.bridge.toMakeMochi` | 可是做麻糬，就得坐得住。 | 可是做麻薯，就得坐得住。 |
| `story.ch4.bridge.guardMortar` | 所以我要捣麻糬，捣一整晚。帮我守着石臼？ | 所以我要捣麻薯，捣一整晚。帮我守着石臼？ |
| `story.ch4.bridge.nightmares` | 我预见到噩梦。它们闻到麻糬香了。一个不落，全来了。 | 我预见到噩梦。它们闻到麻薯香了。一个不落，全来了。 |
| `story.ch4.nest.bringMochi` | 我带麻糬！ | 我带麻薯！ |
| `story.ch4.morning.tryThis` | 尝尝这个，是麻糬。 | 尝尝这个，是麻薯。 |
| `story.ch4.morning.smelledMochi` | 在山谷那边就闻到麻糬香了，我就挖上来了。呃，飞上来的。 | 在山谷那边就闻到麻薯香了，我就挖上来了。呃，飞上来的。 |
| `story.keeper.mochi` | 一团麻糬 | 一团麻薯 |
| `story.why.c4-t7` | 别让噩梦碰到麻糬。守一整晚。 | 别让噩梦碰到麻薯。守一整晚。 |

### S40. Chapter 4, evening, the plan — UNNATURAL

“去找到它” is “go and find it” word for word; 找到 is a result, you can't set out to do it. The chapter's own summary says 把它找出来.

File: `areas/story/c4-zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.ch4.evening.weFindIt` | 有什么东西到处跑，把共鸣弄跑调了。那咱们就去找到它。 | 有什么东西到处跑，把共鸣弄跑调了。那咱们就去把它找出来。 |

### S41. Chapter 5, the gray stripe, the plan — UNNATURAL

The same “去找到它”.

File: `areas/story/c5-zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.ch5.gray.findIt` | 那就去找到它。别让它再毁掉别的。 | 那就去把它找出来。别让它再毁掉别的。 |

### S42. Chapter 5, Halcyra's entrance — UNNATURAL

经典 is an adjective; “经典着呢” as “being iconic” makes you stop. The joke survives as 当经典.

File: `areas/story/c5-zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.ch5.photo.sorryImLate` | 抱歉来晚了。刚才在别处经典着呢。 | 抱歉来晚了。刚才在别处当经典呢。 |

### S43. Chapter 5, Trinket's doorstep — UNNATURAL

Question “要换几套衣服？” (how many?), answer “每一套。” (each one) does not answer it, so the punch line misses.

File: `areas/story/c5-zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.ch5.doorstep.allOfThem` | 每一套。 | 全都换。 |

### S44. Chapter 6, first caption — UNNATURAL

Bare “有什么在笑” for “something is laughing” is translated; Chinese needs a noun.

File: `areas/story/c6-zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.ch6.opening.place` | 烛蜡峰。家家户户的炉子都是冷的。上面有什么在笑。 | 烛蜡峰。家家户户的炉子都是冷的。山顶上有个声音在笑。 |

### S45. Chapter 7 in the notebook — UNNATURAL

The same bare 有什么 as a subject, then 声音 a sentence later.

File: `areas/story/c7-zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.sofar.c7.two` | 有什么回应了第七个音。声音来自你最初出发的地方。 | 有个声音回应了第七个音，就来自你最初出发的地方。 |

### S46. Chapter 7, the tram's pole — UNNATURAL

“离开电线了” makes the pole sound as if it walked off. 脱线 is the word trolley drivers use.

File: `areas/story/c7-zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.ch7.listen.offTheWire` | 车顶的集电杆离开电线了。爬上车库屋顶，就能接回去。 | 车顶的集电杆脱线了。爬上车库屋顶，就能接回去。 |

### S47. Finale, the old Echoes — UNNATURAL

“有谁…切磋过” in a statement; Chinese says 有人.

File: `areas/story/finale-zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.finale.oldOnes` | 是很老的回响。早在我们之前，就有谁在这儿切磋过。 | 是很老的回响。早在我们之前，就有人在这儿切磋过。 |

### S48. Finale, Pyranda — UNNATURAL

The same 有谁.

File: `areas/story/finale-zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.finale.sameAsIDid` | 跟我那时候一样。有、有谁撞你一下，音就响了。 | 跟我那时候一样。有、有人撞你一下，音就响了。 |

### S49. Finale, the reveal, Auralynx — UNNATURAL

“从头到尾，就只是它” is “that's all it ever was” word for word and says little. The reveal's point is how small it is.

File: `areas/story/finale-zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.finale.thatsIt` | 就是它。这就是那个错音。从头到尾，就只是它。 | 就是它。这就是那个错音。原来从头到尾，就是这么个小家伙。 |

### S50. Finale, the reveal, Pyranda — UNNATURAL

It quotes Lumiwick, whose line in chapters 6 and 7 is “别让他们把它弄灭”. The quote should be word for word, as it is in English.

File: `areas/story/finale-zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.finale.lumiwickTold` | Lumiwick跟我说过：别让谁把它弄灭。当时我没听懂。 | Lumiwick跟我说过：别让他们把它弄灭。当时我没听懂。 |

### S51. Finale, Wombolder — UNNATURAL

“只是个新的音” is flat and translated, and misses the story's own thread: 新来的 (chapter 1, page 4: “新来的都要先切磋一场”) and the finale's summary (“只是新来的”).

File: `areas/story/finale-zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.finale.justNew` | 那它就不是错音。它只是个新的音。 | 那它就不是错音。它只是新来的。 |

### S52. Finale's fight, Snoozaku's shout — UNNATURAL

“吃点点心”: 点点 trips the eye (some/snack).

File: `areas/story/finale-zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.octave.bark.fa` | 唔……然后吃点点心…… | 唔……然后再来块点心…… |

### S53. Battle lines and labels — UNNATURAL

Punctuation: the story writes names tight against Chinese (Tidelotl的神殿, Barnacle船长的船); these leave a gap, sometimes in the same feed.

File: `areas/story/c2-zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.ch2.captainBarnacle` | Barnacle 船长 | Barnacle船长 |
| `story.encore.c2-t8` | Tidelotl 的每一击伤害都多 50%。 | Tidelotl的每一击伤害都多 50%。 |
| `story.line.c2TideBack` | Tidelotl 让潮水回来了。 | Tidelotl让潮水回来了。 |
| `story.encore.c3-t8` | Inkpurr 的每一击伤害都多 60%。 | Inkpurr的每一击伤害都多 60%。 |

### S54. Battle line — UNNATURAL

Punctuation: the same gap.

File: `areas/story/c5-zh-Hans.ts`

| Key | Today | New |
| --- | --- | --- |
| `story.line.c5Dims` | Prismell 暗了下来。 | Prismell暗了下来。 |

## Part 2: the game's words

Read: 6,844 lines, every zh-Hans file in `apps/client/src/i18n/areas/` on
`origin/main` 636c1d02 (21 files). Kept: 64 findings, 379 lines: 82 lines
WRONG MEANING, 297 UNNATURAL. About 200 of them are one word swapped for
the right one. Gone over twice. The new lines were not looked at on the
screens: check the few that grew on small buttons (`hub.seat.promote`,
`fighters.slot.*`, the raid skill names) at 667×375.

A line that needs more than one change shows its final form in every
finding it belongs to, so the rows can be applied in any order.

**Overall.** Most screens read like a Chinese game: quips, toasts, shop
texts and the Plaza are lively, 你 is kept throughout, no Traditional or
Japanese forms (麻糬 aside). The weak side is consistency: the areas were
clearly translated one by one, and the same thing has another name next
door.

1. **One thing, several names** (G22 to G48) is most of the list: skills
   and boss attacks in raid and Spire, 混战/大乱斗, 人机/机器人/AI, 局/回合,
   升格/觉醒, 梦主/做梦者/梦行者, 段位/排位, 玩家名片/个人资料, 照片/图片.
2. **Literal single words** (G1 to G20): Mirror Charge as a cavalry charge,
   a baku with an elephant's trunk, Sunfall as sunset, “reel in” as going
   home, robot antennae as insect feelers.
3. **Rules in the raid** (G3, G21, G59 to G61) follow the English word
   order; a player under pressure has to read them twice.

**Mentioned, no edit proposed**
- `raid.attack.eclipse` 日蚀 and the Shop's 日食 are both correct
  spellings; 日食 is the common one.
- Button names are quoted with 「」 in most files and “ ” in `front`.
- Seconds are “s” in most rite lines and 秒 in others, as in the English.
- `server.account.photo*` and `server.db.photo*` say 图片 where the
  screens say 照片; the reader never sees the two together.
- `shop.title.ascendant` 飞升者 is a title about the Spire's 升格 bosses;
  fine alone.

**About the English or the code, for whoever owns it**
- `accounts.ts` (lines 2052, 2276, 2353) adds English sentences to the
  translated errors (“The Shop needs…”, “Levels and seasons need the latest
  database update.”, “Missions need…”): every language shows them in
  English.
- `raid.attack.scorched-earth.tip` credits “Tidefin's Undertow”. Undertow
  is Tidelotl's attack; Tidefin has no skill of that name.
- The titles `wingbreaker` and `lone-phoenix` are Wicksnuffer and Lone Wick
  in the raid's file, Wingbreaker and Lone Phoenix in the Shop's.
- The English for Echoes still says “shadow copies” in the Spire
  (`spire.how.wavesText`, `spire.brief.lead`).

Looked at twice and dropped as taste: 属性 for elements, 超级单体
(Supercell's real term), 已就绪/已准备, the raid tips' 用出最强的技能,
`quips.mystowl.mindMaze`, `quips.terradon.aftershock`, 余烬俯冲, 践踏/跺脚.

### G1. Spire, Storm Twins (zone 7, floor 70) — WRONG MEANING

Mirror Charge is an ELECTRIC charge; 冲锋 is a cavalry charge, and 释放 is “cast”, so the rule reads “only the opposite sign can cast the mirror rush”. The raid has it right: 镜像充能, 放电.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `spire/zh-Hans.ts` | `spire.zone.7.bossLead` | 进化版 Fizz 和 Crackle。团本的规则照旧（让两条血量保持一致并同时击杀，跳过连接光束，被极性标记时找相反符号配对），但难度拉满：镜像冲锋只有相反符号能释放，所以队伍要分开应对双子；短路要全队一起站在光束上分担，还有连招，破绽更少。 | 进化版 Fizz 和 Crackle。团本的规则照旧（让两条血量保持一致并同时击杀，跳过连锁光束，被极性标记时找相反符号配对），但难度拉满：镜像充能时，只有符号相反的人能让它们放电，所以队伍要分开应对双子；短路要全队一起站在光束上分担，还有连招，破绽更少。 |
| `spire/zh-Hans.ts` | `spire.floor.70.description` | 新招式：镜像冲锋、短路 | 新招式：镜像充能、短路 |

### G2. Spire, Snoozaku (zone 4) — WRONG MEANING

象鼻 is an elephant's trunk. Snoozaku is a baku; the raid says 长鼻猛击. 坠星 is the raid's 流星雨.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `spire/zh-Hans.ts` | `spire.zone.4.bossReads` | 星星会落在你常躲的位置，站着不动输出会招来星星，象鼻猛击可能变成坠星（完整显示），它还会追杀跪下复活队友的人。 | 星星会落在你常躲的位置，站着不动输出会招来星星，长鼻猛击可能变成流星雨（变招后会重新完整预警），它还会追杀跪下复活队友的人。 |

### G3. Raid, Lumiwick: Bound Wicks — WRONG MEANING

English: step out IF the fuse runs out. The Chinese says to walk out BEFORE it burns down, which makes the party fail.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `raid/data-zh-Hans.ts` | `raid.attack.bound-wicks.summary` | 同时站满所有连结的圈。引线烧完前要走出来。 | 同时站满所有连结的圈。引线要是烧完了，赶紧走出来。 |

### G4. Raid, Prismell: Eclipse — WRONG MEANING

落日区 is “the sunset zone”. Sunfall is sunlight crashing down on the old window; the tip already says 阳光砸向.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `raid/data-zh-Hans.ts` | `raid.attack.eclipse.summary` | 天窗会移动。离开落日区；从新窗口接力。 | 天窗会移动。离开阳光砸落的圈，从新窗口接力。 |
| `raid/ui-zh-Hans.ts` | `raid.cue.eclipse` | 日蚀！离开落日区！光会从金色窗口打开。 | 日蚀！离开阳光砸落的圈！光会从金色窗口打开。 |

### G5. Raid, Prismell: heart open — WRONG MEANING

心脏打开 is open-heart surgery. The other bosses' HUD says 心脏暴露. The step quotes the HUD, so both must change together.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `raid/ui-zh-Hans.ts` | `raid.how.prismatail.3.action` | 一出现「心脏打开」就用出最强的技能。 | 一出现「心脏暴露」就用出最强的技能。 |
| `raid/ui-zh-Hans.ts` | `raid.hud.paperTorn` | 纸面破裂 · 心脏打开 | 纸面破裂 · 心脏暴露 |
| `raid/ui-zh-Hans.ts` | `raid.tip.prismatail` | 站在天窗光圈里，连上镜柱，按「转动镜子」来转动箭头。把大招留给打开的心脏。 | 站在天窗光圈里，连上镜柱，按「转动镜子」来转动箭头。把大招留给暴露的心脏。 |

### G6. Rooms: “lobby” of a room — WRONG MEANING

大厅 is the home Lobby. These lines mean the room before the match, which the game calls 房间 (match.phase.lobby 房间, the button 返回房间). Now a player is sent to the wrong place.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `server/zh-Hans.ts` | `server.room.teamLobby` | 只有在 2v2 大厅里才能换队。 | 只有在 2v2 房间里才能换队。 |
| `server/zh-Hans.ts` | `server.room.shuffleLobby` | 只有在 2v2 大厅里才能随机分队。 | 只有在 2v2 房间里才能随机分队。 |
| `server/zh-Hans.ts` | `server.room.changeInLobby` | 请在大厅里更换英雄。 | 请在房间里、开打前更换英雄。 |
| `server/zh-Hans.ts` | `server.room.refill` | 回到大厅把队伍补满吧。 | 回到房间把队伍补满吧。 |
| `server/zh-Hans.ts` | `server.room.rematchAll` | 再来一局需要所有人都在。回到大厅把房间补满吧。 | 再打一场需要所有人都在。先回到房间，把人补齐吧。 |
| `server/zh-Hans.ts` | `server.raid.host` | 只有团本房主才能在大厅里更换挑战。 | 只有团本房主才能在房间里更换挑战。 |
| `raid/ui-zh-Hans.ts` | `raid.result.disconnected` | 有队友掉线了。回到大厅重新凑齐队伍吧。 | 有队友掉线了。回到房间重新凑齐队伍吧。 |

### G7. Shop, robot skins — WRONG MEANING

“for its…” here means IN PLACE OF. The Chinese says the fin was made FOR the flame / the stone, and that the gorget covers the goggles. The Terradon Tank line already says 代替.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `shop/zh-Hans.ts` | `shop.skin.voltkit-stormcrown.text` | 噼啪作响紫色闪电的黑钢：雷霆王冠，护喉罩住护目镜和领巾 | 噼啪闪着紫电的黑钢：雷霆王冠和护喉，换下了护目镜和领巾 |
| `shop/zh-Hans.ts` | `shop.skin.cindrake-reactor.text` | 红色装甲、为火焰打造的镀铬冠鳍和反应堆核心 | 红色装甲、代替火焰的镀铬冠鳍和反应堆核心 |
| `shop/zh-Hans.ts` | `shop.skin.wombolder-bulldozer.text` | 棕色工程装甲、为石头打造的冠鳍和青柠灯光 | 棕色工程装甲、代替石头的冠鳍和青柠灯光 |

### G8. Shop, robot skins — WRONG MEANING

触角 is an insect's feelers. A robot's antenna is 天线. (Lumoth, a moth, keeps 触角.)

| File | Key | Today | New |
| --- | --- | --- | --- |
| `shop/zh-Hans.ts` | `shop.skin.mystowl-psi-core.text` | 粉色装甲、感应触角和青色灵能核心 | 粉色装甲、感应天线和青色灵能核心 |
| `shop/zh-Hans.ts` | `shop.skin.duskveil-phantom-os.text` | 紫罗兰装甲、兜帽上的触角和绿色核心 | 紫罗兰装甲、兜帽上的天线和绿色核心 |
| `shop/zh-Hans.ts` | `shop.skin.coilemur-tesla-frame.text` | 拉丝钢、线圈触角和黄色特斯拉灯 | 拉丝钢、线圈天线和黄色特斯拉灯 |
| `shop/zh-Hans.ts` | `shop.skin.shadopus-stealth-mk.text` | 靛蓝隐形装甲、触角和红色传感灯 | 靛蓝隐形装甲、天线和红色传感灯 |

### G9. Shop, Cindrake skins — WRONG MEANING

冠羽 is a feather crest. Cindrake's crest is flame; his skill says 焰冠. (Halcyra's 冠羽 is right.)

| File | Key | Today | New |
| --- | --- | --- | --- |
| `shop/zh-Hans.ts` | `shop.skin.cindrake-ashen.text` | 炭黑身体，余烬冠羽 | 炭黑身体，余烬焰冠 |
| `shop/zh-Hans.ts` | `shop.skin.cindrake-lime-flame.text` | 绿色火焰冠羽 | 绿色焰冠 |
| `shop/zh-Hans.ts` | `shop.skin.cindrake-blue-flame.text` | 清凉的蓝色冠羽和白热技能 | 清凉的蓝色焰冠和白热技能 |
| `shop/zh-Hans.ts` | `shop.skin.cindrake-sunforged.text` | 黑铁犄角和黑色狱火冠羽 | 黑铁犄角和黑色狱火焰冠 |

### G10. Plaza, fishing — WRONG MEANING

收竿 means to pack up and go home. When the fish bites you 提竿. The biggest button of the mini-game says “stop fishing”.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `plaza/zh-Hans.ts` | `plaza.fish.btn.bite` | 收竿！ | 提竿！ |
| `plaza/zh-Hans.ts` | `plaza.fish.hint.bite` | 咬钩啦！快收竿！ | 咬钩啦！快提竿！ |

### G11. Controls help, dash — WRONG MEANING

Meant: hop over ground attacks. 跳过 is also “skip”, so it reads “skip the ground attacks”.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `welcome/zh-Hans.ts` | `welcome.help.touch.dashWhat` | 躲子弹 · 跳过地面攻击 | 躲子弹 · 跳起来躲地面攻击 |

### G12. Raid rules — WRONG MEANING

The line promises the PvP RATING (积分) doesn't change; 段位 is the tier.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `raid/ui-zh-Hans.ts` | `raid.guide.rules.revive` | 单人：可自救复活一次，首领血量稍少。组队可以互相复活。团本不会影响你的 PvP 段位。 | 单人：可自救复活一次，首领血量稍少。组队可以互相复活。团本不会影响你的 PvP 积分。 |
| `raid/ui-zh-Hans.ts` | `raid.guide.rules.noRevive` | 单人：挑战 ★★★ 首领不能复活，首领血量稍少。组队可以互相复活。团本不会影响你的 PvP 段位。 | 单人：挑战 ★★★ 首领不能复活，首领血量稍少。组队可以互相复活。团本不会影响你的 PvP 积分。 |

### G13. Pets, server reply — WRONG MEANING

能量 is ultimate energy; a pet has 能力. The line also never says what to do.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `server/zh-Hans.ts` | `server.db.petAhead` | 这已经超过 {days} 天的能量了 | 能力最多只能提前买 {days} 天。 |

### G14. Room, watching — WRONG MEANING

直播 is a streamer's broadcast. This is watching a friend's match in real time.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `hub/zh-Hans.ts` | `hub.room.watch.text` | 大家准备好后，你就能直播观战。 | 大家都准备好后，你就能实时观战。 |

### G15. Chat, notifications blocked — WRONG MEANING

Drops the half that helps: how to allow them.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `chat/zh-Hans.ts` | `chat.push.note.blocked` | 浏览器设置里屏蔽了这个游戏的通知。 | 这个游戏的通知被屏蔽了。请在浏览器设置里允许。 |

### G16. Could not load: raids, levels, missions — WRONG MEANING

“暂时还没有” tells the player they have no records or missions. The lines show when loading failed (accounts.ts).

| File | Key | Today | New |
| --- | --- | --- | --- |
| `welcome/zh-Hans.ts` | `welcome.raids.unavailable` | 团本记录暂时还没有。 | 暂时看不到团本记录。 |
| `welcome/zh-Hans.ts` | `welcome.journey.unavailable` | 等级和赛季暂时还没有。 | 暂时看不到等级和赛季。 |
| `welcome/zh-Hans.ts` | `welcome.missions.unavailable` | 任务暂时还没有。 | 暂时看不到任务。 |

### G17. Missions, loading — WRONG MEANING

Reads “the first time the server ever answers”. Meant: as soon as it answers.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `progress/zh-Hans.ts` | `progress.missions.empty.text` | 服务器第一次回应时，今天的任务就会到啦。 | 服务器一回应，今天的任务就到啦。 |

### G18. Titles — WRONG MEANING

落天者 is one who fell from the sky; Skyfeller brings the sky down. 体育精神 is the idea of sportsmanship, not a person. 闺蜜 is a girl's girl friend, odd for a crag beast; 死党 is the joke.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `raid/data-zh-Hans.ts` | `raid.reward.skyfeller` | 落天者 | 伐天者 |
| `shop/zh-Hans.ts` | `shop.title.good-sport` | 体育精神 | 风度玩家 |
| `shop/zh-Hans.ts` | `shop.title.cragmuff-s-bestie` | Cragmuff 的好闺蜜 | Cragmuff 的死党 |

### G19. Quip, Tidefin — WRONG MEANING

上面 is “on top”. The joke is a sea creature out of the water.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `quips/zh-Hans.ts` | `quips.tidefin.dry` | 上面好干，谁来给我喷点水？ | 岸上好干，谁来给我喷点水？ |

### G20. Quips that name the PLAY button — WRONG MEANING

The button says 开打 in Chinese; no button says PLAY.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `quips/zh-Hans.ts` | `quips.common.letsGo` | 冲！呃，你先点一下PLAY。 | 冲！呃，你得先点一下「开打」。 |
| `quips/zh-Hans.ts` | `quips.poked.notButton` | 我是英雄，不是按钮！去点PLAY！ | 我是英雄，不是按钮！去点「开打」！ |

### G21. Raid and Spire: an attack that changes halfway — WRONG MEANING

The rule is: the attack changes, a full new warning is drawn, dodge the NEW one. “按现在画出来的反应” breaks off (react to the drawn what?), and in the Spire a bare （完整显示） does not say what is shown.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `raid/data-zh-Hans.ts` | `raid.chapter.ascendant.grumblecrag.2.detail` | 重击可能中途变成齐射或喷发：新警告会完整显示，按现在画出来的反应。它会追杀跪下复活队友的人。齐射会接喷发。 | 重击可能中途变成齐射或喷发：变招后会重新完整预警，照新的预警躲。它会追杀跪下复活队友的人。齐射会接喷发。 |
| `raid/data-zh-Hans.ts` | `raid.chapter.ascendant.tidewyrm.2.detail` | 潜袭的涟漪可能沉下去变成间歇泉线：新警告会完整显示，按现在画出来的反应。浪墙过去后，间歇泉会在你脚下喷发。它会追杀跪下复活队友的人。 | 潜袭的涟漪可能沉下去变成间歇泉线：变招后会重新完整预警，照新的预警躲。浪墙过去后，间歇泉会在你脚下喷发。它会追杀跪下复活队友的人。 |
| `raid/data-zh-Hans.ts` | `raid.chapter.ascendant.somnara.2.detail` | 长鼻猛击可能中途变成流星雨：新警告会完整显示，按现在画出来的反应。噩梦会把流星砸向踩错的人，梦潮落下后清醒的踏板会响起摇篮曲。它会追杀跪下复活队友的人。 | 长鼻猛击可能中途变成流星雨：变招后会重新完整预警，照新的预警躲。噩梦会把流星砸向踩错的人，梦潮落下后清醒的踏板会响起摇篮曲。它会追杀跪下复活队友的人。 |
| `raid/data-zh-Hans.ts` | `raid.chapter.ascendant.prismatail.2.detail` | 棱光长枪可能中途弯成光环压缩：新警告会完整显示，按现在画出来的反应。日蚀落下后会朝站在旧光里的人射出光枪。光环收拢时光枪也可能飞来。它会追杀跪下复活队友的人。 | 棱光长枪可能中途弯成光环压缩：变招后会重新完整预警，照新的预警躲。日蚀落下后会朝站在旧光里的人射出光枪。光环收拢时光枪也可能飞来。它会追杀跪下复活队友的人。 |
| `raid/data-zh-Hans.ts` | `raid.chapter.ascendant.emberwing.2.detail` | 俯冲可能中途变成熄焰狂风：新警告会完整显示，按现在画出来的反应。点燃灯芯后，Lumiwick 会朝其中一团新火吹：守火人必须顶住。顶住的守火人头上会落下余烬。它会追杀跪下复活队友的人。 | 俯冲可能中途变成熄焰狂风：变招后会重新完整预警，照新的预警躲。点燃灯芯后，Lumiwick 会朝其中一团新火吹：守火人必须顶住。顶住的守火人头上会落下余烬。它会追杀跪下复活队友的人。 |
| `raid/data-zh-Hans.ts` | `raid.chapter.ascendant.storm-twins.2.detail` | 短路会让连线过载：一道跳不过去的粗光束。一起站上去分摊电击，否则电弧会扫过整个场地；分摊过的地面会变成静电，所以要走开。两名队员在场时，镜像充能期间攻击不会停；三名时，两个双子都会放每一次连锁闪电和雷鸣。双子冲锋可能中途变成连锁光束：新警告会完整显示。它们会追杀跪下复活队友的人。 | 短路会让连线过载：一道跳不过去的粗光束。一起站上去分摊电击，否则电弧会扫过整个场地；分摊过的地面会变成静电，所以要走开。两名队员在场时，镜像充能期间攻击不会停；三名时，两只都会放每一次连锁闪电和雷鸣。双子冲锋可能中途变成连锁光束：变招后会重新完整预警。它们会追杀跪下复活队友的人。 |
| `raid/data-zh-Hans.ts` | `raid.chapter.ascendant.gloomshade.3.detail` | 节奏变快。突刺可能中途沉入黑暗变成猛扑：按现在画出来的反应。真身落在灯光里会有影子：趁影子消失前打它。站着不动输出会招来猛扑。 | 节奏变快。突刺可能中途沉入黑暗变成猛扑：照新画出的预警躲。真身落在灯光里会有影子：趁影子消失前打它。站着不动输出会招来猛扑。 |
| `spire/zh-Hans.ts` | `spire.zone.1.bossReads` | 喷发会落在你常躲的位置，站着不动输出会招来践踏，猛击可能中途变成别的招式（完整显示），它还会追杀跪下复活队友的人。 | 喷发会落在你常躲的位置，站着不动输出会招来践踏，猛击可能中途变成别的招式（变招后会重新完整预警），它还会追杀跪下复活队友的人。 |
| `spire/zh-Hans.ts` | `spire.zone.2.bossReads` | 间歇泉会在你常躲的位置喷出，站着不动输出会招来间歇泉线，扑击可能沉下去变成间歇泉（完整显示），它还会追杀跪下复活队友的人。 | 间歇泉会在你常躲的位置喷出，站着不动输出会招来间歇泉线，扑击可能沉下去变成间歇泉（变招后会重新完整预警），它还会追杀跪下复活队友的人。 |
| `spire/zh-Hans.ts` | `spire.zone.3.bossReads` | 猛扑会落在你常躲的位置，月光池则远离那里，站着不动输出会招来猛扑，冲刺可能沉入黑暗再变成猛扑（完整显示），它还会追杀跪下复活队友的人。 | 猛扑会落在你常躲的位置，月光池则远离那里，站着不动输出会招来猛扑，突刺可能沉入黑暗再变成猛扑（变招后会重新完整预警），它还会追杀跪下复活队友的人。 |
| `spire/zh-Hans.ts` | `spire.zone.4.bossReads` (also G2) | 星星会落在你常躲的位置，站着不动输出会招来星星，象鼻猛击可能变成坠星（完整显示），它还会追杀跪下复活队友的人。 | 星星会落在你常躲的位置，站着不动输出会招来星星，长鼻猛击可能变成流星雨（变招后会重新完整预警），它还会追杀跪下复活队友的人。 |
| `spire/zh-Hans.ts` | `spire.zone.5.bossReads` | 光环会合拢在你常躲去的位置，站着不动输出会招来棱镜长枪，棱镜长枪可能弯成光环碾压（完整显示），它还会追杀跪下复活队友的人。 | 光环会合拢在你常躲去的位置，站着不动输出会招来棱光长枪，棱光长枪可能弯成光环压缩（变招后会重新完整预警），它还会追杀跪下复活队友的人。 |
| `spire/zh-Hans.ts` | `spire.zone.6.bossReads` | 余烬会落在你常躲去的位置，站着不动输出会招来俯冲，俯冲可能变成熄焰狂风（完整显示），它还会追杀跪下复活队友的人。 | 余烬会落在你常躲去的位置，站着不动输出会招来俯冲，俯冲可能变成熄焰狂风（变招后会重新完整预警），它还会追杀跪下复活队友的人。 |
| `spire/zh-Hans.ts` | `spire.zone.7.bossReads` | 连锁闪电会落在你常躲去的位置，站着不动输出会招来雷鸣，双子突袭可能变成连接光束（完整显示），它们还会追杀跪下复活队友的人。 | 连锁闪电会落在你常躲去的位置，站着不动输出会招来雷鸣，双子冲锋可能变成连锁光束（变招后会重新完整预警），它们还会追杀跪下复活队友的人。 |

### G22. Raid Hall, fighters with a trick: skill names — UNNATURAL

The raid calls 21 skills by another name than the skill's own card, so a player looks for a skill that doesn't exist. The new names are the ones in skills.name.*. One is a WRONG MEANING besides, 冠羽闪光 (feather flash): Crest Flare is a flame crest erupting.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `raid/data-zh-Hans.ts` | `raid.skill.facet-guard` | 棱面护盾 | 棱面守护 |
| `raid/data-zh-Hans.ts` | `raid.skill.kindle` | 引燃 | 点燃 |
| `raid/data-zh-Hans.ts` | `raid.skill.warm-spring` | 暖泉 | 暖暖温泉 |
| `raid/data-zh-Hans.ts` | `raid.skill.tunnel` | 地道 | 遁地 |
| `raid/data-zh-Hans.ts` | `raid.skill.magma-leap` | 熔岩跃 | 岩浆跃击 |
| `raid/data-zh-Hans.ts` | `raid.skill.radiant-flare` | 辉耀闪光 | 辉光信号弹 |
| `raid/data-zh-Hans.ts` | `raid.skill.haunted-lantern` | 幽灵灯笼 | 闹鬼灯笼 |
| `raid/data-zh-Hans.ts` | `raid.skill.crest-flare` | 冠羽闪光 | 焰冠喷发 |
| `raid/data-zh-Hans.ts` | `raid.skill.mind-maze` | 心智迷宫 | 心灵迷宫 |
| `raid/data-zh-Hans.ts` | `raid.skill.shade-crawl` | 暗影潜行 | 暗影爬行 |
| `raid/data-zh-Hans.ts` | `raid.skill.moon-hop` | 月跳 | 月跃 |
| `raid/data-zh-Hans.ts` | `raid.skill.sunfire-pillar` | 日焰柱 | 日炎之柱 |
| `raid/data-zh-Hans.ts` | `raid.skill.heat-cracks` | 热裂 | 炽热裂纹 |
| `raid/data-zh-Hans.ts` | `raid.skill.river-dash` | 河流冲刺 | 激流冲刺 |
| `raid/data-zh-Hans.ts` | `raid.skill.wing-dust` | 翅粉 | 翅鳞粉 |
| `raid/data-zh-Hans.ts` | `raid.skill.focus-shot` | 专注射击 | 聚焦射击 |
| `raid/data-zh-Hans.ts` | `raid.skill.grudge-thump` | 记仇重击 | 记仇重踏 |
| `raid/data-zh-Hans.ts` | `raid.skill.mochi-pound` | 捣年糕 | 捣麻薯 |
| `raid/data-zh-Hans.ts` | `raid.skill.warm-spring-and-sunlink` | 暖泉和阳光链 | 暖暖温泉和阳光连结 |
| `raid/data-zh-Hans.ts` | `raid.skill.burrow-rush-and-landslide` | 钻地冲锋和山崩 | 掘地冲锋和山崩 |
| `raid/data-zh-Hans.ts` | `raid.skill.aura-quill-and-focus-shot` | 灵光羽和专注射击 | 灵光羽箭和聚焦射击 |
| `raid/data-zh-Hans.ts` | `raid.attack.dive-bomb.tip` | 侧移离开锁定路线。俯冲会留下持续 4 秒的燃烧轨迹。Auralynx 可以用棱面护盾反弹它。 | 侧移离开锁定路线。俯冲会留下持续 4 秒的燃烧轨迹。Auralynx 可以用棱面守护反弹它。 |
| `raid/data-zh-Hans.ts` | `raid.attack.link-beam.tip` | 跳过亮带或离开它的路线。第 2 阶段起铜柱会让它弯折。棱面护盾能把它反弹到双子身上。 | 跳过亮带或离开它的路线。第 2 阶段起铜柱会让它弯折。棱面守护能把它反弹到其中一只身上。 |
| `raid/data-zh-Hans.ts` | `raid.attack.volley.tip` | 离开扇形区，或让石柱挡在你和首领之间。Auralynx 的棱面护盾能挡住。 | 离开扇形区，或让石柱挡在你和首领之间。Auralynx 的棱面守护能挡住。 |
| `raid/data-zh-Hans.ts` | `raid.perk.grumblecrag.pangrove` | 钻到地下（地道）时，岩石齐射从你头顶飞过。 | 钻到地下（遁地）时，岩石齐射从你头顶飞过。 |
| `raid/data-zh-Hans.ts` | `raid.perk.storm-twins.pangrove` | 钻到地下（地道）时，极性碰不到你。 | 钻到地下（遁地）时，极性碰不到你。 |
| `raid/data-zh-Hans.ts` | `raid.perk.gloomshade.sunbara` | 在你泉水里或被阳光链连着的队友会被净化诅咒。 | 在你泉水里或被阳光连结连着的队友会被净化诅咒。 |
| `raid/data-zh-Hans.ts` | `raid.perk.emberwing.lumoth` | 你的翅粉对空中的 Lumiwick 造成全额伤害。 | 你的翅鳞粉对空中的 Lumiwick 造成全额伤害。 |

### G23. Spire against raid: boss attacks — UNNATURAL

The Spire says these are the raid's own attacks, then gives them other names. The raid's names win.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `spire/zh-Hans.ts` | `spire.zone.7.bossLead` (also G1) | 进化版 Fizz 和 Crackle。团本的规则照旧（让两条血量保持一致并同时击杀，跳过连接光束，被极性标记时找相反符号配对），但难度拉满：镜像冲锋只有相反符号能释放，所以队伍要分开应对双子；短路要全队一起站在光束上分担，还有连招，破绽更少。 | 进化版 Fizz 和 Crackle。团本的规则照旧（让两条血量保持一致并同时击杀，跳过连锁光束，被极性标记时找相反符号配对），但难度拉满：镜像充能时，只有符号相反的人能让它们放电，所以队伍要分开应对双子；短路要全队一起站在光束上分担，还有连招，破绽更少。 |
| `spire/zh-Hans.ts` | `spire.zone.7.bossReads` (also G21) | 连锁闪电会落在你常躲去的位置，站着不动输出会招来雷鸣，双子突袭可能变成连接光束（完整显示），它们还会追杀跪下复活队友的人。 | 连锁闪电会落在你常躲去的位置，站着不动输出会招来雷鸣，双子冲锋可能变成连锁光束（变招后会重新完整预警），它们还会追杀跪下复活队友的人。 |
| `spire/zh-Hans.ts` | `spire.zone.6.bossLead` | 进化版 Lumiwick。团本的规则照旧（同时点亮三个火盆把它打下来，攻击露出的核心，跳过火环，远离燃烧的地面），但难度拉满：熄焰狂风会吹灭火盆，除非有人站在火盆的圈里；缚芯把火盆绑在一起，只有每个被绑的圈都有人守着才会点燃；每次落地后它都会再飞起来，还有连招，破绽更少。 | 进化版 Lumiwick。团本的规则照旧（同时点亮三个火盆把它打下来，攻击露出的核心，跳过火环，远离燃烧的地面），但难度拉满：熄焰狂风会吹灭火盆，除非有人站在火盆的圈里；连结灯芯把火盆绑在一起，只有每个被绑的圈都有人守着才会点燃；每次落地后它都会再飞起来，还有连招，破绽更少。 |
| `spire/zh-Hans.ts` | `spire.floor.60.description` | 新招式：熄焰狂风、缚芯 | 新招式：熄焰狂风、连结灯芯 |
| `spire/zh-Hans.ts` | `spire.floor.20.description` | 新招式：碎浪之墙、间歇泉线 | 新招式：浪墙、间歇泉线 |
| `spire/zh-Hans.ts` | `spire.floor.15.description` | 回响队长 Glacelle · 援军与泡泡齐射 | 回响队长 Glacelle · 援军与泡泡弹幕 |
| `spire/zh-Hans.ts` | `spire.mechanic.bubbles.borrowed` | Tidelotl 的泡泡齐射 | Tidelotl 的泡泡弹幕 |
| `spire/zh-Hans.ts` | `spire.floor.25.description` | 回响队长 Duskveil · 援军与抓握之手 | 回响队长 Duskveil · 援军与暗影之手 |
| `spire/zh-Hans.ts` | `spire.mechanic.hands.borrowed` | Inkpurr 的抓握之手 | Inkpurr 的暗影之手 |
| `spire/zh-Hans.ts` | `spire.mechanic.hands.cue` | 抓握之手——快踩亮格！ | 暗影之手——快踩亮格！ |
| `spire/zh-Hans.ts` | `spire.floor.10.description` | 新招式：雪崩冲锋、双重猛击 | 新招式：雪崩冲锋、双重重击 |
| `spire/zh-Hans.ts` | `spire.zone.5.bossReads` (also G21) | 光环会合拢在你常躲去的位置，站着不动输出会招来棱镜长枪，棱镜长枪可能弯成光环碾压（完整显示），它还会追杀跪下复活队友的人。 | 光环会合拢在你常躲去的位置，站着不动输出会招来棱光长枪，棱光长枪可能弯成光环压缩（变招后会重新完整预警），它还会追杀跪下复活队友的人。 |
| `spire/zh-Hans.ts` | `spire.floor.45.description` | 回响队长 Halcyra · 援军与棱镜长枪 | 回响队长 Halcyra · 援军与棱光长枪 |
| `spire/zh-Hans.ts` | `spire.mechanic.lances.borrowed` | Prismell 的棱镜长枪 | Prismell 的棱光长枪 |
| `spire/zh-Hans.ts` | `spire.mechanic.lances.cue` | 棱镜长枪——侧移躲开红线！ | 棱光长枪——侧移躲开红线！ |
| `spire/zh-Hans.ts` | `spire.floor.35.description` | 回响队长 Mystowl · 援军与坠星 | 回响队长 Mystowl · 援军与流星雨 |
| `spire/zh-Hans.ts` | `spire.mechanic.stars.borrowed` | Snoozaku 的坠星 | Snoozaku 的流星雨 |
| `spire/zh-Hans.ts` | `spire.mechanic.stars.cue` | 坠星——离开脚下的星标！ | 流星雨——离开脚下的星标！ |
| `spire/zh-Hans.ts` | `spire.floor.40.description` | 新招式：双生之梦、梦潮 | 新招式：双梦、梦潮 |
| `spire/zh-Hans.ts` | `spire.zone.3.bossReads` (also G21) | 猛扑会落在你常躲的位置，月光池则远离那里，站着不动输出会招来猛扑，冲刺可能沉入黑暗再变成猛扑（完整显示），它还会追杀跪下复活队友的人。 | 猛扑会落在你常躲的位置，月光池则远离那里，站着不动输出会招来猛扑，突刺可能沉入黑暗再变成猛扑（变招后会重新完整预警），它还会追杀跪下复活队友的人。 |
| `spire/zh-Hans.ts` | `spire.floor.30.description` | 新招式：夜幕降临、暗影猛扑 | 新招式：夜幕、暗影猛扑 |

### G24. Spire: Ascendant bosses — UNNATURAL

The glossary and the raid say 升格. 觉醒 is Awakening, the stages of a Mythical skin.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `spire/zh-Hans.ts` | `spire.card.lineLocked` | 一波波回响、精英和觉醒首领 | 一波波回响、精英和升格首领 |
| `spire/zh-Hans.ts` | `spire.zone.1.ascendant` | 觉醒 Cragmuff | 升格 Cragmuff |
| `spire/zh-Hans.ts` | `spire.zone.2.ascendant` | 觉醒 Tidelotl | 升格 Tidelotl |
| `spire/zh-Hans.ts` | `spire.zone.3.ascendant` | 觉醒 Inkpurr | 升格 Inkpurr |
| `spire/zh-Hans.ts` | `spire.zone.4.ascendant` | 觉醒 Snoozaku | 升格 Snoozaku |
| `spire/zh-Hans.ts` | `spire.zone.5.ascendant` | 觉醒 Prismell | 升格 Prismell |
| `spire/zh-Hans.ts` | `spire.zone.6.ascendant` | 觉醒 Lumiwick | 升格 Lumiwick |
| `spire/zh-Hans.ts` | `spire.zone.7.ascendant` | 觉醒 Storm Twins | 升格 Storm Twins |

### G25. Snoozaku: the Dreamer — UNNATURAL

One role, three names: 梦主 in the raid, 做梦者 in the Spire, 梦行者 (sleepwalker) in the server's reply.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `spire/zh-Hans.ts` | `spire.zone.4.bossLead` | 进化版 Snoozaku。团本的规则照旧（做梦者报出符文，按顺序踩踏板，跳过摇篮曲光环，叫醒睡着的人），但难度拉满：两个做梦者各看到一半符文，梦潮只有先知能读懂（由先知报出唯一清醒的踏板），还有连招，破绽更少。 | 进化版 Snoozaku。团本的规则照旧（梦主报出符文，按顺序踩踏板，跳过摇篮曲光环，叫醒睡着的人），但难度拉满：两个梦主各看到一半符文，梦潮只有先知能读懂（由先知报出唯一清醒的踏板），还有连招，破绽更少。 |
| `server/zh-Hans.ts` | `server.raid.rune` | 只有清醒的梦行者才能呼叫符文。呼叫之间请稍等。 | 只有清醒的梦主才能喊符文。喊完一个，稍等再喊下一个。 |

### G26. The Spire's name — UNNATURAL

The mode is called Spire on its button and screens; here it is 尖塔, in titles 高塔.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `fighters/zh-Hans.ts` | `fighters.skin.howShards` | 用{name}收集 {n} 个虚空碎片：团本、尖塔和玩家对战 | 用{name}收集 {n} 个虚空碎片：团本、Spire 和玩家对战 |
| `fighters/zh-Hans.ts` | `fighters.guide.spire` | 尖塔新楼层 | Spire 新楼层 |
| `fighters/zh-Hans.ts` | `fighters.toast.playing` | 现在使用{name}。用它打团本、尖塔和对战就能收集它的虚空碎片。 | 现在使用{name}。用它打团本、Spire 和对战就能收集它的虚空碎片。 |
| `fighters/zh-Hans.ts` | `fighters.pet.note` | 剩余时间会叠加。能力对机器人、Boss和尖塔有效；和玩家对战时宠物只负责陪伴。 | 剩余时间会叠加。能力对人机、首领和 Spire 有效；和玩家对战时宠物只负责陪伴。 |
| `progress/zh-Hans.ts` | `progress.pets.fair` | 能力对人机、首领和尖塔有效，人机也会带一只同种宠物。和玩家对战时，宠物只负责陪你玩。能力沉睡后宠物依然是你的；皮肤永久归你。 | 能力对人机、首领和 Spire 有效，人机也会带一只同种宠物。和玩家对战时，宠物只负责陪你玩。能力沉睡后宠物依然是你的；皮肤永久归你。 |
| `server/zh-Hans.ts` | `server.account.spireSave` | 尖塔进度没能保存。 | Spire 进度没能保存。 |
| `server/zh-Hans.ts` | `server.account.spireOff` | 尖塔进度暂时无法读取。 | Spire 进度暂时无法读取。 |
| `shop/zh-Hans.ts` | `shop.title.earthshaker-of-the-spire` | 高塔撼地者 | Spire 撼地者 |
| `shop/zh-Hans.ts` | `shop.title.tidecaller-of-the-spire` | 高塔唤潮者 | Spire 唤潮者 |
| `shop/zh-Hans.ts` | `shop.title.lanternbane-of-the-spire` | 高塔灭灯者 | Spire 灭灯者 |
| `shop/zh-Hans.ts` | `shop.title.dreambreaker-of-the-spire` | 高塔破梦者 | Spire 破梦者 |
| `shop/zh-Hans.ts` | `shop.title.sunbreaker-of-the-spire` | 高塔破日者 | Spire 破日者 |
| `shop/zh-Hans.ts` | `shop.title.flamebreaker-of-the-spire` | 高塔破焰者 | Spire 破焰者 |
| `shop/zh-Hans.ts` | `shop.title.stormbreaker-of-the-spire` | 高塔破暴者 | Spire 破暴者 |

### G27. Round: 回合 — UNNATURAL

The glossary says 局, and the fight itself says 本局. 回合 is also “turn”, as in a turn-based game.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `players/zh-Hans.ts` | `players.history.roundsTo` | 回合 {won} 比 {lost} | 局数 {won} 比 {lost} |
| `players/zh-Hans.ts` | `players.history.rounds` | 回合 {score} | 局数 {score} |
| `misc/zh-Hans.ts` | `misc.share.statsRounds` | {rounds} 回合 · {dmg} 伤害 · {kos} 击倒 | {rounds} 局 · {dmg} 伤害 · {kos} 击倒 |
| `progress/zh-Hans.ts` | `progress.journey.arcade.ultimate-overload.text` | 大招充能快四倍。能量球和短回合让节奏一直高能。 | 大招充能快四倍。能量球和短局让节奏一直高能。 |
| `hub/zh-Hans.ts` | `hub.modes.roulette.line` | 不用选：每回合随机一位英雄。直接开打！ | 不用选：每局随机一位英雄。直接开打！ |
| `hub/zh-Hans.ts` | `hub.modes.roulette.ask.two` | 就我们 = 1v1，每回合随机英雄。人机补位 = 加两个人机，变成 4 人混战。 | 就我们 = 1v1，每局随机英雄。人机补位 = 加两个人机，变成 4 人混战。 |
| `hub/zh-Hans.ts` | `hub.modes.roulette.ask.three` | 就我们 = 3 人混战，每回合随机英雄。人机补位 = 加一个人机，凑满 4 人。 | 就我们 = 3 人混战，每局随机英雄。人机补位 = 加一个人机，凑满 4 人。 |
| `hub/zh-Hans.ts` | `hub.pick.roulette.textUs` | 每回合每人随机一位英雄。没有人机，只有自己人。 | 每局每人随机一位英雄。没有人机，只有自己人。 |
| `hub/zh-Hans.ts` | `hub.pick.roulette.text` | 每回合每人随机一位英雄。全员准备后，空位由人机补上。 | 每局每人随机一位英雄。全员准备后，空位由人机补上。 |
| `raid/data-zh-Hans.ts` | `raid.reward.mountainborn.description` | 每回合在碎石迸发中登场 | 每局在碎石迸发中登场 |
| `raid/data-zh-Hans.ts` | `raid.reward.riptide.description` | 每回合从水花里冲出来 | 每局从水花里冲出来 |
| `raid/data-zh-Hans.ts` | `raid.reward.shadowstep.description` | 每回合从影子池里升起 | 每局从影子池里升起 |
| `progress/zh-Hans.ts` | `progress.missionHelp.teams-unharmed` | 完整赢下一场2v2组队对战，且你的英雄在任何回合都没被击倒。队友被击倒没关系。人机对战没有最短时长要求；玩家对战至少要持续20秒。 | 完整赢下一场2v2组队对战，且你的英雄在任何一局都没被击倒。队友被击倒没关系。人机对战没有最短时长要求；玩家对战至少要持续20秒。 |

### G28. 局 used for a whole match or run — UNNATURAL

局 is a round. A match is 对战 / 一场, a raid run 一场.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `misc/zh-Hans.ts` | `misc.pwa.afterMatch` | 本局结束后更新 | 对战结束后更新 |
| `misc/zh-Hans.ts` | `misc.records.failed` | 这局没能存进你的战绩。 | 这场对战没能存进你的战绩。 |
| `raid/data-zh-Hans.ts` | `raid.reward.rockslide-flex.goal` | 壮举：一局里每次冲锋都撞上石柱（至少 3 次） | 壮举：一场团本里每次冲锋都撞上石柱（至少 3 次） |
| `raid/data-zh-Hans.ts` | `raid.reward.splashdown.goal` | 壮举：一局里让 Tidelotl 搁浅 4 次 | 壮举：一场团本里让 Tidelotl 搁浅 4 次 |
| `raid/data-zh-Hans.ts` | `raid.reward.crescent-bow.goal` | 壮举：整局没有人打到分身 | 壮举：整场团本没有人打到分身 |
| `raid/ui-zh-Hans.ts` | `raid.playHow.solo.pause` | 断线时这一局会等你。 | 断线也不怕，这场团本会等你。 |
| `progress/zh-Hans.ts` | `progress.missionHelp.ults` | 攒满大招能量，然后在对战或团本中释放4号技能。可以跨多局累计，直到达成目标。EX技能不算大招。 | 攒满大招能量，然后在对战或团本中释放4号技能。可以跨场累计，直到达成目标。EX技能不算大招。 |
| `progress/zh-Hans.ts` | `progress.missionHelp.minutes` | 打完对战或团本。已完成对局的战斗时间会累计，短局剩下的秒数也算；进度按整分钟显示。菜单里的时间不算。不需要一局内达成目标。 | 打完对战或团本。已完成对局的战斗时间会累计，短局剩下的秒数也算；进度按整分钟显示。菜单里的时间不算。不用一场就达成目标。 |

### G29. Free-for-all: 大乱斗 — UNNATURAL

The glossary says 混战, and so do hub.modes.alone.line and server.room.partyMode. (大乱斗 is also the name of another game.)

| File | Key | Today | New |
| --- | --- | --- | --- |
| `hub/zh-Hans.ts` | `hub.mode.ffa` | 大乱斗 | 混战 |
| `hub/zh-Hans.ts` | `hub.modes.ffa` | 大乱斗 | 混战 |
| `hub/zh-Hans.ts` | `hub.quick.ffaSearch` | 大乱斗匹配 | 混战匹配 |
| `hub/zh-Hans.ts` | `hub.play.partyRoom` | 组队时请选择房间：1v1、2v2、大乱斗或首领团本。 | 组队时请选择房间：1v1、2v2、混战或首领团本。 |
| `hub/zh-Hans.ts` | `hub.play.partyBig` | 你的队伍有 {n} 人：请选 2v2 组队、大乱斗或首领团本。 | 你的队伍有 {n} 人：请选 2v2 组队、混战或首领团本。 |
| `match/zh-Hans.ts` | `match.mode.ffaPlayers` | 大乱斗 · {n} 人 | 混战 · {n} 人 |
| `match/zh-Hans.ts` | `match.result.ffaLoss` | {name} 赢下大乱斗 | {name} 赢下混战 |
| `progress/zh-Hans.ts` | `progress.journey.earn.xp` | 和玩家对战：赢{win} XP，输{loss} XP（大乱斗赢过一局但输了：{ffa} XP）。AI对战：{bot} XP。团本通关：按Boss星级{one} / {two} / {three} XP，每天前{full}次之后减半。团本挑战每打到一个阶段得{phase} XP。每日任务+50 XP。每日火花：每天最先获得的{spark} XP翻倍。 | 和玩家对战：赢{win} XP，输{loss} XP（混战赢过一局但输了：{ffa} XP）。人机对战：{bot} XP。团本通关：按首领星级{one} / {two} / {three} XP，每天前{full}次之后减半。团本挑战每打到一个阶段得{phase} XP。每日任务+50 XP。每日火花：每天最先获得的{spark} XP翻倍。 |
| `server/zh-Hans.ts` | `server.rooms.listModes` | 只有 1v1、2v2 和大乱斗房间能上列表。 | 只有 1v1、2v2 和混战房间能上列表。 |
| `server/zh-Hans.ts` | `server.rooms.botsMode` | 机器人只能补位公开的 2v2 或大乱斗房间。 | 人机只能补位公开的 2v2 或混战房间。 |
| `server/zh-Hans.ts` | `server.room.rouletteFfa` | 英雄轮盘房间只能是大乱斗。 | 英雄轮盘房间只能是混战。 |
| `server/zh-Hans.ts` | `server.party.botsFillRoom` | 机器人只会补位队伍自己的 2v2 或大乱斗房间。 | 人机只会补位队伍自己的 2v2 或混战房间。 |
| `welcome/zh-Hans.ts` | `welcome.help.win.text` | 单挑和 2v2 是 {bestOf} 局制：先赢 {rounds} 局的一方获胜。大乱斗是先赢 {rounds} 局者胜，打几局都行。每局最长 {minutes} 分钟。 | 单挑和 2v2 是 {bestOf} 局制：先赢 {rounds} 局的一方获胜。混战不限总局数，谁先赢 {rounds} 局谁获胜。每局最长 {minutes} 分钟。 |
| `welcome/zh-Hans.ts` | `welcome.help.rooms.text` | 1v1、2v2 组队或大乱斗（3–4 人）。分享房间码，好友可以加入或观战。 | 1v1、2v2 组队或混战（3–4 人）。分享房间码，好友可以加入或观战。 |

### G30. Duel: 对决 — UNNATURAL

The glossary says 单挑; hub.modes.alone.line on the same screen says 单挑.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `hub/zh-Hans.ts` | `hub.mode.duel` | 1v1 对决 | 1v1 单挑 |
| `hub/zh-Hans.ts` | `hub.modes.duel` | 1v1 对决 | 1v1 单挑 |

### G31. Party: 小队 — UNNATURAL

The glossary and every party button say 队伍. (The Hero Squad set keeps 小队.)

| File | Key | Today | New |
| --- | --- | --- | --- |
| `hub/zh-Hans.ts` | `hub.modes.duel.line` | 你的两人小队，正面硬刚 | 你的两人队伍，正面硬刚 |
| `hub/zh-Hans.ts` | `hub.modes.ffa.party` | 你的 3–4 人小队，各自为战 | 你的 3–4 人队伍，各自为战 |
| `hub/zh-Hans.ts` | `hub.modes.blocked.party` | 需要 {n} 人小队 | 需要 {n} 人队伍 |
| `hub/zh-Hans.ts` | `hub.modes.roulette.party` | 你的小队，随机英雄 · 人机可选 | 你的队伍，随机英雄 · 人机可选 |
| `hub/zh-Hans.ts` | `hub.modes.roulette.party4` | 四人小队，随机英雄 | 四人队伍，随机英雄 |

### G32. Bots: 机器人 / AI — UNNATURAL

The mode is 人机 (人机 · 简单). 机器人 next to it is a robot, and in a game with robot skins that is another thing. Lines that say it is an AI keep the AI.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `hub/zh-Hans.ts` | `hub.mode.teams.solo` | 机器人补位 · 五局三胜 | 人机补位 · 五局三胜 |
| `hub/zh-Hans.ts` | `hub.mode.ffa.solo` | 机器人补位 · 4 名英雄 | 人机补位 · 4 名英雄 |
| `hub/zh-Hans.ts` | `hub.quick.fillIn` | {seconds} 秒后机器人补位空座，会标注 (Bot)。 | {seconds} 秒后由人机补上空位，会标注 (Bot)。 |
| `hub/zh-Hans.ts` | `hub.mode.quick.hint` | 1v1 · 真人或机器人 | 1v1 · 真人或人机 |
| `hub/zh-Hans.ts` | `hub.room.bots` | 用机器人补满 | 用人机补满 |
| `hub/zh-Hans.ts` | `hub.quick.startBots` | 立即和机器人开打 | 立即和人机开打 |
| `hub/zh-Hans.ts` | `hub.quick.offer` | 等待时先和陪练机器人打一场？它是 AI，标注 (Bot)。 | 等的时候先和陪练人机打一场？它是 AI，标注 (Bot)。 |
| `hub/zh-Hans.ts` | `hub.quick.fightBot` | 打机器人 {seconds} | 打人机 {seconds} |
| `hub/zh-Hans.ts` | `hub.drawer.botLevel` | 机器人难度 | 人机难度 |
| `hub/zh-Hans.ts` | `hub.drawer.bot` | 和 AI 机器人对战 | 和人机对战 |
| `match/zh-Hans.ts` | `match.coach.easier` | 去单人练习几分钟，或换个简单点的机器人试试。 | 去单人练习几分钟，或换个简单点的人机试试。 |
| `match/zh-Hans.ts` | `match.result.nextBot` | 再战同一个机器人，或返回 | 再战同一个人机，或返回 |
| `server/zh-Hans.ts` | `server.rooms.botsMode` (also G29) | 机器人只能补位公开的 2v2 或大乱斗房间。 | 人机只能补位公开的 2v2 或混战房间。 |
| `server/zh-Hans.ts` | `server.rooms.botsHost` | 只有房主能加机器人。 | 只有房主能加人机。 |
| `server/zh-Hans.ts` | `server.room.rouletteJustUs` | 只有私人英雄轮盘房间可以不加机器人。 | 只有私人英雄轮盘房间可以不加人机。 |
| `server/zh-Hans.ts` | `server.party.botsFillRoom` (also G29) | 机器人只会补位队伍自己的 2v2 或大乱斗房间。 | 人机只会补位队伍自己的 2v2 或混战房间。 |
| `progress/zh-Hans.ts` | `progress.journey.earn.xp` (also G29) | 和玩家对战：赢{win} XP，输{loss} XP（大乱斗赢过一局但输了：{ffa} XP）。AI对战：{bot} XP。团本通关：按Boss星级{one} / {two} / {three} XP，每天前{full}次之后减半。团本挑战每打到一个阶段得{phase} XP。每日任务+50 XP。每日火花：每天最先获得的{spark} XP翻倍。 | 和玩家对战：赢{win} XP，输{loss} XP（混战赢过一局但输了：{ffa} XP）。人机对战：{bot} XP。团本通关：按首领星级{one} / {two} / {three} XP，每天前{full}次之后减半。团本挑战每打到一个阶段得{phase} XP。每日任务+50 XP。每日火花：每天最先获得的{spark} XP翻倍。 |
| `progress/zh-Hans.ts` | `progress.journey.arcade.wayText` | 挑战AI对手、分享私人1v1房间码，或者叫上三个朋友打2v2。街机可获得XP和每周目标进度。PvP积分单独计算。 | 挑战人机、分享私人1v1房间码，或者叫上三个朋友打2v2。街机可获得XP和每周目标进度。PvP积分单独计算。 |
| `progress/zh-Hans.ts` | `progress.journey.arcade.bot` | 对战AI | 人机对战 |
| `fighters/zh-Hans.ts` | `fighters.pet.note` (also G26) | 剩余时间会叠加。能力对机器人、Boss和尖塔有效；和玩家对战时宠物只负责陪伴。 | 剩余时间会叠加。能力对人机、首领和 Spire 有效；和玩家对战时宠物只负责陪伴。 |

### G33. Boss left in English — UNNATURAL

首领 everywhere else.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `players/zh-Hans.ts` | `players.trophies.note` | 每个 Boss 的通关次数 | 每个首领的通关次数 |
| `fighters/zh-Hans.ts` | `fighters.item.bossReward` | Boss奖励 | 首领奖励 |
| `fighters/zh-Hans.ts` | `fighters.item.bossRewardOf` | Boss奖励 · {boss} | 首领奖励 · {boss} |
| `fighters/zh-Hans.ts` | `fighters.guide.raid` | 团本通关（按Boss星级） | 团本通关（按首领星级） |
| `fighters/zh-Hans.ts` | `fighters.guide.spireValue` | {floor}，Boss层 {boss} | {floor}，首领层 {boss} |
| `fighters/zh-Hans.ts` | `fighters.wardrobe.emptyRaid` | 去商店购买，或打团本Boss获得。 | 去商店购买，或打团本首领获得。 |
| `progress/zh-Hans.ts` | `progress.journey.earn.xp` (also G29) | 和玩家对战：赢{win} XP，输{loss} XP（大乱斗赢过一局但输了：{ffa} XP）。AI对战：{bot} XP。团本通关：按Boss星级{one} / {two} / {three} XP，每天前{full}次之后减半。团本挑战每打到一个阶段得{phase} XP。每日任务+50 XP。每日火花：每天最先获得的{spark} XP翻倍。 | 和玩家对战：赢{win} XP，输{loss} XP（混战赢过一局但输了：{ffa} XP）。人机对战：{bot} XP。团本通关：按首领星级{one} / {two} / {three} XP，每天前{full}次之后减半。团本挑战每打到一个阶段得{phase} XP。每日任务+50 XP。每日火花：每天最先获得的{spark} XP翻倍。 |

### G34. Void Shards, Golden Hour left in English — UNNATURAL

虚空碎片 and 黄金时段 in the Shop, the results and the wardrobe.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `hub/zh-Hans.ts` | `hub.golden.title` | 黄金时段：周五至周日，太平洋时间晚 6 点到 9 点。和真人对战金币和 Void Shards 翻倍。 | 黄金时段：周五至周日，太平洋时间晚 6 点到 9 点。和真人对战，金币和虚空碎片翻倍。 |
| `hub/zh-Hans.ts` | `hub.streak.bounty` | 对真人 {n} 连胜。你被悬赏啦：谁打败你就能拿 {coins} 金币和 {shards} Void Shards。 | 对真人 {n} 连胜。你被悬赏啦：谁打败你就能拿 {coins} 金币和 {shards} 虚空碎片。 |
| `welcome/zh-Hans.ts` | `welcome.shards.gained` | +{got} Void Shards · {fighter} {have}/{need} | +{got} 虚空碎片 · {fighter} {have}/{need} |
| `welcome/zh-Hans.ts` | `welcome.shards.ready` | +{got} Void Shards · {fighter} {have}/{need}：神话可以解锁啦 | +{got} 虚空碎片 · {fighter} {have}/{need}：神话可以解锁啦 |
| `welcome/zh-Hans.ts` | `welcome.cup.prizeShards` | 周末杯：第 {place} · +{coins} 金币，+{shards} Void Shards | 周末杯：第 {place} 名 · +{coins} 金币，+{shards} 虚空碎片 |
| `welcome/zh-Hans.ts` | `welcome.cup.prizeChampion` | 周末杯冠军！+{coins} 金币，+{shards} Void Shards，杯赛头像框到手啦 | 周末杯冠军！+{coins} 金币，+{shards} 虚空碎片，杯赛头像框到手啦 |
| `players/zh-Hans.ts` | `players.cup.next` | 下次 Golden Hour 还有 {time} | 下次黄金时段还有 {time} |
| `players/zh-Hans.ts` | `players.cup.you.none` | 还没有积分：在 Golden Hour 和玩家对战就能上榜。 | 还没有积分：在黄金时段和玩家对战就能上榜。 |
| `players/zh-Hans.ts` | `players.cup.when` | 周五至周日，太平洋时间晚上 6–9 点（Golden Hour）：每场对战玩家都计分。 | 周五至周日，太平洋时间晚上 6–9 点（黄金时段）：每场和玩家的对战都计分。 |
| `players/zh-Hans.ts` | `players.cup.preview.howText` | 在周末排名拿第 1：在 Golden Hour（周五至周日，太平洋时间晚上 6–9 点）对战玩家，打满 {min} 场以上。 | 在周末排名拿第 1 名：在黄金时段（周五至周日，太平洋时间晚上 6–9 点）对战玩家，打满 {min} 场以上。 |

### G35. Astrabun: 麻糬 — UNNATURAL

麻糬 is the Taiwanese word, and 糬 is not in GB 2312, so some Simplified fonts lack it. The Shop already says 麻薯.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `quips/zh-Hans.ts` | `quips.astrabun.mochiPound` | 捣麻糬！一、二…三，啪叽！ | 捣麻薯！一、二…三，啪叽！ |
| `quips/zh-Hans.ts` | `quips.astrabun.freshMochi` | 新鲜麻糬！软糯热乎，木槌现捣。 | 新鲜麻薯！软糯热乎，木槌现捣。 |
| `quips/zh-Hans.ts` | `quips.astrabun.float` | 黏黏麻糬！想跳？跳不了啦。 | 黏黏麻薯！想跳？跳不了啦。 |
| `quips/zh-Hans.ts` | `quips.astrabun.multitool` | 这木槌能捣麻糬，也能赢。多功能。 | 这木槌能捣麻薯，也能赢。多功能。 |
| `skills/zh-Hans.ts` | `skills.bio.astrabun` | 拿着麻糬木槌的月兔。穿越空间跳跃，正好砸在你头顶上。 | 拿着麻薯木槌的月兔。穿越空间跳跃，正好砸在你头顶上。 |
| `skills/zh-Hans.ts` | `skills.text.mallet-bop` | 用麻糬木槌敲一下。 | 用麻薯木槌敲一下。 |
| `skills/zh-Hans.ts` | `skills.name.mochi-pound` | 捣麻糬 | 捣麻薯 |
| `skills/zh-Hans.ts` | `skills.name.sticky-mochi` | 黏黏麻糬 | 黏黏麻薯 |
| `skills/zh-Hans.ts` | `skills.text.sticky-mochi` | 黏糊糊的麻糬：第一个被击中的敌人被禁足 0.9 秒（无法冲刺或跳跃）。 | 黏糊糊的麻薯：第一个被击中的敌人被禁足 0.9 秒（无法冲刺或跳跃）。 |
| `skills/zh-Hans.ts` | `skills.combo.astrabun.text` | 月跃后 2 秒内的第一下捣麻糬多造成 35% 伤害。 | 月跃后 2 秒内的第一下捣麻薯多造成 35% 伤害。 |
| `skills/zh-Hans.ts` | `skills.rite.astrabun-sticky-mochi` | 超黏麻糬 | 超黏麻薯 |
| `skills/zh-Hans.ts` | `skills.rite.astrabun-sticky-mochi.text` | 捣麻糬眩晕 0.7s，原本 0.45s。 | 捣麻薯眩晕 0.7s，原本 0.45s。 |
| `skills/zh-Hans.ts` | `skills.rite.astrabun-gooey-mochi` | 软糯麻糬 | 软糯麻薯 |
| `skills/zh-Hans.ts` | `skills.rite.astrabun-gooey-mochi.text` | 黏黏麻糬禁足 1.5 秒，原本 0.9。 | 黏黏麻薯禁足 1.5 秒，原本 0.9。 |

### G36. Cosmetics: entrance — UNNATURAL

入场, 入场特效, 登场 and 登场动画 for one slot. The Shop's items all say 登场.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `raid/ui-zh-Hans.ts` | `raid.rewards.soon` | 每个首领都有专属称号、皮肤、光环、入场特效、头像框和胜利姿势。 | 每个首领都有专属称号、皮肤、光环、登场特效、头像框和胜利庆祝。 |
| `results/zh-Hans.ts` | `results.slot.entrance` | 入场特效 | 登场特效 |
| `fighters/zh-Hans.ts` | `fighters.slot.entrance` | 入场 | 登场 |
| `fighters/zh-Hans.ts` | `fighters.slot.none.entrance` | 无入场 | 无登场特效 |
| `fighters/zh-Hans.ts` | `fighters.slot.more.entrance` | 还有 {n} 款入场 | 还有 {n} 款登场特效 |
| `raid/data-zh-Hans.ts` | `raid.reward.lightning-strike` | 雷击入场 | 雷击登场 |
| `raid/data-zh-Hans.ts` | `raid.reward.firefall` | 火雨入场 | 火雨登场 |
| `raid/data-zh-Hans.ts` | `raid.reward.sunburst` | 日芒入场 | 日芒登场 |
| `raid/data-zh-Hans.ts` | `raid.reward.mountainborn` | 山之子入场 | 山之子登场 |
| `raid/data-zh-Hans.ts` | `raid.reward.riptide` | 激流入场 | 激流登场 |
| `raid/data-zh-Hans.ts` | `raid.reward.shadowstep` | 影步入场 | 影步登场 |
| `raid/data-zh-Hans.ts` | `raid.reward.dreamdrift` | 梦游入场 | 梦游登场 |
| `welcome/zh-Hans.ts` | `welcome.guide.wear.hint` | Cragmuff 会送你一个登场动画。去衣橱穿上吧。 | Cragmuff 会送你一个登场特效。去衣橱装备上吧。 |

### G37. Cosmetics: victory — WRONG MEANING

终结 is a finishing blow, or an end: 极光之径终结 is “the Aurora Trails are over”, 升级终结 “levelling up has ended”. The item plays behind the winner. One slot also has four names (胜利姿势, 胜利动作, 终结特效, 胜利).

| File | Key | Today | New |
| --- | --- | --- | --- |
| `shop/zh-Hans.ts` | `shop.look.candy-victory` | 蛋糕终结 | 蛋糕庆祝 |
| `shop/zh-Hans.ts` | `shop.look.galaxy-victory` | 超新星终结 | 超新星庆祝 |
| `shop/zh-Hans.ts` | `shop.look.retro-victory` | 升级终结 | 升级庆祝 |
| `shop/zh-Hans.ts` | `shop.look.festival-victory` | 烟花终结 | 烟花庆祝 |
| `shop/zh-Hans.ts` | `shop.look.garden-victory` | 花雨终结 | 花雨庆祝 |
| `shop/zh-Hans.ts` | `shop.look.winter-victory` | 雪景球终结 | 雪景球庆祝 |
| `shop/zh-Hans.ts` | `shop.look.seaside-victory` | 日落终结 | 日落庆祝 |
| `shop/zh-Hans.ts` | `shop.look.steamworks-victory` | 钟楼终结 | 钟楼庆祝 |
| `shop/zh-Hans.ts` | `shop.look.borealis-victory` | 天幕终结 | 天幕庆祝 |
| `shop/zh-Hans.ts` | `shop.look.trophy-victory` | 奖杯终结 | 奖杯庆祝 |
| `shop/zh-Hans.ts` | `shop.look.meteor-victory` | 流星终结 | 流星庆祝 |
| `shop/zh-Hans.ts` | `shop.look.balloon-victory` | 气球终结 | 气球庆祝 |
| `shop/zh-Hans.ts` | `shop.look.disco-victory` | 迪斯科终结 | 迪斯科庆祝 |
| `shop/zh-Hans.ts` | `shop.reward.meteor-finale` | 流星终结 | 流星庆祝 |
| `shop/zh-Hans.ts` | `shop.reward.eclipse-finale` | 日食终结 | 日食庆祝 |
| `shop/zh-Hans.ts` | `shop.reward.season-aurora-victory` | 极光之径终结 | 极光之径庆祝 |
| `shop/zh-Hans.ts` | `shop.reward.season-ember-victory` | 余烬节终结 | 余烬节庆祝 |
| `shop/zh-Hans.ts` | `shop.reward.season-tide-victory` | 潮汐航程终结 | 潮汐航程庆祝 |
| `shop/zh-Hans.ts` | `shop.reward.season-astral-victory` | 星辰嘉年华终结 | 星辰嘉年华庆祝 |
| `results/zh-Hans.ts` | `results.slot.victory` | 胜利姿势 | 胜利庆祝 |
| `raid/ui-zh-Hans.ts` | `raid.rewards.soon` (also G36) | 每个首领都有专属称号、皮肤、光环、入场特效、头像框和胜利姿势。 | 每个首领都有专属称号、皮肤、光环、登场特效、头像框和胜利庆祝。 |
| `shop/zh-Hans.ts` | `shop.preview.kind.victory` | 终结特效 | 胜利庆祝 |
| `progress/zh-Hans.ts` | `progress.journey.slot.victory` | 终结特效 | 胜利庆祝 |
| `fighters/zh-Hans.ts` | `fighters.slot.none.victory` | 无胜利动作 | 无胜利庆祝 |
| `fighters/zh-Hans.ts` | `fighters.slot.more.victory` | 还有 {n} 款胜利动作 | 还有 {n} 款胜利庆祝 |

### G38. Coliseum and fighters — UNNATURAL

The Coliseum is 竞技场 in the raid, fighters are 英雄.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `misc/zh-Hans.ts` | `misc.credits.worldText` | {n} 只原创生物，每只都是带关节和阴影的矢量骨架，有正面、背面和侧面视角，还有广场和斗技场。 | {n} 只原创生物，每只都是带关节和阴影的矢量骨架，有正面、背面和侧面视角，还有广场和竞技场。 |
| `spire/zh-Hans.ts` | `spire.zone.1.name` | 团本斗技场 | 团本竞技场 |
| `misc/zh-Hans.ts` | `misc.app.outText` | TussleTails {version} 已上架 App Store，带来最新的斗士、技能和修复。你的金币和进度都会保留。 | TussleTails {version} 已上架 App Store，带来最新的英雄、技能和修复。你的金币和进度都会保留。 |

### G39. Battle HUD: stagger, Glare, combo — UNNATURAL

Raid and skills say 硬直, 强光 and 连招. (失衡 and 炫光 appear only here.)

| File | Key | Today | New |
| --- | --- | --- | --- |
| `battle/zh-Hans.ts` | `battle.twins.stagger` | {name} 的失衡 | {name} 的硬直 |
| `battle/zh-Hans.ts` | `battle.prism.away.title` | 按住，在炫光期间把瞄准移开 Prismell | 按住，在强光期间把瞄准移开 Prismell |
| `battle/zh-Hans.ts` | `battle.rite.effect.combo` | 连携加成 | 连招加成 |

### G40. Echoes — UNNATURAL

The owner: Echoes are violet copies. 复制体 is a lab word (the same as in the story's briefing, part 1); 回声 is another word than 回响.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `spire/zh-Hans.ts` | `spire.how.wavesText` | 英雄的暗影复制体，技能一个不少。击败每一波就能打开楼梯。 | 英雄的紫色分身，技能一个不少。击败每一波就能打开楼梯。 |
| `spire/zh-Hans.ts` | `spire.brief.lead` | 回响是英雄的暗影复制体，技能一个不少。像在对战里一样看清它们的前摇，击败每一波来打开楼梯。 | 回响是英雄的紫色分身，技能一个不少。像在对战里一样看清它们的前摇，击败每一波来打开楼梯。 |
| `shop/zh-Hans.ts` | `shop.title.echo-breaker` | 回声破碎者 | 回响破碎者 |

### G41. Spire: a climb — UNNATURAL

登塔 everywhere else in the mode.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `spire/zh-Hans.ts` | `spire.confirm.kicker` | 单人攀登 | 单人登塔 |
| `spire/zh-Hans.ts` | `spire.confirm.ascendant` | 对战升格首领时无法自我复活：被击倒一次就结束攀登。 | 对战升格首领时无法自救复活：被击倒一次就结束登塔。 |
| `spire/zh-Hans.ts` | `spire.how.party.title` | {n}/{seats} 名攀登者 | {n}/{seats} 名登塔者 |

### G42. Self-revive — UNNATURAL

The raid's button says 自救复活.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `spire/zh-Hans.ts` | `spire.start.solo` | 只有你 · 第 {zone} 区，从第 {floor} 层起 · 每层一次自我复活 | 只有你 · 第 {zone} 区，从第 {floor} 层起 · 每层一次自救复活 |
| `spire/zh-Hans.ts` | `spire.brief.reviveOne` | 本场有一次自我复活。 | 本场有一次自救复活。 |
| `spire/zh-Hans.ts` | `spire.brief.reviveNone` | 本场没有自我复活：小心闪避。 | 本场没有自救复活：小心闪避。 |
| `spire/zh-Hans.ts` | `spire.brief.reviveFloor` | 每层一次自我复活。 | 每层一次自救复活。 |
| `spire/zh-Hans.ts` | `spire.confirm.ascendant` (also G41) | 对战升格首领时无法自我复活：被击倒一次就结束攀登。 | 对战升格首领时无法自救复活：被击倒一次就结束登塔。 |

### G43. Battle calls — UNNATURAL

One rule, two names: 指令 in the app, 战术呼叫 (nobody says it) from the server.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `server/zh-Hans.ts` | `server.chat.callsPlayers` | 战术呼叫只给上场的玩家用。 | 指令只给上场的玩家用。 |
| `server/zh-Hans.ts` | `server.chat.callsBattles` | 战术呼叫只能在战斗中用。 | 指令只能在对战中使用。 |

### G44. GG honors — UNNATURAL

The profile counts 赞; the toast that gives one says 荣誉, 点.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `hub/zh-Hans.ts` | `hub.honor` | 👏 {from} 说了 GG：荣誉 +1（{n}） | 👏 {from} 说了 GG：+1 个赞（{n}） |
| `hub/zh-Hans.ts` | `hub.honor.next` | 👏 {from} 说了 GG：荣誉 +1（{n}）· 再得 {left} 点换 {coins} 金币 | 👏 {from} 说了 GG：+1 个赞（{n}）· 再得 {left} 个换 {coins} 金币 |

### G45. The Ranks screen — UNNATURAL

Its button in the menu is 段位, its own title 排位. (players.ranked and 不计排位 are about ranked play and stay.)

| File | Key | Today | New |
| --- | --- | --- | --- |
| `players/zh-Hans.ts` | `players.ranks` | 排位 | 段位 |
| `players/zh-Hans.ts` | `players.ranks.scope` | 看谁的排位 | 看谁的段位 |
| `players/zh-Hans.ts` | `players.ranks.rules` | 排位怎么算 | 段位怎么算 |
| `players/zh-Hans.ts` | `players.ranks.problem` | 排位暂时打不开 | 段位暂时打不开 |
| `players/zh-Hans.ts` | `players.ranks.loading` | 正在加载排位 | 正在加载段位 |
| `players/zh-Hans.ts` | `players.ranks.friendsProblem` | 好友排位暂时打不开 | 好友段位暂时打不开 |
| `players/zh-Hans.ts` | `players.ranks.friendsLoading` | 正在加载好友排位 | 正在加载好友段位 |
| `players/zh-Hans.ts` | `players.titles.empty` | 排位、团本、成就和活动都能拿称号，拿到就会出现在这里。 | 段位、团本、成就和活动都能拿称号，拿到就会出现在这里。 |

### G46. Your profile — UNNATURAL

The screen is titled 玩家名片; these lines send the player to a 个人资料 that no button says.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `progress/zh-Hans.ts` | `progress.journey.preview.titleWhereText` | 获得后在你的个人资料里 | 获得后在你的玩家名片里 |
| `results/zh-Hans.ts` | `results.reveal.hint.title` | 去个人资料里装备哦。 | 去玩家名片里装备哦。 |
| `raid/ui-zh-Hans.ts` | `raid.preview.whereTitle` | 获得后在你的个人资料 | 获得后在你的玩家名片 |
| `welcome/zh-Hans.ts` | `welcome.auth.guest.note` | 不用邮箱。之后在个人资料里保存账号，进度就不会丢。 | 不用邮箱。之后在玩家名片里保存账号，进度就不会丢。 |
| `welcome/zh-Hans.ts` | `welcome.help.chat.text` | 个人资料旁边的聊天按钮：和队伍、队友、房间或广场聊天，也能私信好友。 | 玩家名片旁边的聊天按钮：和队伍、队友、房间或广场聊天，也能私信好友。 |

### G47. A player's picture — UNNATURAL

照片 in the friends list, the ranks, the Plaza and the other report dialog; 图片 here.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `hub/zh-Hans.ts` | `hub.room.reportPhoto` | 举报这张图片 | 举报这张照片 |
| `hub/zh-Hans.ts` | `hub.room.reportPhoto.aria` | {name} 的图片。举报 | {name} 的照片。举报 |
| `hub/zh-Hans.ts` | `hub.report.kicker` | 举报图片 | 举报照片 |
| `hub/zh-Hans.ts` | `hub.report.title` | 举报 {name} 的图片？ | 举报 {name} 的照片？ |
| `hub/zh-Hans.ts` | `hub.report.whatNote` | 我们的团队会审核，违规图片会被移除。 | 我们的团队会审核，违规照片会被移除。 |
| `hub/zh-Hans.ts` | `hub.report.done` | 谢谢，图片已举报。 | 谢谢，照片已举报。 |

### G48. Small names that differ — UNNATURAL

单人练习 is the mode; 阶 a season tier; 游戏新闻 the switch's name; 方案 the pet plan; 返场 the story's Encore; 鬼火 the skill; 队员 a raider (团员 is a Youth League member); 推荐英雄 the raid's same heading; Lv without a dot.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `progress/zh-Hans.ts` | `progress.missions.saveNote` | 打完对战或团本才会保存进度哦。单人测试模式不算。 | 打完对战或团本才会保存进度哦。单人练习不算。 |
| `hub/zh-Hans.ts` | `hub.journey.tier` | 阶段 {tier} / {tiers} | 第 {tier} / {tiers} 阶 |
| `server/zh-Hans.ts` | `server.push.newsOff` | 游戏资讯暂时不可用。 | 游戏新闻暂时不可用。 |
| `server/zh-Hans.ts` | `server.push.newsFailed` | 没能更改游戏资讯设置，请再试一次。 | 没能更改游戏新闻设置，请再试一次。 |
| `server/zh-Hans.ts` | `server.db.petWake` | 请先唤醒这只宠物（免费日或套餐） | 请先唤醒这只宠物（用免费的一天，或选个方案） |
| `server/zh-Hans.ts` | `server.story.encore` | 先拿满三颗星，才能挑战 Encore。 | 先拿满三颗星，才能挑战返场。 |
| `shop/zh-Hans.ts` | `shop.skin.duskveil-candlelight.text` | 融化蜡烛兜帽；烛焰般的幽火 | 融化蜡烛兜帽；烛焰般的鬼火 |
| `match/zh-Hans.ts` | `match.watch.raidReady` | 团员正在准备 | 队员正在准备 |
| `match/zh-Hans.ts` | `match.watch.raidRites` | 团员正在选择秘仪 | 队员正在选择秘仪 |
| `hub/zh-Hans.ts` | `hub.pick.goodPicks` | 这里的好选择 | 推荐英雄 |
| `results/zh-Hans.ts` | `results.xp.level` | Lv.{level} | Lv {level} |

### G49. Arcade: Crown Chase — UNNATURAL

山丘 is a real hill (the tip calls it 金圈), and 无人争夺地守住 is English grammar.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `progress/zh-Hans.ts` | `progress.journey.arcade.crown-chase.text` | 追逐会移动的山丘。无人争夺地守住18秒，或者击倒对面。 | 金圈会移动，追着它跑！没人来抢时守满18秒，或者击倒对手。 |

### G50. Missions and season notes — UNNATURAL

Sentences that follow the English word for word; each needed a second reading.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `progress/zh-Hans.ts` | `progress.journey.seasonNote` | 账号获得的所有XP也会推进本赛季。奖励自动到账；获得的外观永久归你。回归主题的重复外观会换成100金币。 | 账号获得的所有XP也会推进本赛季。奖励自动到账；获得的外观永久归你。往期主题回归时，重复的外观会额外换成100金币。 |
| `progress/zh-Hans.ts` | `progress.missionHelp.feat` | 赢下团本，同时完成该首领的特殊挑战。下面的挑战必须在同一次挑战内完成。 | 赢下团本，并完成这个首领的专属壮举。下面的条件要在同一场里达成。 |
| `progress/zh-Hans.ts` | `progress.missions.together` | 标着需组队的任务要和朋友一起做：可以换成一个人就能完成的。 | 标着「需组队」的任务要和朋友一起做。想一个人玩？换成单人能完成的就行。 |
| `progress/zh-Hans.ts` | `progress.missionHelp.skill-uses` | 在对战或团本中释放1–4号技能。成功释放（包括大招）会跨局累计。普通攻击不算。 | 在对战或团本中释放1–4号技能。每次成功释放都算，大招也算，可以跨场累计。普通攻击不算。 |

### G51. App update, photo, invites — UNNATURAL

“技能 the app doesn't know yet” (还不认识), “缩不到够小” and “站一起” are English said in Chinese words.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `misc/zh-Hans.ts` | `misc.app.comingText` | 游戏有了这个版本的应用还不认识的新技能。你可以继续玩，但对战中看不到它们。新版应用很快就来。 | 游戏出了新技能，这个版本的应用还显示不了。你可以继续玩，只是对战中看不到它们。新版应用很快就来。 |
| `misc/zh-Hans.ts` | `misc.photo.small` | 这张照片缩不到够小。换一张试试。 | 这张照片没法压缩到合适的大小，换一张试试。 |
| `misc/zh-Hans.ts` | `misc.invite.partyNote` | 先在大厅站一起，再开玩 | 先在大厅聚一聚，再开打 |
| `misc/zh-Hans.ts` | `misc.invite.askNote` | TA会和你一起站在大厅 | TA 会来大厅和你会合 |

### G52. Welcome help — UNNATURAL

局者胜, 打几局都行, “练习…是很温和的第一场实战”: stiff or unclear. 重复 on the password field reads as an error (“duplicate”).

| File | Key | Today | New |
| --- | --- | --- | --- |
| `welcome/zh-Hans.ts` | `welcome.help.win.text` (also G29) | 单挑和 2v2 是 {bestOf} 局制：先赢 {rounds} 局的一方获胜。大乱斗是先赢 {rounds} 局者胜，打几局都行。每局最长 {minutes} 分钟。 | 单挑和 2v2 是 {bestOf} 局制：先赢 {rounds} 局的一方获胜。混战不限总局数，谁先赢 {rounds} 局谁获胜。每局最长 {minutes} 分钟。 |
| `welcome/zh-Hans.ts` | `welcome.help.play.text` | 「开打」会开始上方栏里的模式。快速匹配会帮你找其他玩家，没人时会提供练习人机。 | 点「开打」，就会开始它上方那一栏里的模式。快速匹配会帮你找其他玩家，没人时会提供练习人机。 |
| `welcome/zh-Hans.ts` | `welcome.help.modes.lead` | 「开打」能开始的所有模式。在「开打」上方的栏里选择。 | 「开打」能玩的所有模式，在它上方那一栏里选。 |
| `welcome/zh-Hans.ts` | `welcome.help.practise.text` | 单人练习把你放到有训练靶的场地，每个技能都能试。人机简单是很温和的第一场实战。 | 单人练习把你放到有训练靶的场地，每个技能都能试。第一场实战，可以先打简单人机。 |
| `welcome/zh-Hans.ts` | `welcome.auth.confirmPassword.placeholder` | 重复 | 再输一次 |
| `welcome/zh-Hans.ts` | `welcome.bounty.claimed` | 领取悬赏：+{coins} 金币 | 悬赏到手！+{coins} 金币 |

### G53. Weekend Cup places — UNNATURAL

第 {place} without 名 stops half-way (第 3 what?); the prize item already says 第 1 名.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `welcome/zh-Hans.ts` | `welcome.cup.prize` | 周末杯：第 {place} · +{coins} 金币 | 周末杯：第 {place} 名 · +{coins} 金币 |
| `welcome/zh-Hans.ts` | `welcome.cup.prizeShards` (also G34) | 周末杯：第 {place} · +{coins} 金币，+{shards} Void Shards | 周末杯：第 {place} 名 · +{coins} 金币，+{shards} 虚空碎片 |
| `players/zh-Hans.ts` | `players.cup.place` | 第 {place} | 第 {place} 名 |
| `players/zh-Hans.ts` | `players.cup.you.placed` | 你排第 {place} · {points} 分 · 可得 {coins} 金币 | 你排第 {place} 名 · {points} 分 · 可得 {coins} 金币 |
| `players/zh-Hans.ts` | `players.cup.lastMine` | 上周：{name} 夺冠 · 你第 {place}，+{coins} 金币 | 上周：{name} 夺冠 · 你第 {place} 名，+{coins} 金币 |
| `players/zh-Hans.ts` | `players.cup.when` (also G34) | 周五至周日，太平洋时间晚上 6–9 点（Golden Hour）：每场对战玩家都计分。 | 周五至周日，太平洋时间晚上 6–9 点（黄金时段）：每场和玩家的对战都计分。 |

### G54. Server replies: too fast — UNNATURAL

表情之间稍等一下 (“wait between the emotes”) is word for word. The chat's own reply shows the way: 你发消息太快啦.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `server/zh-Hans.ts` | `server.plaza.emoteWait` | 表情之间稍等一下。 | 表情发得太快啦，稍等一下。 |
| `server/zh-Hans.ts` | `server.plaza.giftWait` | 礼物盒之间稍等一下。 | 礼物盒扔得太快啦，稍等一下。 |
| `server/zh-Hans.ts` | `server.raid.spireSaved` | 要爬过第 1 区，需要你已保存的进度。 | 要从第 1 区再往上爬，得先有保存好的进度。 |

### G55. Quick Match, party — UNNATURAL

按开打重新匹配 runs the button's name into the sentence. 队长 alone on a button is a label (“leader”), not the act of making someone leader.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `hub/zh-Hans.ts` | `hub.quick.stopped` | 游戏关闭时快速匹配已停止。按开打重新匹配吧。 | 关掉游戏后，快速匹配就停了。点「开打」重新匹配吧。 |
| `hub/zh-Hans.ts` | `hub.seat.promote` | 队长 | 设为队长 |

### G56. Players: history, friends, ranks — UNNATURAL

等 +2 is not Chinese; 在 TA 的屏幕上回复 is the English; the shield rule is one 40-character clause with three 的.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `players/zh-Hans.ts` | `players.history.vsMore` | 对战 {name} 等 +{n} | 对战 {name} 和另外 {n} 人 |
| `players/zh-Hans.ts` | `players.friends.askSent` | 已申请，好友会在 TA 的屏幕上回复。 | 已申请，等好友回复吧。 |
| `players/zh-Hans.ts` | `players.ranks.rules.shield` | 升到新段位还会送你一个{shield}：第一场会让你掉出该段位的败局，会把你保在该段位的第一小段。 | 升到新段位还会送你一个{shield}：头一次输到要掉段时，它会让你留在这个段位的第一小段。 |

### G57. Plaza — UNNATURAL

波霸 also means a big-breasted woman; as a player's own state (你的波霸加速) it is crude, and it has two names. 咖啡常客 is a coffee regular, not the café's. Aura the element is 灵气.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `plaza/zh-Hans.ts` | `plaza.boba.active` | 你的波霸加速还在生效哦 | 你的奶茶加成还在生效哦 |
| `server/zh-Hans.ts` | `server.plaza.bobaOn` | 你的波霸加成还在生效中。 | 你的奶茶加成还在生效中。 |
| `plaza/zh-Hans.ts` | `plaza.folk.cafeRegular` | 咖啡常客 | 咖啡馆常客 |
| `plaza/zh-Hans.ts` | `plaza.fish.name.aura-angelfish` | 光环神仙鱼 | 灵气神仙鱼 |

### G58. Skill texts — UNNATURAL

它无法离开被击中的地方太远 and 压力直接变竞速 are not sentences; 冰冻 / 刺痛 stand without an object.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `skills/zh-Hans.ts` | `skills.text.pinning-quill` | 沉重的羽箭，拴住目标 1.4 秒：它无法离开被击中的地方太远。 | 沉重的羽箭，把目标拴在被击中的地方 1.4 秒，走不远。 |
| `skills/zh-Hans.ts` | `skills.text.live-wire` | 移速提高 30%，并用导线连住离瞄准点最近的敌人 2.5 秒。它跑得太远，导线就会把它拽回来并麻痹。 | 移速提高 30%，并用导线连住离瞄准点最近的敌人 2.5 秒。它要是跑得太远，就会被导线拽回来并麻痹。 |
| `skills/zh-Hans.ts` | `skills.text.whiteout` | 在瞄准处刮起 2.6 秒暴雪：第一阵风冰冻，之后的刺痛。 | 在瞄准处刮起 2.6 秒暴雪：第一阵风会冻住敌人，之后的每阵都会刮伤他们。 |
| `skills/zh-Hans.ts` | `skills.bio.lumoth` | 会撒发光粉的毛茸茸小飞蛾。各种距离都能打；点燃一开，压力直接变竞速。 | 会撒发光粉的毛茸茸小飞蛾。各种距离都能打；点燃一开，每场架都变成竞速赛。 |

### G59. Raid: the twins — UNNATURAL

双子 is already two, so 两个双子 is “two pairs of twins”, and 每个双子 / 那个双子 count people. One of them is 一只.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `battle/zh-Hans.ts` | `battle.twins.group` | 选择瞄准哪个双子 | 选择瞄准哪一只 |
| `raid/data-zh-Hans.ts` | `raid.info.storm-twins.signature` | 同时打倒两个双子 | 同时打倒两只 |
| `raid/data-zh-Hans.ts` | `raid.chapter.storm-twins.2.detail` | 极性给每个人标记 4 秒：站到相反符号旁边就能抵消。站在一起的人会拿到相同符号，相同符号站一起吃双倍伤害。单人会有一个相反符号的地板踏板。静电场会减速又掉血；穿过时跳。每个双子分别硬直。 | 极性给每个人标记 4 秒：站到相反符号旁边就能抵消。站在一起的人会拿到相同符号，相同符号站一起吃双倍伤害。单人会有一个相反符号的地板踏板。静电场会减速又掉血；穿过时跳。两只的硬直分开计算。 |
| `raid/data-zh-Hans.ts` | `raid.chapter.storm-twins.3.detail` | 一个双子倒下后，7 秒内解决另一个。单人多 3 秒。超时的话，倒下的那个会带着 50% 血量回来。出最终一击前把两个都压低。触屏玩家可以点 Fizz 或 Crackle 切换目标。 | 一只倒下后，7 秒内解决另一只。单人多 3 秒。超时的话，倒下的那只会带着 50% 血量回来。出最终一击前把两个都压低。触屏玩家可以点 Fizz 或 Crackle 切换目标。 |
| `raid/data-zh-Hans.ts` | `raid.chapter.ascendant.storm-twins.2.detail` (also G21) | 短路会让连线过载：一道跳不过去的粗光束。一起站上去分摊电击，否则电弧会扫过整个场地；分摊过的地面会变成静电，所以要走开。两名队员在场时，镜像充能期间攻击不会停；三名时，两个双子都会放每一次连锁闪电和雷鸣。双子冲锋可能中途变成连锁光束：新警告会完整显示。它们会追杀跪下复活队友的人。 | 短路会让连线过载：一道跳不过去的粗光束。一起站上去分摊电击，否则电弧会扫过整个场地；分摊过的地面会变成静电，所以要走开。两名队员在场时，镜像充能期间攻击不会停；三名时，两只都会放每一次连锁闪电和雷鸣。双子冲锋可能中途变成连锁光束：变招后会重新完整预警。它们会追杀跪下复活队友的人。 |
| `raid/data-zh-Hans.ts` | `raid.chapter.ascendant.storm-twins.3.detail` | 节奏变快。静电场落在你常躲的地方，站着不动输出会招来双子冲锋，如果两个双子都及时放电，它们会用相同符号的极性回击：交叉换位去配对。一起解决两个双子。 | 节奏变快。静电场落在你常躲的地方，站着不动输出会招来双子冲锋，如果两只都及时放电，它们会用相同符号的极性回击：交叉换位去配对。同时解决两只。 |
| `raid/data-zh-Hans.ts` | `raid.attack.thunderclap.summary` | 较弱的双子周围有个圈在填满。跳或离开。 | 血量较少的那只周围，有个圈在填满。跳起来，或者离开。 |
| `raid/data-zh-Hans.ts` | `raid.attack.thunderclap.tip` | 血量较少的双子标出一个圈。圈填满时跳，或走出去。 | 血量较少的那只标出一个圈。圈填满时跳，或走出去。 |
| `raid/data-zh-Hans.ts` | `raid.attack.mirror-charge.summary` | 打相反符号的双子。在时间结束前让两个都放电。 | 打和你符号相反的那只。在时间结束前让两只都放电。 |
| `raid/data-zh-Hans.ts` | `raid.chapter.ascendant.storm-twins.1.objective` | 打相反符号的双子。保持两条血条持平。 | 打和你符号相反的那只。保持两条血条持平。 |
| `raid/data-zh-Hans.ts` | `raid.perk.storm-twins.auralynx` | 把连锁光束反弹到双子身上，额外增加 20 硬直。 | 把连锁光束反弹到其中一只身上，额外增加 20 硬直。 |
| `raid/data-zh-Hans.ts` | `raid.attack.link-beam.tip` (also G22) | 跳过亮带或离开它的路线。第 2 阶段起铜柱会让它弯折。棱面护盾能把它反弹到双子身上。 | 跳过亮带或离开它的路线。第 2 阶段起铜柱会让它弯折。棱面守护能把它反弹到其中一只身上。 |
| `raid/data-zh-Hans.ts` | `raid.perk.storm-twins.duskveil` | 怨灵一碰，就把那个双子拉向它的搭档，缩短连锁光束。 | 怨灵一碰，就把那只拉向它的搭档，缩短连锁光束。 |
| `raid/data-zh-Hans.ts` | `raid.perk.storm-twins.halcyra` | 贯穿第一个双子，如果另一个也在线上就一起打中。 | 贯穿第一只，如果另一只也在线上就一起打中。 |
| `raid/data-zh-Hans.ts` | `raid.perk.storm-twins.wombolder` | 架好姿势时能完全挡下双子冲锋，并给那个双子增加 15 硬直。 | 架势摆好时能完全挡下双子冲锋，并给那只增加 15 硬直。 |
| `raid/data-zh-Hans.ts` | `raid.reward.twin-spark.goal` | 壮举：2 秒内先后击败两个双子 | 壮举：2 秒内先后击败两只 |
| `raid/data-zh-Hans.ts` | `raid.trait.in-sync.text` | 两个双子一起施法，但收尾时间多 3 秒。 | 两只一起施法，但收尾时间多 3 秒。 |
| `raid/data-zh-Hans.ts` | `raid.trait.overloaded.text` | 静电场更多，但每个双子硬直快 20%。 | 静电场更多，但每只硬直快 20%。 |
| `raid/ui-zh-Hans.ts` | `raid.cue.theTwin` | 双子 | 那一只 |
| `raid/ui-zh-Hans.ts` | `raid.cue.mirrorDone` | 镜像充能：你对应的双子已放电。离远点 · {n} 秒 | 镜像充能：你要打的那只已放电。离远点 · {n} 秒 |

### G60. Raid: callouts and short lines — UNNATURAL

晃瞎了 is really blinded, and rough; 被困泡泡里 lacks 在; 在这里引 is no order; 跳或离开 is half a sentence; 趁它复活前 is not said (趁 needs a chance).

| File | Key | Today | New |
| --- | --- | --- | --- |
| `raid/ui-zh-Hans.ts` | `raid.cue.dazzled` | 被晃瞎了，一直移动到看清为止。 | 眼睛被晃花了，一直移动到看清为止。 |
| `raid/ui-zh-Hans.ts` | `raid.cue.bubbleTeam` | 被困泡泡里！狂按攻击，队友会帮你戳破！ | 被困在泡泡里！狂按攻击，队友会帮你戳破！ |
| `raid/ui-zh-Hans.ts` | `raid.cue.bubbleSolo` | 被困泡泡里！狂按攻击冲出来！ | 被困在泡泡里！狂按攻击冲出来！ |
| `raid/ui-zh-Hans.ts` | `raid.art.finish` | 趁它复活前解决 | 在它复活前解决 |
| `raid/ui-zh-Hans.ts` | `raid.ping.bait` | 在这里引 | 引到这里 |
| `raid/data-zh-Hans.ts` | `raid.attack.slam.summary` | 首领周围有个圈在填满。跳或离开。 | 首领周围有个圈在填满。跳起来，或者离开。 |

### G61. Raid: briefing and guide — UNNATURAL

一场共同战斗 is odd, and wrong for one player alone. 分享小岛 is “share a photo of the island”. 它会读你 stops half-way; the Spire has 它会读你的走位.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `raid/ui-zh-Hans.ts` | `raid.brief.meta.solo` | 三个阶段 · 一场共同战斗 · 单人 | 三个阶段 · 一场打到底 · 单人 |
| `raid/ui-zh-Hans.ts` | `raid.brief.meta.soloRevive` | 三个阶段 · 一场共同战斗 · 单人 · 可自救复活一次 | 三个阶段 · 一场打到底 · 单人 · 可自救复活一次 |
| `raid/ui-zh-Hans.ts` | `raid.brief.meta.team` | 三个阶段 · 一场共同战斗 · 组队 · 站在倒地队友身边即可复活 | 三个阶段 · 一场打到底 · 组队 · 站在倒地队友身边即可复活 |
| `raid/data-zh-Hans.ts` | `raid.perk.grumblecrag.sunbara` | 在你的泉水里倒地的队友复活速度翻倍。 | 队友倒在你的泉水里时，复活速度翻倍。 |
| `raid/data-zh-Hans.ts` | `raid.info.tidewyrm.blurb` | 一只调皮的六角恐龙，自称潮汐之王，额头上嵌着珍珠。把它的潜袭引到陆地上，涨潮时分享小岛，再把朋友从泡泡里戳出来。 | 一只调皮的六角恐龙，自称潮汐之王，额头上嵌着珍珠。把它的潜袭引到陆地上，涨潮时分站到各个小岛上，再把朋友从泡泡里戳出来。 |
| `raid/data-zh-Hans.ts` | `raid.chapter.tidewyrm.2.objective` | 分享小岛。把被困的朋友戳出来。 | 分站到各个小岛上。把被困的朋友戳出来。 |
| `raid/data-zh-Hans.ts` | `raid.chapter.ascendant.grumblecrag.1.detail` | 它会读你：喷发落在你常躲的地方，站着不动输出会招来一记跺脚。雪崩冲锋会沿路线撕裂地面：爆发前别踩发光线。 | 它会读你的走位：喷发落在你常躲的地方，站着不动输出会招来一记跺脚。雪崩冲锋会沿路线撕裂地面：爆发前别踩发光线。 |
| `raid/data-zh-Hans.ts` | `raid.chapter.ascendant.gloomshade.2.detail` | 夜幕一落下，所有身影都会猛扑，被吹灭的灯笼的黑暗会突刺曾站在它光里的人。朋友靠得近时，猛扑可能带来暗影之手：每个圈外总有一块够得着的亮地砖。它会追杀跪下复活队友的人。 | 夜幕一落下，所有身影都会猛扑，灯笼被吹灭后，黑暗会朝站过那片灯光的人突刺。朋友靠得近时，猛扑可能带来暗影之手：每个圈外总有一块够得着的亮地砖。它会追杀跪下复活队友的人。 |

### G62. Spire: picking a skipped blessing — UNNATURAL

补给 reads as “supplies”. What the player does is pick the blessing they skipped.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `spire/zh-Hans.ts` | `spire.pick.skipped` | 三选一 · 补给你跳过的第 {floor} 层 | 三选一 · 补选你跳过的第 {floor} 层祝福 |

### G63. Shop texts — UNNATURAL

还有点偷零食 is not a sentence; 出生 is birth; 茎 is a plant's stem; 扭头巾 reads as “turn your head”; 鮟鱇 is outside GB 2312 and few can read it (everyday word 安康鱼); 自己的 three times in one line.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `shop/zh-Hans.ts` | `shop.pet.pet-quillpup-cinnamon.text` | 暖暖的、辣辣的，还有点偷零食。 | 暖暖的、辣辣的，还爱偷吃零食。 |
| `shop/zh-Hans.ts` | `shop.look.retro-entrance.text` | 方块像素出生 | 化作像素方块登场 |
| `shop/zh-Hans.ts` | `shop.skin.shadopus-anglerlight` | 鮟鱇之光 | 安康鱼之光 |
| `shop/zh-Hans.ts` | `shop.skin.shadopus-anglerlight.text` | 茎上发光的诱饵、深渊青技能和闪烁 | 头顶一盏发光的诱饵小灯、深渊青技能和闪烁 |
| `shop/zh-Hans.ts` | `shop.pet.pet-shellkin-abyssal.text` | 戴着发光的鮟鱇鱼饵王冠从深海升起。 | 戴着发光的安康鱼灯王冠从深海升起。 |
| `shop/zh-Hans.ts` | `shop.skin.astrabun-mochi-maker.text` | 捣麻薯用的扭头巾；冲刺撒下彩纸 | 捣麻薯用的麻花头巾；冲刺撒下彩纸 |
| `shop/zh-Hans.ts` | `shop.collection.goldmend.skinText` | 上釉白瓷镶金边，居然更好看了：自己的小物件用瓷和金重做，觉醒二阶自己的身体部位化作天使模样，三阶金光闪耀 | 上釉白瓷镶金边，居然更好看了：随身小物用瓷和金重做，觉醒二阶时身体化出天使模样，三阶时金光闪耀 |

### G64. Settings, mail, fullscreen — UNNATURAL

自动已为… has no subject a player knows; a mail expires (过期), it does not end; the fullscreen line gives the cure before the problem.

| File | Key | Today | New |
| --- | --- | --- | --- |
| `settings/zh-Hans.ts` | `settings.graphics.note.autoLow` | 自动已为这台设备的广场选了{level}画质（{why}）。对战会自己调整。想再试试就选高。 | 已自动把这台设备的广场画质设为{level}（{why}）。对战画质会自己调整。想再试试就选高。 |
| `chat/zh-Hans.ts` | `chat.mail.left.soon` | 1 小时内结束 | 不到 1 小时过期 |
| `battle/zh-Hans.ts` | `battle.touch.noFullscreen` | 用“添加到主屏幕”就能独立窗口畅玩。这个浏览器不支持全屏。 | 这个浏览器不支持全屏。把游戏添加到主屏幕，就能全屏玩。 |

## Part 3: the website

Read: 241 lines, `apps/site/i18n/zh-Hans.json` on `origin/main` 636c1d02.
Kept: 10 findings, 31 lines, all UNNATURAL; no wrong meaning found. Gone
over twice. The page was not opened in a browser.

**Overall.** The best of the three parts: it reads like a Chinese game's
own page (操作秀翻好友, 低调但超有排面, 绝不加战力), the numbers before a
measure word work (50 人同在一个广场), and skins, pets, dens, courts and
places have the game's names. What is left is mostly the game's own
two-name problems showing through, so **settle G29, G30, G36, G37 and G38
first** and give the website the same words. The skill names on the
website are generated from the game (`apps/site/tools/gen-data.ts`):
regenerate them after G35.

**Mentioned, no edit proposed**
- Legal and store words: the file holds only the link 隐私, the badge text
  App Store 下载 and the install steps; nothing wrong in them.
- Mossloth's passive is 苔藓 on the skill card and 苔藓花园 here, because the
  English differs too (Moss / Moss garden, `champion-data.ts`).
- “安装应用” is quoted with “ ”, 开打 and 周末冠军 with 「」.

Looked at twice and dropped as taste: 新内容一直在上, 用爱打造, 和搭档贴紧点,
挑战者 for climbers, 属性 for elements, skin names without marks in the
picture descriptions.

### W1. Free-for-all, team fights — UNNATURAL

The game's word is 混战 (G29). The page title then uses 混战 for “team fights”, which is the opposite: everyone for themselves.

| English (the key) | Today | New |
| --- | --- | --- |
| Real-time creature battles with your friends: 18 original creatures, 9 elements, duels, 2v2s, free-for-alls and raid bosses. Free on the App Store and in your browser. | 和好友来一场实时萌兽对战：18 只原创萌兽、9 种属性，单挑、2v2、大乱斗，还有团本首领。App Store 和浏览器里都能免费玩。 | 和好友来一场实时萌兽对战：18 只原创萌兽、9 种属性，单挑、2v2、混战，还有团本首领。App Store 和浏览器里都能免费玩。 |
| A free-for-all in the game in Sweet Kitchen: Pyranda, Shadopus, Halcyra and Lumoth trade skills between stove burners and a giant mixing bowl | 游戏里的一场大乱斗，在甜蜜厨房：Pyranda、Shadopus、Halcyra 和 Lumoth 在灶台和巨型搅拌碗之间互放技能 | 游戏里的一场混战，在甜蜜厨房：Pyranda、Shadopus、Halcyra 和 Lumoth 在灶台和巨型搅拌碗之间互放技能 |
| 18 original creatures, 9 elements, live duels, team fights and raid bosses. Free on the App Store and in your browser. | 18 只原创萌兽、9 种属性，实时单挑、组队混战和团本首领。App Store 和浏览器里都能免费玩。 | 18 只原创萌兽、9 种属性，实时单挑、组队对战和团本首领。App Store 和浏览器里都能免费玩。 |

### W2. Duels — UNNATURAL

Heading and picture say 对决; the line above them on the same page, and the game, say 单挑 (G30).

| English (the key) | Today | New |
| --- | --- | --- |
| Duels | 对决 | 单挑 |
| A duel in the game on the Bamboo Dojo court: Halcyra fires her Skyline Lance beam past a stone lantern at Coilemur through a storm of lightning | 游戏里的一场对决，在竹林道场：Halcyra 的天际长枪光束擦过石灯笼，穿过漫天雷电射向 Coilemur | 游戏里的一场单挑，在竹林道场：Halcyra 的天际长枪光束擦过石灯笼，穿过漫天雷电射向 Coilemur |

### W3. Coliseum — UNNATURAL

竞技场 in the game (G38).

| English (the key) | Today | New |
| --- | --- | --- |
| TussleTails: Coilemur and Halcyra clash in a sunset coliseum | TussleTails：Coilemur 和 Halcyra 在夕阳下的斗技场正面交锋 | TussleTails：Coilemur 和 Halcyra 在夕阳下的竞技场正面交锋 |
| Coilemur dodges a beam of light from Halcyra in a coliseum at sunset | Coilemur 在夕阳下的斗技场里躲开 Halcyra 射来的一道光束 | Coilemur 在夕阳下的竞技场里躲开 Halcyra 射来的一道光束 |
| Voltkit and Tidefin, dressed as sky pirates, clash lightning against water in a coliseum at sunset | 换上天空海盗装扮的 Voltkit 和 Tidefin 在夕阳下的斗技场里雷电对水流，正面硬刚 | 换上天空海盗装扮的 Voltkit 和 Tidefin 在夕阳下的竞技场里雷电对水流，正面硬刚 |

### W4. Skins: entrance and victory — UNNATURAL

Follows the game's one name for each slot (G36, G37). Today the page alone has 胜利姿势, 胜利动作 and 终结 for one thing. If G37 is not taken, use whichever word the Shop keeps.

| English (the key) | Today | New |
| --- | --- | --- |
| Every boss has 1 trick to crack. Start with Cragmuff: beat it once and the other 6 unlock, with outfits, auras and victory poses up for grabs. | 每个首领都有 1 个机制要破解。先打 Cragmuff：打赢一次就解锁另外 6 个，还有装扮、光环和胜利姿势等你来拿。 | 每个首领都有 1 个机制要破解。先打 Cragmuff：打赢一次就解锁另外 6 个，还有装扮、光环和胜利庆祝等你来拿。 |
| Skins with their own entrance and victory, a pet sidekick and a den to call home. Try anything on in the fitting room first: every piece is a glow-up, never extra power. | 皮肤自带专属入场和胜利动作，再配一只宠物小跟班、一间属于你的小窝。先进试衣间随便试：每件都只是颜值升级，绝不加战力。 | 皮肤自带专属登场特效和胜利庆祝，再配一只宠物小跟班、一间属于你的小窝。先进试衣间随便试：每件都只是颜值升级，绝不加战力。 |
| Cinder Medic in the game's fitting room, playing its victory | 余烬医者在游戏试衣间里展示胜利动作 | 余烬医者在游戏试衣间里展示胜利庆祝 |
| Comes with its own entrance and victory. | 自带专属入场和胜利动作。 | 自带专属登场特效和胜利庆祝。 |
| Storm Corsair in the game's fitting room, playing its victory | 风暴私掠者在游戏试衣间里展示胜利动作 | 风暴私掠者在游戏试衣间里展示胜利庆祝 |
| Sun Sovereign in the game's fitting room, playing its victory | 太阳君王在游戏试衣间里展示胜利动作 | 太阳君王在游戏试衣间里展示胜利庆祝 |
| Victory for every fighter | 全英雄通用胜利动作 | 全英雄通用胜利庆祝 |
| Chim Lạc Đông Sơn in the game's fitting room, playing its victory | Chim Lạc Đông Sơn 在游戏试衣间里展示胜利动作 | Chim Lạc Đông Sơn 在游戏试衣间里展示胜利庆祝 |
| Maneki Neko in the game's fitting room, playing its victory | Maneki Neko 在游戏试衣间里展示胜利动作 | Maneki Neko 在游戏试衣间里展示胜利庆祝 |
| Seonbi in the game's fitting room, playing its victory | Seonbi 在游戏试衣间里展示胜利动作 | Seonbi 在游戏试衣间里展示胜利庆祝 |
| Wu Long in the game's fitting room, playing its victory | 舞龙在游戏试衣间里展示胜利动作 | 舞龙在游戏试衣间里展示胜利庆祝 |
| Luchador in the game's fitting room, playing its victory | Luchador 在游戏试衣间里展示胜利动作 | Luchador 在游戏试衣间里展示胜利庆祝 |
| playing its victory | 展示胜利动作 | 展示胜利庆祝 |
| {name}, the Classic look, playing its entrance and then its victory | {name}，经典造型，先展示入场，再展示胜利动作 | {name}，经典造型，先展示登场，再展示胜利庆祝 |
| Sky-curtain victory in the game's fitting room, playing on Voltkit | 天幕终结在游戏试衣间里，由 Voltkit 演示 | 「天幕庆祝」在游戏试衣间里，由 Voltkit 演示 |
| A tiny sidekick follows your champion into battle and around the Plaza, joins your emotes and dances when your side takes a round. 3 kinds, 63 looks to dress them in, and a free day to try each one. A Mythical look brings its own entrance, aura and signature move. | 一只小跟班跟着你的英雄进战斗、逛广场，陪你一起做表情，你方赢下一局时还会跳舞。3 种宠物、63 款造型随你打扮，每种都能免费试一天。神话造型还自带专属入场、光环和招牌动作。 | 一只小跟班跟着你的英雄进战斗、逛广场，陪你一起做表情，你方赢下一局时还会跳舞。3 种宠物、63 款造型随你打扮，每种都能免费试一天。神话造型还自带专属登场特效、光环和招牌动作。 |

### W5. 2v2 card — UNNATURAL

从技能更快到回血都有 is “from … to …” in English grammar, with a sentence stuck inside. 把队伍公开到房间里: Rooms is a screen, so it needs its marks.

| English (the key) | Today | New |
| --- | --- | --- |
| Stick with your duo: every element pairs up for a bonus, from faster skills to healing. Bring a party of 2 or 3 and bots fill the empty seats, or open your party in Rooms so anyone can hop in. | 和搭档贴紧点：每种属性组合都有加成，从技能更快到回血都有。带 2 或 3 人的队伍来，空位由人机补上；也可以把队伍公开到房间里，谁都能加入。 | 和搭档贴紧点：每种属性组合都有自己的加成，有的让技能更快，有的能回血。带 2 或 3 人的队伍来，空位由人机补上；也可以在「房间」里公开队伍，谁都能加入。 |

### W6. Free-for-all card — UNNATURAL

最后站着的 is “last one standing” word for word; the game says 活到最后. 手气好？ asks “are you lucky?”; the offer is 想碰碰运气？

| English (the key) | Today | New |
| --- | --- | --- |
| Everyone vs everyone, last one standing takes the round. Feeling lucky? Roulette hands everyone a random fighter every round. | 人人皆是对手，最后站着的拿下这局。手气好？英雄轮盘每局给每人随机发一位英雄。 | 人人皆是对手，活到最后就拿下这局。想碰碰运气？英雄轮盘每局给每人随机发一位英雄。 |

### W7. Golden Hour card — UNNATURAL

每场对真人的对战 has 对 twice and stops the reader.

| English (the key) | Today | New |
| --- | --- | --- |
| Every match against real players in Golden Hour (Fri, Sat and Sun, 6 to 9 PM Pacific) counts for the weekend table: 3 points for a win, 1 for a loss. Play 3 to get on the board, the top 10 show in Ranks, and #1 takes the title Weekend Champion plus the Weekend Cup frame: gold laurels, a red ribbon and the Cup on top. Only the Cup gives it, so it's lowkey iconic. | 黄金时段（周五、周六、周日，太平洋时间晚 6 点到 9 点）里每场对真人的对战都计入周末榜：赢一场 3 分，输一场 1 分。打满 3 场就能上榜，前 10 名显示在段位里，第 1 名拿下称号「周末冠军」和周末杯头像框：金色月桂、红丝带，顶上还有奖杯。只有周末杯能拿到，低调但超有排面。 | 黄金时段（周五、周六、周日，太平洋时间晚 6 点到 9 点）里，每场真人对战都计入周末榜：赢一场 3 分，输一场 1 分。打满 3 场就能上榜，前 10 名显示在段位里，第 1 名拿下称号「周末冠军」和周末杯头像框：金色月桂、红丝带，顶上还有奖杯。只有周末杯能拿到，低调但超有排面。 |

### W8. Dens — UNNATURAL

“选好你的大厅窝在哪间屋” has to be read twice: 窝 is the verb “to curl up”, right before 小窝, the noun.

| English (the key) | Today | New |
| --- | --- | --- |
| Pick the room your Lobby chills in. 8 dens: 3 free, 3 that unlock as you level up and 2 more in the Shop. Your party hangs in the leader's den. | 选好你的大厅窝在哪间屋。8 个小窝：3 个免费，3 个随等级解锁，还有 2 个在商店。组队时大家都在队长的小窝里玩。 | 给你的大厅挑间喜欢的屋子。8 个小窝：3 个免费，3 个随等级解锁，还有 2 个在商店。组队时大家都在队长的小窝里玩。 |

### W9. Mobile — UNNATURAL

横屏手机 is a kind of phone that doesn't exist; it is the phone held sideways.

| English (the key) | Today | New |
| --- | --- | --- |
| Made for phones held sideways, with controls made for thumbs. TussleTails for iPhone and iPad is free on the App Store: same account, same progress. On Android, install it straight from Chrome: no store, no wait. | 专为横屏手机打造，操作贴合拇指。TussleTails 的 iPhone 和 iPad 版已登陆 App Store，免费下载：同一账号，同一进度。Android 用户直接从 Chrome 安装就行：不用应用商店，也不用等。 | 专为手机横屏打造，操作贴合拇指。TussleTails 的 iPhone 和 iPad 版已登陆 App Store，免费下载：同一账号，同一进度。Android 用户直接从 Chrome 安装就行：不用应用商店，也不用等。 |
| The game on a phone held sideways: a duel, a raid, the Plaza and a 2v2, with the touch controls under the thumbs | 横屏手机上的游戏画面：单挑、团本、广场和 2v2，触屏按键就在拇指下 | 手机横屏玩游戏的画面：单挑、团本、广场和 2v2，触屏按键就在拇指下 |

### W10. Plaza, the TOP DASH board — UNNATURAL

The board's own sign in the Plaza says 冲刺榜.

| English (the key) | Today | New |
| --- | --- | --- |
| The TOP DASH board with this week's fastest laps beside the track | 跑道旁的冲刺排行榜，列着本周最快圈速 | 跑道旁的冲刺榜，列着本周最快圈速 |

## Total

| Part | Lines read | Findings kept | Lines to change |
| --- | --- | --- | --- |
| Story | 1,542 | 54 | 94 |
| Game | 6,844 | 64 | 379 |
| Website | 241 | 10 | 31 |
| All | 8,627 | 128 | 504 |
