# Vietnamese, second reader (blind)

Read as a native speaker and player: the Vietnamese first, without the
English; the English only afterwards, to check the meaning. The first
reader's list and `docs/story/read-through/` were not opened before this
list was pushed. Nothing in the game was changed.

Seriousness: **WRONG MEANING** (says something else, or breaks an owner
decision), **UNNATURAL** (read twice, nobody would say it, sounds
translated, or two names for one thing). Taste alone was dropped.

| Part           | Lines read | Findings kept | Wrong meaning | Unnatural |
| -------------- | ---------: | ------------: | ------------: | --------: |
| 1. The story   |      1,543 |            24 |             5 |        19 |
| 2. The game    |      6,844 |            45 |            20 |        25 |
| 3. The website |        241 |             8 |             3 |         5 |
| **Total**      |  **8,628** |        **77** |        **28** |    **49** |

## Part 1: the story

Read in play order with the speakers from the comic pages, at these heads:
ch1 `claude/story-ch1-panels` 5f7fa8a1, ch2–3 `claude/story-chapter-3`
4cda9d67, ch4 `claude/story-chapter-4` b6e2736a, ch5
`claude/story-chapter-5-comic` 5e17b76b, ch6 `claude/story-chapter-6`
a8678b52, ch7 `claude/story-chapter-7` 9cdc39a6, finale
`claude/story-finale` c443172a.

**1,543 lines read, 24 findings kept** (5 wrong meaning, 19 unnatural).

Overall: this reads as a story told in Vietnamese, not a translation. No
chapter is still word by word. What is left is mostly in the star goals and
rule cards, not in the bubbles.

- **Who says what to whom:** steady from ch1 to the finale. Terradon "cụ"
  to the young ones ("con", "đứa"), "tôi" to Mossloth; Cragmuff "ta" and
  "nhóc"; Tidelotl "trẫm" until the shy "em" (on purpose); Inkpurr "ta";
  Prismell "cưng"; Lumiwick "ta"; only Wombolder "tui"; the rest "mình" and
  "bạn". Two drifts, both for Fawnfare ("nó" for "bé"), in the goals.
- **Length:** every bubble is within 80 and every card within 64 but one
  (`story.why.c7-t5`, 65; in the list). `story.line.c4CantSeeIn` (68) and
  `story.line.c5WontDim` (73) are fight lines, not cards.
- **When the chapters merge:** the ch3 branch still carries ch1's older
  `shh` Echo lines; the ch1 branch's three are the better ones.

### 1. WRONG MEANING: story/vi.ts `story.goal.ultimate`

- **Where:** story/vi.ts `story.goal.ultimate` (ch2, ch3–finale branches); Star goals, every chapter
- **Today:** Trúng tuyệt chiêu ×{n}
- **Wrong:** A player "trúng tuyệt chiêu" when they are HIT BY one. The goal says "get hit by an ultimate ×n"; the English is "Land your ultimate".
- **New:** Tung tuyệt chiêu trúng đích ×{n}

### 2. WRONG MEANING: story/vi.ts `story.goal.teamUltimates`

- **Where:** story/vi.ts `story.goal.teamUltimates`; Star goals, team stages
- **Today:** Thắng một hiệp mà cả đội đều trúng tuyệt chiêu
- **Wrong:** Same slip: "win a round in which your whole team gets hit by an ultimate". English: everyone on your side LANDS one.
- **New:** Thắng một hiệp mà cả đội đều tung tuyệt chiêu trúng đích

### 3. WRONG MEANING: storymap/vi.ts `storymap.kind.first-tussle`

- **Where:** storymap/vi.ts `storymap.kind.first-tussle` (finale branch); Story map, first stage's kind
- **Today:** Trận vờn đầu tiên
- **Wrong:** "vờn" is the word the owner ruled out for "tussle" (a cat toying with a mouse).
- **New:** Trận giao lưu đầu tiên

### 4. WRONG MEANING: story/vi.ts `story.goal.bankGems`, `story.goal.bankGemsKept`

- **Where:** story/vi.ts `story.goal.bankGems`, `story.goal.bankGemsKept` (ch3+ branches); Star goals, Rush stages
- **Today:** Tự cất {n} ngọc trong một hiệp / …, không rớt viên nào
- **Wrong:** "ngọc" is already the word for the ORBS you pick up (`story.goal.orbs` "Nhặt {n} viên ngọc", `story.rule.orbs`), and the same Rush stage's rule calls gems "đá quý" (`story.rule.rush`). A player will collect the wrong thing.
- **New:** Tự cất {n} đá quý trong một hiệp / Tự cất {n} đá quý trong một hiệp, không rớt viên nào

### 5. WRONG MEANING: story/vi.ts `story.line.c5NotLooking`

- **Where:** story/vi.ts `story.line.c5NotLooking`; Ch5, fight line
- **Today:** Lumoth: Không nhìn. Không nhìn. Giữ đây.
- **Wrong:** "Giữ đây" reads "here, hold this" (handing something over). Lumoth means "I'm still holding (the pose)".
- **New:** Lumoth: Không nhìn. Không nhìn. Mình vẫn giữ đây.

### 6. UNNATURAL: story/vi.ts `story.goal.firstTry`

- **Where:** story/vi.ts `story.goal.firstTry`; Star goals, Keeper stages
- **Today:** Vượt chiêu cuối của Thú Giữ Nốt ngay lần đầu
- **Wrong:** "chiêu cuối" is what Vietnamese MOBA players call an ultimate, so it reads "survive the Keeper's ultimate". English: the Keeper's LAST trick (its final test).
- **New:** Vượt thử thách cuối của Thú Giữ Nốt ngay lần đầu

### 7. UNNATURAL: story/vi.ts `story.goal.escortAbove.fawnfare`

- **Where:** story/vi.ts `story.goal.escortAbove.fawnfare`; Star goals, escort stages
- **Today:** Giữ nó luôn trên {pct}% máu
- **Wrong:** Every line of the story calls Fawnfare "bé"; "nó" for the baby deer is cold and drifts.
- **New:** Giữ bé luôn trên {pct}% máu

### 8. UNNATURAL: story/vi.ts `story.goal.landsUnder`

- **Where:** story/vi.ts `story.goal.landsUnder` (finale branch); Star goals, finale
- **Today:** Để nó húc trúng trong {s} giây
- **Wrong:** Who hits whom is missing, "nó" again for Fawnfare, and "trong {s} giây" reads "keep hitting for s seconds" (a duration). English: let it land WITHIN s seconds.
- **New:** Để bé húc trúng bạn trong vòng {s} giây

### 9. UNNATURAL: story/vi.ts `story.result.kickerFinale`

- **Where:** story/vi.ts `story.result.kickerFinale`; Finale, result screen
- **Today:** Cốt truyện · Phần kết · {stage}
- **Wrong:** The same chapter is "Chương cuối" on its opening (`story.finale.kicker`) and at the end of ch7. One name.
- **New:** Cốt truyện · Chương cuối · {stage}

### 10. UNNATURAL: `story.note.fa`, `storymap.note.4`, `story.ch4.morning.note`

- **Where:** `story.note.fa`, `storymap.note.4`, `story.ch4.morning.note` ("FA~"), `story.ch4.noteBack` ("Thú Giữ Nốt FA"); Every note row, ch4
- **Today:** FA
- **Wrong:** The row is written the Vietnamese schoolbook way (ĐÔ RÊ MI … SON LA SI); in that way the fourth note is PHA. "FA" is the one foreign spelling in the row (and Vietnamese slang for "single").
- **New:** PHA (PHA~, Thú Giữ Nốt PHA)

### 11. UNNATURAL: c3-vi.ts `story.ch3.yawn.bo`

- **Where:** c3-vi.ts `story.ch3.yawn.bo`; Ch3, the yawn
- **Today:** Hù—
- **Wrong:** The joke is that sleep cuts the word off (EN "Bo—"), and ch4 pays it off with "Duskveil hù cho xong tiếng “Hù”". But "Hù—" is already the whole word, so nothing is left to finish.
- **New:** H—

### 12. UNNATURAL: c5-vi.ts `story.ch5.opening.sunglasses`

- **Where:** c5-vi.ts `story.ch5.opening.sunglasses`; Ch5, opening
- **Today:** Nửa đêm mà sáng tới mức đeo kính râm. Ở đây chắc có ai thấy nốt sai rồi.
- **Wrong:** "sáng tới mức đeo kính râm" lacks its verb: you say "tới mức PHẢI đeo".
- **New:** Nửa đêm mà sáng tới mức phải đeo kính râm. Ở đây chắc có ai thấy nốt sai rồi. (77 characters)

### 13. UNNATURAL: c4-vi.ts `story.ch4.edge.echoesToo`

- **Where:** c4-vi.ts `story.ch4.edge.echoesToo`; Ch4, the edge of the dream
- **Today:** Mà tụi Echo còn đang đuổi theo nữa. Mấy bản sao trận giao lưu cũ để lại đó.
- **Wrong:** Garden path: read first as "copies of old tussles" and must be read twice. One small word fixes it.
- **New:** Mà tụi Echo còn đang đuổi theo nữa. Mấy bản sao do trận giao lưu cũ để lại đó. (78 characters)

### 14. UNNATURAL: c1-vi.ts `story.name.c1-t5`

- **Where:** c1-vi.ts `story.name.c1-t5`; Ch1, stage 5 name
- **Today:** Chạy Đá Lở
- **Wrong:** Word by word from "Rockfall Run"; reads as "run-rock-collapse". Nobody would name a place this.
- **New:** Băng Qua Đá Lở

### 15. UNNATURAL: story/vi.ts `story.goal.roundsOnCircle`

- **Where:** story/vi.ts `story.goal.roundsOnCircle`; Star goals, circle stages
- **Today:** Thắng mọi hiệp bằng giữ vòng
- **Wrong:** "bằng giữ vòng" is not grammatical ("bằng" wants a noun or "cách"), and "vòng" alone is unclear beside "vòng tròn" in the rule.
- **New:** Thắng mọi hiệp nhờ giữ vòng tròn

### 16. UNNATURAL: story/vi.ts `story.goal.roundAbove`

- **Where:** story/vi.ts `story.goal.roundAbove`; Star goals
- **Today:** Thắng một hiệp với trên {pct}% máu
- **Wrong:** "với trên" is translated word by word. Its twin already says it well: "khi còn dưới {pct}% máu".
- **New:** Thắng một hiệp khi còn trên {pct}% máu

### 17. UNNATURAL: story/vi.ts `story.result.saving`, `story.result.saved`

- **Where:** story/vi.ts `story.result.saving`, `story.result.saved`; Result screen
- **Today:** Đang lưu sao… / Đã lưu sao.
- **Wrong:** "sao" is also "why/how": "Đã lưu sao" reads as a surprised question, "It's saved?"
- **New:** Đang lưu số sao… / Đã lưu số sao.

### 18. UNNATURAL: `story.rule.noUltimate` and `story.rule.noUltimate.c1`

- **Where:** `story.rule.noUltimate` and `story.rule.noUltimate.c1`; Rule card, no-ultimate stages
- **Today:** Màn này không tuyệt chiêu. / …Suỵt, đừng đánh thức ngọn núi.
- **Wrong:** The verb is missing; a rule should be whole.
- **New:** Màn này không dùng tuyệt chiêu. / Màn này không dùng tuyệt chiêu. Suỵt, đừng đánh thức ngọn núi.

### 19. UNNATURAL: story/vi.ts `story.rule.crown-chase`

- **Where:** story/vi.ts `story.rule.crown-chase`; Rule card, moving circle
- **Today:** Giữ một mình vòng tròn di động để thắng hiệp.
- **Wrong:** Word order from English: "hold alone the circle"; "giữ một mình vòng tròn" sounds like holding only the circle.
- **New:** Một mình giữ vòng tròn di động để thắng hiệp.

### 20. UNNATURAL: story/vi.ts `story.goal.pillars`, `story.goal.pillars.grumblecrag`

- **Where:** story/vi.ts `story.goal.pillars`, `story.goal.pillars.grumblecrag`; Star goals, Cragmuff
- **Today:** Dụ cú húc vào {n} cột
- **Wrong:** You lure someone, not a headbutt.
- **New:** Dụ Cragmuff húc vào {n} cột

### 21. UNNATURAL: c6-vi.ts `story.win.c6-t8`

- **Where:** c6-vi.ts `story.win.c6-t8`; Ch6, how to win the Keeper's stage
- **Today:** … Khi bạn ấy bay lên cao, giữ vòng một lư lửa tới khi bạn ấy đáp.
- **Wrong:** "giữ vòng một lư lửa" can't be parsed on first read; you must stand inside the ring round one brazier.
- **New:** … Khi bạn ấy bay lên cao, đứng giữ trong vòng của một lư lửa tới khi bạn ấy đáp.

### 22. UNNATURAL: c7-vi.ts `story.why.c7-t5`

