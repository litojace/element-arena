# Lines to change in all six languages

The native readers keep their own language's lines. A line lands here when
the English itself is wrong or misleading, so every language has to change
with it. They go to main together, in the pull request with the game's own
words, once the readers finish. The story's own lines aren't here: they are
in `docs/story/read-through/`, and each chapter's session puts them in.

Send a line to the story languages session with its key, today's English, and
what a player would misread.

## storymap.offline

- **File:** `apps/client/src/i18n/areas/storymap/<language>.ts`
- **Today:** "Couldn't load your stars. Showing a fresh map."
- **What is wrong:** a "fresh" or "new" map reads as if the player's progress
  is gone. All six languages say it. Found by the Spanish reader.
- **Agreed** by account 1's LEAD, 23 Dec 2026.

| Language | New line                                                        |
| -------- | --------------------------------------------------------------- |
| en       | Couldn't load your stars. Here's the map without them for now.  |
| vi       | Chưa tải được sao của bạn. Bản đồ tạm thời chưa hiện sao.       |
| es       | No se cargaron tus estrellas. Por ahora el mapa sale sin ellas. |
| zh-Hans  | 星星没加载出来，地图上暂时看不到它们。                          |
| ja       | スターを読み込めなかったので、今はスターなしのマップを表示中。  |
| ko       | 별을 불러오지 못했어요. 지금은 별 없이 지도만 보여 줄게요.      |

**Before the pull request:** look at the line on the map at 667×375, in
Spanish and Vietnamese first.

## Chinese lines the story settled that live on main

One word for one thing: these go in the same pull request, so the game and the
story don't call it by two names. The mochi lines (麻糬 → 麻薯: Astrabun's
skills, Lobby lines and website card) are the Chinese reader's.

| Key                      | New line                                    | Why                                                     |
| ------------------------ | ------------------------------------------- | ------------------------------------------------------- |
| `server.story.noEncore`  | 这一关没有返场。                            | An Encore is 返场                                       |
| `server.story.encore`    | 先拿满三颗星，才能挑战返场。                | As above                                                |
| `quips.halcyra.patience` | 瞄准，深呼吸，等……等……就是现在。            | 呼吸 alone isn't an instruction                         |
| `storymap.*` (14 lines)  | in `../story/read-through/shared-words.txt` | 返场, 切磋, 组队, 剧情模式, 哆来咪                      |
| the Spire in Chinese     | 尖塔                                        | Chapter 1 says 尖塔; the game says Spire, 尖塔 and 高塔 |

## Japanese and Korean lines the story settled that live on main

Same reason. The readers of each language know of them; they go in the same
pull request.

| Key                             | New line                                    | Why                                                                                        |
| ------------------------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------ |
| ja `quips.auralynx.reflect`     | キミの攻撃、わたしの反射。ありがとね！      | Auralynx says わたし in chapter 7 and the finale; ボク makes it somebody else              |
| ko, the Spire's line on an Echo | 복제 → 복제본                               | 복제 is the act of copying; the thing is 복제본                                            |
| ja and ko `storymap.*`          | in `../story/read-through/shared-words.txt` | 決闘, 乱戦, 手合わせ, 八つ目の音 as elsewhere in the game; Korean speaks 해요체 throughout |

The Lobby's Japanese mode names change with them, so one mode has one name:
`hub.mode.duel` and `hub.modes.duel` 1v1 決闘; `hub.modes.ffa.party`
3〜4人パーティーで乱戦; `hub.modes.ffa.party2` 2人＋ボット2人で乱戦.

`quips.auralynx.earTufts` stays as it is: every Lobby line writes キミ.

## Lumiwick's dive in the Spire

