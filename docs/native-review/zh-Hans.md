# Native reading: Simplified Chinese

A mainland Chinese reading of every line, Chinese first and without the
English, then against the English (23 Dec 2026). Under each line stands an
English gloss of what the Chinese says, word for word where that is the
trouble.

**How serious:** _wrong meaning_ (the player learns something false, or does
the wrong thing), _unnatural_ (nobody would say it, or it is read twice),
_unnatural (one name)_ (the line is fine alone, but the same thing has another
name elsewhere). Taste alone changed nothing.

## 1. The story

Read: all 1,365 lines of chapters 1–7, 171 of the finale, the shared goals and
rules, the stamps, the friendship page and the stickers, in play order, at the
branches' heads of 23 Dec. Two blind readers saw the Chinese alone as well.
Changed: the lines below. **Every other line stays as it is:** the voices are
apart (Cragmuff's three words, Tidelotl's royal plural, Shadopus's lies), the
jokes land, 你 is used throughout, and champions, Keepers and Echoes are 它 in
every chapter.

The patches are in [`patches/zh-Hans/`](patches/zh-Hans/). Each applies
to its branch's head with `git apply` and touches Chinese files only.

**One word for what an Echo is.** Chapters 1, 4, 5, 6 and 7 explain an Echo as
a 分身. That is the name of Inkpurr's copies, in the raid and in chapter 3,
where Mystowl says outright that an Echo is not one. 残影 (an afterimage: what
is left when the thing itself has gone) says what an Echo is and is free.

**Left for the English to decide:** `story.ch3.teahouse.which` (哪一局？,
"Which match?"). Both blind readers stopped here: Duskveil asks "Which match?"
of a fortune that says "this match". The Chinese is exact; the English line
asks the same odd question.

### Chapter 1

Branch `claude/story-ch1-panels`, patch [`chapter-1.patch`](patches/zh-Hans/chapter-1.patch).

| Where                           | Today                                                                                                                  | What is wrong                                                                                                                                                                          | New line                                                                                                            | How serious          |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | -------------------- |
| `story.ch1.coach.spire`         | 每场切磋，远处那座Spire都会跟着响。有时候，那声音就一直停不下来。<br>_Every tussle, that far-off “Spire” rings along._ | The Spire has three names in the Chinese game (Spire, 尖塔, 高塔). Here a Latin word stands in the middle of a spoken sentence. 尖塔 everywhere.                                       | 每场切磋，远处那座尖塔都会跟着响。有时候，那声音就一直停不下来。<br>_Every tussle, that far-off spire rings along._ | unnatural (one name) |
| `story.ch1.knock.title`         | 老规矩敲门<br>_Old custom knock-on-the-door_                                                                           | Two nouns side by side; the word that joins them is missing.                                                                                                                           | 按老规矩敲门<br>_Knocking the old way_                                                                              | unnatural            |
| `story.ch1.oneNight.hummedBack` | 这一次，井里哼着歌回应了。<br>_This time, in the well, humming a song, (it) responded._                                | “The well answered while humming a song”: English word order, read twice.                                                                                                              | 这一次，井里传来了回应的哼唱声。<br>_This time, a hum came back from the well._                                     | unnatural            |
| `story.ch1.oneNight.next`       | 第2章 · 退潮 · 敬请期待<br>_Chapter 2 · Ebb · Coming soon_                                                             | Chapter 2 is called 退潮的时候 on its own title card and on the map.                                                                                                                   | 第2章 · 退潮的时候 · 敬请期待<br>_Chapter 2 · When the Tide Is Out · Coming soon_                                   | unnatural (one name) |
| `story.ch1.shh.onlyACopy`       | 它只是个分身。长得像我，打起来也像我，可它不是我。<br>_It is only a clone._                                            | 分身 is the word for Inkpurr's copies (raid and chapter 3, where Mystowl says an Echo is NOT one of them). An Echo is what a tussle leaves behind: 残影, “afterimage”, says just that. | 它只是个残影。长得像我，打起来也像我，可它不是我。<br>_It is only an afterimage._                                   | unnatural (one name) |
| `story.why.c1-t2`               | 回响是英雄的紫色分身。动静小点，不然地道会塌！<br>_Echoes are the champions' violet clones._                           | As above.                                                                                                                                                                              | 回响是英雄的紫色残影。动静小点，不然地道会塌！<br>_Echoes are the champions' violet afterimages._                   | unnatural (one name) |

### Story kit 1 (#1587): the shared goals

Branch `claude/story-kit-opening`, patch [`story-kit-1.patch`](patches/zh-Hans/story-kit-1.patch).

| Where                            | Today                                                                            | What is wrong                                                                                                     | New line                                                                                       | How serious          |
| -------------------------------- | -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | -------------------- |
| `story.goal.roundElements`       | 用 {n} 种不同元素赢下一局<br>_Win one round using {n} different elements_        | Says win ONE round with n elements at once, which is impossible. The goal is a round won with each of n elements. | 用 {n} 种不同元素的英雄各赢一局<br>_Win a round each with champions of {n} different elements_ | wrong meaning        |
| `story.goal.pillars.prismatail`  | 接力打碎护盾的阳光 ×{n}<br>_Relay-break the shield's sunbeam ×{n}_               | Reads “break, by relay, the shield's sunbeam”: the player would look for a sunbeam to break.                      | 接力传递打碎护盾的那道阳光 ×{n}<br>_Pass on the sunbeam that breaks the shield ×{n}_           | wrong meaning        |
| `story.goal.pillars.grumblecrag` | 引冲撞撞上 {n} 根柱子<br>_Bait the ramming to ram into {n} columns_              | 冲撞撞上 doubles 撞; the raid calls the attack 冲锋 and the pillars 石柱.                                         | 引 Cragmuff 冲锋撞上 {n} 根石柱<br>_Bait Cragmuff's charge into {n} stone pillars_             | unnatural            |
| `story.goal.feat.grumblecrag`    | 每次冲撞都撞上石柱（至少 3 次）<br>_Every ramming rams a pillar (3 or more)_     | As above.                                                                                                         | 每次冲锋都撞上石柱（至少 3 次）<br>_Every charge hits a pillar (3 or more)_                    | unnatural (one name) |
| `story.goal.feat.storm-twins`    | 2 秒内先后击败两个双子<br>_Beat two (pairs of) twins within 2 seconds_           | 两个双子 is “two pairs of twins”, four of them.                                                                   | 2 秒内先后击败双子<br>_Beat both twins within 2 seconds of each other_                         | unnatural            |
| `story.goal.answer.bubbles`      | 戳破队长的泡泡 ×{n}<br>_Pop the team leader's bubbles ×{n}_                      | 队长 alone is your party's leader.                                                                                | 戳破回响队长的泡泡 ×{n}<br>_Pop the Echo Captain's bubbles ×{n}_                               | unnatural            |
| `story.goal.answer.dive`         | 队长俯冲落地后立刻击中它 ×{n}<br>_Hit the team leader right after its dive ×{n}_ | As above.                                                                                                         | 回响队长俯冲落地后立刻击中它 ×{n}<br>_Hit the Echo Captain right after its dive ×{n}_          | unnatural            |

### Story kit 2 (#1596): the shared rules, chapter 1's cards

Branch `claude/story-kit-2`, patch [`story-kit-2.patch`](patches/zh-Hans/story-kit-2.patch).

| Where                    | Today                                                                                                                        | What is wrong                                                     | New line                                                                                                                      | How serious          |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| `story.why.c1-t3`        | 请走Pangrove十二个洞里的回响，然后爬上石柱。<br>_Please-leave the Echoes in Pangrove's twelve holes, then climb the column._ | 请走…里的回响 does not parse (请走 takes the guest, not a place). | 把Pangrove十二个洞里的回响都请出去，然后爬上石柱。<br>_See the Echoes out of Pangrove's twelve holes, then climb the column._ | unnatural            |
| `story.rule.crown`       | 独占场中央的圆圈就能赢下这一回合。<br>_…to win this turn._                                                                   | A round is 局 everywhere; 回合 is a turn in a turn-based game.    | 独占场中央的圆圈就能赢下这一局。<br>_…to win this round._                                                                     | unnatural (one name) |
| `story.rule.random`      | 惊喜！每回合随机换英雄。<br>_A random fighter every turn._                                                                   | As above.                                                         | 惊喜！每局随机换英雄。<br>_A random fighter every round._                                                                     | unnatural (one name) |
| `story.rule.crown-chase` | 独占移动的圆圈就能赢下这一回合。<br>_…to win this turn._                                                                     | As above.                                                         | 独占移动的圆圈就能赢下这一局。<br>_…to win this round._                                                                       | unnatural (one name) |

### Chapter 2

Branch `claude/story-chapter-2`, patch [`chapter-2.patch`](patches/zh-Hans/chapter-2.patch).

| Where                           | Today                                                                                         | What is wrong                                                                          | New line                                                                                                              | How serious |
| ------------------------------- | --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | ----------- |
| `story.ch2.pearls.landCreature` | 行吧，你挺快的。在陆地生物里算。<br>_Fine, you are quite fast. Counted among land creatures._ | 在…里算 needs an ending (算快的); the sentence stops short.                            | 行吧，你挺快的。以陆地生物来说。<br>_Fine, you are quite fast. For a land creature._                                  | unnatural   |
| `story.ch2.wreck.letItWin`      | 还有，我没摔倒。我是让那个浪赢的。<br>_I am (the one who) let that wave win._                 | Nobody says 让那个浪赢的; the joke is the everyday 让着 (“going easy on”).             | 还有，我没摔倒。我是让着那个浪。<br>_Also, I didn't fall. I was going easy on that wave._                             | unnatural   |
| `story.ch2.roof.ringTheBell`    | 先放着吧。等潮水心情好了，会把它接下来的。<br>_…it will catch it down._                       | 接下来的 is first read as “the next…”, so the line needs a second read.                | 先放着吧。等潮水心情好了，自然会把它送下来。<br>_Leave it. When the tide is in a better mood, it will bring it down._ | unnatural   |
| `story.ch2.reeds.theNote`       | 苔藓上别着张纸条：“你还欠我一场切磋。Terradon”<br>_“You owe me a tussle. Terradon”_           | A signed note needs the dash; without it the name is a stray word after the full stop. | 苔藓上别着张纸条：“你还欠我一场切磋。——Terradon”<br>_“You owe me a tussle. —Terradon”_                                | unnatural   |

### Chapter 3

Branch `claude/story-chapter-3`, patch [`chapter-3.patch`](patches/zh-Hans/chapter-3.patch).

| Where                        | Today                                                                           | What is wrong                                                      | New line                                                          | How serious          |
| ---------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ----------------------------------------------------------------- | -------------------- |
| `story.ch3.gardener.meAgain` | 呼，我又是我了。<br>_Phew, I am again I._                                       | Word for word from English; nobody says 我又是我了.                | 呼，我变回自己了。<br>_Phew, I've turned back into myself._       | unnatural            |
| `story.ch3.row.witnesses`    | 我是Shadopus。八只手，零个目击者。<br>_Eight arms, zero (pieces of) witnesses._ | 零个 is not said, and Shadopus's own line in the game is 零目击者. | 我是Shadopus。八只手，零目击者。<br>_Eight arms, zero witnesses._ | unnatural (one name) |
| `story.ch3.twin.shadopus`    | 八只手，十六只手。零个目击者。<br>_Zero (pieces of) witnesses._                 | As above.                                                          | 八只手，十六只手。零目击者。<br>_Zero witnesses._                 | unnatural (one name) |
| `story.rule.random.c3`       | 分身们替你选英雄，每回合换一个！<br>_…a new one every turn!_                    | 局 for round, as in the rest of the game.                          | 分身们替你选英雄，每局换一个！<br>_…a new one every round!_       | unnatural (one name) |

### Chapter 4

Branch `claude/story-chapter-4`, patch [`chapter-4.patch`](patches/zh-Hans/chapter-4.patch).

| Where                            | Today                                                                                                                 | What is wrong                                                                                      | New line                                                                                                                                                  | How serious          |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| `story.ch4.opening.anyway`       | 不说这个！一眨眼我就不见了。字面意思。<br>_Blink and I am gone. Literal meaning._                                     | 字面意思 (“literal meaning”) is a dictionary word, not something anyone says; the joke dies.       | 不说这个！一眨眼，我就没影了。真的没影哦。<br>_Never mind! Blink, and there's no trace of me. Really no trace._                                           | unnatural            |
| `story.ch4.edge.echoesToo`       | 而且回响正在追它们，就是以前切磋留下来的那种分身。<br>_…that kind of clone our old tussles left._                     | 分身 is Inkpurr's copies; see chapter 1.                                                           | 而且回响正在追它们，就是以前切磋留下来的残影。<br>_…the afterimages our old tussles left._                                                                | unnatural (one name) |
| `story.ch4.morning.inShifts`     | 晃的那块地方别担心。村里人轮班坐着呢。<br>_The place that wobbles, don't worry. The villagers are sitting in shifts._ | “The wobbling piece of place don't worry”: English order, and it isn't clear why anyone sits.      | 那块会晃的地方不用担心，村里人正轮班坐在上面压着呢。<br>_No need to worry about the wobbly spot: the villagers take turns sitting on it to hold it down._ | unnatural            |
| `story.ch4.morning.tryThis`      | 尝尝这个，是麻糬。<br>_Try this, it's mochi (Taiwanese word)._                                                        | 麻糬 is the Taiwanese word; a mainland game writes 麻薯 (as the Shop and the stickers already do). | 尝尝这个，是麻薯。<br>_Try this, it's mochi._                                                                                                             | unnatural (one name) |
| `story.ch4.morning.smelledMochi` | 在山谷那边就闻到麻糬香了，我就挖上来了。呃，飞上来的。<br>_I smelled mochi (Taiwanese word)…_                         | 麻糬 is the Taiwanese word; a mainland game writes 麻薯 (as the Shop and the stickers already do). | 在山谷那边就闻到麻薯香了，我就挖上来了。呃，飞上来的。<br>_I smelled mochi all the way over in the Vale…_                                                 | unnatural (one name) |
| `story.ch4.nest.bringMochi`      | 我带麻糬！<br>_I'll bring mochi (Taiwanese word)!_                                                                    | 麻糬 is the Taiwanese word; a mainland game writes 麻薯 (as the Shop and the stickers already do). | 我带麻薯！<br>_I'll bring mochi!_                                                                                                                         | unnatural (one name) |
| `story.ch4.bridge.toMakeMochi`   | 可是做麻糬，就得坐得住。<br>_To make mochi (Taiwanese word)…_                                                         | 麻糬 is the Taiwanese word; a mainland game writes 麻薯 (as the Shop and the stickers already do). | 可是做麻薯，就得坐得住。<br>_To make mochi, you have to sit still._                                                                                       | unnatural (one name) |
| `story.ch4.bridge.guardMortar`   | 所以我要捣麻糬，捣一整晚。帮我守着石臼？<br>_I'll pound mochi (Taiwanese word)…_                                      | 麻糬 is the Taiwanese word; a mainland game writes 麻薯 (as the Shop and the stickers already do). | 所以我要捣麻薯，捣一整晚。帮我守着石臼？<br>_I'll pound mochi all night. Guard my mortar?_                                                                | unnatural (one name) |
| `story.ch4.bridge.nightmares`    | 我预见到噩梦。它们闻到麻糬香了。一个不落，全来了。<br>_They smelled the mochi (Taiwanese word)._                      | 麻糬 is the Taiwanese word; a mainland game writes 麻薯 (as the Shop and the stickers already do). | 我预见到噩梦。它们闻到麻薯香了。一个不落，全来了。<br>_They smelled the mochi. All of them._                                                              | unnatural (one name) |
| `story.keeper.mochi`             | 一团麻糬<br>_a lump of mochi (Taiwanese word)_                                                                        | 麻糬 is the Taiwanese word; a mainland game writes 麻薯 (as the Shop and the stickers already do). | 一团麻薯<br>_a lump of mochi_                                                                                                                             | unnatural (one name) |
| `story.why.c4-t7`                | 别让噩梦碰到麻糬。守一整晚。<br>_Keep the nightmares off the mochi (Taiwanese word)._                                 | 麻糬 is the Taiwanese word; a mainland game writes 麻薯 (as the Shop and the stickers already do). | 别让噩梦碰到麻薯。守一整晚。<br>_Keep the nightmares off the mochi. All night._                                                                           | unnatural (one name) |

### Chapter 5

Branch `claude/story-chapter-5-comic`, patch [`chapter-5.patch`](patches/zh-Hans/chapter-5.patch).

| Where                             | Today                                                                                                               | What is wrong                                                                                | New line                                                                                                                                | How serious          |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| `story.ch5.dojo.echoes`           | 是回响！以前切磋留下来的分身。会发光的它们都喜欢。<br>_Clones left from old tussles._                               | 分身 is Inkpurr's copies; see chapter 1.                                                     | 是回响！以前切磋留下来的残影。会发光的它们都喜欢。<br>_Afterimages left from old tussles._                                              | unnatural (one name) |
| `story.ch5.doorstep.parade`       | 换装游行！每一回合，大家都变成别人！<br>_Every turn…_                                                               | 局 for round, as in the rest of the game.                                                    | 换装游行！每一局，大家都变成别人！<br>_Every round, everybody becomes somebody else!_                                                   | unnatural (one name) |
| `story.ch5.doorstep.allOfThem`    | 每一套。<br>_Every set._                                                                                            | Asked “how many costumes?”, 每一套 (“every set”) is not an answer in Chinese.                | 全都换！<br>_All of them!_                                                                                                              | unnatural            |
| `story.ch5.window.aDeal`          | 几个星期来最棒的表演！说话算话。不过墨镜归我了。<br>_I keep my word. But the sunglasses are mine._                  | 说话算话 alone doesn't say what is handed back, so 不过 (“though”) has nothing to turn from. | 几个星期来最棒的表演！说话算话，镜片还你。不过墨镜归我了。<br>_I keep my word: here's your lens. But the sunglasses are mine._          | unnatural            |
| `story.ch5.window.shine`          | 这块镜片也是它送的。它说：既然都看着你，那就亮给大家看。<br>_Since (?) are all looking at you, shine for everyone._ | The first half has no subject; one looks for who is watching.                                | 这块镜片也是它送的。它说：既然大家都看着你，那就亮给他们看。<br>_Since everybody is looking at you, shine for them._                    | unnatural            |
| `story.ch5.mirrors.youSaid`       | 可您说过，没人知道它为什么不肯调暗。<br>_But you (formal) said…_                                                    | The only 您 in the story and the game; you is 你 throughout.                                 | 可你说过，没人知道它为什么不肯调暗。<br>_But you said nobody knows why it won't turn down._                                             | unnatural (one name) |
| `story.ch5.shade.scaredOfASmudge` | 天天擦成这样……准是怕被谁看见哪怕一点污渍。<br>_…surely afraid of being seen by someone even a bit of smudge._       | 怕被谁看见哪怕一点污渍: a passive with 哪怕 inside; read twice.                              | 天天擦成这样……准是生怕谁看见一丁点污渍。<br>_Polishing like that every day… it must be terrified somebody will see the tiniest smudge._ | unnatural            |
| `story.name.c5-t6`                | 来自很远的地方<br>_(Someone) from a faraway place_                                                                  | 来自很远的地方 is “from a far country”, a traveler. The fight is one across a long distance. | 隔着老远<br>_From very far off_                                                                                                         | unnatural            |
| `story.line.c5Again`              | Halcyra：没中。瞄准，呼吸，再来。<br>_Didn't win. Aim, breathing, again._                                           | 没中 is said of a lottery ticket; 呼吸 alone (“breathe”) is not an instruction.              | Halcyra：没打中。瞄准，深呼吸，再来。<br>_Missed. Aim, deep breath, again._                                                             | unnatural            |

### Chapter 6

Branch `claude/story-chapter-6`, patch [`chapter-6.patch`](patches/zh-Hans/chapter-6.patch).

| Where                        | Today                                                                                       | What is wrong                                                                                                                     | New line                                                                                         | How serious          |
| ---------------------------- | ------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | -------------------- |
| `story.ch6.terrace.makeYou`  | 那就打到你说为止。<br>_Then we'll beat you until you talk._                                 | 打到你说为止 is “we'll beat you until you talk”, an interrogation. The owner's rule: an invitation to a tussle is never a threat. | 那就切磋到你肯说为止。<br>_Then we'll tussle until you're willing to tell._                      | wrong meaning        |
| `story.ch6.canyon.twoEchoes` | 里面还有两个回响在玩。就是切磋完会留下来的那种分身。<br>_…the kind of clone tussles leave._ | 分身 is Inkpurr's copies; see chapter 1.                                                                                          | 里面还有两个回响在玩。就是切磋完会留下来的那种残影。<br>_…the kind of afterimage tussles leave._ | unnatural (one name) |

### Chapter 7

Branch `claude/story-chapter-7`, patch [`chapter-7.patch`](patches/zh-Hans/chapter-7.patch).

| Where                         | Today                                                                                                                                      | What is wrong                                                                                               | New line                                                                                                                                                         | How serious          |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| `story.ch7.answer.rangFirst`  | 不过是我先响的！<br>_It's merely that I rang first!_                                                                                       | 不过是我先响的 is first read as “it was MERELY that I rang first”, the opposite of a boast.                 | 先响的可是我！<br>_I'm the one who rang first!_                                                                                                                  | wrong meaning        |
| `story.ch7.lastNote.byDawn`   | 那一声，大家都听见了。天亮时，追错音的人全到了导电环。<br>_By dawn, the people who chased a sound wrongly were all at the Conductor Ring._ | 追错音的人 splits as 追错 + 音, “people who chased the wrong sound”; and they are friends, not 人 (humans). | 那一声，大家都听见了。天亮时，一路追着错音的伙伴们全到了导电环。<br>_By dawn, all the friends who had been following the wrong note were at the Conductor Ring._ | unnatural            |
| `story.ch7.answer.bothHalves` | 两半镇子同时亮了灯。袜子要凑成双，恐怕还得等等。<br>_Two half towns lit up at once._                                                       | 两半镇子 is “two half-towns”.                                                                               | 镇子两边同时亮了灯。袜子要凑成双，恐怕还得等等。<br>_Both sides of town lit up at once._                                                                         | unnatural            |
| `story.ch7.roof.wakesEchoes`  | 电涌来了！它会唤醒回响，就是切磋后留下的那些分身。<br>_…those clones left after tussles._                                                  | 分身 is Inkpurr's copies; see chapter 1.                                                                    | 电涌来了！它会唤醒回响，就是切磋后留下的那些残影。<br>_…those afterimages left after tussles._                                                                   | unnatural (one name) |

### Finale

Branch `claude/story-finale`, patch [`finale.patch`](patches/zh-Hans/finale.patch).

| Where                        | Today                                                                       | What is wrong                                                                                            | New line                                                                          | How serious          |
| ---------------------------- | --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | -------------------- |
| `storymap.kind.first-tussle` | 第一次过招<br>_First exchange of blows_                                     | A tussle is 切磋 in every other line of the story, and in the finale's own words (那是它们俩第一次切磋). | 第一次切磋<br>_First tussle_                                                      | unnatural (one name) |
| `story.line.finaleAim`       | Halcyra：瞄准，呼吸，等…等…就是现在。<br>_Aim, breathing, wait… wait… now._ | As story.line.c5Again, and half ellipses.                                                                | Halcyra：瞄准，深呼吸，等……等……就是现在。<br>_Aim, deep breath, wait… wait… now._ | unnatural            |

### Stickers (#1578)

Branch `claude/story-stickers`, patch [`stickers.patch`](patches/zh-Hans/stickers.patch).

| Where                            | Today                                          | What is wrong                                                                              | New line                                | How serious          |
| -------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------ | --------------------------------------- | -------------------- |
| `storystickers.pack.stickers-c1` | Stonewool 贴纸<br>_“Stonewool” stickers_       | An English place name on a Chinese shop card; the place is 岩绒谷 everywhere else.         | 岩绒谷贴纸<br>_Stonewool Vale stickers_ | unnatural            |
| `storystickers.pack.stickers-c2` | Low Tide 贴纸<br>_“Low Tide” stickers_         | English left in.                                                                           | 退潮贴纸<br>_Low Tide stickers_         | unnatural            |
| `storystickers.pack.stickers-c3` | Lantern Yard 贴纸<br>_“Lantern Yard” stickers_ | English left in; the place is 灯笼庭院.                                                    | 灯笼庭院贴纸<br>_Lantern Yard stickers_ | unnatural            |
| `storystickers.pack.stickers-c4` | Dreamy 贴纸<br>_“Dreamy” stickers_             | English left in.                                                                           | 梦乡贴纸<br>_Dreamland stickers_        | unnatural            |
| `storystickers.face.c3-boo`      | Duskveil：吓！<br>_Duskveil: Scare!_           | Duskveil's Boo is 哇！ in the comic the sticker is drawn from; 吓 is read xià, “to scare”. | Duskveil：哇！<br>_Duskveil: Boo!_      | unnatural (one name) |