- **Where:** c7-vi.ts `story.why.c7-t5`; Ch7, stage 5 card
- **Today:** Echo chặn đường biết chiêu của Cặp Song Sinh. Để ý dấu dương, âm.
- **Wrong:** 65 characters; the card holds 64.
- **New:** Echo chặn đường biết chiêu Cặp Song Sinh. Để ý dấu dương, âm. (61)

### 23. UNNATURAL: c2-vi.ts `story.ch2.reeds.theNote`

- **Where:** c2-vi.ts `story.ch2.reeds.theNote`; Ch2, Terradon's note
- **Today:** “Bạn già nợ mình một trận giao lưu. Terradon.”
- **Wrong:** Reads as "an old friend owes me a tussle", not as a note TO Mossloth; and to Mossloth Terradon says "tôi" (finale: "Tôi cứ tưởng bạn già…"), not "mình".
- **New:** “Bạn già còn nợ tôi một trận giao lưu đó. Terradon.” (79 characters with the frame)

### 24. UNNATURAL: storymap/vi.ts `storymap.kind.duel`

- **Where:** storymap/vi.ts `storymap.kind.duel`; Story map, stage kind
- **Today:** Song đấu
- **Wrong:** The mode is "Đấu 1v1" in the PLAY picker and everywhere else; "song đấu" is an old wuxia word used only here.
- **New:** Đấu 1v1

## Part 2: the game's words

Every `vi` line in `apps/client/src/i18n/areas/` on main (636c1d02), read in
Vietnamese first, then against the English. The two story areas on main are
older drafts of what part 1 covers and aren't counted again.

**6,844 lines read, 45 findings kept** (20 wrong meaning, 25 unnatural),
covering 274 lines. One finding is one fault: a name that is wrong on
eleven lines is one finding with eleven rows. No key is missing in either
language.

| Area     | Lines | Area     | Lines | Area     | Lines |
| -------- | ----: | -------- | ----: | -------- | ----: |
| raid     | 1,214 | players  |   414 | misc     |   144 |
| shop     | 1,105 | spire    |   399 | match    |   142 |
| skills   |   472 | fighters |   395 | results  |   141 |
| hub      |   428 | welcome  |   384 | chat     |   105 |
| quips    |   330 | server   |   296 | settings |    85 |
| progress |   284 | plaza    |   280 | lobby    |    81 |
| battle   |    80 | front    |    65 |          |       |

Overall: single lines are mostly good, often funny. The real fault is
**names**. Each area was translated well by itself, but the same skill, boss
attack, item or mode has another name on the next screen. 110 English strings
have more than one Vietnamese; many are right in their place, the ones below
are not. Fix findings 25, 26 and 45 to 49 first: they are the most lines and
the most confusion.

- **Who speaks how:** the quips are steady ("mình", "bạn"), Wombolder alone
  says "tui". Two drifts: Terradon, and "thiệt" in seven quips.
- **Not checked:** how any new line fits on screen. Longer ones to look at
  at 667×375: the skill names in finding 25 on the raid HUD, "Thành Lũy Hắc
  Diện Thạch", "Tia lửa mỗi ngày", "Tổ đội".

### Notes, no edit proposed

- **Legal, account and paid text.** `players.delete.guest` says "Thẻ khách"
  where every other screen says "vé khách". The Founder pack lines
  (`shop.founder.*`, `server.founder.*`) read clearly.
- **The English is stale or technical.** `raid.attack.scorched-earth.tip`
  (finding on Tidefin); the raid hall's error line talks to players about a
  migration; `raid.buff.polished.unit` shows "(px)".
- **Spelling is mixed, one choice would do:** huỷ / hủy, xoá / xóa, mở khoá /
  mở khóa, tuỳ / tùy. Both are correct; the two halves of the game differ.
- **"Dậm"** (stomp) is written so everywhere; dictionaries have "giậm".
- **Taste, left alone:** "Kèo cân", "Plaza full topping", "clip cực cháy",
  "Đỉnh nóc kịch trần", "Fair Play", "ngày free", and Southern words here and
  there ("trễ", "vô trận", "lẹ").

### Dropped on the second pass

Things I had marked and could not defend: "CHẠM {n}" (what players really say
for first to n), "Phòng chờ" (it is the room before a match, not the Lobby),
"Ghi nhớ tôi", "Qua tầng {n}!", "Món này lạ hoắc à", "Tưa Tua", "Đội Ô",
"Truyền kỳ" for Legendary (the same on every rarity label), and "Mochi Dẻo Quẹo" beside "Mochi Dính".

### 25. WRONG MEANING: one skill, two names (Raid and Skills)

- **Screen:** Raid HUD, boss guide and perks, against the Skills screen and the fight buttons
- **Wrong:** 16 skills have one name on the Skills screen and in PvP and another in raids. A player told "use Khiên Lăng Kính" looks for a button that says "Khiên Mặt Ngọc". The Skills name wins, since it is on the button. One the other way round: "Bóng Bò" (Shade Crawl) reads as "cow shadow" or "leather ball", so there the raid's "Bò Trong Bóng" (crawling in the shadow) is the better one.

| File and key                                           | Today                                                                                                                                | New                                                                                                                                 |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| raid/data-vi.ts `raid.skill.crest-flare`               | Lóa Mào                                                                                                                              | Mào Lửa Bùng                                                                                                                        |
| raid/data-vi.ts `raid.skill.facet-guard`               | Khiên Lăng Kính                                                                                                                      | Khiên Mặt Ngọc                                                                                                                      |
| raid/data-vi.ts `raid.attack.dive-bomb.tip`            | Né ngang khỏi làn đã khóa. Cú bổ nhào để lại vệt lửa trong 4 giây. Auralynx có thể dội ngược nó bằng Khiên Lăng Kính.                | Né ngang khỏi làn đã khóa. Cú bổ nhào để lại vệt lửa trong 4 giây. Auralynx có thể dội ngược nó bằng Khiên Mặt Ngọc.                |
| raid/data-vi.ts `raid.attack.volley.tip`               | Ra khỏi hình quạt hoặc để cột chắn giữa bạn và boss. Khiên Lăng Kính của Auralynx chặn được.                                         | Ra khỏi hình quạt hoặc để cột chắn giữa bạn và boss. Khiên Mặt Ngọc của Auralynx chặn được.                                         |
| raid/data-vi.ts `raid.attack.link-beam.tip`            | Nhảy qua dải sáng hoặc rời khỏi đường quét. Từ giai đoạn 2, cột đồng bẻ cong nó. Khiên Lăng Kính dội nó ngược vào một đứa song sinh. | Nhảy qua dải sáng hoặc rời khỏi đường quét. Từ giai đoạn 2, cột đồng bẻ cong nó. Khiên Mặt Ngọc dội nó ngược vào một đứa song sinh. |
| raid/data-vi.ts `raid.skill.grudge-thump`              | Cú Đấm Thù Dai                                                                                                                       | Dậm Hằn Học                                                                                                                         |
| raid/data-vi.ts `raid.skill.haunted-lantern`           | Đèn Ma                                                                                                                               | Lồng Đèn Ma Ám                                                                                                                      |
| raid/data-vi.ts `raid.skill.heat-cracks`               | Vết Nứt Nhiệt                                                                                                                        | Nứt Nhiệt                                                                                                                           |
| raid/data-vi.ts `raid.skill.mind-maze`                 | Mê Cung Trí Óc                                                                                                                       | Mê Cung Tâm Trí                                                                                                                     |
| raid/data-vi.ts `raid.skill.radiant-flare`             | Lóa Rực Rỡ                                                                                                                           | Pháo Sáng Rực                                                                                                                       |
| raid/data-vi.ts `raid.skill.seedling`                  | Mầm Non                                                                                                                              | Mầm Cây                                                                                                                             |
| raid/data-vi.ts `raid.perk.tidewyrm.mossloth`          | Mầm non nổ cạnh Tidelotl đang mắc cạn giữ nó mắc cạn thêm 1 giây.                                                                    | Mầm Cây nổ cạnh Tidelotl đang mắc cạn giữ nó mắc cạn thêm 1 giây.                                                                   |
| raid/data-vi.ts `raid.skill.shell-up`                  | Rụt Vào Mai                                                                                                                          | Rụt Mai                                                                                                                             |
| raid/data-vi.ts `raid.attack.polarity.tip`             | … Rụt Vào Mai …                                                                                                                      | … Rụt Mai …                                                                                                                         |
| raid/data-vi.ts `raid.skill.skyline-lance`             | Giáo Chân Trời                                                                                                                       | Thương Chân Trời                                                                                                                    |
| raid/data-vi.ts `raid.skill.static-lance`              | Giáo Tĩnh Điện                                                                                                                       | Thương Tĩnh Điện                                                                                                                    |
| raid/data-vi.ts `raid.skill.tide-double`               | Bản Sao Thủy Triều                                                                                                                   | Phân Thân Nước                                                                                                                      |
| raid/data-vi.ts `raid.perk.somnara.tidefin`            | Bản sao của bạn có thể bước lên ô rune và tính là một bước.                                                                          | Phân thân của bạn có thể bước lên ô rune và tính là một bước.                                                                       |
| raid/data-vi.ts `raid.perk.tidewyrm.tidefin`           | Khi bản sao của bạn đang ở ngoài, gợn sóng lặn bám theo nó thay vì bạn.                                                              | Khi phân thân của bạn đang ở ngoài, gợn sóng lặn bám theo nó thay vì bạn.                                                           |
| raid/data-vi.ts `raid.skill.tunnel`                    | Đường Hầm                                                                                                                            | Đào Hầm                                                                                                                             |
| raid/data-vi.ts `raid.perk.grumblecrag.pangrove`       | Khi ở dưới đất (Đường Hầm), Mưa Đá bay qua đầu bạn.                                                                                  | Khi ở dưới đất (Đào Hầm), Mưa Đá bay qua đầu bạn.                                                                                   |
| raid/data-vi.ts `raid.perk.storm-twins.pangrove`       | Khi ở dưới đất (Đường Hầm), Phân Cực không chạm được bạn.                                                                            | Khi ở dưới đất (Đào Hầm), Phân Cực không chạm được bạn.                                                                             |
| raid/data-vi.ts `raid.skill.wraith-hunt`               | Săn Bóng Ma                                                                                                                          | Oan Hồn Săn Mồi                                                                                                                     |
| raid/data-vi.ts `raid.perk.prismatail.duskveil`        | Bóng ma của bạn nuốt đoạn Giáo Lăng Kính nó bay qua.                                                                                 | Oan hồn của bạn nuốt đoạn Giáo Lăng Kính nó bay qua.                                                                                |
| raid/data-vi.ts `raid.perk.storm-twins.duskveil`       | Bóng ma chạm vào kéo đứa đó về phía đứa kia, làm ngắn Dải Sét Nối.                                                                   | Oan hồn chạm vào kéo đứa đó về phía đứa kia, làm ngắn Dải Sét Nối.                                                                  |
| raid/data-vi.ts `raid.skill.burrow-rush-and-landslide` | Đào Hầm Lao Tới và Lở Đất                                                                                                            | Lao Đào Hang và Lở Đất                                                                                                              |
| skills/vi.ts `skills.name.shade-crawl`                 | Bóng Bò                                                                                                                              | Bò Trong Bóng                                                                                                                       |
| skills/vi.ts `skills.combo.duskveil.text`              | Lửa Ma soi sáng địch. Bóng Bò gây thêm 25% dame lên mục tiêu Bị Soi và trói chân nó 0,9 giây.                                        | Lửa Ma soi sáng địch. Bò Trong Bóng gây thêm 25% dame lên mục tiêu Bị Soi và trói chân nó 0,9 giây.                                 |
| skills/vi.ts `skills.rite.duskveil-deep-crawl.text`    | Bóng Bò trói chân 0,7 giây thay vì 0,4.                                                                                              | Bò Trong Bóng trói chân 0,7 giây thay vì 0,4.                                                                                       |
| quips/vi.ts `quips.duskveil.lurking`                   | Bóng Bò. Bóng mình chào bạn. Và giữ bạn lại.                                                                                         | Bò Trong Bóng. Bóng mình chào bạn. Và giữ bạn lại.                                                                                  |

### 26. WRONG MEANING: one boss attack, two names (Spire and Raid)

- **Screen:** Spire zone cards and new-attack lines, against the raid's guide and warnings
- **Wrong:** The Spire's zone cards tell you what the boss will do, but 17 of their attacks and things carry other names in the raid, which players learn first. "Lò lửa" is also a stove or furnace; the raid and the story say "lư lửa". "Vồ Bóng" reads as "catches the ball".
- **Rule for all:** The Spire takes the raid's name.

