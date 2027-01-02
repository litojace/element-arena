# The game in six languages

The owner asked (3 Dec 2026) for the game in **Vietnamese, Spanish,
Simplified Chinese, Japanese and Korean**, besides English: each written the
way its own players talk, **warm, funny and clear, never rude**.

This page is the plan, the rules for the code, and the voice of each
language. Code: `apps/client/src/i18n/` (`index.ts`, and one folder per
area of the game in `areas/`: `en.ts` and a file for each other language).

## Where it stands

| Part                                                                                                                          | State      |
| ----------------------------------------------------------------------------------------------------------------------------- | ---------- |
| Languages, `t()`, the choice kept, `<html lang>`, CJK fonts                                                                   | done       |
| Settings (all four tabs, Skills, Language list)                                                                               | translated |
| Title screen, sign-in, guest pass, How to play, Controls, tour, Getting started                                               | translated |
| The email-link page (`auth/landing.ts`) and the "Check your email" popup (`auth/email-sent.ts`)                               | translated |
| Connecting and loading screens (the server waking up, the startup steps)                                                      | translated |
| Lobby, top bar, mode menu, Play drawer, rooms, Rooms list, Quick Match, party                                                 | translated |
| Lobby fighter lines (quips), unlocks by level, Solo test's panel                                                              | translated |
| Results, rewards, level-up, daily gift, match recap, training                                                                 | translated |
| Roster, Shop, Wardrobe, skills window chrome, elements and rarities                                                           | translated |
| Missions, Journey, pets, player card, friends, ranks, match history                                                           | translated |
| Ranks: My ranks and the other rankings (`i18n/areas/rankings/`)                                                               | translated |
| Shop items: skins, Looks, sets, pet skins, rewards, titles (not raid ones)                                                    | translated |
| Battle HUD words cast in the fight (floating combat words)                                                                    | translated |
| Plaza (signs, LED wall, Plaza today, map, fishing, album), chat, quick chat                                                   | translated |
| Raids: Raid Hall, briefing, fight callouts and HUD, rites, results, raid data                                                 | translated |
| Fighter and skill names and descriptions (packages/shared)                                                                    | translated |
| Server messages (errors, toasts the server words)                                                                             | translated |
| Updates, full screen help, invitations, sharing, Credits (`misc`)                                                             | translated |
| Spire (climb, floors, blessings, briefings, battle HUD line, results)                                                         | translated |
| Spire: the weekly challenge (`weekly.*`)                                                                                      | translated |
| PLAY's mode screen, the PvP pick room, Roulette (`hub.modes.*`, `hub.pick.*`)                                                 | translated |
| Story mode (behind its flag): chapters 1 and 5 (`story.*`), the map and Notebook (`storymap.*`), stickers (`storystickers.*`) | translated |
| How the game tells of its story mode: its cards, premiere and signs (`storyintro.*`)                                          | translated |
| Story mode: the Keepers' notes (`storynotes.*`)                                                                               | translated |
| Story mode: what a champion says in the Lobby to its friend (`storyquips.*`)                                                  | translated |
| The age gate's statements, account deletion messages                                                                          | English    |
| Privacy policy, terms, store listings                                                                                         | English    |