- **Files:** `apps/client/src/i18n/areas/spire/<language>.ts`, and the English
  in `packages/shared/src/spire.ts` (the `dive` mechanic's `name` and `cue`,
  floor 55's `description`).
- **Today:** the raid calls the attack "Dive Bomb"; the Spire calls the same
  attack "Ember Dive". A player who learned one can't recognize the other.
- **Agreed:** the raid's name, in every language. Found by the second Korean
  reader.

| Language | `spire.mechanic.dive.borrowed` | `spire.mechanic.dive.cue`             | `spire.floor.55.description`                            |
| -------- | ------------------------------ | ------------------------------------- | ------------------------------------------------------- |
| en       | Lumiwick's Dive Bomb           | Dive Bomb — step out of the red lane! | Echo Captain Cindrake · reinforcements and a Dive Bomb  |
| vi       | cú Bổ Nhào của Lumiwick        | Bổ Nhào — bước khỏi làn đỏ!           | Đội trưởng Echo Cindrake · quân tiếp viện và cú Bổ Nhào |
| es       | la picada de Lumiwick          | ¡Picada! ¡Sal del carril rojo!        | Capitán Eco Cindrake · refuerzos y una picada           |
| zh-Hans  | Lumiwick 的俯冲轰炸            | 俯冲轰炸——离开红线！                  | 回响队长 Cindrake · 援军与俯冲轰炸                      |
| ja       | Lumiwickのダイブボム           | ダイブボム — 赤いレーンから出て！     | エコー隊長Cindrake · 援軍とダイブボム                   |
| ko       | Lumiwick의 급강하 폭격         | 급강하 폭격 — 빨간 줄에서 벗어나요!   | 에코 대장 Cindrake · 지원군과 급강하 폭격               |

If a language's reader renames the raid's attack (`raid.attack.dive-bomb`),
these three follow it.

## raid.buff.polished.unit

- **Files:** `apps/client/src/i18n/areas/raid/ui-<language>.ts`, and the value
  and unit in `apps/client/src/raid-rite-art.ts` (`polished`).
- **Today:** the Polished rite's picture says "+60 relay range (px)", while its
  own text says "Your relay range grows by 1.2 m". Players never see pixels.
- **Agreed:** the picture shows "+1.2 m", made from the same 60 px by
  `meters()` in `packages/shared/src/units.ts`, and the unit loses "(px)".

| Language | New line          |
| -------- | ----------------- |
| en       | relay range       |
| vi       | tầm chuyền        |
| es       | alcance de relevo |
| zh-Hans  | 接力距离          |
| ja       | リレー距離        |
| ko       | 릴레이 거리       |

**Before the pull request:** check that "+1.2 m" fits the rite's picture.

## One skill, two names: raids and the skill button

- **Files:** `apps/client/src/raid-words.ts` (`perkSkillName`) and
  `raid.skill.*` in `apps/client/src/i18n/areas/raid/data-<language>.ts`.
- **Today:** a raid's tricks name a skill from `raid.skill.*`, a second copy of
  the names in `skills.name.*` that the button shows. English matches. The
  other languages drifted apart: 15 skills in Vietnamese, 15 in Spanish, 18 in
  Chinese, 22 in Japanese, 12 in Korean. A Vietnamese raid tip says "Khiên
  Lăng Kính" and the button says "Khiên Mặt Ngọc", so a player can't find it.
- **Agreed:** the button's name is the name. `perkSkillName` reads
  `skills.name.*` and falls back to `raid.skill.*` only for the five that
  aren't one skill (Stone shell, Electric affinity, and the three pairs joined
  by "and"). The copied lines go, so the names can't drift again.
- **By hand after that,** in each language: the three pairs, and the tips that
  spell a skill's old name out:

| Language | Lines that hold a name the button doesn't use                                                                                                                             |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| vi       | `raid.attack.dive-bomb.tip`, `raid.attack.link-beam.tip`, `raid.attack.volley.tip`, `raid.attack.polarity.tip`, `raid.perk.tidewyrm.mossloth`                             |
| es       | `raid.attack.dive-bomb.tip`, `raid.attack.link-beam.tip`, `raid.attack.volley.tip`, `raid.attack.glare.tip`, `raid.perk.prismatail.mystowl`, `raid.perk.emberwing.lumoth` |
| zh-Hans  | `raid.attack.dive-bomb.tip`, `raid.attack.link-beam.tip`, `raid.attack.volley.tip`, `raid.perk.emberwing.lumoth`                                                          |
| ja       | `raid.attack.glare.tip`, `raid.perk.prismatail.mystowl`, `raid.perk.emberwing.lumoth`                                                                                     |
| ko       | `raid.attack.dive-bomb.tip`, `raid.attack.link-beam.tip`, `raid.attack.volley.tip`, `raid.attack.polarity.tip`                                                            |

Pangrove's tunnel (`raid.perk.grumblecrag.pangrove`,
`raid.perk.storm-twins.pangrove`) is the skill, "Underground (Tunnel)" in
English, so the button's name goes there in vi, zh-Hans and ko.