| File and key                             | Today                                                                                                                                                 | New                                                                                                                                                   |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| spire/vi.ts `spire.floor.10.description` | Chiêu mới: Húc Tuyết Lở, Dậm Đôi                                                                                                                      | Chiêu mới: Lở Đá Lao Tới, Dậm Đôi                                                                                                                     |
| spire/vi.ts `spire.floor.20.description` | Chiêu mới: Tường Sóng Vỡ, Hàng Mạch Phun                                                                                                              | Chiêu mới: Tường Sóng, Hàng Mạch Phun                                                                                                                 |
| spire/vi.ts `spire.floor.30.description` | Chiêu mới: Màn Đêm, Vồ Bóng                                                                                                                           | Chiêu mới: Màn Đêm, Bóng Vồ                                                                                                                           |
| spire/vi.ts `spire.zone.4.bossReads`     | Sao rơi đúng chỗ bạn hay né, đứng yên để đánh là ăn sao, cú Nện Vòi có thể hóa thành Sao Rơi (hiện rõ hết), và nó săn ai quỳ xuống hồi sinh đồng đội. | Sao rơi đúng chỗ bạn hay né, đứng yên để đánh là ăn sao, cú Vòi Đập có thể hóa thành Sao Rơi (hiện rõ hết), và nó săn ai quỳ xuống hồi sinh đồng đội. |
| spire/vi.ts `spire.zone.4.bossLead`      | … Người Mơ đọc ký tự …<br>… một nửa ký tự …<br>… Nhà Tiên Tri đọc được (họ gọi ô duy nhất còn thức) …                                                 | … Người Mơ báo rune …<br>… một nửa số rune …<br>… Người Tiên Tri đọc được (họ báo ô duy nhất còn thức) …                                              |
| spire/vi.ts `spire.zone.5.bossReads`     | … Vòng Nghiền …                                                                                                                                       | … Vòng Hào Quang Siết …                                                                                                                               |
| spire/vi.ts `spire.zone.5.bossLead`      | … dời ô cửa trời (chuyền lại từ ô cửa mới), Lăng Kính Bóng chỉ …                                                                                      | … dời giếng trời (chuyền lại từ giếng mới), Lăng Kính Bóng Tối chỉ …                                                                                  |
| spire/vi.ts `spire.floor.50.description` | Chiêu mới: Nhật Thực, Lăng Kính Bóng                                                                                                                  | Chiêu mới: Nhật Thực, Lăng Kính Bóng Tối                                                                                                              |
| spire/vi.ts `spire.floor.53.name`        | Dãy Lò Lửa                                                                                                                                            | Dãy Lư Lửa                                                                                                                                            |
| spire/vi.ts `spire.zone.6.bossLead`      | … cả ba lò lửa …<br>… thổi tắt lò lửa …<br>… Bấc Liên Kết buộc các lò lại …                                                                           | … cả ba lư lửa …<br>… thổi tắt lư lửa …<br>… Bấc Nối buộc các lư lại …                                                                                |
| spire/vi.ts `spire.floor.60.description` | Chiêu mới: Gió Dập Lửa, Bấc Liên Kết                                                                                                                  | Chiêu mới: Gió Dập Lửa, Bấc Nối                                                                                                                       |
| spire/vi.ts `spire.zone.7.bossLead`      | … Tia Liên Kết …<br>… Xung Gương chỉ …<br>… cùng gánh bằng cách đứng chung trên tia …                                                                 | … Dải Sét Nối …<br>… Nạp Điện Gương chỉ …<br>… đứng chung trên dải sét để cùng gánh …                                                                 |
| spire/vi.ts `spire.zone.7.bossReads`     | … Sét chuỗi …<br>… một Tiếng Sấm …<br>… cú Lao Đôi …<br>… Tia Liên Kết …                                                                              | … Sét Chuyền …<br>… một cú Sấm Vỗ …<br>… cú Song Sinh Lao Tới …<br>… Dải Sét Nối …                                                                    |
| spire/vi.ts `spire.floor.70.description` | Chiêu mới: Xung Gương, Đoản Mạch                                                                                                                      | Chiêu mới: Nạp Điện Gương, Đoản Mạch                                                                                                                  |
| spire/vi.ts `spire.mechanic.hands.cue`   | Bàn Tay Tóm Bắt — bước lên ô sáng!                                                                                                                    | Bàn Tay Bóng Tối — bước lên ô sáng!                                                                                                                   |

### 27. WRONG MEANING: "Lở Tuyết" is a snow avalanche; Cragmuff throws rock and magma

- **Screen:** Cragmuff's raid guide and warnings
- **Wrong:** "Lở tuyết" says snow in so many words. The attack is a rock boss's charge that splits the floor into magma, so the warning describes something that isn't on screen.

| File and key                              | Today                                                                                                           | New                                                                                                          |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| raid/data-vi.ts `raid.attack.avalanche`   | Lở Tuyết Lao Tới                                                                                                | Lở Đá Lao Tới                                                                                                |
| raid/data-vi.ts `raid.attack.fissure.tip` | Đường sáng mà Lở Tuyết Lao Tới để lại sẽ phun sau một giây. Đừng băng qua để tới boss cho tới khi nó phun xong. | Đường sáng mà Lở Đá Lao Tới để lại sẽ phun sau một giây. Đừng băng qua để tới boss cho tới khi nó phun xong. |
| raid/ui-vi.ts `raid.cue.avalancheYou`     | Lở tuyết nhắm bạn — rời làn, rồi đừng bước lại!                                                                 | Lở đá nhắm bạn — rời làn, rồi đừng bước lại!                                                                 |
| raid/ui-vi.ts `raid.cue.avalanche`        | Lở tuyết — tránh khỏi làn; nó nứt ra dung nham!                                                                 | Lở đá — tránh khỏi làn; nó nứt ra dung nham!                                                                 |

### 28. WRONG MEANING: the Spire's Ascendant bosses are called "Thức Tỉnh", which is Awakening

- **Screen:** Spire zone list and cards
- **Wrong:** The glossary, the raid screens and the Spire's own warning (`spire.confirm.ascendant`, "Đấu Thăng Hoa") call this boss form "Thăng Hoa". "Thức tỉnh" is what a Mythical skin does.

| File and key                         | Today                                            | New                                              |
| ------------------------------------ | ------------------------------------------------ | ------------------------------------------------ |
| spire/vi.ts `spire.zone.1.ascendant` | Cragmuff Thức Tỉnh                               | Cragmuff Thăng Hoa                               |
| spire/vi.ts `spire.zone.2.ascendant` | Tidelotl Thức Tỉnh                               | Tidelotl Thăng Hoa                               |
| spire/vi.ts `spire.zone.3.ascendant` | Inkpurr Thức Tỉnh                                | Inkpurr Thăng Hoa                                |
| spire/vi.ts `spire.zone.4.ascendant` | Snoozaku Thức Tỉnh                               | Snoozaku Thăng Hoa                               |
| spire/vi.ts `spire.zone.5.ascendant` | Prismell Thức Tỉnh                               | Prismell Thăng Hoa                               |
| spire/vi.ts `spire.zone.6.ascendant` | Lumiwick Thức Tỉnh                               | Lumiwick Thăng Hoa                               |
| spire/vi.ts `spire.zone.7.ascendant` | Storm Twins Thức Tỉnh                            | Storm Twins Thăng Hoa                            |
| spire/vi.ts `spire.card.lineLocked`  | Các đợt Echo, một tinh anh và các boss Thức Tỉnh | Các đợt Echo, một tinh anh và các boss Thăng Hoa |

### 29. WRONG MEANING: Echoes are "bản sao bóng tối"

- **Screen:** Spire: how to climb, and the briefing
- **Wrong:** The owner decided "bản sao màu tím": "shadow copies" is Inkpurr's trick, and the Echoes on screen are violet. The title Echo Breaker says "Phá Vọng Âm" ("break acoustic echo"), while the game says Echo everywhere else and its sister title is "Kẻ Phá Bot".

| File and key                         | Today                                                                                                                                                  | New                                                                                                                                                   |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| spire/vi.ts `spire.how.wavesText`    | Bản sao bóng tối của các tướng, đủ bộ chiêu luôn. Hạ hết các đợt để mở cầu thang.                                                                      | Bản sao màu tím của các tướng, đủ bộ chiêu luôn. Hạ hết các đợt để mở cầu thang.                                                                      |
| spire/vi.ts `spire.brief.lead`       | Echo là bản sao bóng tối của các tướng, đủ bộ chiêu luôn. Đọc động tác vung chiêu của chúng như trong trận thường, rồi hạ hết các đợt để mở cầu thang. | Echo là bản sao màu tím của các tướng, đủ bộ chiêu luôn. Đọc động tác vung chiêu của chúng như trong trận thường, rồi hạ hết các đợt để mở cầu thang. |
| shop/vi.ts `shop.title.echo-breaker` | Phá Vọng Âm                                                                                                                                            | Kẻ Phá Echo                                                                                                                                           |

### 30. WRONG MEANING: "No entrance" reads as "does not go into battle"

- **Screen:** Wardrobe, and the first reward's guide
- **Wrong:** "Không xuất trận" is what you say of a player left on the bench. And an entrance can't be worn: "mặc vào" is for clothes. See also the finding on the cosmetics' many names.

| File and key                                 | Today                                                     | New                                                       |
| -------------------------------------------- | --------------------------------------------------------- | --------------------------------------------------------- |
| fighters/vi.ts `fighters.slot.none.entrance` | Không xuất trận                                           | Không ra sân riêng                                        |
| fighters/vi.ts `fighters.slot.entrance`      | Xuất trận                                                 | Ra sân                                                    |
| fighters/vi.ts `fighters.slot.more.entrance` | Thêm {n} kiểu xuất trận                                   | Thêm {n} kiểu ra sân                                      |
| welcome/vi.ts `welcome.guide.wear.hint`      | Cragmuff tặng bạn một màn xuất hiện. Mặc vào ở Tủ đồ nha. | Cragmuff tặng bạn một màn ra sân. Vào Tủ đồ trang bị nha. |

### 31. WRONG MEANING: "what happens" next became "what happened"

- **Screen:** Reporting a photo (Rooms and profile)
- **Wrong:** "Chuyện gì xảy ra" asks the reporter to tell what happened. The line explains what we do after the report.

| File and key                             | Today            | New             |
| ---------------------------------------- | ---------------- | --------------- |
| hub/vi.ts `hub.report.what`              | Chuyện gì xảy ra | Sau khi báo cáo |
| welcome/vi.ts `welcome.photoReport.what` | Chuyện gì xảy ra | Sau khi báo cáo |

### 32. WRONG MEANING: king-of-the-hill's "hill" translated as a hill

- **Screen:** Journey, weekly arcade: Crown Chase
- **Wrong:** "Vùng đồi di chuyển" is a moving stretch of hills. On screen it is a gold circle, as the tip under it says.

| File and key                                              | Today                                                                                 | New                                                                                    |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| progress/vi.ts `progress.journey.arcade.crown-chase.text` | Đuổi theo vùng đồi di chuyển. Giữ nó 18 giây không ai tranh, hoặc hạ gục phe bên kia. | Đuổi theo vòng vàng di động. Giữ vòng 18 giây không ai tranh, hoặc hạ gục phe bên kia. |

### 33. WRONG MEANING: "ván" (a game) where it means a round

- **Screen:** Journey: how to earn XP
- **Wrong:** It says you lost the Free-for-all but won "1 ván" (one match). Rounds are "hiệp" everywhere else.

| File and key                              | Today                | New                   |
| ----------------------------------------- | -------------------- | --------------------- |
| progress/vi.ts `progress.journey.earn.xp` | … thắng được 1 ván … | … thắng được 1 hiệp … |

### 34. WRONG MEANING: Tidelotl "goes back to its country"

- **Screen:** Tidelotl's raid guide, step 2
- **Wrong:** "Về nước" is the set phrase for coming home from abroad. Unwanted laugh in a how-to line.

| File and key                            | Today                        | New                             |
| --------------------------------------- | ---------------------------- | ------------------------------- |
| raid/ui-vi.ts `raid.how.tidewyrm.2.cue` | Tránh ra lại khi nó về nước. | Nó xuống nước lại thì tránh ra. |

### 35. WRONG MEANING: Updraft is "Gió Ngược" (headwind)

- **Screen:** Lumiwick's raid trait and warning
- **Wrong:** An updraft lifts; "gió ngược" blows in your face. The Spire's floor 57 already says "Gió Bốc".

| File and key                         | Today                                         | New                                         |
| ------------------------------------ | --------------------------------------------- | ------------------------------------------- |
| raid/data-vi.ts `raid.trait.updraft` | Gió Ngược                                     | Gió Bốc                                     |
| raid/ui-vi.ts `raid.cue.updraft`     | Gió Ngược — lư sẵn sàng sau {n}s. Vào vị trí! | Gió Bốc — lư sẵn sàng sau {n}s. Vào vị trí! |

### 36. WRONG MEANING: the tip names a skill Tidefin doesn't have

- **Screen:** Lumiwick's raid guide: Scorched Earth
- **Wrong:** "Xoáy Ngầm" is Tidelotl's attack. What puts the fire out is Tidefin's dash, River Dash, as the perk line says. The English is out of date in the same way ("Tidefin's Undertow"), so fix both.