The last two rows are legal wording and store listings. **They stay in
English in every language** (owner, 4 Dec 2026: "cứ để tiếng anh phần pháp
lý cho chuẩn", keep the legal parts in English so they stay exact). Don't
translate them; the buttons around them (Continue, Back) are translated.

## Rollout: on for everyone

Every player has the languages since 4 Dec 2026 (owner: "ko cần chờ bản xứ
bật lên đi", don't wait for native review, turn it on). As big mobile games
do it, nobody is stopped by a language screen before playing. That still
holds with the language field of 2.0 (owner, 1 Jan 2027: "nên cho người chơi
tự quyền chọn ngôn ngữ khi vừa tải game về", let players choose the language
as soon as they have the game): the field is already filled in from the
phone, so whoever is happy with it presses nothing and sees no extra screen.

- A first visit follows the phone's language (`deviceLocale()`: `vi-VN` →
  Vietnamese, `zh-CN` → Simplified, Traditional Chinese → the next language
  on the phone's list, else English). That isn't kept, so a phone whose
  language changes is followed again.
- **The language field** (`language/field.ts`) is always in sight under MENU
  on the title and sign-in screens: a globe, the name of the language in use
  in its own words, an arrow. It is found without reading the language on
  screen, which is how a player whose phone speaks a language the game
  doesn't have (they get English) learns there are others. It opens the
  same list as **Settings → Display → Language** (`showLanguages`), so MENU
  itself has no Language any more.
- **It is a wooden sign on two ropes** (owner, 1 Jan 2027, of four looks,
  after a black box: "ô ngôn ngữ có box đen thì nhìn ko đẹp mắt lắm"), and
  the list it opens is a board of the same wood
  (`themes/poster/language-sign.css`; the wood is drawn by
  `node scripts/language-picker/draw-sign.mjs`). The ropes go round a spar
  that comes in from the screen's edge: the balloon behind it leaves the
  screen before the right rope could reach it, and upright there is none to
  reach. Settings' own list keeps Poster's panel.
- A pick is kept on the device (`ea-locale`) and loads the game again in it
  ("Changing language", below).
- `?lang=vi` (or `es`, `zh-Hans`, `ja`, `ko`, `en`) in the address picks one
  and keeps it, for reviewing a language on any device.

Every screen players see is translated. New words go through `t()` in all
six languages in the same change, as the rules below say.

## Rules for the code

- **Words go through `t()`** on a translated screen:
  `t("settings.motion.note")`. Lines live by area of the game, one folder
  each in `apps/client/src/i18n/areas/` (settings, lobby, hub…): `en.ts`,
  the source, registered in `AREAS` (`i18n/lines.ts`), and `vi.ts`,
  `es.ts`, `zh-Hans.ts`, `ja.ts`, `ko.ts` with the same keys in the same
  order, gathered per language in `i18n/locales/`. A new line goes in all
  six languages in the same change: TypeScript fails on a missing or extra
  one, and `tests/unit/i18n.test.ts` on `{params}` that differ from English
  or a key in two areas. A new area is a new folder, added to `AREAS` and
  to each file in `locales/`.
- **Only English is in the startup script.** Each other language is its
  own script (`i18n/locales/`), loaded by `boot.ts` before the game's
  scripts run, so `t()` stays synchronous and screens may word their lines
  as they load. `scripts/verify-pwa.mjs` fails a build whose startup
  scripts hold another language or outgrow their budget. Tests read every
  language from `i18n/all.ts`; the game's code never imports it.
- **Keys** name the screen, then the thing: `settings.logout.guestNote`.
- **`{name}`** is filled by `t(key, { name })`. Escape a param that came
  from a player (`escape(account.displayName)`); the lines themselves are
  plain text with no `<`, `>`, `"` or `&entity;` (the unit test), safe in
  HTML as they are. Markup goes around a line, never in it: Graphics' note
  takes its bold word as a param.
- **Never build a sentence from pieces** (`"Skill " + n + " · " + s + "s"`):
  word order differs. One line with params: `"Skill {n} · {seconds}s cooldown"`.
- **Names stay names**: fighters, bosses, Element Arena, Instagram's handle,
  app icon names. Game words follow the glossary below.
- **Changing language** (`language/change.ts`; only in the hub and at the
  front door, never in a match) fetches the language first, then keeps the
  choice and loads the game again, so every screen, the Lobby behind
  Settings included, comes back in the new language. Words can't change in
  place: some 275 lines are read once, as their scripts load. The player
  comes back to the screen they picked on, with the sign-in form's name,
  email and nickname as typed (`auth/form-kept.ts`); passwords are never
  written down, so they are typed again. Offline, nothing changes and a
  toast says so. A `?lang=` leaves the address, or it would win over the
  pick.
- **Line breaks**: Japanese breaks between phrases (`word-break:
auto-phrase`), Korean at spaces (`keep-all`), as their readers expect
  (`themes/poster/fonts.css`).
- **Fonts**: Archivo carries Latin and Vietnamese text. Headings are Anton,
  except in Vietnamese: there they are Oswald Bold at 95% (owner, 4 Dec
  2026: marks "không thấy hoặc khó nhận biết", unseen or hard to tell
  apart), because Anton's two-mark capitals (Ấ, Ổ, Ữ) were too small to
  read at 11–15 px. Chinese, Japanese and Korean use the phone's own fonts
  (`themes/poster/fonts.css`), chosen by `lang`, with a heavy cut under
  headings so a CJK title is as bold as an Anton one. Nothing is downloaded
  for them. Every other letter, in every language, is in Poster's own
  fonts: the language specs check it on each screen (`expectMarksWhole`
  runs `tests/visual/font-fallback.ts`; docs/ui-themes.md, "Fonts: no
  fallback").
- **Vietnamese marks need room above the line.** A capital with two marks
  reaches about 1.2 em over its baseline, so a one-line box that cuts its
  overflow (for its "…") at a line-height near 1 cuts them off ("CHẶNG KẾ
  TIẾP" read "CHẠNG KE TIEP"). Give such a box room above its words and take
  it back from its margin (`padding-top: 0.35em; margin-top: -0.35em`, in
  `themes/poster/vietnamese.css` under `:lang(vi)`). The language specs run
  `expectMarksWhole` (`tests/visual/marks-cut.ts`) on each Vietnamese
  screen: it finds a cut mark by its pixels, which `scrollHeight` never
  sees. A 10 px line can lose a whole acute as one pixel (the Lobby's
  "ĐANG CHỌN CHẾ ĐỘ" read "CHÊ"), so a solid pixel counts double, and the
  rest of the letter under the cut is not taken for a neighbour. It only
  sees the states a spec opens: call it in each one that has its own words.
  A player's name can be Vietnamese in any language, so its box has the room
  without `:lang(vi)` (`tests/visual/vietnamese-names.spec.ts`). Ink on the edge of a neighbour's letters doesn't count: CI's
  Chromium can draw a heading's letter one pixel aside while the box under
  it is lifted. A box behind something solid (the Lobby's open seat under
  an open comic or panel) is not judged: its words don't show, and what
  moves over it is not its ink (`tests/visual/marks-cut.spec.ts` checks the
  check).
- **Room**: Spanish and Vietnamese run about a third longer than English,
  Japanese katakana words long too. Settings' buttons are one width (9.25em):
  a label must fit it. Look at every language at 667×375 before merging
  (`tests/visual/settings-languages.spec.ts` checks Settings: no word cut,
  no scroll, every control one size).

## The voice

One idea for all six: **a friend who plays the game with you**. Warm,
funny, and always clear: a 12-year-old laughs, and a 40-year-old doesn't
wince. The owner asked for exactly that (31 Dec 2026: "vẫn tếu lâm nhưng đừng
cục súc và genZ quá", still funny, but not gruff and not too Gen Z). The joke
comes from the character and the moment, never from the slang.
Older lines that break these rules change when their screen is worked on.

**English too** (owner, 4 Dec 2026). English speaks in the same voice, and
every new line in the game is written that way from the start. The other
languages translate the meaning, not the words: a joke that works in English
may become a different joke in Korean.

- **Buttons and labels are plain and short**: Open, Log out, Leave match.
  Slang there makes a player stop and think. The fun goes in the small
  lines under them, in toasts, empty states, rewards and celebrations.
- **Warnings stay serious**: what a forfeit costs, losing guest progress,
  a raid ending for the team. Clear first, cute never at their expense.
- **No swear words, no insults, no crude jokes**, not even mild ones, in
  any language: players include teenagers (the age gate). The unit test
  holds a list per language; it is a floor, not the rule.
- **Light on slang**: a word most people of the language know, one in a line
  at most, and most lines need none. Never a meme, a chat abbreviation, a
  stretched letter ("sooo") or a row of exclamation marks: they date the game
  and make it sound childish.
- **Never gruff**: no clipped orders, no bossing the player about, no rough
  words between friends. A line that sounds short-tempered when you read it
  aloud is written again.
- **Native first**: write what a player of that language would write, not
  English word for word. A translation that reads like a translation is
  wrong even when every word is right.

### English (en)

American English, never British (owner, 27 Dec): color, gray, center,
canceled, "on the weekend"; soccer, vacation and cookie, not football, holiday
and biscuit; a spoken line has an American voice.
`tests/unit/american-english.test.ts` fails on British spelling. Talk to the
player as **you**, with contractions (you're, let's, don't). A friend on voice chat: glad when they win, kind when
they lose, never smug.

- **Buttons and labels stay plain**: Play, Open, Log out, Leave match, in
  the case the screen already uses. A player should never stop to decode a
  button.
- **The fun lives around them**: notes, toasts, empty states, rewards,
  level-ups, loading lines, item and fighter flavour: "No XP this time ·
  play 20 real seconds and it counts.", "Rank up! A whole new tier.",
  "Nobody online yet. Invite your crew!"
- **Words every player knows are fine**: GG, let's go, cozy, speedrun. One at
  most in a line; most lines need none. The warmth comes from how a line is
  said. "Somebody should write a song." is funnier than "Legend behavior."
- **Never**: words that belong to one year (lowkey, main character, glow-up,
  W, vibe, "behavior" as praise), chat abbreviations (fr, ngl, tbh, rn, w/),
  memes (rizz, skibidi, gyatt, "it's giving", "who dis"),
  anything that mocks the player ("skill issue", "L + ratio", "cope"),
  swear words or their stand-ins (wtf, af), and emoji in lines (the icons
  do that).
- **Errors say what happened and what to do**, kindly: "Couldn't save your
  XP. Check your connection and try again?" An "Oops!" alone tells nobody
  anything.
- **Warnings stay serious and exact**: what a forfeit costs, losing guest
  progress, deleting a friend, a raid ending for the team. A soft word is
  fine; a joke is not.
- **Skills, items and rules: what it does comes first**, with every number
  and in the same order; a short flavour clause may follow. Names are names
  (fighters, bosses, skills, skins, sets, places): the voice never renames
  them.
- **Exclamation marks** for celebrations and greetings, not everyday
  labels. Title Case stays where a screen uses it (tabs, headings).
- **Length**: a line that grows past its Spanish or Vietnamese line may not
  fit its box; look at the screen at 667×375.
- **Legal wording does not change voice**: age gate statements, account
  deletion, privacy, terms and store listings stay as exact as they are.

What English lines must stay word for word (owner, 4 Dec 2026):

- **Server replies** (`areas/server/en.ts`): each line is the exact
  sentence the server sends, and `server-text.ts` finds its translation by
  that English sentence. Change one and the other five languages show the
  server's English again (and a server deployed apart from the client
  mismatches); `tests/unit/i18n-server.test.ts` fails. To make a server
  reply friendlier, give the client a display line of its own, keyed apart
  from the server's sentence; never edit the line in place.
- **A request that fails** (`net/api-problem.ts`): the player reads a line
  in their language that says what to do; the raw reason goes to the
  console, without a player's id. A screen that loads something passes its
  own line to `problemLine(error, "loading the Shop", t("…"))` and never
  shows `error.message` of a raw error. Notes for whoever runs the server
  (its database, its setup) never reach a player
  (`tests/unit/api-problem.test.ts`).
- **A refused login step** (`auth/auth-problem.ts`): the login service's
  error codes each have a line (`welcome.auth.problem.*`), two rows at most
  on a 667×375 phone; a code without one reads the general line. A line
  never says more than the service did: a wrong password and an unknown
  address read the same (`tests/unit/auth-problem.test.ts`,
  `tests/visual/login-errors.spec.ts`).
- **Lines that mirror `packages/shared`** (skills, combos, passives, rites,
  roles, bios, skins, sets, collections, raid and Spire data): change the
  data and the line together, word for word, every number as it was
  (`tests/unit/i18n-skills.test.ts`, `i18n-shop`, `i18n-raid`,
  `i18n-spire`). Names never change: code finds a skill by its English
  name (`shownSkillName`), and the website's skill icons are keyed by it.
  The website reads these descriptions too: regenerate it in the same
  change (`npx tsx apps/site/tools/gen-data.ts`, `tests/unit/site.test.ts`).
- **Tests quote English**: hundreds of spec files quote a line. Rewrite
  one area at a time, in its own pull request, with that area's tests
  fixed in it; and when a screen's words change what the README says or
  shows, update the README and retake its pictures in `docs/readme/` (look
  at them at 667×375 so no button's words spill).

### Tiếng Việt (vi)

Xưng "bạn", nói về đội ngũ là "tụi mình". Văn nói tự nhiên, như một cuốn
truyện tranh dịch hay: rõ ràng, ấm áp trước, vui sau. Cái vui đến từ tình
huống và tính cách nhân vật, không đến từ từ lóng ("xài từ ngữ genZ dân giã
nhiều quá cũng ko tốt", owner, 22 Dec; "vẫn tếu lâm nhưng đừng cục súc và genZ
quá", 31 Dec).

- Viết _không, gì vậy, thật_, đừng viết _hổng, hông, dị, thiệt_; chỉ Wombolder
  xưng _tui_.
- Không dùng _vãi, xỉu, đỉnh, xịn xò, chill, flex, bruh, check, spoil, hế lô_.
- Tối đa một tiếng đệm (_nha, nè, đó, mà, hả_) trong một câu, và nhiều câu
  không cần.
- Không cộc lốc, không ra lệnh trống không, không _mày/tao_. "Đừng vào một
  mình." nghe hiền hơn "Cấm vào một mình."
- Viết từ ý, không dịch từng chữ: đọc to lên, nếu không ai nói vậy thì viết
  lại.

Nút ngắn: Mở, Thêm, Đăng xuất. Từ game giữ nguyên khi người chơi Việt quen
dùng: Game, raid, fps. Không viết tắt kiểu chat (k, dc, ko) trong giao diện.

### Español (es)

Latinoamericano neutro, de **tú**, para jugadores en EE. UU. y
Latinoamérica: _celular_, _agregar_, _mouse_, _control_ (not _móvil_,
_añadir_, _ratón_, _mando_). Warm everyday phrases
most speakers share (_ni modo_, _en serio_, _de verdad_) and diminutives
(_chispitas_, _ligerita_, _solito_), one in a line at most. Not _épico_,
_icónico_, _qué nivel_ or _modo …_ as praise. Avoid words that are harmless in
one country and rude in another.

### 简体中文 (zh-Hans)

Mainland Simplified, 称"你". Gaming words players use: 英雄 (fighters), 技能,
冷却, 大招, 团本 (raid), 对战, 观战. Cute particles sparingly: 哦, 啦, ～.
Everyday spoken Chinese, with no net slang (官宣, 拉满, 高能, 佛系, 绝绝子):
a plain sentence with a turn in it is funnier. No 网络脏话
(卧槽 and the like), no 谐音 jokes that hide one.

### 日本語 (ja)

Casual and friendly (だよ, してね), no keigo in game lines, never rude
(no クソ, 死ね…). Game words as Japanese players say them: キャラ (fighters),
スキル, クールダウン, 必殺技, レイド, BGM, 効果音, プラザ. Soft everyday words
(まったり, まるっと), no net or youth slang (神〜, 公式認定, ヤバい, ガチ, エモい).
Prefer short katakana in buttons:
"Player card" is プロフィール there, the longer プレイヤーカード does not fit.

### 한국어 (ko)

해요체, friendly and cute (~요!, 팡팡, 쑥쑥), no 반말 orders, no 욕설 or its
초성 (ㅅㅂ, ㅈㄴ). Game words as Korean players say them: 캐릭터, 스킬, 쿨타임,
궁극기, 레이드, 매치, 관전, 광장. Everyday spoken Korean, no MZ slang (찐,
인증, 레전드, 실화?, 꿀잼, 최애).

### The story's voice

The story is told in the same voice, with three things of its own. The page
[docs/review/story-flow/VOICE-SHEET.md](review/story-flow/VOICE-SHEET.md) shows
it in lines before and after.

- **The narrator** (captions, "Previously", a stage's reason) speaks in full,
  plain sentences and keeps the joke in the fact: "Mystowl said it'd come.
  Then it dozed off."
- **Every champion sounds like itself**, in every language: Wombolder blunt
  and warm-hearted, Glacelle dry and never with an exclamation mark, Mossloth
  slow, Terradon an elder, Duskveil grand about being scary, Halcyra proud. Cover
  the name: the line should still say who speaks.
- **A catchphrase is allowed**: Halcyra is "iconic" and says so. It is that
  champion's joke, so nobody else, and no menu, borrows the word.
- **One word for one thing** through the whole story: a Keeper, an Echo, a
  tussle and "in tune again" keep the glossary's word in every chapter.

A bubble holds about 80 letters (a Chinese, Japanese or Korean one counts
two). A new line is as short as the old one or shorter: the champions never
shrink to make room for words (`tests/unit/story-chapter-words.test.ts`).

## Glossary

| English                  | vi                          | es                                   | zh-Hans            | ja                             | ko                   |
| ------------------------ | --------------------------- | ------------------------------------ | ------------------ | ------------------------------ | -------------------- |
| Settings                 | Cài đặt                     | Ajustes                              | 设置               | 設定                           | 설정                 |
| Fighter                  | Tướng                       | Luchador                             | 英雄               | キャラ                         | 캐릭터               |
| Skill                    | Chiêu                       | Habilidad                            | 技能               | スキル                         | 스킬                 |
| Ultimate                 | Tuyệt chiêu                 | Definitiva                           | 大招               | 必殺技                         | 궁극기               |
| Cooldown                 | Hồi chiêu                   | Enfriamiento                         | 冷却               | クールダウン                   | 쿨타임               |
| Basic attack             | Đánh thường                 | Ataque básico                        | 普通攻击           | 通常攻撃                       | 기본 공격            |
| Match                    | Trận                        | Partida                              | 对战               | 試合                           | 매치                 |
| Raid                     | Raid                        | Raid                                 | 团本               | レイド                         | 레이드               |
| Room                     | Phòng                       | Sala                                 | 房间               | 部屋                           | 방                   |
| Den (Lobby's room)       | Ổ                           | Guarida                              | 小窝               | アジト                         | 아지트               |
| Forfeit                  | Bị tính là thua             | Rendición                            | 认输               | 降参                           | 항복                 |
| Plaza                    | Plaza                       | la Plaza                             | 广场               | プラザ                         | 광장                 |
| Player card              | Thẻ người chơi              | Tarjeta de jugador                   | 玩家名片           | プロフィール                   | 플레이어 카드        |
| Guest                    | Khách                       | Invitado                             | 游客               | ゲスト                         | 게스트               |
| Graphics: Auto/High/Low  | Tự động / Cao / Thấp        | Auto / Alto / Bajo                   | 自动/高/低         | オート / 高 / 低               | 자동 / 높음 / 낮음   |
| On / Off                 | Bật / Tắt                   | Sí / No                              | 开 / 关            | オン / オフ                    | 켬 / 끔              |
| Mission                  | Nhiệm vụ                    | Misión                               | 任务               | ミッション                     | 미션                 |
| Journey                  | Lộ trình                    | Travesía                             | 旅程               | 旅路                           | 여정                 |
| Season                   | Mùa                         | Temporada                            | 赛季               | シーズン                       | 시즌                 |
| The Hum (story)          | Tiếng Ngân                  | el Son                               | 共鸣               | ひびき                         | 울림                 |
| The wrong note (story)   | Nốt sai                     | la nota equivocada                   | 错音               | まちがった音                   | 틀린 음              |
| Echo (Spire, story)      | Echo                        | Eco                                  | 回响               | エコー                         | 에코                 |
| Encore (story)           | Encore                      | Encore                               | 返场               | アンコール                     | 앙코르               |
| Season tier              | Bậc                         | Tier                                 | 阶                 | ティア                         | 티어                 |
| Level                    | Cấp                         | Nivel                                | 等级               | レベル                         | 레벨                 |
| Rank                     | Hạng / Xếp hạng             | Rango                                | 段位               | ランク                         | 랭크                 |
| Rank road / rank tier    | Thang hạng / bậc            | Ruta de rangos / rango               | 段位之路 / 段位    | ランクロード / ティア          | 랭크 로드 / 티어     |
| Rating                   | điểm                        | puntos                               | 积分               | レート                         | 점수                 |
| Placement matches        | trận định hạng              | partidas de clasificación            | 定级赛             | ランク決定戦                   | 배치고사             |
| Mastery                  | Thông thạo                  | Maestría                             | 熟练度             | 熟練度                         | 숙련도               |
| Title                    | Danh hiệu                   | Título                               | 称号               | 称号                           | 칭호                 |
| Friends                  | Bạn bè                      | Amigos                               | 好友               | フレンド                       | 친구                 |
| Party                    | tổ đội                      | grupo                                | 队伍               | パーティー                     | 파티                 |
| Duel / Teams / FFA       | Solo / Đồng đội / Hỗn chiến | Duelo / Equipos / Todos contra todos | 单挑 / 组队 / 混战 | 決闘 / チーム戦 / 乱戦         | 1대1 / 팀전 / 개인전 |
| Bot Easy / Normal / Hard | Dễ / Thường / Khó           | Fácil / Normal / Difícil             | 简单 / 普通 / 困难 | かんたん / ふつう / むずかしい | 쉬움 / 보통 / 어려움 |
| Coins                    | xu                          | monedas                              | 金币               | コイン                         | 코인                 |
| Daily gift               | Quà mỗi ngày                | Regalo diario                        | 每日礼物           | デイリーギフト                 | 일일 선물            |
| Wardrobe                 | Tủ đồ                       | Vestidor                             | 衣橱               | 着替え                         | 옷장                 |
| Outfit (Wardrobe tab)    | Trang phục                  | Atuendo                              | 装扮               | コーデ                         | 코디                 |
| Equip                    | Trang bị                    | Equipar                              | 装备               | 装備                           | 장착                 |
| Pets                     | Thú cưng                    | Mascotas                             | 宠物               | ペット                         | 펫                   |
| Skin                     | skin                        | skin                                 | 皮肤               | スキン                         | 스킨                 |
| Aura                     | Hào quang                   | Aura                                 | 光环               | オーラ                         | 오라                 |
| Portrait frame           | Khung avatar                | Marco de retrato                     | 头像框             | フレーム                       | 프레임               |
| Damage                   | Sát thương                  | Daño                                 | 伤害               | ダメージ                       | 피해 / 딜량          |
| Round                    | hiệp                        | ronda                                | 局                 | ラウンド                       | 라운드               |
| Dash                     | Lướt                        | Impulso                              | 冲刺               | ダッシュ                       | 대시                 |
| Lobby                    | sảnh                        | Lobby                                | 大厅               | ロビー                         | 로비                 |
| Level badge              | Lv                          | Nv                                   | Lv                 | Lv                             | Lv                   |
| Getting started          | Hướng dẫn tân thủ           | Primeros pasos                       | 新手指引           | はじめてガイド                 | 시작 가이드          |
| Guest pass               | vé khách                    | pase de invitado                     | 游客通行证         | ゲストパス                     | 게스트 패스          |
| Ready check              | Điểm danh                   | ronda de listos                      | 准备确认           | 準備確認                       | 준비 확인            |
| Solo test                | Tập solo                    | Práctica solo                        | 单人练习           | ソロ練習                       | 솔로 연습            |
| Mythical (rarity)        | Thần thoại                  | Mítico                               | 神话               | ミシック                       | 신화                 |
| Orb Shower               | Mưa Ngọc                    | Lluvia de Orbes                      | 球雨               | オーブシャワー                 | 오브 샤워            |
| Plaza Today              | Plaza Hôm nay               | Plaza Hoy                            | 今日广场           | 今日のプラザ                   | 오늘의 광장          |
| Blessing                 | phước lành                  | bendición                            | 祝福               | 加護                           | 축복                 |
| Rite (raid)              | phù chú                     | rito                                 | 秘仪               | 秘儀                           | 의식                 |
| Revive                   | hồi sinh                    | reanimar                             | 复活               | 復活                           | 부활                 |
| Ascendant (boss form)    | Thăng Hoa                   | Ascendido                            | 升格               | 覚醒                           | 각성                 |

### What an Echo is

**An Echo is a purple copy of a champion that a big tussle leaves
behind. Win one tussle against it and it calms down: it pops, and it's
fine.** A new player doesn't know the word (owner, 22 Dec 2026), so a chapter's first line
about an Echo says what it is in half a line, in the same words everywhere:

|                  | en                     | vi                   | es                      | zh-Hans      | ja                   | ko                 |
| ---------------- | ---------------------- | -------------------- | ----------------------- | ------------ | -------------------- | ------------------ |
| a copy           | copy                   | bản sao              | copia                   | 残影         | コピー               | 복제본             |
| tussles leave it | our tussles leave them | trận giao lưu để lại | los dejan los amistosos | 切磋后留下的 | 手合わせのあとに残る | 대련하고 나면 남는 |
| purple           | purple                 | màu tím              | morado                  | 紫色         | 紫色                 | 보라색             |
| it calms down    | they settle down       | tụi nó yên           | se calman               | 就安静了     | おとなしくなる       | 얌전해져요         |

- Vietnamese says once, in chapter 1, that "Echo" means "tiếng vang". Never
  "cái bóng": in chapter 3 a shadow is how you tell the real Inkpurr.
- Chapter 3's first line says only that an old tussle left them, not "copy":
  Inkpurr's own copies are a different thing there.

### Simplified Chinese: names settled by the second read

The line-by-line read of the Chinese (Review, below; 23 Dec 2026) found some things under
two names. Use these, on every screen:

| English                | zh-Hans  | Not                                        |
| ---------------------- | -------- | ------------------------------------------ |
| Spire                  | 尖塔     | Spire, 高塔                                |
| Climb (the Spire)      | 登塔     | 攀登                                       |
| Echo                   | 回响     | 回声                                       |
| Bot                    | 人机     | 机器人, AI                                 |
| Boss                   | 首领     | Boss                                       |
| Coliseum               | 竞技场   | 斗技场 (the Spire's 团本竞技场 is it too)  |
| Void Shard             | 虚空碎片 | Void Shards                                |
| Golden Hour            | 黄金时段 | Golden Hour                                |
| Entrance (cosmetic)    | 登场特效 | 入场                                       |
| Victory (cosmetic)     | 胜利特效 | 胜利姿势, 胜利动作, 终结特效               |
| Stagger (raid)         | 硬直     | 失衡                                       |
| Ready (party)          | 已准备   | 就绪                                       |
| Friend or join request | 申请     | 请求                                       |
| Mochi                  | 麻薯     | 麻糬                                       |
| Mystowl's Hush         | 噤声     | 嘘声                                       |
| Ascendant (raid boss)  | 升格     | 觉醒, which is a Mythical skin's Awakening |
| What an Echo is        | 紫色残影 | 复制体, 分身 (Inkpurr's copies)            |
| Free-for-all           | 混战     | 大乱斗                                     |
| Party                  | 队伍     | 小队                                       |
| Raid calls             | 指令     | 战术呼叫                                   |
| Self-revive            | 自我复活 | 自救复活                                   |
| A victory item's name  | …庆祝    | …终结                                      |
| A player's own picture | 照片     | 图片                                       |
| A raid run, a match    | 一场     | 一局 (a round)                             |

## Review

The translations were written by a Claude session, not by native speakers.
They follow each language's own conventions (Apple's and the big mobile
games' words for settings, the slang above). The owner turned them on
without waiting for a native review (4 Dec 2026); a native speaker of each
language should still read every translated screen with `?lang=` when one
can: tone and slang are where a translation goes wrong without being wrong.
Players' reports of an odd line go to the line in its area file.

For version 1.1 (23 Dec 2026) two more Claude sessions a language read every
line of the game and the website as a player of that language would, and
agreed on each change. That is still not a person's read. What it settled is
held by tests: one skill or boss attack has one name everywhere
(`tests/unit/i18n-one-name.test.ts`), Spanish stays Latin American
(`tests/unit/spanish-latam.test.ts`), and the website's build stops when an
English word has two meanings and its table doesn't choose
(`apps/site/tools/site-i18n.ts`).
