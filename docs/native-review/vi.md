# Vietnamese, read as a native player (23 Dec)

Read first without the English, whole scenes in order, then compared with it.
"Wrong meaning": a player would understand something else. "Unnatural": the
meaning gets through, but the line is read twice or sounds translated. Taste
alone changed nothing. A line that is not in a table was read and left alone.

## The story

Read at these heads (23 Dec, 09:35 UTC): chapter 1 `b943da59`, 2 `dcc692fe`,
3 `4cda9d67`, 4 `b6e2736a`, 5 `a39801d6`, 6 `ea72a08e`, 7 `9cdc39a6`, and the
finale's words on `claude/story-languages`.

| Part                       | Lines read | Lines to change      |
| -------------------------- | ---------- | -------------------- |
| Chapter 1                  | 212        | 2                    |
| Chapter 2                  | 209        | 2                    |
| Chapter 3                  | 243        | 6                    |
| Chapter 4                  | 212        | 7                    |
| Chapter 5                  | 303        | 2                    |
| Chapter 6                  | 293        | 0                    |
| Chapter 7                  | 283        | 1                    |
| Shared goals, rules, cards | 108        | 11                   |
| Map, cards, notebook       | 84         | 2                    |
| Finale                     | 169        | 0 (one remark below) |
| **All**                    | **2,116**  | **33**               |

The changes are in `vi-story-patches/`, one patch a chapter, for the session
that owns it: `git apply docs/native-review/vi-story-patches/chapter-3.patch`.
Nobody's story branch was edited. The i18n and story word tests pass with
them on chapters 1–4. On chapters 5 and 7 the word tests that need every
chapter fail with or without the patch, because those branches do not hold
all the chapters; the i18n tests pass there.

#### Shared words and the map (`shared.patch`, fits chapters 2–7)

| Where                       | Today                                                  | What is wrong                                                                                                            | New line                                                  | How serious   |
| --------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------- | ------------- |
| `story.goal.teamUltimates`  | Thắng một hiệp mà cả đội đều trúng tuyệt chiêu         | “trúng tuyệt chiêu” reads as being hit by one: the goal says the opposite of what it asks                                | Thắng một hiệp mà cả đội đều tung trúng tuyệt chiêu       | wrong meaning |
| `story.goal.ultimate`       | Trúng tuyệt chiêu ×{n}                                 | same: “trúng” alone = get hit by ultimates                                                                               | Tung trúng tuyệt chiêu ×{n}                               | wrong meaning |
| `story.goal.firstTry`       | Vượt chiêu cuối của Thú Giữ Nốt ngay lần đầu           | “chiêu cuối” is how players say “ultimate”; the English is the Keeper's last test                                        | Vượt thử thách cuối của Thú Giữ Nốt ngay lần đầu          | wrong meaning |
| `story.goal.under`          | Thắng trong dưới {s} giây                              | “trong dưới” is not Vietnamese (word for word from “in under”)                                                           | Thắng trong vòng {s} giây                                 | unnatural     |
| `story.goal.lastWaveUnder`  | Dọn đợt cuối trong dưới {s} giây                       | same “trong dưới”                                                                                                        | Dọn đợt cuối trong vòng {s} giây                          | unnatural     |
| `story.goal.eachWaveUnder`  | Dọn mỗi đợt trong dưới {s} giây                        | same “trong dưới”                                                                                                        | Dọn mỗi đợt trong vòng {s} giây                           | unnatural     |
| `story.goal.roundAbove`     | Thắng một hiệp với trên {pct}% máu                     | “với trên 50% máu” is English grammar; its twin line below already says “khi còn dưới”                                   | Thắng một hiệp khi còn trên {pct}% máu                    | unnatural     |
| `story.goal.roundsOnCircle` | Thắng mọi hiệp bằng giữ vòng                           | “bằng giữ vòng”: “bằng” cannot take a verb                                                                               | Thắng mọi hiệp bằng cách giữ vòng                         | unnatural     |
| `story.goal.bankGems`       | Tự cất {n} ngọc trong một hiệp                         | the stage's rule says “Nhặt đá quý”, the goal says “ngọc”, and “ngọc” is the healing orbs' name in the goals right below | Tự cất {n} viên đá quý trong một hiệp                     | wrong meaning |
| `story.goal.bankGemsKept`   | Tự cất {n} ngọc trong một hiệp, không rớt viên nào     | same: gems called by the orbs' name                                                                                      | Tự cất {n} viên đá quý trong một hiệp, không rớt viên nào | wrong meaning |
| `story.rule.noUltimate`     | Màn này không tuyệt chiêu.                             | no verb: “không tuyệt chiêu”                                                                                             | Màn này không dùng tuyệt chiêu.                           | unnatural     |
| `storymap.locked.stage`     | Qua màn trước nó đã                                    | “màn trước nó” is translated from “before it”                                                                            | Qua màn trước đã                                          | unnatural     |
| `storymap.offline`          | Không tải được sao của bạn. Đang hiện bản đồ mới tinh. | “bản đồ mới tinh” = a brand-new map: sounds like new content, not “your stars are missing for now”                       | Không tải được sao của bạn. Bản đồ tạm thời chưa có sao.  | wrong meaning |