| File and key                                     | Today                                                                                                                 | New                                                                                                                    |
| ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| raid/data-vi.ts `raid.attack.scorched-earth.tip` | Tránh các vũng lửa đang lớn. Kéo Lumiwick xuống làm mọi đám lửa nhỏ lại; Xoáy Ngầm của Tidefin dập lửa dọc dòng nước. | Tránh các vũng lửa đang lớn. Kéo Lumiwick xuống làm mọi đám lửa nhỏ lại; Lướt Sông của Tidefin dập lửa dọc đường lướt. |

### 37. WRONG MEANING: Slipstream is "Dòng Xoáy" (whirlpool)

- **Screen:** Tidefin's rites
- **Wrong:** The rite makes you faster; a whirlpool drags you back. "Dòng Xoáy" is also the name of a raid trait (Rip Current).

| File and key                                  | Today     | New       |
| --------------------------------------------- | --------- | --------- |
| skills/vi.ts `skills.rite.tidefin-slipstream` | Dòng Xoáy | Xuôi Dòng |

### 38. WRONG MEANING: help: "play as many rounds as you like", and rounds missing their unit

- **Screen:** Help
- **Wrong:** "Đánh bao nhiêu hiệp cũng được" means you may choose how many. The English says it goes on however many it takes. In the bots line "ai thắng hai trước" stops before the word "hiệp".

| File and key                           | Today                                                                                                                  | New                                                                                                                         |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| welcome/vi.ts `welcome.help.win.text`  | … đánh bao nhiêu hiệp cũng được …                                                                                      | … dù phải đánh bao nhiêu hiệp …                                                                                             |
| welcome/vi.ts `welcome.help.bots.text` | Bot Dễ, Thường hoặc Khó, BO5. Hai trận đầu ngắn hơn: một hiệp, rồi ai thắng hai trước. Đấu bot không bao giờ đổi hạng. | Bot Dễ, Thường hoặc Khó, BO5. Hai trận đầu ngắn hơn: một hiệp, rồi ai thắng hai hiệp trước. Đấu bot không bao giờ đổi hạng. |

### 39. WRONG MEANING: the season's Journey is a "race track"

- **Screen:** Help
- **Wrong:** "Đường đua" is a race track; the feature is called "Lộ trình". The reward tag in the Wardrobe has a third name, "Hành trình".

| File and key                                 | Today                                                        | New                                                         |
| -------------------------------------------- | ------------------------------------------------------------ | ----------------------------------------------------------- |
| welcome/vi.ts `welcome.help.journey.text`    | Đường đua của mùa: chơi để leo bậc, mở khung và phần thưởng. | Lộ trình của mùa: chơi để leo bậc, mở khung và phần thưởng. |
| fighters/vi.ts `fighters.item.journeyReward` | Quà Hành trình                                               | Quà Lộ trình                                                |

### 40. WRONG MEANING: the title screen calls the fighters pets

- **Screen:** Title screen, line above the logo; credits
- **Wrong:** "Pet" is a different thing in this game: the companion you adopt. The first line a new player reads promises a pet battle. The credits say "sinh vật", the biology word for organisms.

| File and key                      | Today                                           | New                                                     |
| --------------------------------- | ----------------------------------------------- | ------------------------------------------------------- |
| front/vi.ts `front.kicker`        | Đại chiến pet nguyên tố                         | Tướng nguyên tố đấu thời gian thực                      |
| misc/vi.ts `misc.credits.tagline` | Đấu sinh vật thời gian thực từ Elemental Plaza. | Tướng nguyên tố đấu thời gian thực, từ Elemental Plaza. |

### 41. WRONG MEANING: pet power became "energy"

- **Screen:** Buying more days of a pet's power, error
- **Wrong:** The pets screen says "năng lực" (ability). "Năng lượng" is energy, which here is the ultimate's charge.

| File and key                      | Today                                 | New                                 |
| --------------------------------- | ------------------------------------- | ----------------------------------- |
| server/vi.ts `server.db.petAhead` | Vậy là quá {days} ngày năng lượng rồi | Vậy là quá {days} ngày năng lực rồi |

### 42. WRONG MEANING: buttons called by an English name they don't carry

- **Screen:** Fighters' quips in the Lobby; missions
- **Wrong:** The Vietnamese button says "CHƠI"; the fighters say press "PLAY". Missions send you to "Ghép trận nhanh" and "Chế độ thử solo"; the buttons are "Đấu nhanh" and "Tập solo".

| File and key                                | Today                                                                              | New                                                                         |
| ------------------------------------------- | ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| quips/vi.ts `quips.common.letsGo`           | Đi thôi! À, bạn bấm PLAY trước nha.                                                | Đi thôi! À, bạn bấm CHƠI trước nha.                                         |
| quips/vi.ts `quips.poked.notButton`         | Mình là tướng, đâu phải nút! Bấm PLAY kìa.                                         | Mình là tướng, đâu phải nút! Bấm CHƠI kìa.                                  |
| progress/vi.ts `progress.missions.caps`     | … Ghép trận nhanh …                                                                | … Đấu nhanh …                                                               |
| progress/vi.ts `progress.missions.saveNote` | Đánh xong trận hoặc raid thì tiến độ mới được lưu nha. Chế độ thử solo không tính. | Đánh xong trận hoặc raid thì tiến độ mới được lưu nha. Tập solo không tính. |

### 43. WRONG MEANING: skins and a title that name another thing

- **Screen:** Shop and Wardrobe
- **Wrong:** Malachite is green; "lam" says blue. Obsidian is "hắc diện thạch": "hắc diện" alone is "black face". "Đốt Sau" is "burn behind", word by word from afterburner. "Tia Hồ" is no word (an electric arc is "hồ quang"). "Thợ Tên" is "a worker named…"; a fletcher makes arrows. "Tay Xanh" is "green hand"; the Vietnamese for a gift with plants is "mát tay".

| File and key                                     | Today                                               | New                                                       |
| ------------------------------------------------ | --------------------------------------------------- | --------------------------------------------------------- |
| shop/vi.ts `shop.skin.wombolder-birthstone`      | Lam Khổng Tước                                      | Khổng Tước Thạch                                          |
| shop/vi.ts `shop.skin.wombolder-birthstone.text` | Sắc màu của đá lam khổng tước                       | Sắc xanh lục của đá khổng tước                            |
| shop/vi.ts `shop.skin.terradon-world-shell`      | Thành Lũy Hắc Diện                                  | Thành Lũy Hắc Diện Thạch                                  |
| shop/vi.ts `shop.skin.terradon-world-shell.text` | Sừng cừu, pha lê hắc diện thay mầm cây và mai gai   | Sừng cừu, tinh thể hắc diện thạch thay mầm cây và mai gai |
| shop/vi.ts `shop.skin.pyranda-afterburner`       | Đốt Sau                                             | Động Cơ Phản Lực                                          |
| shop/vi.ts `shop.skin.pyranda-afterburner.text`  | Giáp cam gỉ, vây chữ V và động cơ đốt sau xanh ngọc | Giáp cam gỉ, vây chữ V và luồng phản lực xanh ngọc        |
| shop/vi.ts `shop.skin.voltkit-arc-unit`          | Đơn Vị Tia Hồ                                       | Đơn Vị Hồ Quang                                           |
| shop/vi.ts `shop.skin.halcyra-fletcher`          | Thợ Tên                                             | Thợ Chuốt Tên                                             |
| shop/vi.ts `shop.title.green-thumb`              | Tay Xanh                                            | Mát Tay                                                   |

### 44. WRONG MEANING: "tai nghe có tai nghe nhét"

- **Screen:** Mossloth's Treehugger Mk skin
- **Wrong:** "A headset that has earphones stuffed in". The English is a headset with ear pods, its two cups.

| File and key                                    | Today                                              | New                                            |
| ----------------------------------------------- | -------------------------------------------------- | ---------------------------------------------- |
| shop/vi.ts `shop.skin.mossloth-treehugger.text` | Giáp kaki, tai nghe có tai nghe nhét và lõi bạc hà | Giáp kaki, tai nghe chụp hai bên và lõi bạc hà |

### 45. UNNATURAL: party has three names: party, nhóm, tổ đội

- **Screen:** PLAY picker, Lobby, Rooms, Spire, raids, help
- **Wrong:** The glossary says "tổ đội", and the picker's own tab does, but the lines under it say "Party" and the Lobby says "nhóm". The leader is "trưởng nhóm" on 18 lines and "đội trưởng" on the three the server sends; "đội trưởng" is also the Echo captain in the Spire.
- **Rule for all:** "tổ đội" for the party everywhere (all `hub.party.*`, `hub.seat.*`, `hub.play.*`, `lobby.party.*` lines that say "nhóm", not only those below), and "trưởng nhóm" for its leader.

| File and key                               | Today                                                                                                                           | New                                                                                                                               |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| hub/vi.ts `hub.modes.duel.line`            | Party hai người, đối đầu tay đôi                                                                                                | Tổ đội hai người, đối đầu tay đôi                                                                                                 |
| hub/vi.ts `hub.modes.ffa.party`            | Party 3–4 người, mạnh ai nấy đánh                                                                                               | Tổ đội 3–4 người, mạnh ai nấy đánh                                                                                                |
| hub/vi.ts `hub.modes.blocked.solo`         | Chỉ chơi solo · không đi party                                                                                                  | Chỉ chơi solo · không đi tổ đội                                                                                                   |
| hub/vi.ts `hub.modes.blocked.party`        | Cần party {n} người                                                                                                             | Cần tổ đội {n} người                                                                                                              |
| hub/vi.ts `hub.modes.roulette.party`       | Party của bạn, tướng ngẫu nhiên · bot tuỳ chọn                                                                                  | Tổ đội của bạn, tướng ngẫu nhiên · bot tuỳ chọn                                                                                   |
| hub/vi.ts `hub.modes.roulette.party4`      | Party bốn người, tướng ngẫu nhiên                                                                                               | Tổ đội bốn người, tướng ngẫu nhiên                                                                                                |
| hub/vi.ts `hub.party.kicker`               | Nhóm                                                                                                                            | Tổ đội                                                                                                                            |
| hub/vi.ts `hub.party.size`                 | Nhóm · {n}/4                                                                                                                    | Tổ đội · {n}/4                                                                                                                    |
| hub/vi.ts `hub.party.leave`                | Rời nhóm                                                                                                                        | Rời tổ đội                                                                                                                        |
| hub/vi.ts `hub.party.inviteSent`           | Đã gửi lời mời vào nhóm.                                                                                                        | Đã gửi lời mời vào tổ đội.                                                                                                        |
| lobby/vi.ts `lobby.party.title`            | Nhóm của bạn · {n}/4                                                                                                            | Tổ đội của bạn · {n}/4                                                                                                            |
| hub/vi.ts `hub.room.title.spire`           | Nhóm leo tháp                                                                                                                   | Tổ đội leo Spire                                                                                                                  |
| hub/vi.ts `hub.room.title.raid`            | Nhóm raid                                                                                                                       | Tổ đội raid                                                                                                                       |
| spire/vi.ts `spire.seats.label`            | Nhóm leo tháp                                                                                                                   | Tổ đội leo Spire                                                                                                                  |
| welcome/vi.ts `welcome.party.unavailable`  | Hiện chưa lập nhóm được.                                                                                                        | Hiện chưa lập tổ đội được.                                                                                                        |
| welcome/vi.ts `welcome.help.friends.title` | Bạn bè và nhóm                                                                                                                  | Bạn bè và tổ đội                                                                                                                  |
| welcome/vi.ts `welcome.help.friends.text`  | Kết bạn, xem ai đang online, và mời họ từ ô trống ở Sảnh. Cả nhóm cùng đấu và cùng raid.                                        | Kết bạn, xem ai đang online, và mời họ từ ô trống ở Sảnh. Cả tổ đội cùng đấu và cùng raid.                                        |
| welcome/vi.ts `welcome.help.chat.text`     | Nút chat cạnh hồ sơ: nói chuyện với nhóm, đội, phòng hoặc Plaza, và nhắn tin bạn bè.                                            | Nút chat cạnh hồ sơ: nói chuyện với tổ đội, đồng đội, phòng hoặc Plaza, và nhắn tin bạn bè.                                       |
| raid/ui-vi.ts `raid.guide.rules.revive`    | Solo: tự hồi sinh một lần, boss bớt máu xíu. Đi nhóm thì hồi sinh cho nhau. Raid không bao giờ ảnh hưởng điểm PvP.              | Solo: tự hồi sinh một lần, boss bớt máu xíu. Đi tổ đội thì hồi sinh cho nhau. Raid không bao giờ ảnh hưởng điểm PvP.              |
| raid/ui-vi.ts `raid.guide.rules.noRevive`  | Solo: không hồi sinh khi đánh boss ★★★, boss bớt máu xíu. Đi nhóm thì hồi sinh cho nhau. Raid không bao giờ ảnh hưởng điểm PvP. | Solo: không hồi sinh khi đánh boss ★★★, boss bớt máu xíu. Đi tổ đội thì hồi sinh cho nhau. Raid không bao giờ ảnh hưởng điểm PvP. |
| fighters/vi.ts `fighters.guide.raidValue`  | {low}–{high}, +{party} khi đi nhóm                                                                                              | {low}–{high}, +{party} khi đi tổ đội                                                                                              |
| server/vi.ts `server.party.leaderStarts`   | Chỉ đội trưởng mới bắt đầu game được.                                                                                           | Chỉ trưởng nhóm mới bắt đầu game được.                                                                                            |
| server/vi.ts `server.party.leaderOnly`     | Chỉ đội trưởng mới làm được.                                                                                                    | Chỉ trưởng nhóm mới làm được.                                                                                                     |
| server/vi.ts `server.party.leaderRemoves`  | Chỉ đội trưởng mới mời người ra được.                                                                                           | Chỉ trưởng nhóm mới mời người ra được.                                                                                            |