Japanese has five more, with new lines in `docs/native-review/ja-2.md` on
`claude/native-read-ja-2`: `raid.perk.gloomshade.pyranda`,
`raid.perk.prismatail.duskveil`, `raid.perk.storm-twins.duskveil`,
`shop.skin.mystowl-clockwork.text` and `shop.skin.duskveil-candlelight.text`.
This table comes from a search for the old names, so each reader's own list
decides. Never replace a name by search alone: in Korean it once matched half
of another word.

- **The rule for every area,** agreed with account 2: a skill is called what
  its button calls it; a boss's attack has one name in the raid, the Spire and
  the story. If a name is the bad one, it changes everywhere at once.
- A test holds it: no `raid.skill.*` line for a skill that has a
  `skills.name.*` line, and one translation for each skill's and attack's
  English name in every area.
- After a skill's name changes, the website's champion data is generated again
  (`apps/site/tools/gen-data.ts`).

## raid.attack.scorched-earth.tip

- **Files:** `raid/data-<language>.ts`, and the English in
  `packages/shared/src/raid.ts`.
- **Today:** "Tidefin's Undertow puts out the patches". Undertow is Tidelotl's
  attack; Tidefin has no such skill. The fight checks River Dash
  (`raid-emberwing.ts`). Found by the second Japanese reader.

| Language | New line                                                                                                                                |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| en       | Avoid growing fire patches. Grounding Lumiwick shrinks all fire; Tidefin's River Dash puts out the patches it crosses.                  |
| vi       | Tránh các vũng lửa đang lớn. Kéo Lumiwick xuống làm mọi đám lửa nhỏ lại; Lướt Sông của Tidefin dập những vũng lửa nó lướt qua.          |
| es       | Evita las zonas de fuego que crecen. Derribar a Lumiwick encoge todo el fuego; el Impulso Fluvial de Tidefin apaga las zonas que cruza. |
| zh-Hans  | 避开变大的火焰区。打落 Lumiwick 会让所有火缩小；Tidefin 的激流冲刺会扑灭沿途的火焰。                                                    |
| ja       | 広がる炎は避けよう。Lumiwickを落とすと炎が全部縮む。Tidefinのリバーダッシュは通り道の火を消す。                                         |
| ko       | 번지는 불을 피해요. Lumiwick을 떨어뜨리면 불이 전부 줄어들어요. Tidefin의 강물 대시는 지나간 길의 불을 꺼요.                            |

## shop.reward.void-frame.text and shop.reward.cyber-frame.text

- **Files:** `shop/<language>.ts`, and the English in
  `packages/shared/src/journey.ts`.
- **Today:** "collect all sixteen". Each set has 18 skins in the game's data,
  and the frame comes only with every one on sale, so a player stops two short.
- **Agreed:** no number, so a new champion can't make it wrong again.

| Language | `shop.reward.void-frame.text`                                                          | `shop.reward.cyber-frame.text`                                               |
| -------- | -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| en       | Black steel, violet runes and crossed swords: collect every Void Knight                | Chrome plates, neon circuits and a V-fin: collect every Cyber Mecha          |
| vi       | Thép đen, cổ tự tím và song kiếm bắt chéo: sưu tầm đủ bộ Hiệp Sĩ Hư Không              | Tấm crôm, mạch neon và vây chữ V: sưu tầm đủ bộ Chiến Giáp Cyber             |
| es       | Acero negro, runas violeta y espadas cruzadas: consigue todos los Caballeros del Vacío | Placas de cromo, circuitos neón y aleta en V: consigue todos los Cyber Mecha |
| zh-Hans  | 黑钢、紫色符文和交叉双剑：集齐全部虚空骑士                                             | 镀铬板、霓虹电路和V型鳍：集齐全部赛博机甲                                    |
| ja       | 黒鋼、紫のルーン、交差する剣。虚無の騎士をコンプしよう                                 | クロームの板、ネオンの回路とVフィン。サイバーメカをコンプしよう              |
| ko       | 흑강철, 보라 룬, 교차한 검. 공허의 기사를 모두 모아요                                  | 크롬 판, 네온 회로와 V핀. 사이버 메카를 모두 모아요                          |

The Arcade frame's "all eight" is right: that set has eight skins.

## shop.reward.element-master-frame.text

- **Files:** as above.
- **Today:** "all eight element gems". The drawing has eight gems, and the game
  has nine elements, so "all" is wrong. The words change, not the picture.

