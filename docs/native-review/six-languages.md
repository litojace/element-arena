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

## Looked at, nothing to change

- `shop.title.wingbreaker` and `shop.title.lone-phoenix` keep the old names
  "Wingbreaker" and "Lone Phoenix". Migration 112 renamed both titles to
  Wicksnuffer and Lone Wick, and `titleName` (`cosmetic-names.ts`) finds those
  among the raid's rewards. The old lines answer only to the old names, which
  `title-tier.ts` keeps as "legacy".