### 46. UNNATURAL: names left in English on some screens

- **Screen:** Lobby, results, Weekend Cup, Journey
- **Wrong:** The same thing has a Vietnamese name on the screen next door: Void Shards is "Mảnh Hư Không", Golden Hour is "Giờ Vàng", Daily Spark is "Tia lửa mỗi ngày".

| File and key                                | Today                                                                                                                       | New                                                                                                                           |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| hub/vi.ts `hub.golden.title`                | Giờ Vàng: thứ Sáu đến Chủ nhật, 6 đến 9 giờ tối giờ Pacific. Đấu với người thật được gấp đôi xu và Void Shards.             | Giờ Vàng: thứ Sáu đến Chủ nhật, 6 đến 9 giờ tối giờ Pacific. Đấu với người thật được gấp đôi xu và Mảnh Hư Không.             |
| hub/vi.ts `hub.streak.bounty`               | Thắng {n} trận liên tiếp trước người thật. Bạn đang bị treo thưởng: ai hạ được bạn nhận {coins} xu và {shards} Void Shards. | Thắng {n} trận liên tiếp trước người thật. Bạn đang bị treo thưởng: ai hạ được bạn nhận {coins} xu và {shards} Mảnh Hư Không. |
| welcome/vi.ts `welcome.shards.gained`       | +{got} Void Shards · {fighter} {have}/{need}                                                                                | +{got} Mảnh Hư Không · {fighter} {have}/{need}                                                                                |
| welcome/vi.ts `welcome.shards.ready`        | +{got} Void Shards · {fighter} {have}/{need}: sẵn sàng mở khoá Thần thoại                                                   | +{got} Mảnh Hư Không · {fighter} {have}/{need}: sẵn sàng mở khoá Thần thoại                                                   |
| welcome/vi.ts `welcome.cup.prizeShards`     | Cúp Cuối Tuần: #{place} · +{coins} xu, +{shards} Void Shards                                                                | Cúp Cuối Tuần: #{place} · +{coins} xu, +{shards} Mảnh Hư Không                                                                |
| welcome/vi.ts `welcome.cup.prizeChampion`   | Vô địch Cúp Cuối Tuần! +{coins} xu, +{shards} Void Shards, khung Cúp về tay rồi                                             | Vô địch Cúp Cuối Tuần! +{coins} xu, +{shards} Mảnh Hư Không, khung Cúp về tay rồi                                             |
| players/vi.ts `players.cup.next`            | Golden Hour tới sau {time}                                                                                                  | Giờ Vàng tới sau {time}                                                                                                       |
| players/vi.ts `players.cup.when`            | T6–CN, 6–9 giờ tối giờ Pacific (Golden Hour): trận nào với người cũng có điểm.                                              | T6–CN, 6–9 giờ tối giờ Pacific (Giờ Vàng): trận nào với người cũng có điểm.                                                   |
| players/vi.ts `players.cup.you.none`        | Chưa có điểm: đấu với người trong Golden Hour là lên bảng liền.                                                             | Chưa có điểm: đấu với người trong Giờ Vàng là lên bảng liền.                                                                  |
| players/vi.ts `players.cup.preview.howText` | Về nhất bảng cuối tuần: đấu người trong Golden Hour (T6–CN, 6–9 giờ tối giờ Pacific), từ {min} trận trở lên.                | Về nhất bảng cuối tuần: đấu người trong Giờ Vàng (T6–CN, 6–9 giờ tối giờ Pacific), từ {min} trận trở lên.                     |
| results/vi.ts `results.xp.from.spark`       | Spark {n}                                                                                                                   | Tia lửa mỗi ngày {n}                                                                                                          |
| hub/vi.ts `hub.journey.spark`               | Tia lửa ngày · còn {xp} XP x2                                                                                               | Tia lửa mỗi ngày · còn {xp} XP x2                                                                                             |

### 47. UNNATURAL: the Spire is "Spire" on its button and "Tháp" elsewhere

- **Screen:** Wardrobe, pets, server messages, titles
- **Wrong:** A new player can't know that "Tháp" is the "Spire" button. The seven titles also lack the person: "Diệt Đèn Của Tháp" reads as "the tower's lamp-killing". As titles beside a name they need "Kẻ", as "Kẻ Phá Bot" has.

| File and key                                      | Today                                                                                                                    | New                                                                                                                       |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| fighters/vi.ts `fighters.guide.spire`             | Tầng Tháp mới                                                                                                            | Tầng Spire mới                                                                                                            |
| fighters/vi.ts `fighters.toast.playing`           | Bạn chơi {name} nha. Raid, Tháp và trận đấu với tướng này sẽ gom Mảnh Hư Không cho nó.                                   | Bạn chơi {name} nha. Raid, Spire và trận đấu với tướng này sẽ gom Mảnh Hư Không cho nó.                                   |
| fighters/vi.ts `fighters.skin.howShards`          | Gom {n} Mảnh Hư Không với {name}: raid, Tháp và trận đấu người                                                           | Gom {n} Mảnh Hư Không với {name}: raid, Spire và trận đấu người                                                           |
| fighters/vi.ts `fighters.pet.note`                | Thời gian còn lại được cộng dồn. Sức mạnh có tác dụng với bot, boss và Tháp; đấu với người thì bé chỉ đi chơi cùng thôi. | Thời gian còn lại được cộng dồn. Năng lực có tác dụng với bot, boss và Spire; đấu với người thì bé chỉ đi chơi cùng thôi. |
| progress/vi.ts `progress.pets.fair`               | … Tháp …                                                                                                                 | … Spire …                                                                                                                 |
| server/vi.ts `server.account.spireSave`           | Chưa lưu được tiến độ Tháp.                                                                                              | Chưa lưu được tiến độ Spire.                                                                                              |
| server/vi.ts `server.account.spireOff`            | Tiến độ Tháp tạm thời chưa xem được.                                                                                     | Tiến độ Spire tạm thời chưa xem được.                                                                                     |
| shop/vi.ts `shop.title.earthshaker-of-the-spire`  | Rung Chuyển Tháp                                                                                                         | Kẻ Rung Chuyển Spire                                                                                                      |
| shop/vi.ts `shop.title.tidecaller-of-the-spire`   | Gọi Triều Của Tháp                                                                                                       | Kẻ Gọi Triều Của Spire                                                                                                    |
| shop/vi.ts `shop.title.lanternbane-of-the-spire`  | Diệt Đèn Của Tháp                                                                                                        | Kẻ Diệt Đèn Của Spire                                                                                                     |
| shop/vi.ts `shop.title.dreambreaker-of-the-spire` | Phá Mộng Của Tháp                                                                                                        | Kẻ Phá Mộng Của Spire                                                                                                     |
| shop/vi.ts `shop.title.sunbreaker-of-the-spire`   | Phá Dương Của Tháp                                                                                                       | Kẻ Phá Dương Của Spire                                                                                                    |
| shop/vi.ts `shop.title.flamebreaker-of-the-spire` | Phá Lửa Của Tháp                                                                                                         | Kẻ Phá Lửa Của Spire                                                                                                      |
| shop/vi.ts `shop.title.stormbreaker-of-the-spire` | Phá Bão Của Tháp                                                                                                         | Kẻ Phá Bão Của Spire                                                                                                      |

### 48. UNNATURAL: damage is "dame" and "sát thương", on one screen even

- **Screen:** Match history, raids, fighter page, help
- **Wrong:** The glossary says Dame, and so do the Skills screen and the Spire. Match history has both in one table: the column head "Dame", its title "Sát thương gây ra". Raids say "sát thương" on 34 lines.
- **Rule for all:** "dame" on all 45 lines that say "sát thương" (raid 34, players 5, fighters 2, results 2, match 1, welcome 1), or change the glossary the other way; both together is what reads wrong.

| File and key                                     | Today                                                               | New                                                                    |
| ------------------------------------------------ | ------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| players/vi.ts `players.history.damageN`          | {n} sát thương                                                      | {n} dame                                                               |
| players/vi.ts `players.history.head.damageTitle` | Sát thương gây ra                                                   | Dame gây ra                                                            |
| players/vi.ts `players.history.mvpWin`           | MVP: sát thương cao nhất phe thắng.                                 | MVP: nhiều dame nhất phe thắng.                                        |
| players/vi.ts `players.history.mvpDraw`          | MVP: sát thương cao nhất cả trận.                                   | MVP: nhiều dame nhất cả trận.                                          |
| fighters/vi.ts `fighters.skill.damage`           | Sát thương                                                          | Dame                                                                   |
| match/vi.ts `match.goal.teams`                   | Đứng sát nhau: +{damage}% sát thương · Đội nào thắng {n} hiệp trước | Đứng sát nhau: +{damage}% dame · Đội nào thắng {n} hiệp trước là thắng |

### 49. UNNATURAL: entrances and victories have five names

- **Screen:** Wardrobe, results, raid rewards, Shop
- **Wrong:** The Shop and Journey sell "Ra sân" and "Kết màn"; results call the same items "Màn ra sân" and "Dáng chiến thắng" (victory pose), the Wardrobe "Chiến thắng" and "ăn mừng". You win one thing and look for another.

| File and key                                | Today                                                                                | New                                                                         |
| ------------------------------------------- | ------------------------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| fighters/vi.ts `fighters.slot.victory`      | Chiến thắng                                                                          | Kết màn                                                                     |
| fighters/vi.ts `fighters.slot.none.victory` | Không ăn mừng                                                                        | Không kết màn riêng                                                         |
| fighters/vi.ts `fighters.slot.more.victory` | Thêm {n} kiểu ăn mừng                                                                | Thêm {n} kiểu kết màn                                                       |
| results/vi.ts `results.slot.entrance`       | Màn ra sân                                                                           | Ra sân                                                                      |
| results/vi.ts `results.slot.victory`        | Dáng chiến thắng                                                                     | Kết màn                                                                     |
| raid/ui-vi.ts `raid.rewards.soon`           | Mỗi boss có danh hiệu, skin, hào quang, màn ra sân, khung và dáng chiến thắng riêng. | Mỗi boss có danh hiệu, skin, hào quang, màn ra sân, khung và kết màn riêng. |

### 50. UNNATURAL: the dream runes: "gọi" for calling out, three words for rune

- **Screen:** Snoozaku's fight, in raids and the Spire
- **Wrong:** The Dreamer tells teammates which rune comes next. That is "báo", as the raid's guide says; "gọi nó" is to phone or summon it. The button's tooltip says "ký hiệu" where everything else says "rune".

| File and key                          | Today                                                           | New                                                             |
| ------------------------------------- | --------------------------------------------------------------- | --------------------------------------------------------------- |
| battle/vi.ts `battle.dream.tide`      | Ô tỉnh: gọi nó                                                  | Ô còn thức: báo đi                                              |
| battle/vi.ts `battle.dream.call`      | gọi                                                             | báo                                                             |
| battle/vi.ts `battle.dream.callRune`  | Gọi {rune} ({n})                                                | Báo {rune} ({n})                                                |
| battle/vi.ts `battle.dream.callGroup` | Gọi một ký hiệu cho đội                                         | Báo một rune cho đội                                            |
| server/vi.ts `server.raid.rune`       | Chỉ Người Mơ đang tỉnh mới gọi rune được. Gọi chậm lại xíu nha. | Chỉ Người Mơ đang tỉnh mới báo rune được. Báo chậm lại xíu nha. |

### 51. UNNATURAL: pets: "Pet của bạn" and "Thú cưng của bạn"

- **Screen:** Wardrobe and Shop, pets
- **Wrong:** The tab is "Pet của bạn", the panel it opens "Thú cưng của bạn". The glossary says Thú cưng. The power has two names too: "sức mạnh" here, "năng lực" there.