| Language | New line                                           |
| -------- | -------------------------------------------------- |
| en       | A prismatic crown set with element gems            |
| vi       | Vương miện lăng kính gắn những viên ngọc nguyên tố |
| es       | Una corona prismática con gemas elementales        |
| zh-Hans  | 镶着元素宝石的棱彩王冠                             |
| ja       | 属性の宝石をはめた虹色の王冠                       |
| ko       | 원소 보석을 박은 무지갯빛 왕관                     |

## progress.journey.arcade.crown-chase.text

- **Today:** "Chase the moving hill". There is no hill: it is a gold circle, as
  the tip under it says. The other five languages say "hill" too.

| Language | New line                                                                                         |
| -------- | ------------------------------------------------------------------------------------------------ |
| en       | Chase the moving gold circle. Hold it uncontested for 18 seconds, or knock out the other side.   |
| vi       | Đuổi theo vòng tròn vàng di chuyển. Giữ nó 18 giây không ai tranh, hoặc hạ gục phe bên kia.      |
| es       | Persigue el círculo dorado que se mueve. Mantenlo sin rivales 18 segundos o noquea al otro lado. |
| zh-Hans  | 金圈会移动，追着它跑！没人来抢时守满18秒，或者击倒对面。                                         |
| ja       | 動く金色の円を追いかけよう。誰にも邪魔されずに18秒キープするか、相手チームを倒してね。           |
| ko       | 움직이는 금색 원을 쫓아가세요. 상대의 방해 없이 18초 동안 차지하거나, 상대편을 쓰러뜨리면 돼요.  |

## match.arena.shifting-ruins.tip

- **Files:** `match/<language>.ts`, and the English in
  `packages/shared/src/index.ts`.
- **Today:** "It shakes first, so cover comes and goes" makes the shake the
  reason. The shake is a warning, in the last second before the box rises
  (`battle/scene-draw.ts`); it doesn't shake before it sinks.

| Language | New line                                                                                                   |
| -------- | ---------------------------------------------------------------------------------------------------------- |
| en       | The toy box in the middle pops up for 7 seconds, then sinks for 5. It shakes right before it pops back up. |
| vi       | Hộp đồ chơi ở giữa trồi lên 7 giây rồi chìm 5 giây. Thấy nó rung là sắp trồi lên lại.                      |
| es       | La caja de juguetes del centro sube 7 segundos y se hunde 5. Si tiembla, está por volver a subir.          |
| zh-Hans  | 中间的玩具箱升起 7 秒、沉下 5 秒。它一抖，就是马上又要升起来了。                                           |
| ja       | 真ん中のおもちゃ箱は7秒出て5秒沈む。揺れたら、もうすぐまた出てくる合図。                                   |
| ko       | 가운데 장난감 상자는 7초 올라와 있다가 5초 가라앉아요. 흔들리면 곧 다시 올라온다는 신호예요.               |

## raid.art.standInside

- **Today:** Lumiwick's guide picture says to stand in the brazier for 1.5 s.
  The fight asks for 2 s (`EMBERWING.lightSeconds`), as the tips say. Found by
  account 2's Japanese reader.
- **Agreed:** the picture reads the number from that constant, so the line
  takes `{s}`: en "STAND INSIDE · {s}s", and the same place in the others.

## raid.how.prismatail.3.action

- **Today:** the how-to tells players to wait for "HEART OPEN"; the fight shows
  "HEART EXPOSED" (`raid.hud.heartExposed`). Vietnamese already matches.
- **Agreed:** the fight's words, in every language.

| Language | New line                                                             |
| -------- | -------------------------------------------------------------------- |
| en       | Use your strongest skills as soon as HEART EXPOSED appears.          |
| vi       | stays: Tung chiêu mạnh nhất ngay khi hiện TIM LỘ.                    |
| es       | Usa tus habilidades más fuertes en cuanto aparezca CORAZÓN EXPUESTO. |
| zh-Hans  | 一出现「心脏暴露」就用出最强的技能。                                 |
| ja       | 「心臓むき出し」が出たらすぐ最強の技を使おう。                       |
| ko       | 심장 노출이 뜨자마자 가장 센 스킬을 써요.                            |

## The website: "Close" and "Support"

- **Files:** `apps/site/i18n/<language>.json` and the site's build.
- **Today:** a champion's reach "Close" (near) shows the button's "Close"
  (shut), and the role "Support" shows the word for customer help. The tables
  hold neither, so the build takes the game's first line with the same English.
