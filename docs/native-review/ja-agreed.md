# Japanese: the agreed list

Two readers read the same lines blind: [ja.md](ja.md) (first reader, account 2) and `docs/native-review/ja-2.md` on `claude/native-read-ja-2` (second reader, account 1). This file is what to change. Where both had a line, the one a player understands sooner won; the "From" column says whose line it is and "Why" says why. Nothing in the game was changed.

- **both**: the readers wrote the same new line.
- **first**, **second**: one reader's line.
- **new line**: neither list had this line; the "Why" says how it was made.
- **lead's rule**: follows the lead's decision that an attack keeps the raid's name in the story.

## Part 1: the story

**58 lines**: 10 from both, 28 from the second reader, 16 from the first, 2 new, 2 by the lead's rule. "Today" was read again on 23 December on the newest heads: `story-kit-2` for the shared lines, `story-chapter-2-next` (chapters 1 and 2), `story-chapter-3`, `-4`, `-6`, `-7`, and `story-finale`. Goals and cards stay within 64 columns, bubbles within 80 (a Japanese character counts two). They have not been seen on a screen.

### Goals, rules and results (every head)

| #   | Key                               | Today                                              | New                                                    | From        | Why                                                                                                                                   |
| --- | --------------------------------- | -------------------------------------------------- | ------------------------------------------------------ | ----------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| A1  | `story.goal.feat.grumblecrag`     | 突進を全部柱にぶつける（3回以上）                  | Cragmuffの突進を全部、柱に誘導する（3回以上）          | second      | Today it reads as the player's own charge. 誘導する, not 誘いこむ: it is the raid's word (突進を柱へ誘導).                            |
| A2  | `story.goal.pillars.grumblecrag`  | 突進を柱に{n}回ぶつけさせる                        | Cragmuffの突進を{n}回、柱に誘導する                    | second      | Same. The first reader had missed that the charge has no owner.                                                                       |
| A3  | `story.goal.pillars`              | 突進を柱に{n}回ぶつけさせる                        | Cragmuffの突進を{n}回、柱に誘導する                    | second      | Chapter 1's older key for the same goal.                                                                                              |
| A4  | `story.goal.pillars.storm-twins`  | 自分の極性の印を{n}回打ち消す                      | 自分の極性の記号を{n}回打ち消す                        | lead's rule | The raid says 記号 for the plus and minus (反対の記号の人の隣に立って).                                                               |
| A5  | `story.goal.dodgeBorrowed`        | エリートの借り技に当たらない                       | エリートが覚えた技に一度も当たらない                   | second      | 借り技 is no word, and "never" was missing.                                                                                           |
| A6  | `story.goal.roundElements`        | {n}種類の属性でラウンドに勝つ                      | {n}種類の属性のキャラでラウンドに勝つ                  | second      | It is about picking other champions.                                                                                                  |
| A7  | `story.goal.roundsOnCircle`       | 全ラウンドをサークルで勝つ                         | 全ラウンド、円を独り占めして勝つ                       | new line    | サークル is a club. The second reader's 円の占領 is right but stiff; the rule card for this room says 独り占め, so the goal does too. |
| A8  | `story.goal.roundFromBelow`       | HP{pct}%未満から1ラウンド勝つ                      | HP{pct}%未満から1ラウンド逆転勝ち                      | second      | What a player calls it.                                                                                                               |
| A9  | `story.goal.skillHitsRound.one`   | {skill}に当たるのは1回までで1ラウンド勝つ          | {skill}に当たるのを1回までに抑えて1ラウンド勝つ        | first       | Two conditions ran into each other.                                                                                                   |
| A10 | `story.goal.skillHitsRound.other` | {skill}に当たるのは{n}回までで1ラウンド勝つ        | {skill}に当たるのを{n}回までに抑えて1ラウンド勝つ      | first       | Same.                                                                                                                                 |
| A11 | `story.goal.hazardHits.one`       | ステージの罠に当たるのは1回まで                    | ステージのギミックに当たるのは1回まで                  | second      | 罠 is a trap someone set. The code counts meteors, ponds, burners and rails; the courts' tips call those ギミック.                    |
| A12 | `story.goal.hazardHits.other`     | ステージの罠に当たるのは{n}回まで                  | ステージのギミックに当たるのは{n}回まで                | second      | Same.                                                                                                                                 |
| A13 | `story.goal.hazardNone`           | ステージの罠に一度も当たらない                     | ステージのギミックに一度も当たらない                   | second      | Same.                                                                                                                                 |
| A14 | `story.goal.hazardOnEnemy`        | ステージの罠を敵に{n}回当てる                      | ステージのギミックを敵に{n}回当てる                    | second      | Same.                                                                                                                                 |
| A15 | `story.goal.landsUnder`           | {s}秒以内に当てさせてあげる                        | {s}秒以内にその子の頭突きを受けてあげる                | second      | Checked in the code: the goal is to take the little one's headbutt in time.                                                           |
| A16 | `story.goal.bumpBack`             | 0.5秒以内にこつんと返す                            | 頭突きされたら0.5秒以内にこつんと返す                  | second      | Checked in the code: the half second runs from its headbutt.                                                                          |
| A17 | `story.rule.turbo`                | スキルの回復が2倍速い。                            | スキルのクールダウンが2倍速く終わる。                  | second      | 回復 is healing in a fight. The first reader missed it.                                                                               |
| A18 | `story.rule.glass`                | どの攻撃も50%痛い。                                | どの攻撃もダメージ50%アップ。                          | second      | Both found it. ダメージ50%アップ is how the skill texts say it, clearer than the first reader's 50%強くなる.                          |
| A19 | `story.result.saving`             | 星を保存中…                                        | スターを保存中…                                        | both        | The map says スター.                                                                                                                  |
| A20 | `story.result.saved`              | 星を保存したよ。                                   | スターを保存したよ。                                   | both        | Same.                                                                                                                                 |
| A21 | `story.result.unavailable`        | 今回は星を保存できなかった。もう一度勝って残そう。 | 今回はスターを保存できなかった。もう一度勝って残そう。 | both        | Same.                                                                                                                                 |
| A22 | `story.result.stars`              | 星 {n}/3                                           | スター {n}/3                                           | both        | Same.                                                                                                                                 |