| File and key                                | Today                                            | New                                                   |
| ------------------------------------------- | ------------------------------------------------ | ----------------------------------------------------- |
| fighters/vi.ts `fighters.myPets`            | Pet của bạn                                      | Thú cưng của bạn                                      |
| fighters/vi.ts `fighters.mode.label`        | Trang phục hay Pet của bạn                       | Trang phục hay Thú cưng của bạn                       |
| fighters/vi.ts `fighters.pet.wake`          | Đánh thức sức mạnh                               | Đánh thức năng lực                                    |
| progress/vi.ts `progress.pets.yoursAlready` | {pet} là của bạn rồi! Gia hạn ở Pet của bạn nha. | {pet} là của bạn rồi! Gia hạn ở Thú cưng của bạn nha. |
| progress/vi.ts `progress.pets.dressIn`      | Của bạn rồi! Thay cho {pet} ở Pet của bạn        | Của bạn rồi! Thay cho {pet} ở Thú cưng của bạn        |
| progress/vi.ts `progress.pets.none.title`   | Chưa có pet nào                                  | Chưa có thú cưng nào                                  |
| progress/vi.ts `progress.pets.findOne`      | Tìm pet                                          | Tìm thú cưng                                          |

### 52. UNNATURAL: small things with two names

- **Screen:** Named in each row
- **Wrong:** One thing, one name: a rival is "Kình địch"; the friend code's button says "mã kết bạn"; the Plaza's pond is "hồ câu cá"; its boba gives speed, not strength ("tăng lực"); the angler title you win is "Cần Thủ Bậc Thầy"; Gem Rush gems are "đã cất" in one line and "đã gửi" in the next; the daily gift is "Quà mỗi ngày".

| File and key                             | Today                                                                                           | New                                                                                               |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| welcome/vi.ts `welcome.rival.beat`       | Bạn hạ được đối thủ truyền kiếp! +{coins} xu                                                    | Bạn hạ được một kình địch! +{coins} xu                                                            |
| server/vi.ts `server.db.friendCode`      | Không ai có mã bạn bè đó                                                                        | Không ai có mã kết bạn đó                                                                         |
| server/vi.ts `server.db.ownCode`         | Đó là mã bạn bè của chính bạn                                                                   | Đó là mã kết bạn của chính bạn                                                                    |
| server/vi.ts `server.plaza.pond`         | Đi tới bờ ao trước nha.                                                                         | Đi tới hồ câu cá trước nha.                                                                       |
| server/vi.ts `server.plaza.bobaOn`       | Boba tăng lực của bạn vẫn còn hiệu lực.                                                         | Boba tăng tốc của bạn vẫn còn hiệu lực.                                                           |
| plaza/vi.ts `plaza.fish.title`           | Cần Thủ Đỉnh Cao                                                                                | Cần Thủ Bậc Thầy                                                                                  |
| match/vi.ts `match.hud.rushLine`         | RUSH · ĐANG CẦM {gems} · ĐÃ GỬI {mine} · ĐỐI THỦ {rival} / {target}                             | RUSH · ĐANG CẦM {gems} · ĐÃ CẤT {mine} · ĐỐI THỦ {rival} / {target}                               |
| hub/vi.ts `hub.gift.loading`             | Quà hằng ngày đang tải. Đợi xíu rồi thử lại nha.                                                | Quà mỗi ngày đang tải. Đợi xíu rồi thử lại nha.                                                   |
| raid/ui-vi.ts `raid.picks.title`         | Tướng hợp kèo                                                                                   | Tướng hợp trận này                                                                                |
| skills/vi.ts `skills.text.skyline-lance` | Sau một lúc gồng lâu, một ngọn thương hào quang phóng xuyên cả sân. Tường và mồi nhử chặn được. | Sau một lúc gồng lâu, một ngọn thương hào quang phóng xuyên cả sân. Tường và phân thân chặn được. |

### 53. UNNATURAL: goal lines that stop before the end

- **Screen:** Match goal, and private rooms
- **Wrong:** "Ai thắng 3 hiệp trước" makes a Vietnamese reader wait for "…thì sao?". The room line also drops "hiệp": wins three what?

| File and key                   | Today                                                   | New                                                          |
| ------------------------------ | ------------------------------------------------------- | ------------------------------------------------------------ |
| match/vi.ts `match.goal.duel`  | Ai thắng {n} hiệp trước                                 | Ai thắng {n} hiệp trước là thắng                             |
| match/vi.ts `match.goal.ffa`   | Ai trụ lại cuối cùng thắng hiệp · Ai đủ {n} trước thắng | Ai trụ lại cuối cùng thắng hiệp · Đủ {n} hiệp trước là thắng |
| hub/vi.ts `hub.room.firstTo.1` | ai thắng 1 trước                                        | ai thắng 1 hiệp trước                                        |
| hub/vi.ts `hub.room.firstTo.2` | ai thắng 2 trước                                        | ai thắng 2 hiệp trước                                        |
| hub/vi.ts `hub.room.firstTo.3` | ai thắng 3 trước                                        | ai thắng 3 hiệp trước                                        |
| hub/vi.ts `hub.room.firstTo.4` | ai thắng 4 trước                                        | ai thắng 4 hiệp trước                                        |
| hub/vi.ts `hub.room.firstTo`   | ai thắng {n} trước                                      | ai thắng {n} hiệp trước                                      |

### 54. UNNATURAL: reach: "với xa hơn 20%"

- **Screen:** Rites of eight fighters
- **Wrong:** "Với" is read as "with" before it is read as "reach", so each line is read twice.

| File and key                                         | Today                          | New                                    |
| ---------------------------------------------------- | ------------------------------ | -------------------------------------- |
| skills/vi.ts `skills.rite.auralynx-long-paw.text`    | Vuốt Vỡ Vụn với xa hơn 20%.    | Tầm với của Vuốt Vỡ Vụn xa hơn 20%.    |
| skills/vi.ts `skills.rite.lumoth-wide-wings.text`    | Mắt Cánh Lóe với xa hơn 20%.   | Tầm với của Mắt Cánh Lóe xa hơn 20%.   |
| skills/vi.ts `skills.rite.mystowl-far-sight.text`    | Tia Mắt Thứ Ba với xa hơn 20%. | Tầm với của Tia Mắt Thứ Ba xa hơn 20%. |
| skills/vi.ts `skills.rite.terradon-wide-quake.text`  | Dư Chấn với xa hơn 20%.        | Tầm với của Dư Chấn xa hơn 20%.        |
| skills/vi.ts `skills.rite.coilemur-long-lash.text`   | Roi Nam Châm với xa hơn 20%.   | Tầm với của Roi Nam Châm xa hơn 20%.   |
| skills/vi.ts `skills.rite.shadopus-long-arms.text`   | Quất Xúc Tu với xa hơn 20%.    | Tầm với của Quất Xúc Tu xa hơn 20%.    |
| skills/vi.ts `skills.rite.shadopus-leviathan.text`   | Kraken Tóm với xa hơn 25%.     | Tầm với của Kraken Tóm xa hơn 25%.     |
| skills/vi.ts `skills.rite.pangrove-long-tongue.text` | Lưỡi Móc với xa hơn 25%.       | Tầm với của Lưỡi Móc xa hơn 25%.       |

### 55. UNNATURAL: numbers with no unit

- **Screen:** Rites
- **Wrong:** Twenty other skill lines say it as in "gây 14 dame". These say "gây 11", "đánh địch di chuyển 8" (hits enemies move 8), "hồi cho đồng đội 7".

| File and key                                         | Today                                                                         | New                                                                                |
| ---------------------------------------------------- | ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| skills/vi.ts `skills.rite.voltkit-high-voltage.text` | Đường nối của Cột Thu Lôi gây 11 thay vì 8.                                   | Đường nối của Cột Thu Lôi gây 11 dame thay vì 8.                                   |
| skills/vi.ts `skills.rite.tidefin-whitewater.text`   | Lướt Sông hất văng địch nó xuyên qua (đẩy lùi cực mạnh) và gây 26 thay vì 20. | Lướt Sông hất văng địch nó xuyên qua (đẩy lùi cực mạnh) và gây 26 dame thay vì 20. |
| skills/vi.ts `skills.rite.auralynx-long-cage.text`   | Lồng Pha Lê đứng 4s thay vì 2,5s và gây 28 thay vì 20.                        | Lồng Pha Lê đứng 4s thay vì 2,5s và gây 28 dame thay vì 20.                        |
| skills/vi.ts `skills.rite.terradon-deep-fault.text`  | Dư Chấn đánh địch di chuyển 8 thay vì 6.                                      | Dư Chấn gây 8 dame thay vì 6 lên địch đang di chuyển.                              |
| skills/vi.ts `skills.rite.sunbara-hot-spring.text`   | Suối Ấm hồi cho đồng đội 7 mỗi nhịp thay vì 5.                                | Suối Ấm hồi cho đồng đội 7 máu mỗi nhịp thay vì 5.                                 |

### 56. UNNATURAL: roles, a bio and a rite put together word by word

- **Screen:** Fighter page and rites
- **Wrong:** "Tốc độ tầm xa" is "long-range speed", a stat, not a role. "Đào hầm bọc giáp" is "digs armoured tunnels". Lumoth's "biến thế ép thành một cuộc đua" can't be followed ("turns the pressing position into a race"). "Suỵt Sâu": a shush isn't deep.

| File and key                                 | Today                                                                                            | New                                                                                                   |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| skills/vi.ts `skills.role.voltkit`           | Tốc độ tầm xa                                                                                    | Tay bắn nhanh nhẹn                                                                                    |
| skills/vi.ts `skills.role.pangrove`          | Đào hầm bọc giáp                                                                                 | Thợ đào bọc giáp                                                                                      |
| skills/vi.ts `skills.bio.lumoth`             | Bé bướm đêm lông xù rắc bụi phát sáng. Tầm nào cũng ổn; Nhóm Lửa biến thế ép thành một cuộc đua. | Bé bướm đêm lông xù rắc bụi phát sáng. Tầm nào cũng ổn; bật Nhóm Lửa là trận nào cũng thành cuộc đua. |
| skills/vi.ts `skills.rite.mystowl-deep-hush` | Suỵt Sâu                                                                                         | Suỵt Vang                                                                                             |

### 57. UNNATURAL: help lines that follow the English word order

- **Screen:** Help and sign-in
- **Wrong:** "Hoà thì đá hiệp phụ" kicks a ball: "đá" is football's verb. "Toàn bộ ý tưởng đây nè" is "here's the whole idea" word by word. "CHƠI mở chế độ trên thanh phía trên nó" has to be read twice. The raid line's last sentence has no clear subject. "Vào làm khách" is "come in and be a (shy) visitor"; the game's word is the "vé khách".

| File and key                             | Today                                                                                                           | New                                                                                                                                            |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| welcome/vi.ts `welcome.help.time.text`   | Bên còn nhiều máu hơn thắng hiệp. Hoà thì đá hiệp phụ: ai cũng mất máu cho tới khi có người gục.                | Bên còn nhiều máu hơn thắng hiệp. Hoà thì vào hiệp phụ: ai cũng mất máu cho tới khi có người gục.                                              |
| welcome/vi.ts `welcome.help.basics.lead` | Đấu thời gian thực giữa các tướng nguyên tố. Toàn bộ ý tưởng đây nè.                                            | Đấu thời gian thực giữa các tướng nguyên tố. Luật chơi gọn lại là đây nè.                                                                      |
| welcome/vi.ts `welcome.help.play.text`   | CHƠI mở chế độ trên thanh phía trên nó. Đấu nhanh tìm người chơi khác, hoặc mời bạn đấu bot tập nếu chưa có ai. | Thanh phía trên nút CHƠI ghi chế độ nào thì bấm CHƠI là vào chế độ đó. Đấu nhanh tìm người chơi khác, hoặc mời bạn đấu bot tập nếu chưa có ai. |
| welcome/vi.ts `welcome.help.raids.text`  | … Boss dễ hơn cho người đi solo một lần tự hồi sinh. …                                                          | … Đi solo gặp boss dễ thì được tự hồi sinh một lần. …                                                                                          |
| welcome/vi.ts `welcome.auth.guest`       | Vào làm khách                                                                                                   | Chơi bằng vé khách                                                                                                                             |

### 58. UNNATURAL: short lines nobody would say

- **Screen:** Rooms, chat, settings, Plaza, profile
- **Wrong:** "Mở bát" (breaking in the bowl) is gambling and street slang for going first. "Đi chơi thôi" is "let's go out", not "just for company". "Trống ra", "chiến tiếp không có bạn", "đang để chỉ chat nhanh" and "đợi xíu giữa các biểu cảm" keep the English order. The chat tab "Gần đây" is "Recent" in every phone app; "Quanh đây" is only "nearby". "Dùng ảnh tôi" is stiff where the game says "mình".