- **Agreed:** a champion's words are read by the game's own keys
  (`skills.role.*`, `skills.name.*`, `fighters.element.*`, `shop.skin.*`), so
  they can't pick up another word with the same English. "Support" in the
  site's tables is then the footer's link to the help page, in the words of the
  game's `front.quick.support`. "Close" goes with #1625, which reads the range
  by its key. The build fails when one English word has two translations in the
  game and the table doesn't choose.
- **Done in** `claude/native-words`, whose session found the footer's use.

What a champion's page must say:

| Language | Close (reach) | Support (role), as the game says it |
| -------- | ------------- | ----------------------------------- |
| vi       | Gần           | Hỗ trợ                              |
| es       | Corto         | Apoyo                               |
| zh-Hans  | 近战          | 辅助                                |
| ja       | 近距離        | サポート                            |
| ko       | 근거리        | 서포터                              |

## raid.reward.feather-fall.goal and raid.reward.rainbow-fan.goal

- **Files:** `apps/client/src/i18n/areas/raid/data-<language>.ts` and the
  English in `packages/shared/src/raid.ts`.
- **Today:** "Feat: ground Lumiwick within 20 seconds of takeoff three times"
  and "Feat: shatter the shield within 8 seconds three times". A player can
  read both as three times over many raids. The server counts from zero each
  raid and wants all three in one run that is won (`feat()` in
  `raid-emberwing.ts` and `raid-prismatail.ts`). The second doesn't say 8
  seconds from what: the clock starts when the light relay starts
  (`lightStartedAt`). Found by our Vietnamese reader.
- **Agreed:** "in one run", in the words Tidelotl's feat
  (`raid.reward.splashdown.goal`) already uses.

| Language | feather-fall                                                                             | rainbow-fan                                                                                   |
| -------- | ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| en       | Feat: three times in one run, ground Lumiwick within 20 seconds of takeoff               | Feat: three times in one run, shatter the shield within 8 seconds of the light coming on      |
| vi       | Kỳ tích: trong một trận, ba lần kéo Lumiwick xuống trong vòng 20 giây sau khi cất cánh   | Kỳ tích: trong một trận, ba lần phá khiên trong vòng 8 giây từ lúc tia nắng chiếu xuống       |
| es       | Hazaña: tres veces en una partida, derriba a Lumiwick a menos de 20 segundos de despegar | Hazaña: tres veces en una partida, rompe el escudo a menos de 8 segundos de encenderse la luz |
| zh-Hans  | 壮举：一场团本里 3 次在 Lumiwick 起飞后 20 秒内把它打落                                  | 壮举：一场团本里 3 次在阳光亮起后 8 秒内打碎护盾                                              |
| ja       | 偉業：1回の挑戦で、離陸から20秒以内にLumiwickを3回落とす                                 | 偉業：1回の挑戦で、光が差してから8秒以内にシールドを3回砕く                                   |
| ko       | 업적: 한 번의 도전에서 이륙 20초 안에 Lumiwick 3번 떨어뜨리기                            | 업적: 한 번의 도전에서 빛이 켜지고 8초 안에 보호막 3번 깨기                                   |

They are longer than today's: look at the raid's reward cards in Spanish and
Vietnamese at 667×375.

## The rarity on the "new reward" card

- **File:** `apps/client/src/tier-chip.ts`.
- **Today:** the chip prints `TIER_NAMES`, so "EPIC" is English in every
  language. Found by our Vietnamese reader.
- **Agreed:** it uses `rarityName()` from `apps/client/src/ui/components.ts`,
  as the Fitting Room does. No new line. A test covers it.

## raid.chapter.emberwing.3.objective

- **Files:** `raid/data-<language>.ts` and `packages/shared/src/raid.ts`.
- **Today:** "Ground it twice to keep the heart open." The chapter's own detail
  and the code (`EMBERWING.permanentGround.after`, 3) say three times. Found by
  our Chinese reader.

| Language | New line                                               |
| -------- | ------------------------------------------------------ |
| en       | Ground it three times to keep the heart open.          |
| vi       | Kéo nó xuống ba lần để giữ tim mở.                     |
| es       | Derríbalo tres veces para mantener el corazón abierto. |
| zh-Hans  | 打落三次，让心脏一直暴露。                             |
| ja       | 3回落として心臓を開いたままにしよう。                  |
| ko       | 세 번 떨어뜨려서 심장을 열어 둬요.                     |

