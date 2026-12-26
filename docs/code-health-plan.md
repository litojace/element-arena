# Code health plan (10 Dec 2026)

A plan only: nothing here has been changed yet. LEAD reviewed it (section
8); the refactor starts only once the owner approves. Every number below was measured on `origin/main` at
`263e6843` (10 Dec 2026, 8:50 PM PT; the last merge was #1166), with the
commands in [How to check these numbers](#9-how-to-check-these-numbers).
Line numbers point at that commit and will drift as PRs merge.

## Tóm tắt cho chủ game

**Câu hỏi:** code của game có gọn gàng, chuyên nghiệp không, có bị phân mảnh
lung tung không, về lâu dài có kiểu "vá lỗi này thì lỗi khác hiện ra" không?

**Trả lời ngắn:** một nửa tốt, một nửa chưa.

- **Phần tốt:** game có rất nhiều bài kiểm tra tự động (425 file kiểm tra
  nhỏ, 98 file kiểm tra server thật, 302 file kiểm tra bằng ảnh chụp màn
  hình). Các luật của chủ (màu nút, hiệu năng trận đấu, không tải gì giữa
  trận...) được viết thành bài kiểm tra, nên khó bị quên. Server tự tính
  thưởng, không tin điện thoại. Phần lớn nội dung (tướng, skin, sân, boss)
  nằm trong các file riêng, gọn.
- **Phần chưa tốt:** không phải "phân mảnh khắp nơi", mà ngược lại: **vài
  file quá to, ôm quá nhiều việc.** File chính của game trên điện thoại
  (`main.ts`) dài 12.610 dòng, làm khoảng 20 việc khác nhau (phòng chọn
  tướng, trận đấu, kết quả, kết nối lại, menu, cài đặt...), và các việc đó
  dùng chung 150 biến. File server (`server.ts`) dài 5.701 dòng; trạng thái
  của một phòng nằm rải ở 17 chỗ.
- **Vì sao lỗi cứ lòi ra:** khi một phòng đổi giai đoạn (đang chọn tướng →
  đánh → kết quả → quay lại chọn), không có **một chỗ duy nhất** ghi "bắt
  đầu chọn lại thì xóa những thứ này". Mỗi lần thêm một tính năng, người
  viết phải tự nhớ xóa ở đúng chỗ, và hay quên. Lỗi #1170 hôm nay ("quay
  lại phòng vẫn LOCKED") chính là kiểu đó. Khi soát theo kiểu này, mình tìm
  thêm **2 lỗi nhỏ cùng loại** (chưa sửa, chỉ ghi lại): vòng màu thông thạo
  tướng biến mất sau một trận Quay tướng, và ngọn lửa chuỗi thắng không cập
  nhật khi đánh tiếp trong cùng phòng.
- **Cách sửa:** không viết lại từ đầu (rất rủi ro). Làm khoảng **35 bước
  nhỏ**, mỗi bước là một PR giữ nguyên cách game chạy, có bài kiểm tra đi
  kèm: trước hết dựng hàng rào (công cụ bắt lỗi, giới hạn độ dài file), rồi
  gom việc đổi giai đoạn phòng ở server về một chỗ (nơi sinh ra lỗi hôm
  nay), rồi tách dần `main.ts` thành các file theo việc. Ước tính khoảng
  một tháng, làm song song với việc thường ngày; người chơi không thấy gì
  thay đổi. Chưa bắt đầu: LEAD đã duyệt kế hoạch (mục 8), chỉ bắt đầu
  khi anh/chị đồng ý.

## 1. What was measured, and how

| What                                                    | Number                                                                                           |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `apps/client/src/main.ts`                               | 12,610 lines                                                                                     |
| its top-level functions                                 | 213                                                                                              |
| its module-level `let` statements (variables declared)  | 139 (150)                                                                                        |
| its import statements (lines)                           | 209 (617)                                                                                        |
| its top-level statements that run on load (`socket.on`) | 107 (29)                                                                                         |
| the `ArenaScene` class inside it                        | 3,901 lines (7838–11738)                                                                         |
| its largest function, `renderBattle`                    | 849 lines (5482–6330)                                                                            |
| `apps/server/src/server.ts`                             | 5,701 lines, one function `createArenaServer` (327–5701)                                         |
| its `io.on("connection")` closure                       | 2,850 lines (2518–5367), 86 `socket.on` handlers                                                 |
| per-room side tables in it (`WeakMap`/`WeakSet<Arena>`) | 16                                                                                               |
| places that set a room's `phase`                        | 18, in 4 files                                                                                   |
| `packages/shared/src/index.ts`                          | 5,557 lines (1,493 of them the `CHARACTERS` table), imported by 479 files (game, tests, scripts) |
| `apps/server/src/simulation.ts`                         | 4,767 lines                                                                                      |
| `apps/client/src/plaza/plaza-scene.ts`                  | 7,832 lines, under `@ts-nocheck`                                                                 |
| flat `.ts` files in `apps/client/src` (subfolders)      | 315 (17)                                                                                         |
| TypeScript                                              | `strict` and `noUnusedLocals` on                                                                 |
| `@ts-nocheck` files                                     | 14, 20,877 lines with no type checking                                                           |
| `@ts-ignore` / `@ts-expect-error`                       | 0                                                                                                |
| explicit `any` (ESLint, client + server + shared)       | 9                                                                                                |
| ESLint                                                  | none; Prettier only                                                                              |
| tests                                                   | 425 unit, 98 integration, 21 multiplayer, 302 visual spec files                                  |
| non-merge commits touching `main.ts` since 11 Nov       | 307 of 2,853                                                                                     |
| … `server.ts` / `index.ts` / `plaza-scene.ts`           | 111 / 135 / 141                                                                                  |

Corrections to the numbers LEAD passed on: `tests/unit` holds 428 `.ts`
files, of which 425 are tests (3 are helpers). The 14 files without type
checks are all `@ts-nocheck` (whole files), not `@ts-ignore` (one line). A
plain text search finds 28 lines with `any` in `apps/` and `packages/`,
but most are in comments or `apps/site`; ESLint's `no-explicit-any` finds 9
in the game's code.

## 2. Honest assessment

### What is well organized

- **The owner's rules are tests.** CSS `:has()` limits
  (`css-has-rules.test.ts`), HUD writes (`hud-dom.test.ts`), effects
  through the engine (`effect-rules.test.ts`), reduced motion, text-field
  focus, merge lanes, font fallback. A later session cannot forget them
  without a red test. This is unusually good.
- **Many tests, at three levels.** 50 test files (29 integration, 21 in
  `tests/multiplayer`) start a real game server (`createArenaServer`) and
  play through it; the visual suite runs the real client in Chromium in 30
  shards.
- **The server is the authority.** Input is validated with `zod` schemas
  (top of `server.ts`); coins, missions and XP are computed on the server
  and in the database, never taken from a phone. A room whose tick throws is
  closed alone (`closeBrokenRoom`, server.ts:2444) while every other match
  plays on.
- **Content is data, in its own files.** Fighters, courts, skins (71 files
  in `skins/`), pets, raid bosses (one file each on the server), the Spire,
  six languages in area folders (`i18n/areas/`).
- **Recent fixes show the right shape.** #1168 pulled the loading wait out
  of `main.ts` into `arena-wait.ts` with its own unit test; `hud-dom.ts`,
  `renderer-lifecycle.ts`, `networking/` and `screens/` (29 files) are
  focused modules. The plan below asks for more of exactly that.

### What is not

1. **Two files are hubs that do everything.** `main.ts` (12,610 lines) holds
   about 23 separate jobs (the map in section 3) that share 150 module
   variables. 68 of them are used by more than one job and 40 are
   written by more than one: `state` is read in 22 of the 23 jobs, `screen`
   is written in 7, `menuOpen` in 7, `selected` in 6. Nothing marks who
   owns a variable, so "who resets this?" has no answer. `server.ts` is one
   5,375-line function with 86 handlers in one closure.
2. **A room's state lives in 17 places.** Its `Arena` object (simulation.ts)
   plus 16 side tables in `server.ts` (`pickClocks`, `quickRooms`,
   `fillLevels`, `listings`, `fighterAccounts`, `raidSaves`, …). Its phase
   is set in 18 places in 4 files (simulation.ts 8, spire.ts 4, raid.ts 3,
   server.ts 3). What must happen on entering a phase is spread out: see
   section 4.
3. **The function that sends the state also saves results.** `broadcast()`
   (server.ts:1898–2299) saves Spire floors and raid clears, files a
   finished match's summary, and reports coins and missions, each guarded by
   a sentinel (`arena.matchId` still null, `raidSaves` not yet this
   `resultId`). It works, but anything that skips a broadcast skips a save,
   and anything that resets a sentinel saves twice.
4. **"What I already sent" caches on the client.** `flairSent`,
   `streakSent`, `browseSent`, `snapshotMetaAsked`, `revealedFor` keep a
   key of what was last sent, usually by room code, while the server clears
   the value on its own schedule. When the two disagree the client never
   asks again: two of the suspected bugs in section 4 are this.
5. **Background and resume are handled in 15 files.** 20
   `visibilitychange` listeners (plus `pagehide`, `pageshow`, `freeze`) in
   15 client files, each with its own idea of order. #1169 and #1172 both
   came from this.
6. **14 files skip type checking entirely.** Removing `@ts-nocheck` today
   gives 2,696 TypeScript errors (1,526 in `plaza-scene.ts`; mostly
   parameters with no type, values that may be null, and 244 "property
   does not exist").
7. **Guard tests watch one file by name.** 7 unit tests read `main.ts` as
   text (`hud-dom`, `ground`, `client-caps`, `zoom-guard`,
   `startup-bundle`, `title-look`, `journey-cosmetics`), and 48 unit tests
   read some client source file by path. A rule such as "the battle never
   reads `innerWidth`" (`hud-dom.test.ts:128`) checks `main.ts` only: move
   `ArenaScene` to its own file and the rule silently stops applying to it.
   Likewise the merge-lane FULL rules match flat names (`battle-`, `raid-`,
   `skill-`…): a new `apps/client/src/battle/` folder would drop the battle
   to the FAST lane.

So the code is not scattered; it is concentrated, with state shared
without owners. That is what makes "fix one, another appears" likely: a
change in one job of `main.ts` reads or writes state another job relies on,
and nothing but memory says which.

### Today's four bugs, read as symptoms

| Bug                                                                   | What went wrong                                                                                                                                                         | The structural cause                                                                                                                                                                                                                                                                                                              |
| --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| #1170 back to the room still LOCKED                                   | the `lobby` handler (server.ts:4448) reset `ready`/`out` but not `locked`, `browse`, `lockOrder`                                                                        | no single "enter lobby" step; per-seat pick fields are set and reset in at least five places (the `lobby` and `ready` handlers, `lockPick`/`unlockClashes`, `pickTimeUp`, and `Arena.restoreChosen` in another file), each touching a different subset                                                                            |
| #1171 results stuck on "Updating your XP…"                            | the client waited for one `economy-changed` push, sent once by `recordActivity`; a missed push was never made up, and two `loadEconomy` answers could land out of order | an event with no catch-up: nothing compares "what the server has" with "what I show" again. The results logic lives inside `main.ts`, where it can't be unit tested                                                                                                                                                               |
| #1172 an unused AudioContext per match                                | the battle's `new Phaser.Game` (main.ts:12280) took Phaser's default audio; the Shop's (`shop-preview.ts:850`) already turned it off                                    | two copies of the Phaser config, no owner for what a match creates and tears down; audio's lifecycle is spread over `audio.ts`, `main.ts` (46 `audio.` calls) and Phaser                                                                                                                                                          |
| #1168 loading let go on a fixed 20 s clock (and main went red for it) | `arenaLoading` (main.ts:12103) ended the wait 20 s after it began, whatever was still loading                                                                           | the wait's state (`arenaWaitSince`, `phaserWaitStarted`, …) were module variables of `main.ts` shared with `ArenaScene`, so the rule had no unit test; the fix moved it to `arena-wait.ts` with one. (The doc comment for `arenaLoading` still sits above `arenaProgress`, main.ts:12085, a small sign of code patched in place.) |

## 3. `main.ts` mapped by job

Lines at `263e6843`. "Variables used" counts the module variables a region
reads or writes directly (closures included, calls through other functions
not); "from elsewhere" is how many of those are declared in another
region.

| Lines       | Size  | Job                                                                        | Functions | Variables used (from elsewhere) | Writes other jobs' variables                                                                             |
| ----------- | ----- | -------------------------------------------------------------------------- | --------- | ------------------------------- | -------------------------------------------------------------------------------------------------------- |
| 1–617       | 617   | imports (209 statements)                                                   |           |                                 |                                                                                                          |
| 618–1147    | 530   | boot and globals: socket, chat, connection watch, the core state (1086)    | 9         | 19 (2)                          | `quickSearch`                                                                                            |
| 1148–1310   | 163   | battle HUD layout: nameplates, bearings                                    | 4         | 2 (0)                           |                                                                                                          |
| 1311–1416   | 106   | toast, `request`, cast prediction                                          | 4         | 13 (9)                          | `myId`, `seq`, `pending`, `owedSteps`, `eventId`, `local`, `inputSessionReady`                           |
| 1417–1849   | 433   | input: touch, keys, mouse, gamepad, control labels; platform watchers      | 13        | 10 (6)                          | `lastPing`, `inviteHinted`                                                                               |
| 1850–2659   | 810   | pick room and room: seats, lock in, browse, VS reveal, room menu           | 26        | 30 (5)                          | `selected`                                                                                               |
| 2660–2830   | 171   | identity, cosmetics, teams, targeting helpers                              | 12        | 4 (4)                           |                                                                                                          |
| 2831–3066   | 236   | watch overlay, rooms list, join and kick                                   | 6         | 11 (11)                         | `menuOpen`, `settingsOpen`, `partyCharacterSent`                                                         |
| 3067–3510   | 444   | party, invites, ready check, watching                                      | 19        | 18 (7)                          | `screen`, `state`, `menuOpen`                                                                            |
| 3511–3810   | 300   | adventure, title gate, Phaser warm-up, world wait                          | 9         | 16 (12)                         | `settingsOpen`, `menuOpen`, `roomMode`, `screen`, `replacedAccount`                                      |
| 3811–4139   | 329   | Plaza, hub and chat sync                                                   | 9         | 23 (13)                         | `worldWait`, `friendToOpen`, `partyCharacterSent`                                                        |
| 4140–4560   | 421   | Lobby view, dens, unlocks, gift, roster                                    | 16        | 19 (14)                         | `tour`, `tourTimer`, `lobby`, `lobbyFriendsTimer`, `selected`                                            |
| 4561–4941   | 381   | Lobby actions: Quick Match, play modes, raid, Spire                        | 10        | 16 (11)                         | `selected`, `settingsOpen`, `menuOpen`, `roomMode`, `raidRoomReturn`                                     |
| 4942–5279   | 338   | `renderMenu` and `leave`                                                   | 2         | 27 (27)                         | 12, among them `screen`, `roomMode`, `practiceEx`, `inputSessionReady`, `raidRoomReturn`                 |
| 5280–5481   | 202   | spectator, first-match coach, results reveal, match coins                  | 8         | 13 (6)                          |                                                                                                          |
| 5482–6330   | 849   | `renderBattle`: battle HUD, practice panel, raid HUD, overlays and results | 1         | 18 (18)                         | `screen`, `practiceDamage`, `practiceEx`, `ultWasReady`, `aimSpecs`, `soloBriefing`, `measuredRaidHud`   |
| 6331–6739   | 409   | socket lifecycle (connect, disconnect, replaced, errors) and server events | 2         | 25 (21)                         | `connected`, `screen`, `state`, `myId`, `local`, `pending`, `owedSteps`, `savingRoomPick`, `lockAttempt` |
| 6740–6892   | 153   | snapshot intake (`followSnapshots`)                                        | 0         | 15 (15)                         | `state`, `eventId`, `selected`, `seq`, `pending`, `owedSteps`, `exArmedUntil`, `local`, `lockAttempt`    |
| 6893–7050   | 158   | streak, flair, mastery, match reports                                      | 6         | 16 (7)                          | `screen`                                                                                                 |
| 7051–7821   | 771   | dialogs: fighter picker, Settings, skills, credits, How to play, tour      | 34        | 21 (19)                         | `menuOpen`, `settingsOpen`, `selected`, `wantedPlazaClosed`, `helpState`, `tour`, `tourTimer`            |
| 7822–11742  | 3,921 | `ArenaScene`, the Phaser battle renderer                                   | (class)   | 26 (25)                         | `exArmedUntil`, `seq`, `battleStill`, `battleDensity`, `scene`, `matchErrors`, `raidControlSides`        |
| 11743–12029 | 287   | scene draw helpers (wind, live arena, combo mark)                          | 12        | 4 (4)                           |                                                                                                          |
| 12030–12399 | 370   | renderer fit, arena loading and match warm, perf reports, the battle loop  | 11        | 19 (14)                         | `gameInstance`, `scene`, `battleFrames`, `frameWork`, `battleResizeObserver`, `matchErrors`              |
| 12400–12610 | 211   | startup: `AccountUI` wiring                                                | 0         | 16 (16)                         | `accountsUI`, `selected`, `screen`, `replacedAccount`, `densShown`, `accountShown`                       |

The **audio lifecycle** has no region of its own: `audio.start()` runs at
load (646), and the other 45 `audio.` calls sit in the HUD, the loading
wait, the Lobby and the socket handlers. **Reconnect** is split between the
socket lifecycle (6331–6461), `background-exit.ts`, `renderer-lifecycle.ts`
and the `resume` request.

**The shared core.** `let state, myId, selected, seq, local, pending, scene`
(main.ts:1086) and `let screen, eventId, settingsOpen, menuOpen, connected,
inputSessionReady` (1123) are the variables nearly every job touches. They
are the first thing to give an owner (step C1 below).

## 4. The server: handlers by room phase, and one place per transition

### Handlers by what they act on

| Group                 | Handlers | Lines | Phase guard                                                                                                                                              |
| --------------------- | -------- | ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| party (`party-*`)     | 17       | 389   | none (outside rooms); `party-room` needs `lobby`                                                                                                         |
| Plaza (`plaza-*`)     | 13       | 279   | none (the Plaza is its own world)                                                                                                                        |
| entering a room       | 11       | 537   | `create`, `quick-join`/`-leave`/`-fill`, `bot-match`, `watch`/`unwatch`, `room-invite`/`-decline`; `join` and `rooms-list` check the phase               |
| the pick (lobby)      | 9        | 233   | `select`, `browse`, `ready`, `team`, `shuffle`, `room-kick`, `room-bots` each check `lobby` on their own; `flair` and `streak` check nothing             |
| in the match          | 8        | 137   | `input` (the simulation checks `playing`), `instructions-ready` (`briefing`), `rite` (`intermission`), `snapshot-meta`, `state-full`, `battle-*` reports |
| chat (`chat-*`)       | 7        | 176   | none                                                                                                                                                     |
| session               | 6        | 168   | `token`, `resume`, `disconnect`, `rtt`, `connection-report`, `leave` (any phase)                                                                         |
| practice              | 4        | 83    | `practice-character`/`reset` need `paused`                                                                                                               |
| raid lobby (`raid-*`) | 4        | 76    | `raid-config` needs `lobby`                                                                                                                              |
| push                  | 4        | 52    | none                                                                                                                                                     |
| finished              | 3        | 105   | `rematch` and `lobby` need `finished`; `match-report`                                                                                                    |

Every guard is written by hand inside its handler; there is no table of
what each phase allows.

### Where a transition's work happens today

| Transition                        | Where the phase is set                                                       | Where its side work happens                                                                                                                                                                                                                                                   |
| --------------------------------- | ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| lobby → briefing (start)          | `Arena.start()` (simulation.ts:687), `SpireRoom`, raid `start()` overrides   | `startArena()` (server.ts:1727) clears the pick clock and saves picks; `start()` resets match fields                                                                                                                                                                          |
| briefing → countdown → playing    | `acknowledgeInstructions` (626), `resetRound` (808), `tick` (3862), spire.ts | `resetRound()` resets round state                                                                                                                                                                                                                                             |
| playing → intermission / finished | `endRound` (4672/4674), `forfeit` (4696), raid.ts:2205                       | the tick loop (server.ts:5411) sets `ready` = is a bot **only if the tick made the change**; `expire()` (2411, 2415) sets `ready = false` for everyone after a forfeit; `broadcast()` (2042) files the match and reports coins when it next sees `finished` with no `matchId` |
| any → paused → back               | `detach()` (2370), `resume()` (2340)                                         | `detach()` clears that seat's `ready` and input queue                                                                                                                                                                                                                         |
| finished → lobby                  | the `lobby` handler (4455), the only place                                   | the same handler: stand-ins released, `restoreChosen()`, seats without a session dropped, `ready`/`out` (and with #1170 `locked`/`browse`/`lockOrder`) reset                                                                                                                  |
| finished → briefing (rematch)     | `start()` via the `rematch` handler, raid `retry()`                          | the handler itself                                                                                                                                                                                                                                                            |

Two copies of "a match just finished" exist and disagree: the tick leaves
bots ready for a rematch, `expire()` does not. No visible bug today (after a
forfeit by leaving, a rematch is refused anyway), but it is how #1170
happened: two places, two subsets.

### Proposal: field lifetimes and one function per transition

1. **Give every field a lifetime the compiler enforces.** A new
   `apps/server/src/room-lifetimes.ts`:

   ```ts
   type Lifetime = "seat" | "pick" | "match" | "round" | "derived";
   export const FIGHTER_LIFETIME: Record<keyof Fighter, Lifetime> = {
     id: "seat",
     name: "seat",
     avatar: "seat",
     connected: "seat",
     locked: "pick",
     browse: "pick",
     ready: "pick",
     flair: "pick",
     rites: "match",
     ult: "match",
     stats: "match",
     out: "match",
     hp: "round",
     cooldowns: "round",
     statuses: "round",
     // … and every other key of Fighter
   };
   ```

   `Record<keyof Fighter, …>` fails to compile when someone adds a field to
   `Fighter` without saying when it resets. The same for the room: the
   `Arena` fields and the 16 side tables. A unit test then checks, for each
   transition, that every field of the lifetimes it ends is back to its
   empty value.

2. **One function per transition**, in a new `apps/server/src/room-phases.ts`:
   `enterLobby(a)`, `startMatch(a)`, `enterFinished(a, how)`, `pause(a)`,
   `resume(a)`. Every phase write goes through `setPhase(a, to)`, which runs
   the matching function. The `lobby` handler, the tick loop, `expire()`,
   `startArena()` and `broadcast()` call these instead of doing the work.
   `Arena.restoreChosen()` and `lockPick`/`unlockClashes` move next to them.

3. **Saving moves out of `broadcast()`** into `enterFinished` (match summary,
   coins, missions) and the raid/Spire result step, keeping the sentinels as
   a second guard. This touches rewards, so it is its own PR (step S6) and
   its own review.

4. **A phase table for handlers**: `allowedIn: Phase[]` per handler, checked
   once in `withRoom`, instead of a hand-written `if (a.phase !== …)` in
   each.

### Fields a transition should reset: the audit

Every per-seat field (`Fighter`, packages/shared/src/index.ts:3008) and
the room fields, against finished → lobby (the `lobby` handler with #1170)
and lobby → briefing (`start()` and `resetRound()`):

| Field                                                             | Reset on → lobby                        | Reset on start                  | Verdict                                                                                                                   |
| ----------------------------------------------------------------- | --------------------------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `ready`, `out`                                                    | yes                                     | n/a                             | fine                                                                                                                      |
| `locked`, `browse`, `lockOrder`                                   | only with #1170                         | n/a                             | the #1170 bug                                                                                                             |
| `character`                                                       | `restoreChosen()`                       | kept                            | fine                                                                                                                      |
| `flair`                                                           | **no** (Roulette cleared it each round) | cleared by Roulette             | **suspected bug F1**                                                                                                      |
| `streak`                                                          | no; read once per room                  | no                              | **suspected bug F2**                                                                                                      |
| `team`                                                            | kept (2v2 sides stay)                   | Free-for-all reassigns          | fine                                                                                                                      |
| `rites`, `riteOffer`, `ult`, `stats`                              | no                                      | yes                             | fine (not shown in the pick room)                                                                                         |
| room: `scores`, `winner`, `roundLog`, `matchId`, `activityStatus` | no                                      | yes                             | fine (stale in the lobby, unused there)                                                                                   |
| room: `pickClocks`                                                | no clock after the first pick           | cleared                         | fine, by design ("only the first pick after matchmaking runs on it", server.ts:914)                                       |
| room: `quakes`, `rodHits`, `trampled`                             | no                                      | **not cleared by `resetRound`** | harmless today: keyed by zone ids and times that only grow, so old entries are never read; a small leak for a room's life |
| room: `instructionsReady`                                         | no                                      | yes                             | fine                                                                                                                      |

### Suspected bugs (found by reading the code; not reproduced, not fixed)

- **F1. The mastery ring goes missing after a Fighter Roulette match, or
  after looking through a fighter you have no tier on.** The server clears
  `flair` whenever `character` changes (`select`, `browse` in raid rooms,
  `ready`; Roulette's `resetRound`, simulation.ts:722), and
  `restoreChosen()` puts the character back without the flair. The client
  asks again only when its key changes: `syncFlair` (main.ts:6902) skips
  when `flairSent === "<room>:<fighter>:<tier>"`, and returns early, without
  updating `flairSent`, on a fighter with no tier. So: (a) after a Roulette
  match, back in the room on the same fighter, the key is unchanged and the
  ring stays off until you change fighter or room; (b) in a room where
  browsing changes your fighter (a raid room), going Voltkit (Gold) →
  Pyranda (no tier) → Voltkit leaves Voltkit without its ring. Cosmetic
  only. Fix idea: the server keeps the verified tier per fighter for the
  room (or the client clears `flairSent` whenever `me.flair` is unset).
- **F2. The win-streak flame is stale for a rematch in the same room.**
  `p.streak` is set only by the `streak` handler (server.ts:4238), which the
  client asks once per room code (`syncStreak`, main.ts:6894). A match won
  or lost in that room changes the streak in the database, but a rematch or
  a return to the pick shows the old one (a 3-win streak that just lost
  still shows the flame). Display only: bounty payouts are computed in the
  database, not from `p.streak`.
- **Pattern, no bug found:** `browseSent` (main.ts:2137) is the same kind of
  cache. With #1170 the server now clears `browse` on the way back to the
  room; I found no sequence where your teammate sees the wrong fighter
  (they fall back to your locked fighter), but it should be cleared with
  the room's pick state on the client too.
- **Known behaviour, decided (LEAD, 11 Dec): a bot match whose only player
  timed out is not filed.** Found by S6: the forfeit closes the room, and
  `expire()` saves nothing for it (`save = null`); leaving by the button is
  filed once, `abandoned` (`detach()`). Timing out is mostly an accident
  (the app in the background, lost signal: #1169, #1172), so it adds no
  abandoned loss, streak or mission effect to a player who didn't choose to
  quit, and in a bot match nobody else is owed a result (in PvP the dropped
  seat's forfeit is filed: the other player is owed it). Pinned by
  `tests/multiplayer/result-saves.test.ts`; don't change it without a new
  decision.

## 5. The refactor sequence

Rules for every step:

- **Behaviour-preserving.** A step moves code or adds a check; a bug found
  on the way is a separate small PR with a failing test first.
- **Move functions and classes, never top-level statements.** `main.ts`
  has 107 statements that run at load, in file order (29 of them
  `socket.on`). Imports run before the importing file's body, so moving a
  statement changes when it runs. Wiring stays in `main.ts`, in its order.
- **Review a move with `git diff --color-moved=dimmed-zebra`**: a pure move
  shows no new lines except imports and the module's exports.
- **One open PR per hub file at a time.** Any two PRs that move `main.ts`
  code conflict. Before opening one, list the open PRs on that file, tell
  their sessions, and let theirs merge first; merge main in, never rebase.
- **Each step lowers the growth cap** (G2 below) by what it took out.

### Order and why

1. **Guard rails first (G1–G3).** Without them a move can silently escape a
   guard test or drop battle code to the FAST lane (section 2, point 7).
2. **The server's room phases next (S1–S8).** It is where today's bug class
   lives, the file is half the size of `main.ts`, 50 test files (29
   integration, 21 multiplayer) play a real server through it, and only
   #1170 (server.ts, +6) and #1162 (simulation.ts, +16) are open on it.
3. **Then `main.ts` (C0–C11)**, after the four open PRs on it (#1168,
   #1171, #1172, #1173) have merged: a pure piece first as the template,
   then give the shared core an owner, then move the battle, then the
   menus.
4. **Then the shared package and the unchecked files (T1–T3)**, which
   nothing above depends on.

### The steps

Sizes are lines moved or written. Lanes are what `node scripts/merge-lane.mjs`
gives for the files the step changes (any `main.ts`, `server.ts`,
`simulation.ts`, shared `index.ts`, battle-prefixed file or
`package.json` is FULL).

| Step | What                                                                                                                                                                                                                                                                                                                      | Lane                       | Risk                                                                               | Size            | Tests                                                                                                                                                               |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- | ---------------------------------------------------------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| G1   | Guard tests follow the code: the 7 tests that read `main.ts` as text read a list of files instead (`tests/unit/source-files.ts`: `main.ts` plus every file under the folders code moves to); merge-lane FULL rules gain `apps/client/src/(battle\|raid\|spire\|input\|net)/` with its test                                | FAST¹                      | very low                                                                           | ~10 files, ~120 | the changed tests; `tests/unit/merge-lane.test.ts`                                                                                                                  |
| G2   | Growth cap: `tests/unit/file-size-cap.test.ts` caps `main.ts`, `server.ts`, shared `index.ts`, `simulation.ts`, `plaza-scene.ts` at their size after the queue merges plus 200 lines of room for fixes; no new flat `.ts` in `apps/client/src` (count may only fall); new non-art files under 1,500 lines                 | FAST                       | low                                                                                | 1 file, ~80     | itself                                                                                                                                                              |
| G3   | ESLint with a few typed rules (section 6), in the verify job                                                                                                                                                                                                                                                              | FULL                       | low                                                                                | ~15 files       | `npm run lint` in CI                                                                                                                                                |
| S1   | `room-lifetimes.ts`: every `Fighter` and `Arena` field and side table gets a lifetime (`Record<keyof …>`); a unit test lists them                                                                                                                                                                                         | FAST                       | very low                                                                           | ~200            | new unit test                                                                                                                                                       |
| S2   | Fix F1 (flair), each with a failing test first                                                                                                                                                                                                                                                                            | FULL                       | low                                                                                | ~30             | integration (Roulette back to the room) + a visual spec for the client cache                                                                                        |
| S3   | Fix F2 (streak refreshed after a match in the room)                                                                                                                                                                                                                                                                       | FULL                       | low                                                                                | ~20             | integration                                                                                                                                                         |
| S4   | `room-phases.ts`: `enterLobby`, `startMatch`, `enterFinished`, `pause`, `resume`, `setPhase`; the `lobby` handler, the tick, `expire()`, `startArena()`, `restoreChosen`, `lockPick`, `unlockClashes` call them. Keeps today's behaviour exactly, including the bots-ready difference (pinned by a test, then a decision) | FULL                       | medium                                                                             | ~250            | `hidden-picks`, rematch, party, raid and Spire integration tests; new `room-phases.test.ts` checks every lifetime is reset by its transition                        |
| S5   | Phase table for handlers (`allowedIn`), checked in `withRoom`                                                                                                                                                                                                                                                             | FULL                       | low                                                                                | ~120            | an integration test per phase that a handler outside it is refused                                                                                                  |
| S6   | Saving out of `broadcast()` into `enterFinished` and the raid/Spire result step; sentinels kept                                                                                                                                                                                                                           | FULL                       | **high** (rewards)                                                                 | ~250            | the rewards, ledger, raid-save and Spire-save integration tests; effort `high`, only with the owner's yes (section 8)                                               |
| S7a  | Handlers to modules, least coupled first: `handlers/push.ts`, `handlers/chat.ts` (11 handlers), each `register(socket, ctx)`                                                                                                                                                                                              | FULL                       | low                                                                                | ~230            | chat and push integration tests                                                                                                                                     |
| S7b  | `handlers/plaza.ts` (13)                                                                                                                                                                                                                                                                                                  | FULL                       | low                                                                                | ~280            | Plaza integration tests                                                                                                                                             |
| S7c  | `handlers/party.ts` (17)                                                                                                                                                                                                                                                                                                  | FULL                       | low–medium                                                                         | ~390            | party integration tests                                                                                                                                             |
| S7d  | `handlers/rooms.ts`, `lobby.ts`, `match.ts`, `session.ts`, `practice.ts`, `raid.ts` (45), in two PRs                                                                                                                                                                                                                      | FULL                       | medium                                                                             | ~1,300          | all integration tests                                                                                                                                               |
| S8   | The 16 side tables become one `RoomRecord` per room (`roomRecord(a)`), so dropping a room or a phase change sees all of them                                                                                                                                                                                              | FULL                       | medium                                                                             | ~200            | all integration tests                                                                                                                                               |
| C0   | Template: pick room data (`rosterData`, `roomData`, `seatPick`, `myLocked`, `mateData`, `pickPets`, 1919–2135) to `room/pick-room-data.ts` as pure functions of the snapshot and your id, with unit tests                                                                                                                 | FULL                       | low                                                                                | ~250            | new unit tests; `pick-room`, `hidden-picks` visual specs                                                                                                            |
| C1   | `app/app-state.ts` owns the shared core (`state`, `myId`, `selected`, `seq`, `local`, `pending`, `scene`, `screen`, `menuOpen`, `settingsOpen`, `connected`): setters for the ones written in several jobs (`setScreen`, `setMenuOpen`, `select`), so every write can be found                                            | FULL                       | medium (mechanical, wide)                                                          | ~300 changed    | typecheck; the full visual run                                                                                                                                      |
| C2   | Socket lifecycle and server events (6331–6739) to `net/session-events.ts`; snapshot intake (6740–6892) to `net/snapshot-intake.ts`                                                                                                                                                                                        | FULL                       | medium (reconnect)                                                                 | ~560            | `background-return`, reconnect and session-replaced specs                                                                                                           |
| C3   | `ArenaScene` and its draw helpers (7822–12029) to `battle/arena-scene.ts` and `battle/scene-draw.ts`, reading state through C1                                                                                                                                                                                            | FULL                       | medium (largest move)                                                              | ~4,200          | the battle timing specs on one worker (`battle-performance`, `pvp-performance`, `match-flow-budget`, `battle-style-budget`), `effect-budget`, `match-nothing-loads` |
| C4   | Battle renderer lifecycle (12030–12399) to `battle/battle-renderer.ts`: one owner of the `Phaser.Game` (one config shared with the Shop's), the loading wait, perf reports                                                                                                                                                | FULL                       | medium                                                                             | ~370            | as C3, plus `background-return`                                                                                                                                     |
| C5   | `renderBattle` (849 lines) to `battle/battle-hud.ts` and `battle/match-overlays.ts` (Reveal, countdown, break, results)                                                                                                                                                                                                   | FULL                       | medium–high (per frame)                                                            | ~850            | `battle-style-budget`, `match-flow-budget`, `hud-dom`, the results and raid HUD specs                                                                               |
| C6   | Results and match records (5280–5481, 6893–7050, #1171's `chaseMatchXp`) to `results/`                                                                                                                                                                                                                                    | FULL                       | low–medium                                                                         | ~420            | `result-rewards`, `results-languages`, `chat-results`                                                                                                               |
| C7   | Party, invites, watching (3067–3510) to `party/`                                                                                                                                                                                                                                                                          | FULL                       | low–medium                                                                         | ~440            | party and invite specs                                                                                                                                              |
| C8   | Lobby, menus and play actions (3511–5279) to `lobby/`, in two PRs (`renderMenu` reads 27 variables from elsewhere: after C1)                                                                                                                                                                                              | FULL                       | medium                                                                             | ~1,700          | Lobby, play-modes, Quick Match specs                                                                                                                                |
| C9   | Settings, help and tour (7051–7821) to `settings/`                                                                                                                                                                                                                                                                        | FULL                       | low                                                                                | ~770            | settings and help specs, `panel-scroll`                                                                                                                             |
| C10  | Input (1417–1849) to `input/`                                                                                                                                                                                                                                                                                             | FULL                       | medium (touch)                                                                     | ~430            | `touch-recovery`, controls specs                                                                                                                                    |
| C11  | One app lifecycle (`app/lifecycle.ts`: hidden, shown, frozen, with ordered hooks); the 20 listeners move to it one file at a time                                                                                                                                                                                         | FULL                       | medium–high (iPhone)                                                               | ~300 over 3 PRs | `background-return`; a real iPhone check                                                                                                                            |
| T1   | The `CHARACTERS` table (shared index.ts:831–2323) to `packages/shared/src/characters.ts`, re-exported from `index.ts` so no import changes                                                                                                                                                                                | FULL                       | low                                                                                | ~1,500          | all unit and integration tests                                                                                                                                      |
| T2   | Type-check the small `@ts-nocheck` Plaza and hub art files (3–65 errors each)                                                                                                                                                                                                                                             | FAST                       | low                                                                                | ~200            | typecheck; Plaza specs                                                                                                                                              |
| T3   | Type-check `plaza-scene.ts` (1,526 errors) and the four boss paint files (131–337 each), a few hundred errors per PR                                                                                                                                                                                                      | FAST (Plaza) / FULL (boss) | low–medium (the 244 "property does not exist" may be real bugs: each is looked at) | 4–6 PRs         | typecheck; Plaza and boss face-sheet tests                                                                                                                          |

¹ G1 changes `scripts/merge-lane.mjs`, which is not on the FULL list, and
tests; check with `node scripts/merge-lane.mjs` when it is written.

When C0–C10 are done, `main.ts` is boot and wiring: about 1,500 lines, from
12,610.

### Status of T1–T3 and C11 (14 Dec, 8 PM PT)

- **T1: done.** #1244 moved the champions' table to `packages/shared/src/characters.ts`.
- **T2: done.** #1245 type-checked eight Plaza and hub art files, and #1247 did `hub-art/gfx.ts`. None of them has `@ts-nocheck` any more.
- **T3: done.** No file under `apps/` or `packages/` has `@ts-nocheck` now.
  - **`plaza-scene.ts`** went 1,532 errors → 0 over these PRs:
    - #1251 (P0): `canvas2d()`, `need()` and the event-target guards (code);
    - #1252–#1254 and #1256–#1257 (P1–P5): types only, stripped JS byte-identical to main's;
    - #1255 (M1): the markup moved to `plaza-markup.ts`, and the file's cap lowered by the 72 lines moved;
    - #1258 (C1): the code step, after which the marker came off.
      The scene's own types live in `plaza-scene-types.ts`. The cap rule for these PRs is in section 6, "A cap on file growth".
  - **The boss paint files** each had a types-only commit (stripped JS byte-identical), then a code commit (dead code removed after a whole-repo grep, `getContext` through `canvas2d()`). A pixel-hash probe of the painted atlases, main against the PR, came out identical each time.
    - #1259 (B1): `boss-inkpurr-paint.ts` and `boss-prismell-paint.ts`;
    - #1260 (B2): `boss-snoozaku-art.ts`;
    - #1261 (B3): `boss-cragmuff-art.ts`.
  - **The last `any`s** that pointed at T3 (in `plaza-gifts.ts`) go in #1263.
- **C11: done** with C11c: C11a (#1243), C11b-1 (#1262), C11b-2 (#1265) and C11c, by session `session_01DkYiJrTusS6h6xQe6kerqi`. What was built and what was left out: "C11 as built", below.

**C11 as built (14 Dec).** `app/lifecycle.ts` has one hook per event
(`onVisibilityChange`, `onPageHide`, `onPageShow`, `onWindowBlur`,
`onWindowFocus`, `onOnline`, `onOffline`) and two filters, `onHidden` and
`onShown`. Each adds its own native listener when it is called, so
handlers keep the order they were added in. Every lifecycle listener on the
page goes through it: main.ts's (C11a, #1243), the app services' (C11b-1,
#1262), the screens' and controls' (C11b-2, #1265), and the filters
(C11c). `tests/unit/lifecycle.test.ts` fails on a new raw listener, and
`scripts/lifecycle-probe` prints the order to diff against main. Three
parts of the plan were left out:

- **One "ordered" dispatcher per event.** It would run our handlers before
  Phaser's own VisibilityHandler, which is not their order today. It would
  also let one throwing handler stop the rest.
- **A "frozen" hook.** No code listens to `freeze`. MDN lists the Page
  Lifecycle `freeze` event as Chromium only, not Safari (not checked on a
  device).
- **Merging audio's or the PWA's several listeners into one "shown".** That
  changes how often they run.

### Open PRs and sessions to plan around (10 Dec, 8:50 PM PT)

| PR    | Files                                                                     | Session (by its PR link or title)                                                                           | Blocks                            |
| ----- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | --------------------------------- |
| #1168 | `main.ts`, new `arena-wait.ts`, two docs, three tests (main-red fix)      | `session_01DkYiJqsVR2pMwsyncAtKex`                                                                          | C0–C11                            |
| #1170 | `server.ts` (+6), `hidden-picks.test.ts`                                  | `session_01DkYiJprzPKfZXPjYVm4akT` (title)                                                                  | S1–S8                             |
| #1171 | `main.ts` (+38), client `accounts.ts`, `result-rewards.spec.ts`           | `session_01DkYiJprzPKfZXPjYVm4akT` (title)                                                                  | C0–C11 (C6 moves its function)    |
| #1172 | `main.ts` (+5), `background-return.spec.ts`                               | `session_01DkYiJsUHi9ER9R3zTuPhLi` (title)                                                                  | C0–C11 (C4 takes over its config) |
| #1173 | `main.ts` (−7), `audio.ts`, deletes `court-ambience.ts`, CLAUDE.md, tests | not found in the session list's first page                                                                  | C0–C11                            |
| #1169 | `audio.ts`, `music.md`, `audio-startup.test.ts`                           | `session_01DkYiJsUHi9ER9R3zTuPhLi` (title)                                                                  | C11                               |
| #1162 | `bot.ts`, `simulation.ts` (+16), docs, a script, a test                   | PR links `session_01DkYiJqg17iLcaAaQiSauaw`; the bot session by title is `session_01DkYiJqSCQFkkRFFifFwpfG` | S4 (simulation.ts)                |
| #1164 | `docs/instagram.md`                                                       | `session_01DkYiJs7ixSw71af6FFMFFp` (title)                                                                  | nothing                           |

Main is red (#1165) until a full run that contains #1168 is green; nothing
in this plan merges before that, in either lane.

## 6. Guard rails

### ESLint: a few rules, measured

Measured with ESLint 9 and typescript-eslint 8 (typed linting, the client and
server `tsconfig.json`s) over `apps/client/src`, `apps/server/src` and
`packages/shared/src`: 783 files in 35 s.

| Rule                                                 | Violations today | Where                                                                                                                                                                                                                    | Recommendation                                                                                                        |
| ---------------------------------------------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| `@typescript-eslint/no-floating-promises`            | 9                | 7 in `server.ts` (`socket.join`/`leave`), 2 in `plaza-scene.ts`                                                                                                                                                          | **on**: the code already writes `void` before fire-and-forget calls; fix the 9                                        |
| `@typescript-eslint/no-misused-promises`             | 81               | 68 in server `accounts.ts` (Express routes, all wrapped in `route()`, which catches), 5 in `chat-ui.ts`, 2 each in client `accounts.ts`, `main.ts` and `server.ts`, 1 each in `plaza-scene.ts` and `presence-history.ts` | **on** with `checksVoidReturn: { arguments: false }` at first (the Express routes are safe), then the 13 others fixed |
| `@typescript-eslint/await-thenable`                  | 1                | `presence-history.ts:67`                                                                                                                                                                                                 | **on**                                                                                                                |
| `@typescript-eslint/no-explicit-any`                 | 9                | `plaza-gifts.ts` 4, `boss-cragmuff-art.ts` 3, two more                                                                                                                                                                   | **on** (fix or annotate the 9)                                                                                        |
| `@typescript-eslint/switch-exhaustiveness-check`     | 16               | 12 files, mostly skins and art switches that fall through to a default on purpose                                                                                                                                        | **on only for `Phase` and room state switches** (with `considerDefaultCase`); not repo-wide                           |
| `@typescript-eslint/require-await`                   | 5                |                                                                                                                                                                                                                          | optional                                                                                                              |
| `@typescript-eslint/no-unnecessary-condition`        | 989              | 143 in `main.ts`                                                                                                                                                                                                         | **off**: too noisy now                                                                                                |
| `max-lines` (2,000) / `max-lines-per-function` (200) | 37 / 152         | mostly art and data files                                                                                                                                                                                                | **off**: the size test (G2) does this for the files that matter                                                       |

The `@ts-nocheck` files are linted too (typed rules still see their
types). Adding ESLint means `package.json` and the CI workflow change: FULL
lane.

### A cap on file growth

`tests/unit/file-size-cap.test.ts` (step G2): each hub file has a ceiling,
set at its size once the queue has merged plus 200 lines (so a bug fix is
never blocked), and every extraction lowers it by what it took out. A
feature that needs room in `main.ts` puts its code in a module and calls
it. The same test keeps the count of flat `.ts` files in `apps/client/src`
from growing.

The one exception is T3 (typing `plaza-scene.ts`, 13 Dec): a type PR whose stripped JS is byte-identical to main's may raise that file's ceiling by exactly the lines it adds (P4, P5), never with headroom; its code step raises nothing, and the ceiling stays where it lands once `@ts-nocheck` is gone.

### Where new code goes

```
apps/client/src/
  main.ts          boot and wiring only (the 107 load-time statements, in order)
  app/             app-state.ts, lifecycle.ts (hidden/shown/frozen), the screen router
  net/             socket, session events, snapshot intake (networking/ joins it)
  room/            pick room, seats, rooms list, watching a room
  battle/          arena-scene, battle-renderer, battle-hud, match-overlays, prediction
  results/         results, XP and coins, match records
  lobby/  party/  settings/  input/
  raid/  spire/    when their flat files next move (see below)
  plaza/ skins/ courts/ pets/ screens/ i18n/ ui/ themes/   (already folders)
```

- A new file goes in a folder; `src/` gets no new flat files (G2 checks).
- The 121 flat files named `raid-*` (44), `boss-*` (37), `skill-*` (16),
  `battle-*` (11), `spire-*` (7), `ascendant-*` (6) stay where they are
  until a step touches them anyway. Moving them all at once churns hundreds
  of imports for no behaviour gain, and each folder needs its merge-lane
  FULL rule in the same PR (G1).
- On the server: `room-lifetimes.ts`, `room-phases.ts`, `handlers/`.

### Guard tests that must follow moved code

Before C3 moves `ArenaScene`, `hud-dom.test.ts` ("never reads the window's
size"), `ground.test.ts` (battle ground constants) and `client-caps.test.ts`
(`socket.auth` only through `socketAuth`) must read the destination files
too (G1). Any test that asserts something is **absent** from a named file
is the risk: it keeps passing on the file the code left.

## 7. Costs and risks

- **36 to 38 PRs**: 3 guard rails, 12 server (two of them the F1 and F2
  fixes), 15 client, 6–8 shared and type-check. About 30 are FULL.
- **FULL waits.** PR full runs (verify and 30 visual shards) that finished
  between 9 Dec, 8:50 PM and 10 Dec, 7:20 PM PT took 39 to 83 minutes from
  start to end (10 runs); 9 more were cancelled by a newer push. With one
  open PR per hub file, that is about one step a day on each of `server.ts`
  and `main.ts`: about two weeks for the server steps and three for
  `main.ts`, side by side since they touch different files, so about a
  month in all, alongside normal work.
- **Visual suite.** Moves change no pixels and add no screenshots; each
  FULL PR runs the 30 shards once. Battle steps (C3–C5) also run the timing
  specs locally on one worker, by themselves, as CLAUDE.md asks.
- **Conflicts with feature work.** `main.ts` took 307 commits in 30 days
  (about 10 a day). Keep each move PR small, open it when no other PR on
  the file is open, merge it the same day, and tell the sessions whose PRs
  then conflict.
- **A move that changes behaviour by accident.** Load order (top-level
  statements), a closure that captured a variable now copied, an
  `export let` read as a stale copy (use the C1 getters). Typecheck, the
  unit and integration suites and the full visual run catch most; the
  `--color-moved` review catches the rest.
- **Token cost.** Each step is a medium session; S6 (rewards) and C11
  (iPhone lifecycle) are where effort `high` may be worth proposing to the
  owner.

### What not to touch

- **Battle performance rules** (CLAUDE.md, "Keeping battles smooth on older
  phones"): no new per-frame layout reads, no broad `:has()`, effects only
  through `fx-engine.ts`, warnings in `fx.essential`. A move must not turn a
  cached measurement into a per-frame one.
- **The HUD writes through `hud-dom.ts`** (`setHudText` and friends): C5
  keeps every write as it is.
- **Nothing a match needs is made in the fight**: C3–C5 rerun
  `match-nothing-loads`.
- **Raid boss ids** (`gloomshade` is Inkpurr, etc.): files and ids keep
  their names; renaming needs a migration and the owner.
- **Line weights** (`OUTLINE_WEIGHT`, `INK_LINE`, `TREE_LINE`) and the
  painted dens: art files move only with their tests.
- **Database migrations and player data**: none in this plan.
- **No big-bang rewrite, no framework change**: each step is a move or a
  check, one at a time.

## 8. Decisions (LEAD, 10 Dec, 9 PM PT)

1. **Order:** guard rails (G1–G3), then the server (S1–S8), then `main.ts`
   (C0–C11), as recommended.
2. **S4 pins today's behaviour** with a test, the bots-ready difference
   after a forfeit included. Unifying it is a separate small PR later, with
   its own test and reason.
3. **F1 and F2** are fixed in small separate PRs by the session that owns
   #1170 and #1171 (`session_01DkYiJprzPKfZXPjYVm4akT`), once those have
   merged. They are not part of the refactor (S2 and S3 above go to it).
4. **The cap's headroom (200 lines) and the folder names** stand.
5. **S6 (saving out of `broadcast()`, rewards)** runs at effort `high`, and
   only with the owner's yes when it comes up.
6. **The owner still has to approve starting the refactor.** Until then
   this is a plan only.

## 9. How to check these numbers

```bash
git checkout 263e6843
wc -l apps/client/src/main.ts apps/server/src/server.ts packages/shared/src/index.ts \
  apps/server/src/simulation.ts apps/client/src/plaza/plaza-scene.ts
grep -cE '^(export )?(async )?function ' apps/client/src/main.ts   # 213
grep -cE '^(export )?let ' apps/client/src/main.ts                 # 139
grep -cE '^import ' apps/client/src/main.ts                        # 209
grep -c 'socket.on(' apps/server/src/server.ts                     # 86
grep -rlE '@ts-nocheck' apps packages --include=*.ts | xargs cat | wc -l   # 20877
grep -rnE '\.phase\s*=[^=]' apps/server/src/*.ts | grep -v '===' | grep -v 'r\.phase\|raid\.phase'   # 18
find tests/unit -name '*.test.ts' | wc -l; find tests/integration -name '*.test.ts' | wc -l
find tests/visual -name '*.spec.ts' | wc -l
git log --since=2026-11-11 --no-merges --format=%H origin/main -- apps/client/src/main.ts | wc -l
```

The per-region variable counts came from a TypeScript-compiler script that
lists each top-level statement's line range and the module `let`s it reads
or writes; the ESLint counts from a throwaway config outside the repo; the
`@ts-nocheck` error counts from removing the directive locally and running
`tsc --noEmit -p apps/client` (then restoring the files). None of these
tools were added to the repository.

## 10. `main.ts` phase 2: what is left, and the steps (14 Dec)

C0–C11 took `main.ts` from 12,610 lines to 3,710 (at `a8b375c`, main on
14 Dec, 11:30 PM PT), against the 1,500 section 5 expected. The owner asked
to finish it (14 Dec: "làm luôn phần còn lại đi"). This section maps what is
left, by job, and lists the steps that move it. Counted as in section 9,
with the same throwaway TypeScript-compiler script: 473 lines of imports
(180 statements), then 309 top-level statements, of which 108 run at load
(15 `socket.on`, 34 listeners and lifecycle hooks, the `bind…(deps)`
calls), 78 functions and 40 module `let`s.

Most shared state already has its owner: `app/app-state.ts` (C1) holds 33
values with named setters. What `main.ts` still owns is mostly its own
screens' state (23 of the 40 `let`s are the pick room's and the
room's), plus `accountsUI`,
which 28 statements read and 9 modules get through a getter in their
`deps`.

### What is left, by job

"Used outside" names what other regions of `main.ts` (and the `deps`
objects) take from the region; "setters" are the `app-state` setters it
calls.

| Lines     | Size | Job                                                                                                                                                                                                             | `let`s it owns                                   | Used outside                                                                                                            | Setters                                                                     |
| --------- | ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| 1–473     | 473  | imports                                                                                                                                                                                                         |                                                  |                                                                                                                         |                                                                             |
| 474–620   | 147  | load-time set-up (address move, theme, `audio.start()`), battle buffers and meters (`remoteFrames`, `timeline`, `impacts`, `netMeter`, `battleQuality`), snapshot meta recovery                                 | `attackKey`, `snapshotMetaAsked`                 | the battle `deps`, snapshot intake, `identity`                                                                          |                                                                             |
| 621–841   | 221  | the socket, app-outdated and iPhone app offer prompts, push key, friend link, service-worker messages, chat and its mode, battle chat, connection watch, background exit                                             | `accountsUI`, `pushKey`, `authConnectionAttempt` | `socket` (27 statements), `accountsUI` (28), `chat`, `backgroundExit`                                                   | `setFriendToOpen`, `setMenuOpen`, `setQuickSearch…`, `setReplacedAccount`   |
| 842–910   | 69   | raid control sides (measure, desktop fill, keep)                                                                                                                                                                |                                                  | `arenaSceneDeps`, touch layout                                                                                          |                                                                             |
| 911–1086  | 176  | boot DOM: last fighter, reduced motion, `$`, `escape`, the app's markup, battle layout scheduling, nameplates and bearings, HUD size observer, zoom, home navigation                                            | `accountShown`, `densShown`, `battleLayoutFrame` | `$` (38 statements), `escape` (9), the battle `deps`                                                                    | `noteReducedMotion`, `setSelected`                                          |
| 1087–1219 | 133  | `toast`, `request`, battle prediction, `identity`, touch controls                                                                                                                                               | 4 (toast's)                                      | `toast` (27), `request` (26), `touch` (16)                                                                              | `setMyId`, `setSeq`, `setLocal`, `setPending`, `setOwedSteps`, `setEventId` |
| 1220–1378 | 159  | input wiring (keys, mouse, gamepad, controls, lifecycle hooks), platform watchers (PWA, rotation, notch, native shell, invite capture)                                                                          |                                                  | `pwa`                                                                                                                   | `setInviteHinted`, `setLastPing`                                            |
| 1379–2137 | 759  | **the pick room and the room**: pick state, the 3D rig, room data, pet faces, browse, `renderPickRoom`, card fit, clicks, `renderRoom`, report photo, VS reveal, `fullHealth`, room menu, `lockIn`, `roomReady` | 23                                               | `renderRoom`, `refreshRoom`, `dropPickRig`, `reportPhoto` (menu, AccountUI); VS reveal and `fullHealth` (battle `deps`) | `setSelected`, `setSavingRoomPick`, `nextLockAttempt`                       |
| 2138–2243 | 106  | identity and cosmetics (`looksOf`, `skinOf`, `identityOf`), teams (`teamOf`, `isTeams`, `isFfa`), targeting (`nearestEnemy`, `visibleEnemies`, `allyToHeal`)                                                    |                                                  | `identityOf` (5 regions), `teamOf` (8), `isTeams` (6)                                                                   |                                                                             |
| 2244–2537 | 294  | room mode restore, the watch overlay and its labels, team-up note, `joinByCode`, `enterRoom`, `kickFromRoom`, the rooms list                                                                                    |                                                  | `renderWatchOverlay` (HUD), `joinByCode`, `showRooms`                                                                   | `setRoomMode`, `setMenuOpen`, `setSettingsOpen`                             |
| 2538–2684 | 147  | spectator, announcements, room invites, party `deps`, Turbo, the Plaza scene load, the guide, hub `deps`                                                                                                        |                                                  | `roomInvites`, `guide`, `partyRulesNote`                                                                                |                                                                             |
| 2685–2754 | 70   | `leave`                                                                                                                                                                                                         |                                                  | 8 statements                                                                                                            | 11, among them `setState`, `setScreen`, `setMyId`                           |
| 2755–2875 | 121  | PvP spectator view, the first-match coach, menu `deps`, hub in battle                                                                                                                                           | `spectateShown`, `coachRoom`, `battleHubSeen`    | battle HUD `deps`                                                                                                       |                                                                             |
| 2876–2928 | 53   | the HUD's words (`HUD`, `hudTitle`, `comboWords`, `hudPhase`)                                                                                                                                                   |                                                  | battle `deps`, watch labels                                                                                             |                                                                             |
| 2929–3097 | 169  | socket events: session events, invites and party pushes, chat (50 lines), chat config, friends, snapshot intake                                                                                                 |                                                  |                                                                                                                         | `setFriendIds`                                                              |
| 3098–3175 | 78   | streak, flair, `predict`, `dialog`, the fighter picker, `leaveButton`                                                                                                                                           | `streakSent`, `flairSent`                        | `dialog` (8)                                                                                                            | `setSelected`, `setMenuOpen`, `setSettingsOpen`                             |
| 3176–3321 | 146  | Settings and help `deps`, the dialog's listeners, the first `renderMenu()`                                                                                                                                      |                                                  | `reportContext`, `openRanks`                                                                                            | `setMenuOpen`, `setSettingsOpen`                                            |
| 3322–3488 | 167  | the battle's `deps` (renderer, `ArenaScene`, HUD, results)                                                                                                                                                      |                                                  |                                                                                                                         |                                                                             |
| 3489–3710 | 222  | startup curtain, **`AccountUI`'s wiring** (199 lines, one `new AccountUI({…})`), waiting for the server, `arena:ready`                                                                                          |                                                  | `startupStage`                                                                                                          | `setScreen`, `setSelected`, `setReplacedAccount`                            |

### The steps

Same rules as section 5: a pure move per PR (the PR says what moved and
what changed), functions move and top-level statements stay in `main.ts` in
their order (a listener's body can move into an exported function; the
`addEventListener` stays where it was), each PR lowers `main.ts`'s cap by
what it took out, one open PR on `main.ts` at a time, merged after its full
run. The guard tests need no change: `tests/unit/source-files.ts` reads
every file under `app/`, `room/`, `battle/` and the other folders.

| Step | What moves, and where                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | Lane | Risk               | Size | Tests                                                                                                                                                                    |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- | ------------------ | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| D1   | `accountsUI` gets its owner in `app-state` (`setAccountsUI`, written once at startup). The helpers every screen reads go to modules they can import: `looksOf`, `skinOf`, `identityOf`, `syncMenuCosmetic` to `app/identity.ts`; `teamOf`, `teamName`, `teamTakesRound`, `isTeams`, `isFfa` to `room/teams.ts`; `nearestEnemy`, `visibleEnemies`, `allyToHeal`, `fullHealth` to `battle/targeting.ts`. Goes first: D2–D4 then import these instead of taking them in `deps`                                                                                                   | FULL | low                | ~140 | typecheck, unit; `battle-style-budget`, `match-flow-budget`, `match-nothing-loads`; pick-room specs                                                                      |
| D2   | The room and the pick room together, in five files by job: `room/room-data.ts` (what they show), `room/pick-rig.ts` (the 3D fighter), `room/pick-room.ts` (browse, draw, card fit, taps, `lockIn`, `roomReady`), `room/room-view.ts` (`renderRoom`, the ⋯ menu, `onRoomClick`, `refreshRoom`, report photo), `room/rooms-list.ts` (`teamUpNote`, `joinByCode`, `enterRoom`, `kickFromRoom`, `showRooms`). One step, not two: `renderRoom` calls eight pick-room functions and `roomData` reads the room menu's state, so a split would need wiring only to undo it a PR later | FULL | medium (largest)   | ~800 | `pick-room`, `pick-room-pet`, `raid-pick-room`, `fill-match`, room, rooms-list, invite and kick specs; the CSS bundle and `scripts/lifecycle-probe` compared with main's |
| D3   | Folded into D2 (above)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |      |                    |      |                                                                                                                                                                          |
| D4   | What a match shows besides the HUD: VS reveal (`battle/vs-reveal.ts`), the watch overlay and its labels (`battle/watch-overlay.ts`), the PvP spectator view, the coach, the hub in battle (`battle/spectator.ts`), the HUD's words (`battle/hud-words.ts`)                                                                                                                                                                                                                                                                                                                    | FULL | medium (per frame) | ~370 | the battle budgets on one worker, spectate, coach and results specs                                                                                                      |
| D5   | Battle HUD layout: raid control sides, battle layout scheduling, nameplates and bearings, to `battle/hud-layout.ts`. Every cached measurement stays cached                                                                                                                                                                                                                                                                                                                                                                                                                    | FULL | medium             | ~170 | `battle-style-budget`, `match-flow-budget`, raid HUD and touch specs                                                                                                     |
| D6   | Small services: `$` and `escape` (`app/dom.ts`: pure functions, so `toast` and `dialog` import them and need no wiring, and stay callable from the first line of `main.ts` as before), `toast` (`app/toast.ts`), `request` (`net/request.ts`, handed the socket the moment it is made), `dialog` (`app/dialog.ts`), `leaveButton` (`settings/leave-button.ts`), streak and flair (`results/streak-flair.ts`), battle prediction and `predict` (`battle/prediction.ts`), the result screen's fighter picker (`results/fighter-picker.ts`)                                      | FULL | low                | ~210 | unit; toast, Settings and results specs                                                                                                                                  |
| D7   | Chat to `app/chat-wiring.ts`: what the chat asks of the server (`chatHooks(socket)`, given to `mountChat` where `main.ts` makes the chat), its saved setting (`chatMode`), and what a chat line or the chat settings do when they arrive (`onChatLine`, `onChatConfig`). The `mountChat` call and the `socket.on` lines stay in `main.ts`, in their order                                                                                                                                                                                                                     | FULL | low–medium         | ~180 | chat integration tests, chat and battle-chat specs                                                                                                                       |
| D8   | `AccountUI`'s hooks to `app/account-wiring.ts`: `accountHooks()`, given to `new AccountUI` where `main.ts` makes it, with the three values only they keep (`authConnectionAttempt`, `accountShown`, `densShown`); what they use of `main.ts` is bound just before                                                                                                                                                                                                                                                                                                             | FULL | medium (sign-in)   | ~200 | account, gate, title and profile specs                                                                                                                                   |
| D9   | `leave` to `room/leave.ts` and `identity` to `net/identity.ts` (both handed the socket and the battle's buffers right after the socket is made); the battle scene's pure tables and small state (`allAbilities`, `abilityColor`, `PREDICTED_CAST_KINDS`, `gliding`, `moundChurn`, `raidAttackKey`) to `battle/scene-tables.ts`. The objects made at load (`remoteFrames`, `timeline`, `netMeter`, `battleQuality`, …) stay: their constructors run where they always did                                                                                                      | FULL | low–medium         | ~180 | leave, rematch and battle specs; the battle budgets                                                                                                                      |

D1 to D9 move about 2,300 lines, and add perhaps 150 of imports and
`bind` calls back: `main.ts` would end near 1,550.

### What stays, and where to stop

- **Wiring in its order.** The 108 statements that run at load: the socket
  and its `socket.on` lines, the listeners and lifecycle hooks (whose order
  `scripts/lifecycle-probe` checks against main), the `bind…(deps)` calls,
  the app's markup, the startup curtain. Moving them into modules would
  make them run at import time, before the rest of `main.ts`: that is a
  behaviour change, not a move.
- **The `deps` objects** (about 260 lines: party, hub, menu, Settings, help,
  battle renderer, `ArenaScene`, battle HUD, results). They are the wiring
  between modules. Once D1 and D6 give `accountsUI`, `toast`, `request` and
  the helpers an importable owner, a later small step can drop those entries
  from the `deps` and let the modules import them: that shrinks wiring, and
  is decided after D9, not before.
- **Not split further:** the socket, `audio`, `touch` and the other
  objects made at load. They are made once, in order, and read
  everywhere; a module for each would scatter them without making anything
  easier to find.

### Status

- **D1–D9: done** (14 Dec). `main.ts` is 1,637 lines, from 3,710 at the start of this section. D1–D9 took out 2,065 of those lines; other PRs took out the rest. Its cap in `tests/unit/file-size-cap.test.ts` is 1,784, lowered by each step.

  | Step | PR    | Merge     | Lines out |
  | ---- | ----- | --------- | --------- |
  | D1   | #1271 | `82885e6` | 119       |
  | D2+3 | #1276 | `e460433` | 794       |
  | D4   | #1293 | `04bcfc5` | 321       |
  | D5   | #1298 | `1d39e02` | 155       |
  | D6   | #1302 | `b7a645f` | 186       |
  | D7   | #1309 | `a2f43c2` | 147       |
  | D8   | #1310 | `04ad3db` | 208       |
  | D9   | #1313 | `d19be12` | 135       |

- **What `main.ts` holds now** (counted as in section 9):
  - imports: 396 lines in 176 statements;
  - the 17 `deps` objects that wire modules together: 278 lines;
  - 8 small functions: 81 lines, each serving the wiring around it (`syncHomePresentation`, `cooldownScale`, `partyRulesNote`, `reportContext`, `openRanks`, `startupStage`, `measureHitGap`, `recoverSnapshotMeta`);
  - one module `let`;
  - 172 other statements: the objects made at load, the `socket.on` lines, the listeners and lifecycle hooks, the `bind…(deps)` calls, and the `type …Deps` exports.

  That is boot and wiring, which is where section 10 said to stop. It ended 87 lines over the 1,550 that section 10 expected. Imports fell from 473 lines to 396.

- **Where this stops, and why:**
  - What is left runs at load, in an order that matters (the socket first, then the listeners whose order `scripts/lifecycle-probe` checks), or it is made once and read everywhere.
  - Moving it into modules would run it at import time instead (a behaviour change, not a move). Or it would give each object a file of its own that does nothing but hold it, which scatters code without making anything easier to find.
  - The 8 functions are short (81 lines together) and read `main.ts`'s own objects. Moving them would only add wiring.
- **Left as an option (E1, not started):** 62 entries in 13 of the 17 `deps` objects hand modules what they could now import themselves:
  - `toast`, `request`, `dialog`, `$` and `escape`, which have owners since D6;
  - `accountsUI` (D1);
  - `identityOf`, `teamOf` and the other helpers (D1).

  Dropping them would shrink the wiring, but it changes the `deps` types and imports of every module those 13 objects are bound to: a wiring change across many files (FULL lane), not a move. Worth one PR when those modules are next touched. It isn't needed to call phase 2 done.

- **The bots-ready difference after a forfeit** (section 8, decision 2): unified in its own small server PR (#1270), apart from D1–D9. Bots are ready for a rematch however the match ended; people are not (`enterFinished`, `tests/unit/room-phases.test.ts`).
- **Found and fixed along the way**, each in its own PR:
  - #1283: `progress-languages` time budget;
  - #1292: `plaza-fishing` landing hold;
  - #1305: `served-patches.test.ts`, which checks every visual spec's patch of a served client file, so a move that strands one fails in `verify`, not in a shard;
  - #1311: `website.spec`'s no-timelines test waits for the reveal fades only.