| File and key                             | Today                                                                        | New                                                                  |
| ---------------------------------------- | ---------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| hub/vi.ts `hub.rooms.emptyLine`          | Làm người mở bát đi: tạo phòng là ai cũng vào được. Hoặc vào Đấu nhanh luôn. | Bạn mở phòng đầu tiên đi: ai cũng vào được. Hoặc vào Đấu nhanh luôn. |
| hub/vi.ts `hub.pick.pet.company`         | Đi chơi thôi                                                                 | Chỉ đi chơi cùng                                                     |
| hub/vi.ts `hub.room.kick.back`           | Trống ra, và họ không vào lại phòng này được                                 | Chỗ sẽ trống, và họ không vào lại phòng này được                     |
| settings/vi.ts `settings.leave.raidTeam` | Đồng đội sẽ chiến tiếp không có bạn                                          | Đồng đội sẽ đánh tiếp mà không có bạn                                |
| chat/vi.ts `chat.refusal.quick`          | Chat của bạn đang để chỉ chat nhanh.                                         | Bạn đang để chế độ chỉ chat nhanh.                                   |
| server/vi.ts `server.chat.quickOnly`     | Chat của bạn đang để chỉ chat nhanh.                                         | Bạn đang để chế độ chỉ chat nhanh.                                   |
| chat/vi.ts `chat.tab.place`              | Gần đây                                                                      | Quanh đây                                                            |
| server/vi.ts `server.plaza.emoteWait`    | Đợi xíu giữa các biểu cảm nha.                                               | Đợi xíu rồi hãy thả biểu cảm tiếp nha.                               |
| server/vi.ts `server.plaza.giftWait`     | Đợi xíu giữa các hộp quà nha.                                                | Đợi xíu rồi hãy tung hộp quà tiếp nha.                               |
| players/vi.ts `players.photo.use`        | Dùng ảnh tôi                                                                 | Dùng ảnh của mình                                                    |

### 59. UNNATURAL: "quẩy" and "full", street slang the owner asked to cut

- **Screen:** Pick room, guest pass, results, Shop
- **Wrong:** The owner wants clear and warm words first, little slang. "Lên full trang phục" about a heritage figure is the worst: Hồn Việt's own line already says it well ("trong trang phục đầy đủ").

| File and key                                        | Today                                                                                                                                                                 | New                                                                                                                                                                        |
| --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| hub/vi.ts `hub.pick.starting`                       | Đủ người rồi. Quẩy thôi!                                                                                                                                              | Đủ người rồi. Lên nào!                                                                                                                                                     |
| front/vi.ts `front.guest.ok.text`                   | Đấu, raid, bạn bè, Shop: quẩy hết ngay luôn.                                                                                                                          | Đấu, raid, bạn bè, Shop: chơi hết được ngay.                                                                                                                               |
| results/vi.ts `results.season.done`                 | Full bậc luôn rồi!                                                                                                                                                    | Đạt hết các bậc rồi!                                                                                                                                                       |
| shop/vi.ts `shop.collection.wa-no-kokoro.skinText`  | Một nhân vật di sản Nhật Bản lên full trang phục kèm đạo cụ kể chuyện, lồng đèn và đồ thêu phát sáng, màn đáp giữa vòng lồng đèn và pháo hoa hanabi ăn mừng           | Một nhân vật di sản Nhật Bản trong trang phục đầy đủ, kèm đạo cụ kể chuyện, lồng đèn và đồ thêu phát sáng, màn đáp giữa vòng lồng đèn và pháo hoa hanabi ăn mừng           |
| shop/vi.ts `shop.collection.hua-yun.skinText`       | Một nhân vật di sản Trung Hoa lên full trang phục kèm đạo cụ kể chuyện, nút thắt Trung Hoa hoặc lồng đèn phát sáng, màn đáp trên hoa văn cắt giấy và rồng lụa ăn mừng | Một nhân vật di sản Trung Hoa trong trang phục đầy đủ, kèm đạo cụ kể chuyện, nút thắt Trung Hoa hoặc lồng đèn phát sáng, màn đáp trên hoa văn cắt giấy và rồng lụa ăn mừng |
| shop/vi.ts `shop.collection.alma-mexicana.skinText` | Một nhân vật di sản Mexico lên full trang phục kèm đạo cụ kể chuyện, đồ thêu và papel picado phát sáng, màn đáp giữa hoa vạn thọ và papel picado ăn mừng              | Một nhân vật di sản Mexico trong trang phục đầy đủ, kèm đạo cụ kể chuyện, đồ thêu và papel picado phát sáng, màn đáp giữa hoa vạn thọ và papel picado ăn mừng              |

### 60. UNNATURAL: fish without the word "Cá"

- **Screen:** Plaza fishing, the catch and the fish log
- **Wrong:** Alone, the short names are other things: "Thần Tiên Hào Quang" a glowing fairy, "Neon Phát Sáng" a neon light, "Đèn Lồng Ánh Trăng" a lantern, "Xiêm Tâm Linh" a spiritual Siamese, "Tầm Ánh Sao" the range of starlight. Five of the 22 already have "Cá". Chạch and Lươn stand alone in Vietnamese and stay.

| File and key                                     | Today               | New                    |
| ------------------------------------------------ | ------------------- | ---------------------- |
| plaza/vi.ts `plaza.fish.name.tide-guppy`         | Bảy Màu Con Sóng    | Cá Bảy Màu Con Sóng    |
| plaza/vi.ts `plaza.fish.name.pebble-carp`        | Chép Sỏi            | Cá Chép Sỏi            |
| plaza/vi.ts `plaza.fish.name.reed-perch`         | Rô Lau Sậy          | Cá Rô Lau Sậy          |
| plaza/vi.ts `plaza.fish.name.sunscale-koi`       | Koi Vảy Nắng        | Cá Koi Vảy Nắng        |
| plaza/vi.ts `plaza.fish.name.gloom-catfish`      | Trê U Ám            | Cá Trê U Ám            |
| plaza/vi.ts `plaza.fish.name.bubble-puffer`      | Nóc Bong Bóng       | Cá Nóc Bong Bóng       |
| plaza/vi.ts `plaza.fish.name.rust-trout`         | Hồi Gỉ Sét          | Cá Hồi Gỉ Sét          |
| plaza/vi.ts `plaza.fish.name.thorn-puffer`       | Nóc Gai Góc         | Cá Nóc Gai Góc         |
| plaza/vi.ts `plaza.fish.name.glow-tetra`         | Neon Phát Sáng      | Cá Neon Phát Sáng      |
| plaza/vi.ts `plaza.fish.name.mindfin-betta`      | Xiêm Tâm Linh       | Cá Xiêm Tâm Linh       |
| plaza/vi.ts `plaza.fish.name.aura-angelfish`     | Thần Tiên Hào Quang | Cá Thần Tiên Hào Quang |
| plaza/vi.ts `plaza.fish.name.moon-lanternfish`   | Đèn Lồng Ánh Trăng  | Cá Đèn Lồng Ánh Trăng  |
| plaza/vi.ts `plaza.fish.name.tidal-ray`          | Đuối Thủy Triều     | Cá Đuối Thủy Triều     |
| plaza/vi.ts `plaza.fish.name.storm-ray`          | Đuối Bão Tố         | Cá Đuối Bão Tố         |
| plaza/vi.ts `plaza.fish.name.starlight-sturgeon` | Tầm Ánh Sao         | Cá Tầm Ánh Sao         |

### 61. UNNATURAL: taro boba is "Môn" (a school subject)

- **Screen:** Volt Boba's menu
- **Wrong:** On a menu it is always "khoai môn". Alone, "môn" is a subject or a sport.

| File and key                  | Today | New       |
| ----------------------------- | ----- | --------- |
| plaza/vi.ts `plaza.boba.taro` | Môn   | Khoai môn |

### 62. UNNATURAL: "thiệt" in seven quips

- **Screen:** Fighters' quips
- **Wrong:** docs/localization.md: write "thật"; only Wombolder may speak that way. None of these seven is Wombolder.

| File and key                             | Today                                       | New                                        |
| ---------------------------------------- | ------------------------------------------- | ------------------------------------------ |
| quips/vi.ts `quips.duskveil.pokeGhost`   | Ma đâu chọc được! …Ơ. Chọc được thiệt.      | Ma đâu chọc được! …Ơ. Chọc được thật.      |
| quips/vi.ts `quips.cindrake.crest`       | Mào Lửa Bùng! Tóc mình là lửa thiệt đó.     | Mào Lửa Bùng! Tóc mình là lửa thật đó.     |
| quips/vi.ts `quips.glacelle.seaAngel`    | Mình là thiên thần biển. Có thiệt đó nha.   | Mình là thiên thần biển. Có thật đó nha.   |
| quips/vi.ts `quips.mossloth.jumped`      | Nhảy hả? Liều ghê. Liều thiệt. Lần cuối.    | Nhảy hả? Liều ghê. Liều thật. Lần cuối.    |
| quips/vi.ts `quips.pangrove.leafMeAlone` | Lá lành đùm lá rách. Chọc nữa rách thiệt á! | Lá lành đùm lá rách. Chọc nữa rách thật á! |
| quips/vi.ts `quips.pyranda.hi`           | Ơ! C-chào bạn. Bạn chọn mình thiệt hả?      | Ơ! C-chào bạn. Bạn chọn mình thật hả?      |
| quips/vi.ts `quips.astrabun.fullMoon`    | Trăng Tròn! Nhìn lên. Thiệt đó, nhìn lên!   | Trăng Tròn! Nhìn lên. Thật đó, nhìn lên!   |

### 63. UNNATURAL: Terradon says "mình" in the Lobby and "cụ" in the story

- **Screen:** Terradon's quips
- **Wrong:** The one drift in how a character speaks. In the story the 200-year-old turtle is "cụ" to the young. In his quips he is "mình", like a teenager, even in "Mình hai trăm tuổi rồi".

| File and key                            | Today                                        | New                                        |
| --------------------------------------- | -------------------------------------------- | ------------------------------------------ |
| quips/vi.ts `quips.terradon.comeToMe`   | Lại đây. Mình không đi đâu. Không bao giờ.   | Lại đây. Cụ không đi đâu. Không bao giờ.   |
| quips/vi.ts `quips.terradon.didIJump`   | Mình nhảy rồi! …Thật không? Cảm giác vậy.    | Cụ nhảy rồi! …Thật không? Cảm giác vậy.    |
| quips/vi.ts `quips.terradon.twoHundred` | Mình hai trăm tuổi rồi. Nhờ ngủ trưa mà trẻ. | Cụ hai trăm tuổi rồi. Nhờ ngủ trưa mà trẻ. |
| quips/vi.ts `quips.terradon.rock`       | Đau? Không. Mình là đá. Đá không biết đau.   | Đau? Không. Cụ là đá. Đá không biết đau.   |
| quips/vi.ts `quips.terradon.shellHome`  | Mai là nhà mình. Lau chân trước nha.         | Mai là nhà cụ. Lau chân trước nha.         |
| quips/vi.ts `quips.terradon.awakeNow`   | Mình tỉnh rồi! Thắng lẹ rồi ngủ tiếp.        | Cụ tỉnh rồi! Thắng lẹ rồi ngủ tiếp.        |

### 64. UNNATURAL: two quips whose idiom misses

- **Screen:** Fighters' quips
- **Wrong:** "Mềm xèo" is said of a price: dirt cheap. "Đánh hơi thấy chữ W": W for win means nothing to most Vietnamese players, and you can't smell a letter.

| File and key                            | Today                                 | New                                              |
| --------------------------------------- | ------------------------------------- | ------------------------------------------------ |
| quips/vi.ts `quips.duskveil.softInside` | Bề ngoài rùng rợn. Bên trong mềm xèo. | Bề ngoài rùng rợn. Bên trong mềm như bông.       |
| quips/vi.ts `quips.common.feelWin`      | Mình đánh hơi thấy chữ W rồi. Bự lắm. | Mình đánh hơi thấy mùi chiến thắng rồi. Đậm lắm. |

### 65. UNNATURAL: zone won, said as an order

- **Screen:** Spire, end of a climb
- **Wrong:** "Chinh phục khu 3!" is what a banner says before you start: conquer zone 3! "Đã" makes it done. ("Qua tầng 5!" is fine.)

| File and key                      | Today                                     | New                                          |
| --------------------------------- | ----------------------------------------- | -------------------------------------------- |
| spire/vi.ts `spire.end.conquered` | Chinh phục khu {zone}!                    | Đã chinh phục khu {zone}!                    |
| spire/vi.ts `spire.end.summit`    | Chinh phục khu {zone} — Spire là của bạn! | Đã chinh phục khu {zone} — Spire là của bạn! |

### 66. UNNATURAL: raid titles and a banner in English word order

- **Screen:** Raid HUD, rewards, Lumiwick's Ascendant chapter
- **Wrong:** The adjective follows in Vietnamese, as the reward line does ("Cragmuff Hoàng Kim"). "Kẻ Vỡ Nắng" is "one who is broken sun". "Mơ Mộng Nước Rút" stacks two nouns the wrong way round. "Giữ người giữ lửa đứng yên chỗ" (keep the fire keepers standing) says "giữ" twice in two senses.