#### Chapter 1 (`chapter-1.patch`, with chapter 1's copy of the shared lines)

| Where                       | Today                                                                          | What is wrong                                                                                                        | New line                                                                         | How serious |
| --------------------------- | ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ----------- |
| `story.rule.noUltimate`     | Màn này không tuyệt chiêu. Suỵt, đừng đánh thức ngọn núi.                      | no verb: “không tuyệt chiêu”                                                                                         | Màn này không dùng tuyệt chiêu. Suỵt, đừng đánh thức ngọn núi.                   | unnatural   |
| `story.ch1.planA.theKeeper` | Bác Cragmuff là Thú Giữ Nốt ĐÔ. Mỗi sáng bác húc cột: núi đúng tông, làng dậy. | the list after the colon has no link to the headbutt: read twice to see that the headbutt is what tunes the mountain | Bác Cragmuff là Thú Giữ Nốt ĐÔ. Mỗi sáng bác húc cột là núi đúng tông, làng dậy. | unnatural   |

#### Chapter 2 (`chapter-2.patch`)

| Where                     | Today                                                                                | What is wrong                                                                                     | New line                                                                           | How serious |
| ------------------------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ----------- |
| `story.win.c2-t8`         | Dụ Tidelotl lên đảo cho mắc cạn. Rồi chọc vỡ bong bóng của bạn mình, và của nhà vua. | “bong bóng của bạn mình, và của nhà vua” reads as bubbles they own, not bubbles they are stuck in | Dụ Tidelotl lên đảo cho mắc cạn. Rồi chọc vỡ bong bóng để cứu đồng đội và nhà vua. | unnatural   |
| `story.ch2.marsh.leftTwo` | Giao lưu xong là có Echo ở lại. Trận này để lại hai đứa. Tidelotl đúng một nửa.      | “Tidelotl đúng một nửa” can read as “exactly half of Tidelotl”                                    | Giao lưu xong là Echo ở lại. Trận này để lại hai đứa. Tidelotl nói đúng một nửa.   | unnatural   |

#### Chapter 3 (`chapter-3.patch`)

| Where                             | Today                                                                     | What is wrong                                                                       | New line                                                                     | How serious   |
| --------------------------------- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | ------------- |
| `story.ch3.opening.wait`          | Bạn đi tìm người làm vườn đi. Mình ở lại đợi với chiếc thuyền.            | “đợi với chiếc thuyền” is word for word from “wait with the boat”                   | Bạn đi tìm người làm vườn đi. Mình ở lại trông thuyền, đợi bạn.              | unnatural     |
| `story.ch3.gardener.oneInTheMaze` | Bạn tìm người làm vườn hả? Trong mê cung có một người đó. Đi thôi!        | “có một người đó” trips: “đó” reads as “that person”                                | Bạn tìm người làm vườn hả? Trong mê cung có một người. Đi thôi!              | unnatural     |
| `story.ch3.yard.litWhatICould`    | Thắp được cây nào mình thắp rồi. Mà chúng cứ tắt hoài.                    | “cây” is not the word for a lantern, and the lanterns are never named in the line   | Đèn nào thắp được mình thắp hết rồi. Mà tụi nó cứ tắt hoài.                  | unnatural     |
| `story.ch3.wick.kettle`           | Mình lấy lửa từ bếp để thắp đèn được. Mà tụi Echo mê cửa sổ sáng đèn lắm. | “lấy lửa từ bếp để thắp đèn được”: the “được” comes too late, read twice            | Mình thắp đèn bằng lửa bếp được. Mà tụi Echo mê cửa sổ sáng đèn lắm.         | unnatural     |
| `story.ch3.teahouse.askThem`      | Tụi mình mời hai bạn đó đi nha. Nhẹ nhàng thôi, đừng dùng tuyệt chiêu.    | “mời hai bạn đó đi nha” reads as “let's invite them”, not “let's ask them to leave” | Tụi mình mời hai bạn đó ra ngoài nha. Nhẹ nhàng thôi, đừng dùng tuyệt chiêu. | wrong meaning |
| `story.why.c3-t5`                 | Hai đứa Echo ồn ào. Một quán trà yên tĩnh. Không tuyệt chiêu.             | “Không tuyệt chiêu” has no verb                                                     | Hai Echo ồn ào. Một quán trà yên tĩnh. Đừng dùng tuyệt chiêu.                | unnatural     |

#### Chapter 4 (`chapter-4.patch`)

