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