| File and key                                                   | Today                                                           | New                                                        |
| -------------------------------------------------------------- | --------------------------------------------------------------- | ---------------------------------------------------------- |
| raid/ui-vi.ts `raid.hud.gilded`                                | ✦ HOÀNG KIM {boss}                                              | ✦ {boss} HOÀNG KIM                                         |
| raid/data-vi.ts `raid.reward.sunshatter`                       | Kẻ Vỡ Nắng                                                      | Kẻ Đập Vỡ Nắng                                             |
| raid/data-vi.ts `raid.reward.daydream-dash`                    | Mơ Mộng Nước Rút                                                | Nước Rút Mơ Màng                                           |
| raid/data-vi.ts `raid.chapter.ascendant.emberwing.2.objective` | Giữ người giữ lửa đứng yên chỗ. Coi chừng cú bổ nhào đổi hướng. | Người giữ lửa cứ đứng yên. Coi chừng cú bổ nhào đổi hướng. |

### 67. UNNATURAL: "Keeper" skins that name an act, not a person

- **Screen:** Shop and Wardrobe
- **Wrong:** "Giữ Mỏ Neo", "Giữ Thời Gian" read as orders ("hold the anchor!"). Four others already say it right ("Người Giữ Đèn", "Người Giữ Mây").

| File and key                                       | Today                 | New                         |
| -------------------------------------------------- | --------------------- | --------------------------- |
| shop/vi.ts `shop.skin.mossloth-hero-squad`         | Giữ Thời Gian         | Người Giữ Thời Gian         |
| shop/vi.ts `shop.skin.mossloth-abyssal-expedition` | Giữ Rạn San Hô        | Người Giữ Rạn San Hô        |
| shop/vi.ts `shop.skin.wombolder-sky-pirates`       | Giữ Mỏ Neo            | Người Giữ Mỏ Neo            |
| shop/vi.ts `shop.skin.pangrove-sun-dynasty`        | Giữ Ốc Đảo            | Người Giữ Ốc Đảo            |
| shop/vi.ts `shop.skin.pangrove-wayfarer`           | Giữ Lối Rừng Dương Xỉ | Người Giữ Lối Rừng Dương Xỉ |
| shop/vi.ts `shop.skin.wombolder-neon-campus`       | Chăm Vườn CLB         | Thợ Vườn CLB                |

### 68. UNNATURAL: skins, pets and lines with a second meaning

- **Screen:** Shop and Wardrobe
- **Wrong:** "Cú lợn" is the barn owl's right name, but in Vietnam it is a death omen and slang for a snitch or ticket tout. "Sao chổi" is a person who brings bad luck; the pet's own text says "sao băng". "Ách" is the Southern form of the ace that three other skins write "Át", and alone means yoke. "Lông Đông" is two rhyming syllables before it is "winter plume". In the Goldmend line "chính bộ phận của mình" sounds like private parts.

| File and key                                   | Today                                                                                                                                                           | New                                                                                                                                                                |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| shop/vi.ts `shop.skin.mystowl-barn`            | Cú Lợn                                                                                                                                                          | Cú Mặt Tim                                                                                                                                                         |
| shop/vi.ts `shop.pet.pet-quillpup-cometking`   | Vua Sao Chổi                                                                                                                                                    | Vua Sao Băng                                                                                                                                                       |
| shop/vi.ts `shop.skin.halcyra-sky-pirates`     | Ách Chòi Canh                                                                                                                                                   | Át Chòi Canh                                                                                                                                                       |
| shop/vi.ts `shop.skin.pyranda-stars-stripes`   | Ách Ném Bóng                                                                                                                                                    | Át Ném Bóng                                                                                                                                                        |
| shop/vi.ts `shop.skin.halcyra-winter-plume`    | Lông Đông                                                                                                                                                       | Lông Vũ Mùa Đông                                                                                                                                                   |
| shop/vi.ts `shop.collection.goldmend.skinText` | Sứ trắng tráng men viền vàng, xinh hết nấc luôn: đồ riêng làm lại bằng sứ và vàng, chính bộ phận của mình hoá thiên thần ở Thức tỉnh II và vàng phát sáng ở III | Sứ trắng tráng men viền vàng, xinh hết nấc luôn: đồ riêng làm lại bằng sứ và vàng, những nét riêng của tướng hoá thiên thần ở Thức tỉnh II và vàng phát sáng ở III |

### 69. UNNATURAL: two Shop lines that lose their point

- **Screen:** Shop
- **Wrong:** "Trôi vào trong bong bóng rồi bụp": it drifts into a bubble, then pop, and then what? You float in inside it and pop out. The party pup is "invited or not"; today's line says nobody ever invites it, which is sad, not funny.

| File and key                                  | Today                            | New                                                |
| --------------------------------------------- | -------------------------------- | -------------------------------------------------- |
| shop/vi.ts `shop.look.bubble-entrance.text`   | Trôi vào trong bong bóng rồi bụp | Ngồi trong bong bóng bay vào sân, rồi bụp, nhảy ra |
| shop/vi.ts `shop.pet.pet-quillpup-party.text` | Diện đồ đi tiệc mà chẳng ai mời. | Lúc nào cũng diện đồ đi tiệc, có mời hay không.    |

## Part 3: the website

`apps/site/i18n/vi.json` on main: every line, Vietnamese first, then the
English. The fighters' data the page shows (`apps/site/vi/data/champions.json`)
is built from the game's own words and matches them today, so the game's
findings reach the page when it is built again.

**241 lines read, 8 findings kept** (3 wrong meaning, 5 unnatural), covering
20 lines.

Overall: the longer paragraphs read well and the names of courts, dens,
skins and Plaza places match the game. What is off is at the top of the page:
the title, the headline and one link.

- **Store and legal text:** nothing to report. The App Store button and the
  install steps read right. If the App Store listing in Vietnamese also says
  "sinh vật", the owner may want it to follow finding 73.
- **Dropped on the second pass:** "tụ tập chill" and "hơi bị xịn" (light
  slang, natural there), "Tuyệt" for Ult on the small key label, "Tích từ
  thanh Tuyệt chiêu", "quần nhau".

### 70. WRONG MEANING: "Plaza in the blink of an eye"

- **Screen:** Plaza section, label of the facts row
- **Wrong:** "Trong nháy mắt" is "in the blink of an eye". "At a glance" is a short overview.

| English key           | Today                | New              |
| --------------------- | -------------------- | ---------------- |
| The Plaza at a glance | Plaza trong nháy mắt | Sơ lược về Plaza |

### 71. WRONG MEANING: "Thần thoại Hàn" is Korean mythology

- **Screen:** Top of the page, link chips
- **Wrong:** A Vietnamese reader takes "Thần thoại Hàn…" as "Korean mythology" (Hàn = Korea) and then trips on "Vàng". On the skin cards the dot in "Thần thoại · Hàn Vàng" saves it; here nothing does.

| English key        | Today               | New                    |
| ------------------ | ------------------- | ---------------------- |
| Goldmend Mythicals | Thần thoại Hàn Vàng | Bộ Hàn Vàng Thần thoại |

### 72. WRONG MEANING: two skill effects that say something else

- **Screen:** Fighter cards, what a skill does
- **Wrong:** "Xích lại" alone is "scoot closer"; the quill leashes its target so it can't go far. "Kéo xuống đất" is "drags to the ground", as if the enemy were flying; Grounded means no dash and no jump, and the game calls it "Dính Đất".

| English key | Today         | New           |
| ----------- | ------------- | ------------- |
| Leashes     | Xích lại      | Xích mục tiêu |
| Grounds     | Kéo xuống đất | Dính Đất      |

### 73. UNNATURAL: the fighters are "sinh vật" (organisms)

- **Screen:** Page title, search result, link preview, top of the page
- **Wrong:** "Sinh vật" is the biology word: "18 sinh vật độc quyền" reads as 18 exclusive organisms. Everywhere else on the page, and in the game, they are "tướng". "Độc quyền" is a monopoly; the English says they are our own designs. Goes with finding 40 (the game's title screen, which says "pet"). The first four are what search engines and shared links show.

| English key                                                 | Today                                                                     | New                                                                   |
| ----------------------------------------------------------- | ------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| TussleTails: real-time creature battles in your browser     | TussleTails: đại chiến sinh vật thời gian thực ngay trên trình duyệt      | TussleTails: tướng nguyên tố đấu thời gian thực ngay trên trình duyệt |
| Real-time creature battles with your friends: 18 original … | … Đại chiến sinh vật thời gian thực cùng hội bạn: 18 sinh vật độc quyền … | … Đấu thời gian thực cùng hội bạn: 18 tướng nguyên tố độc đáo …       |
| TussleTails: real-time creature battles                     | TussleTails: đại chiến sinh vật thời gian thực                            | TussleTails: tướng nguyên tố đấu thời gian thực                       |
| 18 original creatures, 9 elements, live duels, team fights… | … 18 sinh vật độc quyền …                                                 | … 18 tướng nguyên tố độc đáo …                                        |
| 18 creatures, 9 elements and a lot of clutch plays. Dodge,… | … sinh vật …<br>… cả rổ pha xử lý cực cháy …                              | … tướng …<br>… cả rổ pha xử lý đẹp mắt …                              |

### 74. UNNATURAL: the headline is street slang

- **Screen:** Top of the page, the big heading
- **Wrong:** "Gánh team, out trình hội bạn": the biggest words on the site are half English slang ("gánh team", "out trình"), what the owner asked to cut. "Gánh team" (carry the team) isn't in the English either. Look at the new line's width in the heading.

| English key           | Today                         | New                   |
| --------------------- | ----------------------------- | --------------------- |
| Outplay your friends. | Gánh team, out trình hội bạn. | Thắng đẹp cả hội bạn. |

### 75. UNNATURAL: names the page shares with the game

- **Screen:** Skin cards, pets, raids
- **Wrong:** Follow findings 49, 51 and 68: the victory item "kết màn" (the page already says "Kết màn Rèm Trời"), the pet's power "năng lực", Comet King "Vua Sao Băng". If those are not taken, leave these.

| English key                                                 | Today                                                           | New                                                             |
| ----------------------------------------------------------- | --------------------------------------------------------------- | --------------------------------------------------------------- |
| Skins with their own entrance and victory, a pet sidekick … | … màn ra sân và màn chiến thắng riêng …                         | … màn ra sân và kết màn riêng …                                 |
| Comes with its own entrance and victory.                    | Kèm màn ra sân và màn chiến thắng riêng.                        | Kèm màn ra sân và kết màn riêng.                                |
| Victory for every fighter                                   | Màn chiến thắng cho mọi tướng                                   | Kết màn cho mọi tướng                                           |
| Powers work against bots, bosses and the Spire, and bots b… | … Sức mạnh thú cưng …                                           | … Năng lực thú cưng …                                           |
| A prickly pup that bites back for you. Power: Thorns.       | Một bé cún xù gai cắn trả giùm bạn. Sức mạnh: Gai nhọn.         | Một bé cún xù gai cắn trả giùm bạn. Năng lực: Gai nhọn.         |
| A tiny tortoise that takes the big blows on its shell. Pow… | Một bé rùa tí hon lấy mai đỡ những đòn nặng. Sức mạnh: Hộ thân. | Một bé rùa tí hon lấy mai đỡ những đòn nặng. Năng lực: Hộ thân. |
| Quillpup in Comet King, on the Shop's Pets stage            | Quillpup mặc Vua Sao Chổi, trên sân khấu Thú cưng của Shop      | Quillpup mặc Vua Sao Băng, trên sân khấu Thú cưng của Shop      |

### 76. UNNATURAL: "mầm non" is a kindergarten

- **Screen:** Pets, Sproutling
- **Wrong:** "Tinh linh mầm non" is "nursery-school sprite" before it is a seedling. The skill is "Mầm Cây" too.

| English key                                                 | Today                                                               | New                                                                 |
| ----------------------------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------- |
| A seedling sprite that hums you back to health. Power: Men… | Một tinh linh mầm non ngân nga hồi máu cho bạn. Sức mạnh: Hồi phục. | Một tinh linh mầm cây ngân nga hồi máu cho bạn. Năng lực: Hồi phục. |

### 77. UNNATURAL: two lines that keep the English shape

- **Screen:** Raids and dens
- **Wrong:** "1 bài cần giải" is a homework problem; the English is a trick to find. "Chọn căn phòng cho sảnh của bạn chill" (pick the room for your lobby to chill) has a lobby that chills, and has to be read twice.

| English key                                                 | Today                                                       | New                                             |
| ----------------------------------------------------------- | ----------------------------------------------------------- | ----------------------------------------------- |
| Every boss has 1 trick to crack. Start with Cragmuff: beat… | … Boss nào cũng có 1 bài cần giải …<br>… dáng chiến thắng … | … Boss nào cũng có 1 mẹo để hạ …<br>… kết màn … |
| Pick the room your Lobby chills in. 8 dens: 3 free, 3 that… | … Chọn căn phòng cho sảnh của bạn chill. …                  | … Chọn căn phòng làm sảnh cho riêng bạn. …      |
