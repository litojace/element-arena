# The whole story, read cold

Read on 23 Dec 2026 as a player who knows nothing: chapters 1 to 7 and the
finale in order, every caption, bubble and reply, with the map's cards, in
English and Vietnamese. Chapters 5 to 7 were also looked at page by page in
English, and the finale in Vietnamese. The story holds together from the first
page to the last. What is left is below. Page numbers count every page of the
chapter, replies included. Every proposed line is at most 80 characters.

## Where it stands: all five are in (15:55 UTC, 23 Dec)

| What                                       | State                                                                                                                                                                              |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Finale p26 with Reduce motion              | In (02475ff8b). Read again in English and Vietnamese: both speakers are there.                                                                                                     |
| Ch6 p93, who goes north                    | In (e54cf247e), all three languages. Read again in English and Vietnamese: right.                                                                                                  |
| Ch5 p5 and p14                             | In (8852c6344), all languages. Read again in English and Vietnamese: right.                                                                                                        |
| "Coming soon" on the last page of ch1, ch7 | In (chapter 1 at fb0f5ef0a, chapter 7 at 6f3198375). Read in English and Vietnamese at 667x375, the next part open and not: "Next: …" when it is open, "… · Coming soon" when not. |

## Must fix

| Where                                                    | What a reader thinks                                                                                                                                                                                        | Suggested fix                                                                                                                                                                                                                                                                                                                                                                           |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Finale p26, `c8.seed/day-we-met`, with Reduce motion     | Two bubbles speak in an empty hall. Terradon and Mossloth of long ago are gone from the start, because a picture that goes is hidden at once with Reduce motion.                                            | [finale-reduce-motion.patch](finale-reduce-motion.patch), cut on 8e04beeb7. It also applies on top of the shadow patch. It brings a test that reads every chapter for a bubble with nobody there: it names these two lines without the fix and passes with it.                                                                                                                          |
| Ch6 p93, `story.ch6.festival.goOnAhead`, three languages | Vietnamese sends Pyranda north with you, and Spanish and Chinese send "you all". In chapter 7 you arrive alone, and Pyranda only comes at dawn with Cindrake (p84). English, Japanese and Korean are right. | vi: Phía bắc có chuyện rồi! Bạn đi trước đi. Tụi mình theo sau!<br>es: ¡Hay problemas al norte! Adelántate. ¡Nosotros te alcanzamos!<br>zh-Hans: 北边出事了！你先走。我们随后就到！                                                                                                                                                                                                     |
| Last page of ch1 and of ch7                              | "Chapter 2 · Tide's Out · Coming soon", even when chapter 2 is already open on the map. The line is fixed text. Chapters 2 to 6 use the shared last page, which says "Next: …" when the player can open it. | Ch1: `nextChapterPage(2, …)` with the panel's own `element`, `cues` and `props`, and `story.ch1.oneNight.next` goes.<br>Ch7: the same idea, but the shared page can't name the finale yet: region 8 has no number to show and its title falls back to "???". `nextChapterCaption` needs a finale line first: "Next: the finale · The Eighth Note", and today's line when it isn't open. |

## Worth fixing

| Where                                             | What a reader thinks                                                                                                                                                     | Suggested fix                                                                                                                                                                                                                                                                                                                                        |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ch5 p5, `story.ch5.opening.sunglasses`, en and ko | "Sunglasses. At midnight. Somebody here saw something." Why would sunglasses mean that? The step in between, that it is bright enough to see, is only in the other four. | en: Sunglasses. At midnight. With this much light, somebody saw something.<br>ko: 한밤중에 선글라스라니. 이렇게 밝으면 누군가는 뭔가 봤을 거예요.                                                                                                                                                                                                    |
| Ch5 p14, `story.ch5.dojo.wontTurnDown`            | "Nobody's slept in weeks" for the third time (ch4 p64, ch5 p5), just before the joke about the palms.                                                                    | en: It won't turn down. Even the moon gave up.<br>vi: Ánh sáng kia không chịu giảm. Đến cả trăng cũng bỏ cuộc rồi.<br>es: Esa luz no quiere bajar. Hasta la luna se rindió.<br>zh-Hans: 那道光就是不肯变暗。月亮都放弃了。<br>ja: あの光、暗くなってくれないの。お月さまもあきらめちゃった。<br>ko: 저 빛은 도무지 안 어두워져요. 달님도 포기했어요. |

The words in [words.md](words.md) still stand where a chapter hasn't taken them.

## Checked, and fine

- **Who is where.** Every companion who stays behind says so, and everyone at
  the Ring at the end of chapter 7 has a reason to be there.
- **Echoes explained once in each chapter** (ch4 p23, ch5 p17, ch6 p16, ch7
  p19). It is a repeat, but a short one, and it serves a player
  who comes back after a break.
- **"That's how you hear someone's note"** and **"don't let them snuff it"** come
  back on purpose, and the finale needs both.
- **Ch5 p43.** The bubble has nobody under it for a moment: Halcyra is still
  falling onto the bench. It lands before it speaks.
- **Ch6 p90.** Lumiwick whispers about Cindrake with Cindrake in the picture. It
  stands well behind, boxing its own shadow, so the whisper works.
- **"Chapter 6 · Candlewax Peaks" at the end of chapter 5.** It becomes "Come
  Down" once chapter 6's words are in the same build.
- **Reduce motion, all eight parts.** Read by a script for pages that lose
  something. Only the finale's p26 loses a speaker. The finale's
  `c8.reveal/everybody` loses its giant dark shapes and still reads.

## How it was read

- Heads: ch1 33164b8f8, ch2 fbc9c826e, ch3 9cd6809c7,
  ch4 28773d1bb, ch5 1624d0666, ch6 a39c73ee9, ch7 323ec35cd, finale 8e04beeb7.
  Chapters 3, 5 and 6 have moved since. The lines quoted above from chapters 5
  and 6 are the same on ac52c575a and a8c7bade6.
- The patch, on 8e04beeb7 with the shadow patch: typecheck clean, `story-com*`
  unit tests pass (123), and p26 looked at with motion on and off, before and
  after a tap. The full visual suite was not run.
- The Spanish, Chinese, Japanese and Korean lines are proposals: the languages
  session should read them once.