### World map and Notebook (every head)

| #   | Key                          | Today                                | New                                        | From   | Why                                                     |
| --- | ---------------------------- | ------------------------------------ | ------------------------------------------ | ------ | ------------------------------------------------------- |
| A23 | `storymap.title`             | 八番目の音                           | 八つ目の音                                 | both   | The finale's title and chapter 7's last page.           |
| A24 | `storymap.kind.duel`         | タイマン                             | 決闘                                       | both   | Glossary. タイマン is gang slang.                       |
| A25 | `storymap.kind.ffa`          | バトルロイヤル                       | 乱戦                                       | both   | Glossary.                                               |
| A26 | `storymap.kind.first-tussle` | はじめての一勝負                     | はじめての手合わせ                         | both   | A tussle is 手合わせ in the whole story.                |
| A27 | `storymap.book.sofar`        | ここまで                             | これまでのお話                             | second | ここまで reads as "that's all".                         |
| A28 | `storymap.comic.line`        | ぜんぶはここから。おやつ用意してね。 | すべてはここから始まる。おやつ用意してね。 | second | The verb was missing.                                   |
| A29 | `storymap.chest.got`         | 開けた。ぜんぶキミのもの。           | 開けた。ぜんぶきみのもの。                 | second | The story writes きみ. This is its only キミ.           |
| A30 | `storymap.prize.what`        | これは何                             | これは何？                                 | second | The question beside it (ほかで手に入る？) has its mark. |

### Stage names, cards and Encores

| #   | Key                  | Today                                                              | New                                                              | From        | Why                                                                      |
| --- | -------------------- | ------------------------------------------------------------------ | ---------------------------------------------------------------- | ----------- | ------------------------------------------------------------------------ |
| A31 | `story.name.c1-t8`   | 山はたのまない                                                     | 山は、人に頼まない                                               | both        | The finale already has it; the other heads do not.                       |
| A32 | `story.win.c1-t8`    | Cragmuffを柱にぶつけて弱らせよう。戦うのをやめたら、その輪の中へ。 | 柱にぶつけて弱らせよう。Cragmuffが戦いをやめたら、その輪の中へ。 | first       | Today it reads "when you stop fighting".                                 |
| A33 | `story.encore.c3-t8` | Inkpurrの攻撃が60%増しで痛い。                                     | Inkpurrの攻撃が60%強くなる。                                     | second      | 増しで痛い is a mix nobody says. Chapter 2's own line has 強くなる.      |
| A34 | `story.encore.c7-t8` | 双子の攻撃が45%増しで痛い。                                        | 双子の攻撃が45%強くなる。                                        | second      | Same.                                                                    |
| A35 | `story.name.c4-t5`   | 降ってくる星                                                       | 流れ星                                                           | lead's rule | The stage is named after Snoozaku's attack, which the raid calls 流れ星. |
| A36 | `story.name.c6-t5`   | お祭りの火の輪                                                     | かがり火の輪                                                     | second      | 火の輪 is a circus hoop; the raid's is かがり火の輪.                     |
| A37 | `story.why.c6-t5`    | ろうが溶けるまで、あったかい場所を守ろう。ただし、一人用。         | ロウが溶けるまで、あったかい場所を守ろう。ただし、一人用。       | first       | ろう in kana drowns in the sentence.                                     |