| Where                            | Today                                                                       | What is wrong                                                                  | New line                                                                       | How serious |
| -------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ | ----------- |
| `story.ch4.roof.title`           | Rỉ Ra Rồi                                                                   | “rỉ ra” is for pipes and wounds: an unlucky title for a dream                  | Tràn Ra Rồi                                                                    | unnatural   |
| `story.ch4.roof.itLeaked`        | …Giấc mơ của Zest rỉ ra đó. Trong đó ai cũng có sẵn tuyệt chiêu.            | same “rỉ ra”                                                                   | …Giấc mơ của Zest tràn ra ngoài đó. Trong đó ai cũng có sẵn tuyệt chiêu.       | unnatural   |
| `story.ch4.roof.onTheBridge`     | Mà nó nằm chắn ngay trên cầu. Nên mình phải đi xuyên qua.                   | “mình” alone reads as “I have to go through”; it is all of them                | Mà nó nằm chắn ngay trên cầu. Nên tụi mình phải đi xuyên qua.                  | unnatural   |
| `story.ch4.edge.echoesToo`       | Mà tụi Echo còn đang đuổi theo nữa. Mấy bản sao trận giao lưu cũ để lại đó. | a missing “do”: “bản sao trận giao lưu cũ” reads as “copies of the old tussle” | Mà tụi Echo còn đang đuổi theo nữa. Mấy bản sao do trận giao lưu cũ để lại đó. | unnatural   |
| `story.ch4.edge.allFive`         | Đủ năm cái! Cái này của mình. Mơ thấy mình dậy đúng giờ.                    | “năm cái… cái này”: nothing in the bubble says it is dreams being counted      | Đủ năm giấc mơ! Giấc này của mình. Mơ thấy mình dậy đúng giờ.                  | unnatural   |
| `story.ch4.morning.firstInWeeks` | Suốt mấy tuần, đây là món đầu tiên Snoozaku ăn mà không phải ác mộng.       | “Suốt mấy tuần, đây là món đầu tiên” is English word order (“in weeks”)        | Mấy tuần rồi, đây là món đầu tiên Snoozaku ăn mà không phải ác mộng.           | unnatural   |
| `story.ch4.evening.hearNothing`  | Thì một ngày, bạn giao lưu với ai đó mà không nghe được nốt nào hết.        | “Thì một ngày,” is “then one day” word for word and stops short                | Thì tới một ngày, bạn giao lưu với ai đó mà không nghe được nốt nào hết.       | unnatural   |

#### Chapter 5 (`chapter-5.patch`)

| Where                           | Today                                                                                | What is wrong                                                                                                                      | New line                                                                         | How serious   |
| ------------------------------- | ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ------------- |
| `story.ch5.shade.polishedDaily` | Mỏ pha lê, ngày nào cũng đánh bóng. Bạn biết ai dạy mình không?                      | “Mỏ pha lê” first means a crystal mine; nothing in the line says it is a beak. The Lobby line quips.halcyra.beak has the same trap | Cái mỏ pha lê này ngày nào mình cũng đánh bóng. Bạn biết ai dạy mình không?      | wrong meaning |
| `story.win.c5-t8`               | Dẫn nắng giếng trời tới tim Prismell để phá khiên. Rồi giữ ánh sáng trên ô kính lớn. | “nắng giếng trời” is squeezed; the raid and the goals say “chuyền tia nắng”                                                        | Chuyền tia nắng tới tim Prismell để phá khiên. Rồi giữ ánh sáng trên ô kính lớn. | unnatural     |

#### Chapter 7 (`chapter-7.patch`)

| Where                       | Today                                                                      | What is wrong                                                    | New line                                                                   | How serious |
| --------------------------- | -------------------------------------------------------------------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------- | ----------- |
| `story.ch7.listen.lastWord` | Mà có đủ bảy nốt đi nữa, Tiếng Ngân vẫn như một câu nói bị thiếu chữ cuối. | “Mà có đủ… đi nữa” lacks “dù”: the sentence starts as a question | Mà dù đủ bảy nốt đi nữa, Tiếng Ngân vẫn như một câu nói bị thiếu chữ cuối. | unnatural   |

#### Left alone on purpose

- **"Bảy nốt nhạc, mà có tới chín nguyên tố"** (chapter 7) next to the goal's
  "{n} hệ khác nhau": both are what players say, and the joke works.
- **"Giữ nó luôn trên {pct}% máu"** (Fawnfare): "bé" would give the finale's
  reveal away (docs/story/read-through/voices.md).
- **"Nhóc biết không"** (chapter 6): it looked wrong on the first reading, but
  Lumiwick is whispering to Pyranda.
- **"Song đấu / Đấu đội"** on the map cards, "Solo / Đồng đội" in the game:
  taste, each is clear where it stands.
- **Finale, `one-each`**: "Chỉ cho bé đi." reads for a moment as "only let the
  baby go"; "Chỉ đường cho bé đi." is clearer. For the finale's owner.
