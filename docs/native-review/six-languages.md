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
| vi       | Chưa tải được sao của bạn. Tạm xem bản đồ không có sao nha.     |
| es       | No se cargaron tus estrellas. Por ahora el mapa sale sin ellas. |
| zh-Hans  | 星星没加载出来，地图上暂时看不到它们。                          |
| ja       | スターを読み込めなかったので、今はスターなしのマップを表示中。  |
| ko       | 별을 불러오지 못했어요. 지금은 별 없이 지도만 보여 줄게요.      |

**Before the pull request:** look at the line on the map at 667×375, in
Spanish and Vietnamese first.