### Chapter 1

| #   | Key                           | Today                                                                       | New                                                                             | From  | Why                                                    |
| --- | ----------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ----- | ------------------------------------------------------ |
| A38 | `story.ch1.acorn.forThem`     | 子どもたちの代わりに、お願いします。Cragmuffのひづめに、じかにどうぞ。      | 子どもたちの代わりに、お願いします。Cragmuffのひづめに、直接渡してください。    | first | じかにどうぞ is what a shop says.                      |
| A39 | `story.ch1.coach.spire`       | 手合わせのたび、遠くのSpireが鳴る。たまに、その音がいつまでも鳴りやまない。 | 手合わせのたび、遠くの塔、Spireが鳴る。たまに、その音がいつまでも鳴りやまない。 | first | First time the Spire is named: say that it is a tower. |
| A40 | `story.ch1.askWhy.threePlans` | もうプランCだよ！どうやったら、Cragmuffに会いに入れるの？                   | もうプランCだよ！どうやったら中に入って、Cragmuffに会えるの？                   | first | 会いに入れる had to be read twice.                     |

### Chapter 2

| #   | Key                          | Today                                                                | New                                                                      | From   | Why                                                               |
| --- | ---------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------ | ------ | ----------------------------------------------------------------- |
| A41 | `story.ch2.pearls.stillOut`  | 潮がいつ戻るかわからない。拾うの、手伝ってくれる？                   | 潮、今にも戻ってきそう。拾うの、手伝ってくれる？                         | first  | Today: "nobody knows when", so no hurry. The English: any minute. |
| A42 | `story.ch2.pearls.echoes`    | あれがエコー。こっちのまねをするの。顔も、言葉まで。                 | あれがエコー。こっちのまねをするの。顔だけじゃなくて、言葉まで。         | first  | も and まで did not pair.                                         |
| A43 | `story.ch2.pearls.allOfThem` | ひとつ残らずあるわ！あなたこそ宝物ね。お茶、飲んでいってちょうだい。 | ひとつ残らずそろったわ！あなたこそ宝物ね。お茶、飲んでいってちょうだい。 | first  | ひとつ残らず needs something done.                                |
| A44 | `story.ch2.captainBarnacle`  | Barnacle 船長                                                        | Barnacle船長                                                             | second | No space in Japanese.                                             |
| A45 | `story.line.c2TideBack`      | Tidelotlは、潮が戻るのを許した。                                     | Tidelotlが、潮を戻してくれた。                                           | second | 許した makes Tidelotl a stern judge.                              |

### Chapters 3 and 4

| #   | Key                             | Today                                                | New                                                            | From     | Why                                                                                                                                                          |
| --- | ------------------------------- | ---------------------------------------------------- | -------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A46 | `story.keeper.light.carry`      | 灯りを持って探そう。影があるのは一つだけ。           | 灯りを持って探そう。影があるのは一匹だけ。                     | second   | Cats are counted 匹.                                                                                                                                         |
| A47 | `story.ch4.field.title`         | またわからない                                       | 何匹だっけ？                                                   | second   | The joke (losing count of sheep) was gone.                                                                                                                   |
| A48 | `story.ch4.evening.missedABeat` | いつもは平和なわが家、プラザで、噴水が一拍とばした。 | 帰ってきたプラザ。いつもは平和なのに、噴水が一拍だけ止まった。 | new line | The second reader's sentence, with the first reader's 止まった: chapter 5's recap tells this moment as 一拍だけ止まった, and a fountain does not 拍をとばす. |

### Chapters 6 and 7

