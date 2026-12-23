# Japanese, read again by a native reader

First reader, account 2 (issue #320, the owner's order of 23 Dec). The
Japanese was read first, on its own, in the order a player meets it. Only
then was it compared with the English. Matters of taste change nothing, so
they are not in the tables. Nothing in the game was changed.

Seriousness: **WRONG MEANING** (says something else, or can be read as
something else), **UNNATURAL** (read twice, or nobody would say it, or one
thing has two names).

A width is given where a line grew: a Japanese character counts two, a
bubble holds 80, a card 64.

## Part 1: the story

Read on these commits:

| Chapter            | Branch                  | Commit     |
| ------------------ | ----------------------- | ---------- |
| 1                  | `story-ch1-panels`      | `5f7fa8a1` |
| 1 (cards), 2 and 3 | `story-chapter-3`       | `4cda9d67` |
| 4                  | `story-chapter-4`       | `b6e2736a` |
| 5                  | `story-chapter-5-comic` | `5e17b76b` |
| 6                  | `story-chapter-6`       | `a8678b52` |
| 7                  | `story-chapter-7`       | `9cdc39a6` |
| Finale, world map  | `story-finale`          | `c443172a` |

Chapter 1's stage names, "why" lines and "so far" lines are not on
`story-ch1-panels` yet, so they were read on `story-chapter-3`.
`story-finale` still carries an old `c2-ja.ts`, which was not judged.

**1,556 lines read, 24 findings kept.** All paths are under
`apps/client/src/i18n/areas/`.

### Wrong meaning

| #   | File · key                                     | Where                        | Today                                                              | What is wrong                                                                                                                                                                    | New line                                                              |
| --- | ---------------------------------------------- | ---------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| S1  | `story/c2-ja.ts` · `story.ch2.pearls.stillOut` | Ch 2, `ch2.pearls`, Glacelle | 潮がいつ戻るかわからない。拾うの、手伝ってくれる？                 | "Nobody knows when the tide will return": sounds as if the sea may stay away, so there is no hurry. The English says it could be back any minute, which is why it asks for help. | 潮、今にも戻ってきそう。拾うの、手伝ってくれる？                      |
| S2  | `story/c1-ja.ts` · `story.win.c1-t8`           | Ch 1, stage 8, how to win    | Cragmuffを柱にぶつけて弱らせよう。戦うのをやめたら、その輪の中へ。 | The first sentence is about you, so 戦うのをやめたら reads "when **you** stop fighting". It is Cragmuff who stops. This is the instruction that wins the stage.                  | 柱にぶつけて弱らせよう。Cragmuffが戦いをやめたら、その輪の中へ。 (64) |
| S3  | `story/ja.ts` · `story.rule.glass`             | Stage rule, on cards         | どの攻撃も50%痛い。                                                | "Every attack is 50% painful", which could even mean half as painful. The "more" is missing.                                                                                     | どの攻撃も50%強くなる。                                               |

### Unnatural

| #   | File · key                                                                                    | Where                                | Today                                                                                    | What is wrong                                                                                                                                                                                                                | New line                                                                                                          |
| --- | --------------------------------------------------------------------------------------------- | ------------------------------------ | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| S4  | `story/c1-ja.ts` · `story.ch1.acorn.forThem`                                                  | Ch 1, `ch1.acorn`, Plod              | 子どもたちの代わりに、お願いします。Cragmuffのひづめに、じかにどうぞ。                   | じかにどうぞ is what a shop says ("help yourself directly"). It isn't a request to hand something over.                                                                                                                      | 子どもたちの代わりに、お願いします。Cragmuffのひづめに、直接渡してください。 (76)                                 |
| S5  | `story/c1-ja.ts` · `story.ch1.coach.spire`                                                    | Ch 1, `ch1.coach`, Coach Cocoa       | 手合わせのたび、遠くのSpireが鳴る。たまに、その音がいつまでも鳴りやまない。              | First time the Spire is named, as a bare English word. A new reader can't tell what rings. The English says "that tower over there".                                                                                         | 手合わせのたび、遠くの塔、Spireが鳴る。たまに、その音がいつまでも鳴りやまない。 (79)                              |
| S6  | `story/c1-ja.ts` · `story.ch1.askWhy.threePlans`                                              | Ch 1, `ch1.askWhy`, Wombolder        | もうプランCだよ！どうやったら、Cragmuffに会いに入れるの？                                | 会いに入れる squeezes "go in" and "to see" together, and has to be read twice. Terradon's answer picks up "how to get in", so 入る should stand clearly.                                                                     | もうプランCだよ！どうやったら中に入って、Cragmuffに会えるの？ (61)                                                |
| S7  | `story/c2-ja.ts` · `story.ch2.pearls.echoes`                                                  | Ch 2, `ch2.pearls`, Glacelle         | あれがエコー。こっちのまねをするの。顔も、言葉まで。                                     | も and まで don't pair up like this. The joke of the next page (the Echo says Tidefin's line) needs "even our words" to land.                                                                                                | あれがエコー。こっちのまねをするの。顔だけじゃなくて、言葉まで。 (64)                                             |
| S8  | `story/c2-ja.ts` · `story.ch2.pearls.allOfThem`                                               | Ch 2, `ch2.wreck`, Coral             | ひとつ残らずあるわ！あなたこそ宝物ね。お茶、飲んでいってちょうだい。                     | ひとつ残らず goes with something done (gathered, eaten), not with ある.                                                                                                                                                      | ひとつ残らずそろったわ！あなたこそ宝物ね。お茶、飲んでいってちょうだい。 (72)                                     |
| S9  | `story/c4-ja.ts` · `story.ch4.evening.missedABeat`                                            | Ch 4, `ch4.evening`, last caption    | いつもは平和なプラザで、噴水が一拍とばした。                                             | A fountain doesn't 拍をとばす; the picture has to explain the words. Chapter 5 tells the same moment again as 噴水が一拍だけ止まった and keeps to 止まる. Use its words, so the recap repeats what was read.                 | いつもは平和なプラザで、噴水が一拍だけ止まった。                                                                  |
| S10 | `story/c7-ja.ts` · `story.ch7.tram.gettingWorse`                                              | Ch 7, `ch7.tram`, Wombolder          | うちの噴水、ずっと拍をとばしてる。どんどんひどくなってるんだ。                           | As S9.                                                                                                                                                                                                                       | うちの噴水、しょっちゅう止まるんだ。どんどんひどくなってる。 (60)                                                 |
| S11 | `story/finale-ja.ts` · `story.finale.eightJets`                                               | Finale, `c8.evening`, caption        | その日の夕方。八本の噴水は、一拍もとばさなかった。                                       | As S9. This pays the thread off, so it must use the same word.                                                                                                                                                               | その日の夕方。八本の噴水は、一拍も止まらなかった。                                                                |
| S12 | `story/c6-ja.ts` · `story.ch6.opening.waxedShut`                                              | Ch 6, `ch6.opening`, Ladle           | 上への道はひとつだけ。それがろうでふさがってて。炉が冷たいと溶けないの。                 | Wax in hiragana drowns: それがろうで… is first read as がろう or だろう. Write ロウ, as packages do.                                                                                                                         | 上への道はひとつだけ。今はロウでふさがってるの。炉が冷たいと溶けなくてね。 (74)                                   |
| S13 | `story/c6-ja.ts` · `story.ch6.square.melting`                                                 | Ch 6, `ch6.square`, Cindrake         | ろうが！溶けてる！道が開いた！                                                           | As S12.                                                                                                                                                                                                                      | ロウが！溶けてる！道が開いた！                                                                                    |
| S14 | `story/c6-ja.ts` · `story.ch6.steps.onlyFitsOne`                                              | Ch 6, `ch6.oldRing`, Cindrake        | そこに長く立ってれば、残りのろうが溶ける。ただし、一人用。                               | As S12; here のろう also reads as "to curse".                                                                                                                                                                                | そこに長く立ってれば、残りのロウが溶ける。ただし、一人用。                                                        |
| S15 | `story/c6-ja.ts` · `story.why.c6-t5`                                                          | Ch 6, stage 5's card                 | ろうが溶けるまで、あったかい場所を守ろう。ただし、一人用。                               | As S12.                                                                                                                                                                                                                      | ロウが溶けるまで、あったかい場所を守ろう。ただし、一人用。                                                        |
| S16 | `story/finale-ja.ts` · `story.finale.iveHadIt`                                                | Finale, `c8.shy`, Prismell           | …わたしにも、あったわ。                                                                  | Prismell says 私 in all of chapter 5, set apart from the others' わたし. The one line where it admits its fear shouldn't change its voice.                                                                                   | …私にも、あったわ。                                                                                               |
| S17 | `story/finale-ja.ts` · `story.finale.rightPastYou`                                            | Finale, `c8.seed`, Tidefin           | 世界中の庭師に聞いて回ったのに！あなたの目の前を通りすぎてた！                           | Tidefin never says あなた; it says きみ (chapter 7, "なんか変だよ、きみ"). あなた sounds formal or cross from it.                                                                                                            | 世界中の庭師に聞いて回ったのに！きみの目の前を通りすぎてた！ (60)                                                 |
| S18 | `storymap/ja.ts` · `storymap.title`                                                           | World map, the mode's title          | 八番目の音                                                                               | The finale's title and chapter 7's last page call it 八つ目の音. The story's name must be the same when it comes back. 八つ目 also matches 七つの音 and 七つ目の音 in the lines.                                             | 八つ目の音                                                                                                        |
| S19 | `story/c1-ja.ts` · `story.name.c1-t8`                                                         | Stage name (chapters 3 to 7's heads) | 山はたのまない                                                                           | Same English as the chapter's title, 山は、人に頼まない, which `story-finale` already uses here. All in kana and without 人に it reads as "the mountain doesn't order (food)".                                               | 山は、人に頼まない                                                                                                |
| S20 | `storymap/ja.ts` · `storymap.kind.duel`, `storymap.kind.ffa`                                  | World map, kind of stage             | タイマン ／ バトルロイヤル                                                               | The glossary, the match history and the Plaza call these modes 決闘 and 乱戦. タイマン is also street-gang slang.                                                                                                            | 決闘 ／ 乱戦                                                                                                      |
| S21 | `storymap/ja.ts` · `storymap.kind.first-tussle`                                               | World map, finale's last stage       | はじめての一勝負                                                                         | A tussle is 手合わせ everywhere in the story; the finale says ふたりのはじめての手合わせ. 一勝負 is left from an older draft.                                                                                                | はじめての手合わせ                                                                                                |
| S22 | `story/ja.ts` · `story.result.saving`, `.saved`, `.unavailable`, `.stars`                     | Story results                        | 星を保存中… ／ 星を保存したよ。 ／ 今回は星を保存できなかった。… ／ 星 {n}/3             | The map and the notebook say スター for the same stars (スター宝箱, スター合計, 15 lines), and a player goes from one screen to the other. Fewest changes: スター in these four. The server's two story lines are in part 2. | スターを保存中… ／ スターを保存したよ。 ／ 今回はスターを保存できなかった。もう一度勝って残そう。 ／ スター {n}/3 |
| S23 | `story/ja.ts` · `story.goal.skillHitsRound.one`, `.other`                                     | Star goals                           | {skill}に当たるのは1回までで1ラウンド勝つ ／ {skill}に当たるのは{n}回までで1ラウンド勝つ | までで1ラウンド runs two conditions into each other; read twice.                                                                                                                                                             | {skill}に当たるのを1回までに抑えて1ラウンド勝つ ／ {skill}に当たるのを{n}回までに抑えて1ラウンド勝つ              |
| S24 | `story/ja.ts` · `story.goal.pillars.grumblecrag` (`story.goal.pillars` on `story-ch1-panels`) | Star goal, Cragmuff                  | 突進を柱に{n}回ぶつけさせる                                                              | "Make the charge make hit": a causative on a thing. The goal beside it already says it well (突進を全部柱にぶつける).                                                                                                        | 突進を{n}回、柱にぶつける                                                                                         |

### Patterns

- **The voices hold.** Wombolder (オレ, だよ), Terradon (わし, じゃ),
  Cragmuff (われ, …フン), Tidelotl (朕 as king, plain childlike speech when
  it is scared), Inkpurr (ぼく), Prismell (私, ダーリン), Halcyra, Lumoth,
  Pyranda and the towns' people each keep one way of speaking from their
  first chapter to the finale. S16 and S17 are the only two slips. The
  Lobby line that gives Auralynx ボク is in part 2.
- **One phrase for "hits N% harder".** The encore lines word it three ways:
  攻撃が50%強くなる (chapter 2), 攻撃が60%増しで痛い (chapter 3) and
  45%増しで痛い (chapter 7). All are understood, so they are not findings.
  If those lines are opened for S3, chapter 2's wording is the best one.
- **？！ and ！？** are both used (chapters 1 and 5: ！？, the rest: ？！), and
  so are 誰 and だれ (chapter 7). Taste: worth one pass by whoever next
  edits the files.
- Jokes that work well and should not be touched: ch 7 運ばれてただけでしょ,
  finale 席を外すよ ／ 音は外さない, ch 2 王の命令である：ごめん.
