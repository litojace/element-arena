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