| #   | Key                           | Today                                                                    | New                                                                        | From   | Why                            |
| --- | ----------------------------- | ------------------------------------------------------------------------ | -------------------------------------------------------------------------- | ------ | ------------------------------ |
| A49 | `story.ch6.oldRing.title`     | 古い火の輪                                                               | 古いかがり火の輪                                                           | second | As c6-t5.                      |
| A50 | `story.ch6.opening.waxedShut` | 上への道はひとつだけ。それがろうでふさがってて。炉が冷たいと溶けないの。 | 上への道はひとつだけ。今はロウでふさがってるの。炉が冷たいと溶けなくてね。 | first  | As c6-t5's card.               |
| A51 | `story.ch6.square.melting`    | ろうが！溶けてる！道が開いた！                                           | ロウが！溶けてる！道が開いた！                                             | first  | Same.                          |
| A52 | `story.ch6.steps.onlyFitsOne` | そこに長く立ってれば、残りのろうが溶ける。ただし、一人用。               | そこに長く立ってれば、残りのロウが溶ける。ただし、一人用。                 | first  | Same.                          |
| A53 | `story.ch7.tram.gettingWorse` | うちの噴水、ずっと拍をとばしてる。どんどんひどくなってるんだ。           | うちの噴水、しょっちゅう止まるんだ。どんどんひどくなってる。               | first  | Same word as chapters 4 and 5. |

### Finale

| #   | Key                         | Today                                                          | New                                                          | From   | Why                                                                                                       |
| --- | --------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------ | ------ | --------------------------------------------------------------------------------------------------------- |
| A54 | `story.finale.iWasWrong`    | まちがってたのは、わたしだ。                                   | 自分も、まちがってた。                                       | second | The player's other replies never say わたし (checked in every chapter), and it follows みんな、だよ well. |
| A55 | `story.finale.iveHadIt`     | …わたしにも、あったわ。                                        | …私にも、あったわ。                                          | both   | Prismell writes 私.                                                                                       |
| A56 | `story.finale.rightPastYou` | 世界中の庭師に聞いて回ったのに！あなたの目の前を通りすぎてた！ | 世界中の庭師に聞いて回ったのに！きみの目の前を通りすぎてた！ | first  | Tidefin says きみ.                                                                                        |
| A57 | `story.finale.eightJets`    | その日の夕方。八本の噴水は、一拍もとばさなかった。             | その日の夕方。八本の噴水は、一拍も止まらなかった。           | first  | Pays off chapters 4 and 5, so the same word.                                                              |

### Lobby line, settled with the story

| #   | Key                      | Today                                | New                                    | From   | Why                                                                                                      |
| --- | ------------------------ | ------------------------------------ | -------------------------------------- | ------ | -------------------------------------------------------------------------------------------------------- |
| A58 | `quips.auralynx.reflect` | キミの攻撃、ボクの反射。ありがとね！ | キミの攻撃、わたしの反射。ありがとね！ | second | Keeps the English pair (your attack, my reflection) with the わたし of chapter 7. Replaces G38 in ja.md. |

### Not changed

- `quips.auralynx.earTufts` (second reader, 29): every Lobby line says キミ, so this one keeps it. The story keeps きみ.
- `story.goal.answer.polarity` and `story.goal.answer.dive`: read well, no change.

### For the merge of the branches

- **`story.goal.feat.gloomshade` has two versions.** Keep chapter 3's 自分は一度も分身を叩かない, "Never hit a copy yourself", in all six languages: in that chapter's fight only the player's own hits burst a copy (`story/keepers/inkpurr/lights-on.ts`, `stepCopies`), and an ally's never count (`raid-gloomshade.ts`, `stepHits`). 誰も分身を叩かない, "Nobody hits a copy", on `story-kit-2`, `story-chapter-2-next` and `story-finale` is the older line.
- **`story.encore.c2-t8` has two versions.** Keep chapter 2's 攻撃が50%強くなる; the chapter 5 and 7 heads carry an older 攻撃が50%痛い.
- **Old copies of chapter 2** on the chapter 5, 6 and 7 heads and the finale give `story.ch2.pearls.stillOut` another sentence. Take chapter 2's own head, with the change above.
- **In the English too:** `story.goal.landsUnder` ("Let it land within {s} seconds") and `story.goal.bumpBack` ("Bump back within half a second") don't say what lands or after what. The Japanese lines above now do.
