# Vietnamese, second reader (blind)

Read as a native speaker and player: the Vietnamese first, without the
English; the English only afterwards, to check the meaning. The first
reader's list and `docs/story/read-through/` were not opened before this
list was pushed. Nothing in the game was changed.

Seriousness: **WRONG MEANING** (says something else, or breaks an owner
decision), **UNNATURAL** (read twice, nobody would say it, sounds
translated, or two names for one thing). Taste alone was dropped.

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