## raid.how.tidewyrm.avoid.solo and .team

- **Today:** "Jump over waves." From chapter 2 on the waves are high, and only an
  island saves you (`waveSpares` in `raid-tidewyrm.ts`). Found by our Chinese
  reader.
- **Agreed:** the first sentence of both lines changes; the bubble sentence
  after it stays as it is.

| Language | New first sentence                                   |
| -------- | ---------------------------------------------------- |
| en       | Jump low waves. For high ones, get on an island.     |
| vi       | Sóng thấp thì nhảy. Sóng cao thì lên đảo.            |
| es       | Salta las olas bajas. Si son altas, sube a una isla. |
| zh-Hans  | 低浪跳过去，高浪就上岛。                             |
| ja       | 低い波はジャンプ、高波は島へ。                       |
| ko       | 낮은 파도는 점프, 높은 파도는 섬으로.                |

The line is longer than today's: look at the how-to card at 667×375.

## Where an earned title shows: "Your Profile"

- **Keys:** `players.ranks.preview.whereText`,
  `progress.journey.preview.titleWhereText`, `raid.preview.whereTitle`.
- **Today:** "Your Profile, once earned", in three wordings per language. The
  screen is called the player card (`players.card`,
  `settings.profile.button`). Found by our Chinese reader.
- **Agreed:** one line for all three keys.

| Language | New line                               |
| -------- | -------------------------------------- |
| en       | Your player card, once earned          |
| vi       | Thẻ người chơi, khi đã nhận            |
| es       | Tu tarjeta de jugador, cuando lo ganes |
| zh-Hans  | 获得后显示在玩家名片上                 |
| ja       | 獲得後、プロフィールで                 |
| ko       | 획득 후 플레이어 카드에서              |

Japanese keeps プロフィール: that is what its player card is called.

## The solo test's target

- **Today:** its name is always the English "Training target", which the server
  writes (`apps/server/src/handlers/practice.ts`). Found by our Chinese reader.
- **Agreed:** the client shows its own line for that fighter (its id starts with
  `target-`), so the server and older apps don't change. A new key in
  the `battle` area; the pull request picks its name and finds each place the
  name is drawn.

| Language | New line           |
| -------- | ------------------ |
| en       | Training target    |
| vi       | Bia tập            |
| es       | Blanco de práctica |
| zh-Hans  | 训练靶             |
| ja       | 練習用の的         |
| ko       | 연습용 과녁        |

## Each language's own lines, once its two readers agree

The pull request takes these branches' game and website files.

| Language | Settled at                            | Look at it on a screen first                                                             |
| -------- | ------------------------------------- | ---------------------------------------------------------------------------------------- |
| zh-Hans  | `d64b6820` on `claude/native-read-zh` | the Spire's long boss texts, the Ascendant raid details, the Plaza, the server's replies |
| es       | `cb829a6a` on `claude/native-read-es` | what the visual suite covers beyond the Spanish specs                                    |

Spanish brings a code change for every language: the "new reward" card's rarity
(above) is already fixed on its branch, with a unit test (`4a571a2b`).

Layout, not words, for the same pull request:

- The Lobby's "Luchadores" is 0.7 px too wide at 667×375. In
  `themes/poster/screens.css`, the phone rule for `.lobby-layer .lobby-rail`
  needs about 2 px more width; then `hub.rail.fighters` changes from "Elenco"
  (`rail-lit.spec.ts` checks it).
- In a raid reward's window at 667 px the progress ("0 / 3") breaks over several
  lines beside a long goal. Seen in Spanish; the two longer feats above make
  this more likely in every language.
- At 667×375 in Chinese the Getting started heading (新手指引) loses its last
  pixels to the line under it, on main too.

## Account 2's, not in this pull request

Its session on `claude/clear-errors-and-titles` has these, in six languages:
`raid.hall.problem` (removed: it told players about "migrations 007–009"), the
lines for a screen that fails to load (`welcome.fit.shopFailed`,
`welcome.raids.unavailable`, `welcome.journey.unavailable`,
`welcome.missions.unavailable`, `progress.pets.unavailable.text`,
`results.pending.unavailable`), and `shop.title.wingbreaker` and
`shop.title.lone-phoenix` (removed: both titles were renamed, and the game
reads the raid's names).
