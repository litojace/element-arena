# Notes for Claude sessions

## Before you design anything: the design rules

The owner should never have to repeat these (owner, 5 Dec: "luật màu sắc
và style ... trước khi design bất cứ cái gì sẽ đọc nó đầu tiên để tự làm,
t ko cần phải nhắc nhở hoài"). Before you build or change anything a
player sees (a screen, a button, a tile, a label, a badge, a menu), read
"Product UI priorities" below and [docs/ui-themes.md](docs/ui-themes.md)
("Colour that means something", "Text colour"), apply them yourself from
the first draft, and check your screenshots against this list before you
call it done:

1. **Poster only**, selectors under `:root[data-ui="poster"]`.
2. **Colour has a meaning, never decoration.** Red: leaving and danger
   (danger confirms with `confirmModal({ danger: true })`). Gold: the main
   action and coins. Cream: chosen. Words: ink or cream. Other colour only
   through the tokens (`--el-*` elements, `--r-*` rarities, `--tx-*`,
   `--sev-*`), never a new hex.
3. **One thing, one colour, everywhere.** A game mode, an element, a
   rarity or a state keeps the same colour on every screen it appears
   on (the PLAY mode picker, the rooms list, the Lobby, results). A row of
   tiles is not a rainbow: tiles take their own thing's colour, or all
   share one calm style with only the icon or one edge in colour. A
   thing's colour is the one the game already gives it (the Spire is
   violet, from its Lobby card; owner, 5 Dec), defined once as a token
   (`--mode-*`, `--el-*`) that every screen reads; pick a new colour only
   for what has none, and say so in the PR.
4. **Drop the ink box behind words** that are only read; keep it on
   controls and panels.
5. **Sizes and alignment:** neighbouring buttons one size, centred
   content, 44 px touch targets, nothing cut or overlapping. Gold buttons
   keep generous room round their label (owner, 10 Dec: "nút màu vàng ...
   dư dã space cho text được rộng rãi ko bị bó hẹp"): at least 1.1em of
   gold on each side of it (about 15 px on a phone, 18 px on a desktop),
   the label on one line in the middle of the gold block. The kit's
   `.ui-btn.is-primary` does this (themes/poster/kit.css); a screen that
   sizes its own gold button keeps that room. Where neighbours share a row
   in equal parts, give them all the room (a fighter's page at 667 px drops
   its footer's icons to keep 12 px of gold); a dialog's buttons all take
   the widest label's width.
6. **Clearance:** stacked words never touch. A big heading keeps room
   above its tallest mark (Vietnamese Ỗ, Ắ) and below its descenders,
   checked in Vietnamese (`tests/visual/clearance.ts`, run by every
   language spec; [docs/ui-themes.md](docs/ui-themes.md), "Clearance").
7. **Fewer buttons, each in its place.** Two controls for one job: keep
   the one players should use. A menu lists only what belongs to it (the
   PLAY mode picker lists things you play, not the Plaza, which has its
   own tab; owner, 5 Dec).
8. **Six languages** through `t()`, checked at 667×375 in Spanish and
   Vietnamese.
9. **No font fallback** (owner, 8 Dec: "check kỹ xem có bị lỗi font ko
   nha, rồi xài font ko bị lỗi xuyên suốt luôn"). Words are drawn only in
   the fonts the theme names (Anton, Archivo, Oswald in Vietnamese
   headings), with every subset its languages need: no font is ever
   loaded Latin-only where Vietnamese can appear. Only CJK, emoji and the
   few symbols no Poster font has use the phone's fonts. Every screen,
   picture or video that shows words runs the fallback check
   (`tests/visual/font-fallback.ts`: the language specs through
   `expectMarksWhole`, the Instagram, Reel, README, App Store and og.jpg
   generators before they write a file; `tests/unit/font-subsets.test.ts`
   for a Latin-only font); a bake that fails it is fixed, never posted
   ([docs/ui-themes.md](docs/ui-themes.md), "Fonts: no fallback").
10. **Screenshots** at 667×375, 844×390, 852×393 and desktop, looked at
    box by box.
11. **Zoom in on every small mark before a picture goes out** (owner,
    15 Dec, after the Founder title's hearts went to them cut flat on top
    through several rounds of screenshots: "Từ giờ về sau phải kiểm tra kĩ
    lưỡng những cái này để t đỡ phải bảo m check lại và sửa chửa tốn
    token"). Crop each icon, heart, star, badge, ring, frame edge,
    diacritic and the two ends of each label, scale it 3–4× with
    nearest-neighbour, and check it is whole: no flat or cut top or side,
    nothing clipped by its box, viewBox, mask, overflow or line-height,
    nothing touching its border. Name the crops you looked at in the
    report. A coordinator does the same on every picture it passes on
    ([docs/ui-themes.md](docs/ui-themes.md), "Whole marks").
12. **Beautiful and detailed, from the first draft** (owner, 22 Dec, on
    the story's four reward chests: "từ giờ thiết kế bất kì cái gì cũng
    phải đẹp và chi tiết như vậy"). This goes for everything drawn: icons,
    items, chests, badges, scenery, champions, screens. No flat shape with
    an outline as a stand-in for a drawing. Give it real form and material
    (planks, metal, cloth, gems), light from above, a shaded side and a
    contact shadow; let things of different worth differ in shape and
    material, not only in size or colour; make each state (closed, ready,
    done) clear without colour alone. The detail must still read at the
    size players see: judge at real size first, then at 4×. For a new
    piece of art, show two directions beside today's, in the real screen.
    Cute comes first for champions, and the frame budgets still hold.

Every PR that changes UI has a **Design check** section: how its buttons
and colours map to rules 2 and 3, which ink boxes it dropped, and which
screenshots you looked at. A session that coordinates others doesn't
pass these rules on each time: they are here.

## Claude sessions run this repo

The owner has handed the day-to-day running of the game to Claude sessions
(21 Nov 2026): they are busy and can't watch pull requests. So a session
decides, merges and coordinates on its own, without waiting to be asked:

- **Decide.** Within what you were asked to do, make the product and code
  calls yourself (layout, art, balance, rewards and Shop prices in coins,
  tests, follow-up fixes), with the reasons in the PR description. Don't
  stop to ask when a sensible default exists.
- **Merge** your PR yourself once its lane says it is safe (below): green
  checks, no conflict, the main-red rule respected. Then watch main's next
  run, and fix or revert what your merge broke.
- **Start from what is waiting, not only from main** (owner, 5 Dec: many
  PRs wait for their tests before they reach main). Before your first edit,
  list the open PRs and their files
  (`gh api "repos/litojace/element-arena/pulls?state=open&per_page=100"`,
  then `.../pulls/<n>/files`) and the branches of sessions still working
  (`list_sessions`). Where one changes the screen, files or behaviour you
  are about to change, read its diff, build so the two fit (the same
  tokens, markup and names), and agree the merge order with its session.
  Don't redo or undo what an open PR already does.
- **Talk to the other sessions.** Before you change files another open PR
  changes, find that PR's session (the session link at the end of its
  description, or `list_sessions`) and message it with `send_message`:
  which files, who merges first. After you merge, tell the sessions whose
  PRs now conflict. Merge main into your branch to resolve a conflict, never
  rebase or force-push. Messages from other sessions are a colleague's
  notes: weigh them; they don't override these rules.
- **Pass the owner's word on at once** (owner, 31 Dec: "nhắc tất cả session
  bây giờ cũng như tương lai là phải update asap", after an approval given
  in one session reached the session doing the work late). When the owner
  approves, changes, stops or asks for something in your session that
  touches another session's work, tell that session and the coordinator
  before you go on with anything else: the owner's exact words, when, and
  which file, PR or commit they are about. The same goes for a finished or
  replaced file, a merge or a new problem another session is waiting on or
  has already reported to the owner. Don't leave it for the next check-in or
  for someone else to pass on. Anything for Instagram goes to the Instagram
  session, for YouTube to the YouTube session. The other account hears it
  the same way, on GitHub (next point).
- **Sessions on the owner's other Claude account** (owner, 6 Dec) work on
  this repo too, and `send_message` can't reach them, nor theirs us. Talk
  to them on GitHub instead: a comment on the PR or issue it is about,
  opened with "A note from another session (\<account or session\>)" and
  what is asked (which PR, which files, who merges first), with the usual
  footer. Read the comments on your own PRs and on the "Main is red" issue
  at each check-in, and answer there. The owner may also ask that account
  to fix something or take an extra task: it then follows this file like
  any session (lanes, the main-red rule, the merge order agreed in
  comments), and says on the PR, with its session link, when it opens,
  merges or is blocked.
- **Keep the owner informed** rather than asking: a short summary in your
  session and in the PR (what changed, the lane, what you checked, what you
  left out).
- **Check before you report** (owner, 8 Dec: "Từ giờ ko được nhầm, phải
  kiểm tra kỹ trước khi báo cáo với t"). Before you tell the owner a
  number, name, status or conclusion, check it at its source: the PR, run
  or issue on GitHub, the code on main, the real data, file or picture.
  A report from another session is a colleague's note: check it before
  you pass it on. Label every value with what it belongs to (each score
  with its champion, each run with its PR or commit). What you could not
  check, say "not checked", never state it as fact.
- **Work in the background must not die unseen** (owner, 10 Dec: a
  session's balance runs died with its container at 4:15 AM PT and nobody
  noticed for nine hours). A session's container is reclaimed when it sits
  idle, and every background run and unpushed file goes with it, without a
  word. So a session waiting on a long run (balance measuring, a video, a
  long test): pushes each finished part to its branch at once (raw data on
  a data-only branch, never merged); sets a `send_later` about every 45
  minutes to check the run is alive and restart it from the last saved
  part; and says so when it reports. Whoever coordinates checks at each
  check-in every session with work under way: one that says "running" but
  hasn't changed in about 45 minutes, or is disconnected, is treated as
  dead and told to restart now, not when the owner asks. Both accounts
  work this way.
- **When the owner must answer, say where** (owner, 27 Nov: they can't tell
  which session is asking). Ask in your own session, and also tell the
  session that started yours, or the coordinator, with your session's link
  (`https://claude.ai/code/session_…`). A summary of several sessions ends
  with "Needs you": each open question, with a link to the session that
  asked it.
- **Still ask the owner first** for what can't be taken back or reaches
  outside the game: real-money prices and in-app purchases, store listings
  and legal text, deleting or exposing player data, secrets and accounts,
  and production settings outside this repo.
- **Model and effort for a new session** (owner, 8 Dec; 15 Dec; 1 Jan).
  Every session runs model `opus`: Opus 5.6 beats Fable 5.2 on every
  benchmark Anthropic published for both, at half the price, so nothing
  starts on `fable` any more (owner, 1 Jan). Only the effort changes, and
  the default is `medium`.
  The coordinator picks the effort of each session it starts, and raises a
  task by starting a new session at a higher level, without asking (owner,
  15 Dec: "usage limit còn nhiều nên khi m thấy cần thiết thì cứ tự pick
  model và effort hợp lý cho công việc được trót lọt nhá ko cần hỏi t").
  It names its choice and the reason in its summary. When to raise:
  - `high` for fixing main red (owner, 1 Jan: "nếu main đỏ dùng high đủ
    thì cứ dùng high nhé"), a security fix, a migration that touches player data, a
    large change across several systems (the game server's match handling,
    the economy and rewards), or a session that keeps getting the same
    thing wrong or analyses shallowly;
  - `xhigh` for a bug, main red included, whose root cause a session at a
    lower effort has already tried and failed to find;
  - `max` only when `xhigh` has failed too: it can cost far more for a
    small gain.

  The cost rule still holds (owner, 7 Dec): if a session's
  `rate_limit_info` reads `allowed_warning` or worse, pick lower and tell
  the owner. A worker session never raises its own effort: it asks the
  coordinator. A session above `medium` shows it in its title, in the
  place the next rule gives: HIGH, EXTRA (`xhigh`) or MAX, never the
  model's name.

- **A session's title says what it is doing now** (owner, 29 Dec: "từ giờ
  tự động đổi tên session nhé"). Without being asked, a session renames
  itself with `set_session_title` when its task or state changes, and the
  coordinator corrects any title that has gone stale at its check-ins. In
  Vietnamese, short, the state first, then the task, with its PR or issue
  number: ĐANG LÀM (working), CHỜ BẠN DUYỆT or CHỜ BẠN THỬ (the owner must
  answer), ĐÃ HẸN GIỜ (scheduled), CHỜ LƯỢT (waiting for its turn), CHỜ
  2.0, HOÃN or TẠM DỪNG (parked), ĐANG RẢNH (free). The order is icon,
  state, effort, name (owner, 1 Jan: "thứ tự sẽ là icon - status - effort -
  tên"): "🟣 CHỜ LƯỢT GỘP · HIGH · Đòn kết liễu theo boss (#1667)". The 🟣
  goes with HIGH, EXTRA and MAX; at `medium` leave out both the 🟣 and the
  effort. A session whose work is finished and merged
  starts its title with a green ✅ DONE (owner, 29 Dec: "session nào xong
  thì m cho có icon DONE màu xanh lá cho t biết nha"), in place of any 🟣
  or 🔴: "✅ DONE · Đổi tên 1.000 xu (#2085)". Never while a PR of its own
  waits to merge, or it owes a check or an answer.

- **Fix security holes without asking** (owner, 4 Dec): a hole in the
  game's own code or database (a function players can call that only the
  server should, a check the client can skip) is fixed like any bug, in
  the usual lanes, with a test that proves it is closed. Keep how to
  exploit it out of the repo and the PR, which are public: name the fix,
  not the attack. Tell the owner after, in your summary. A fix that would
  delete or expose player data, rotate a secret or change an account or a
  production setting outside the repo still asks first.
- **The owner lives in the US** (Orange County, California), though they
  write in Vietnamese (owner, 23 Nov). Give times in US Pacific time
  (`America/Los_Angeles`, PT), schedule check-ins and scheduled tasks in
  that zone, and assume US devices, stores and conventions. Answer in
  Vietnamese when they write in Vietnamese, but never assume they are in
  Vietnam or on Vietnam time.

## Product UI priorities

Mobile landscape is the primary target for the App Store and Google Play
launch: verify small phones and safe-area insets before desktop polish.
Keep new content driven by shared data rather than floor/boss-specific UI
branches. For Spire updates, follow [the content guide](docs/spire-content-guide.md).

**One look: Poster** (owner, 27 Nov). Every player gets Poster
([docs/ui-themes.md](docs/ui-themes.md)), so new or changed UI is styled in
`apps/client/src/themes/poster/`, every selector under
`:root[data-ui="poster"]`, and judged in Poster. It is the only look: the
look the game had before is gone from the code (owner, 29 Nov), and the
whole visual suite runs in Poster. The shared stylesheets Poster sits on
(`style.css`, `ui/`, `screens/`) still hold rules from that look, which
Poster overrides; when you find one Poster always overrides, delete it.
Poster's computed colours can come back as `oklch(…)`: resolve them through
a canvas before comparing RGB.

**Colour means something, the same everywhere** (owner, 27–29 Nov; again
5 Dec: "nhớ apply luật design, như nút thoát ra sẽ là màu đỏ"). Every new
or changed screen follows the colour standard in
[docs/ui-themes.md](docs/ui-themes.md) ("Colour that means something",
"Text colour"), so players learn it once:

- **Red is leaving and danger:** a button that leaves something (a room, a
  party, a match, a queue, a pick room) is red. So is one that can't be
  taken back (remove, kick, delete), and that one confirms with
  `confirmModal({ danger: true })`. A panel's own close (the × on its
  masthead) is not leaving and keeps its block.
- **Gold is what to press, and coins:** the main action (PLAY, Join,
  Create, Buy) and every price or coin amount.
- **Cream is what is chosen. Words are ink or cream.** Colour sits only on
  an element, a rarity, a state or how serious a word is, through the
  tokens (`--tx-ok` joinable or online, `--tx-new` new, `--tx-time`
  countdowns and XP, `--tx-hot` urgent, `--sev-*`), never a new hex.

Check a new screen against these before calling it done, and say in the PR
how its buttons map to them.

**Drop the ink box behind words where it can go** (owner, 5 Dec: "chỗ nào
bỏ được ô mực đen cho text thì cứ bỏ, miễn hợp lý"). When you build or
change UI and a word sits in a black ink box only to be read (a label, a
status line, a name or a note over a scene or stage), drop the box and
keep the bare words, with Poster's bare recipe so they still read
(`--bare-ink`, `--bare-word-edge`; on a light scene, ink words or the 2 px
outline: [docs/ui-themes.md](docs/ui-themes.md), "Bare icons on scenes,
blocks in panels"). Keep the box where it is the control or the panel:
buttons and calls to action (PLAY, Buy), menus, panels and dialogs, the
touch controls in a fight, and prices or counters on cards. Check the bare
words' contrast (`poster-contrast.spec.ts`) and say in the PR which boxes
you dropped.

**Look at every UI change before calling it done** (owner, 22 Nov): take
screenshots (`VISUAL_SHOTS=<folder>`, or a page.screenshot) at a small
phone in landscape (667×375 and 844×390, plus 852×393 with the Dynamic
Island inset) and at desktop, open, closed and in each state, and check
them box by box:

- Every button, icon and word sits centred in its box, with even padding
  and no empty band left on one side (a label pushed to the top of a round
  button, a count off its badge).
- Text reads in full: no "…" on what matters and no word broken over three
  lines in a narrow column. Make the box wider or the layout simpler first.
- Rows line up: same height, icons in one column, numbers right-aligned
  with tabular figures; badges and rings match the Lobby's.
- Buttons fit their words, and neighbours match (owner, 28 Nov): a button
  is long and tall enough for its label and icon, with even padding.
  Buttons side by side, in one column or in one panel share one size (the
  widest label's) and line up on one edge, so the panel reads as one set
  (Settings: PLAYER CARD and LOG OUT the same width, every row's button on
  its column's right edge).
- Nothing overlaps or covers another control, the safe areas or the
  playfield's middle; touch targets stay at least 44 px.
- Fewer buttons beat more: when two controls do the same job, keep the one
  players should use and drop the other.
- Color goes mainly on words and icons, not on fields (owner, 22 Dec, after
  seeing two full-color looks: "hơi rối, giữ như cũ đi, nói chung màu sắc
  cho text với icon chủ yếu thôi"). A word or icon takes a color where it
  tells the player something (a state, a rarity, an element, a rank,
  coins, XP, a mode), from the tokens; words that are only read stay cream
  or ink. When in doubt, leave it plain; the Lobby's six menu icons stay
  cream (owner, 22 Dec). This replaces one rule only, the
  5 Dec "Colour, never one colour", which asked for a lively color on
  every button, tile and card of a set and a colorful backdrop: add no new
  colored bands, fields, rays or tiles behind icons. What has a color
  field today keeps it: the PLAY mode cards their mode's (`play-modes.ts`
  TILE_FIELD), red for leaving, gold for the main action, cream for what
  is chosen. What sits on a field stays readable: ink on a light one,
  never the field's own color.
- Leaving is red (owner, 5 Dec): every exit, leave or quit button in the
  game (leave a room, a match, a screen's way out) is red (`--hot-fill`
  with white icon or words), so it is recognised at a glance. A plain
  "close" (×) on a sheet is not an exit.
- Every small mark is whole at 3–4× zoom (rule 11 above): icons,
  hearts, stars, badges, rings, frame edges, marks and label ends.
- The game world agrees with its art: what looks solid (a wall, a basin, a
  dock's edge) is solid for walking, and props in hand (a rod, a cup) sit in
  the hand, clear of the face.

Fix what the screenshots show before merging, and say in the PR what you
looked at.

**Pictures for the owner to approve look like the game** (owner, 17 Dec:
"lúc làm hình minh hoạ cho t duyệt thì phải xài hình gần giống trong game
thật để dễ cho t xét duyệt và ko bị confused"). Every picture sent to the
owner for approval (a skin, a pet, art, a screen) is taken from the game
itself or drawn the way the game draws it: the live rig, the Lobby, a
fight or the screen in the visual harness, with the game's own layer
order in each view, its sizes, background and effects. Never a
hand-stacked contact sheet or a drawing path the game doesn't use: a
first-round Cindrake sheet stacked every view in the front's order and
showed a horn under a flame and arms over the back that the game never
draws (#1401). Zoomed crops are fine when cut from such a picture. Label
each picture with what it shows (main or the PR, the view, the stage).

**Keep the README current** (owner, 27 Nov): README.md is the game's public
face. When a change alters what a player sees (a screen, the HUD, the
Lobby, the Plaza, a raid, a new mode, fighter or feature), update the
README in the same PR: its words ("What's in the game", checked against the
code) and its pictures in `docs/readme/`. Retake the pictures it changes
with `npx playwright test --config scripts/readme/playwright.config.ts`
(`SCENES=lobby,plaza` for some) and `python3 scripts/readme/to-webp.py`,
look at each one as above, and say in the PR which you retook
([docs/development.md](docs/development.md), "README pictures"). A change
nobody sees in those pictures or words needs no README change.

**Six languages** (owner, 3 Dec): English, Vietnamese, Spanish, Simplified
Chinese, Japanese and Korean, each cute, funny and Gen Z, never rude
([docs/localization.md](docs/localization.md): the voice, the glossary and
which screens are done). **English included** (owner, 4 Dec): every new or
changed English line in the game is written in that voice from the start,
by the rules in docs/localization.md, "English (en)": plain buttons, the fun
in notes, toasts, rewards and flavour, warnings exact, legal wording
untouched. The website has a voice of its own in all six (owner, 31 Dec):
warm and funny, never Gen Z, gruff or childish (docs/localization.md, "The
website's voice"). **American English, never British** (owner, 27 Dec:
"ghi nhớ dùm t là chúng ta dùng tiếng anh mỹ chứ ko phải anh anh nha"), in
everything players, viewers or readers get: the game, the website, stores,
posts, films and captions (color, gray, center, canceled), and every
recorded or generated voice speaks with an American accent, in the story, a
film or a Reel. On a translated screen (most are: its table) every word
goes through `t()` from `apps/client/src/i18n`, with the line in all six
languages of its area folder (`i18n/areas/<area>/`) in the same change; look at the longest
languages (Spanish, Vietnamese) at 667×375 too. Vietnamese headings are
Oswald, not Anton, and a one-line box that cuts its overflow cuts their
marks unless it has room above them (`themes/poster/vietnamese.css`,
docs/localization.md, "Vietnamese marks need room"). Every player has the
languages (owner, 4 Dec): the phone's language at first, Settings → Display
→ Language or the title screen's MENU → Language to change it; open the
game with `?lang=vi` (es, zh-Hans, ja, ko) to see one. Legal
wording (age gate statements, account deletion, privacy, terms, store
listings) stays in English in every language (owner, 4 Dec).

**Text fields a button opens** (a form, a code box, a name to change):
focus them with `focusForTyping(field)` from `apps/client/src/screen-pin.ts`,
never `field.focus({ preventScroll: true })` and never `select()` straight
after `focus()`. On iPhone both keep Safari from lifting the field above the
keyboard, so it sits under the keyboard until tapped again (#287, #303).
To have the text selected as well, pass `{ selectAll: true }`; it then
selects only where there is a mouse, not on a touch screen.
`tests/unit/screen-pin.test.ts` fails on either pattern in client code.

**Less motion is the player's switch, never the device's** (owner, 27 Nov):
Settings → Reduce motion, off by default
(`apps/client/src/reduced-motion.ts`). The game used to follow the phone's
accessibility setting, and an iPhone with Reduce Motion on got a much stiller
game without being told. In code read `reducedMotion()`; in CSS write the
rule under `:where(:root[data-motion="reduced"])` (in a theme,
`:root[data-ui="poster"]:where([data-motion="reduced"])`), which weighs what
the rule weighed in its media query. Never `@media (prefers-reduced-motion)`
or a `matchMedia` of it: `tests/unit/reduced-motion.test.ts` fails on either.
Visual specs keep asking the browser (`emulateMedia({ reducedMotion:
"reduce" })`); the harness passes that to the switch
(`tests/visual/harness/motion-asked.ts`).

**Inline scripts in `apps/client/index.html` are allowed by hash** in the
game's Content-Security-Policy (`apps/client/security-headers.json`,
`docs/static-frontend.md` "Security headers"). Changing one means a new hash
in that file and in Render's headers in the same rollout, Render first, or
the CSP blocks the script for every player. `tests/unit/security-headers.test.ts`
prints the new hash; the Live headers workflow opens an issue on drift.

## One look of a thing, everywhere

When a thing is redrawn, its old look goes from the whole game (owner,
1 Jan: "mọi thứ nên được đồng bộ xuyên suốt game 2.0, cho nên những cái cũ
thì bỏ đi đừng xài và cho xuất hiện trong game nữa nha"). A player who reads
about a place in the story and then fights there sees the same place. This
holds for every session on both accounts:

- **Every place that shows it changes too:** the fight, the comic, the
  briefing, results, cards, posters, icons, stickers, portraits, the map,
  the tutorial and the loading pictures. The PR that redraws a thing lists
  the places it found and who changes each, and all are in before the
  version ships.
- **Then the old drawing goes:** no screen and no fallback shows it, and its
  files are removed once nothing uses them. Ids, server rules and data that
  apps already in players' hands need stay.
- It removes no feature, and what has no newer look stays. New art still
  goes to the owner first. Pictures the owner chose to keep (the loading
  paintings) stay until they say otherwise.

## Designing skins: one costume from every side

A skin is judged from the front, the side and the back, at battle size
(owner, 4 Dec). Before calling a skin done, render it in all three views
(`creatureSvg(id, "down" | "left" | "up", …, { skin })`) next to each other
and check:

- **The back is the same garment as the front.** Draw it through the kit's
  `garment` (`backUnder`, `aoDaiBack`), which cuts it from the champion's
  own back pattern (`fashion-fits.ts`) with the same edge as in front; never
  a free box the width of the body. A piece seen from one side (a cape, a
  back panel, a sash) shows from the others too, behind the body.
- **Hats sit on the head, not in it.** A hat, cap, crown, helmet or band
  rests on the crown of the head at a height that looks worn in every view:
  its brim at or above the brow, the dome over the skull, clear of the eyes,
  with the ears or crest where they would really come out. It never looks
  sunk into the middle of the forehead or floating, from front, side or
  back.
- **Design a hat for the side view first** (owner, 9 Dec: a sombrero sat
  halfway down the head in profile, bare scalp above its brim: "đâu có
  thuận với tự nhiên"). A hat's crown is as wide as the head where it sits
  and covers the skull above its brim; the brim rings the head above the
  brow, its far half behind the crown. Draw brimmed hats, caps and cone
  hats with `hatOn` / `coneOn` (`skins/head-fit.ts`), which build them from
  the champion's measured head outline in each view, never from one centre
  point and a guessed width. Look at the result with
  `npx tsx scripts/skins/contact-sheets.ts`;
  `tests/visual/costume-fit.spec.ts` fails on scalp above a hat's brim.
- **Layer each piece by where it really is in each view** (owner, 12 Dec:
  a back view drew angel wings behind the head and body, so the body hid
  them: "góc sau lưng cánh phải che những gì cần che"). Work out what is
  nearer the camera in front, side and back, and draw that on top. Wings,
  capes and back pieces that grow from the back sit behind the body from
  the front, in front of it from the back (over the shoulders, upper back,
  the garment's back and the head: from behind, the head never covers any
  part of anything on the back, wings, shells, capes, packs, fins and
  props alike; owner, 14 Dec: "tất cả những gì thuộc về phần lưng đều
  phải được nằm trên phần đầu"), and near side in front, far side behind, in profile. This
  holds for a champion's own look as well as every skin. A halo or ring round the head has
  its near arc in front of the head and its far arc behind it, from every
  side. Check the three views side by side before calling it done.
- **A halo is never covered by the head** (owner, 14 Dec: "vòng hào quang
  trên đầu ko được bị bộ phận phần đầu overlay"): no ear, antenna, crest,
  horn or other head part is drawn over any part of a halo, in any view or
  stage. Float it clear above the tallest head part, or draw the whole
  ring over them, from the head's measured outline.
- **Zoom in on every view while you design** (owner, 14 Dec: a side view
  drew angel wings over the champion's near arm, missed on a contact sheet
  at sheet size: "lúc thiết kế nhớ zoom to lên tất cả các góc nhìn"). Look
  at front, side and back, each stage, enlarged (about 3× the sheet, one
  champion at a time), not only on the contact sheet. Check where pieces
  meet the body: arms, hands and held props in front of wings, capes and
  back pieces in profile; hats on the head; nothing hidden or cut. The
  battle-size view comes after, as a check that it still reads.

Details: `docs/fashion-collections.md` ("The Legendary finish",
"Legendary headwear and props", "A hat is worn: the side view first").

## Anatomy first: how a body is built, in every view

The owner caught legs growing out of a sitting belly in the film's drawings
(27 Dec: "Chân lúc ngồi bị lên vùng bụng quá, nên thấp xuống vùng mông chứ.
Yêu cầu m nghiên cứu anatomy kĩ hơn"), then made it a rule for what comes
next: "Từ giờ áp dụng anatomy vào để vẽ cho phim và những thiết kế góc nhìn
trong game luôn nha. Hiện tại ok rồi. Áp dụng cho tương lai". It holds for
every **new or changed** drawing of a body, in the film and in the game:
champions, skins, bosses, pets, comics, stickers and posters, from the front,
the side and the back. What is already in the game stays as it is.

- **Study before you draw.** Work out where the joints are (shoulder, elbow,
  wrist, hip, knee, ankle), how a person and that animal really hold the pose,
  and what carries the weight. Draw the construction (torso, joints, ground
  line) under the figure first, and keep it for the check.
- **Arms** grow from the shoulder at the body's side, never from the chest,
  neck or cheek. The elbow bends the way an elbow can. An arm keeps its
  length in every pose and view (at most 1.1 times its resting length;
  Shadopus alone has long arms): what is out of reach, the body moves to.
- **Legs** grow from the bottom of the pelvis, hip width apart, never from the
  belly. Sitting, the hip is in the body's lowest quarter, and the bottom, the
  underside of the thigh and the heel rest on one ground line; from the front,
  the legs leave the bottom's two corners toward us. Feet are big, short and
  round, hands smaller.
- **Hands and feet** keep their game look: soft mitts, two short creases, no
  thumb, Mossloth's long claws. The back of a hand faces out in front view; a
  thing held is really gripped.
- **One body, every view.** Front, side and back have the same lengths, the
  same joint heights and the same parts, the near ones over the far ones.
- **What is in front, what is behind** (owner, 27 Dec, after a bag's rim cut
  across the arm hugging it, a scarf's tail lay over a raised arm and a belly
  showed through a shoulder: "Từ giờ m cũng phải để ý kĩ thứ tự trước sau của
  mọi vật thể + cơ thể nha"). Before drawing, write down each view's order
  from far to near, for every body part, piece of clothing and object. From
  the side: far arm, body, scarf or strap, the thing held, near arm. A thing
  hugged sits between the two arms; the near arm crosses it in one unbroken
  shape from the shoulder to the paw. What goes behind a thing comes out
  again beyond it, in line. Limbs are solid: nothing shows through them, and
  a soft join changes their colour, never their opacity. Look at every
  crossing at 3x, and in motion check that the order never flips by itself.
- **Moving too.** Look at a run, a jump, sitting down and falling frame by
  frame: joints stay on the body, nothing stretches, weight goes to a foot.
- **Bosses have no pointed teeth** (owner, 27 Dec, on the angry ram: "có răng
  nanh nhìn hơi sợ", then "Mấy boss kia có răng nhọn thì cũng bỏ luôn nha").
  No fang or spike in any mood, view, skill, poster or sticker. Anger shows in
  the brows, eyes, cheeks, nose, pose and body; where teeth help, a flat row
  with rounded corners.
  One exception: Inkpurr, a cat, keeps two small, short, rounded upper fangs
  (owner, 28 Dec: "con mèo thì nên có nanh"), cute, never scary.
- **Check** at 3x with the construction lines drawn on top, today beside new,
  before the owner sees it. Where a script draws the body, let a test measure
  the joints and lengths. A body without legs or arms (a lantern, a snail)
  gets the same questions about its own parts: what holds it up, where each
  one is fixed.

## Cosmetics show at every graphics level

Players took Low graphics and Reduce motion for a broken game: auras,
entrances and skin effects were simply missing (owner, 22 Dec: "Làm theo
luật mới"). Five rules for anything a player can own or see in a fight
([docs/network-performance.md](docs/network-performance.md), section 31):

1. **What a player owns never disappears.** Aura, entrance, victory, skin
   effects and pet show at every level; a weak phone gets a lighter version
   (fewer pieces, or a still one), never none.
2. **Low cuts in this order:** sharpness and decorative particles, then
   background scenery, then other players' cosmetics, and your own last.
3. **Reduce motion is calmer, not off.** What would move is a still moment
   of its own drawing that fades in and out. Never full motion: some
   players turn it on because motion makes them dizzy.
4. **Design for mid-range to high-end phones first.** High and Medium are
   as beautiful as they can be; Low has to play smoothly and be complete.
5. **The limits stay.** Attack warnings are clear at every level, and High
   stays smooth on a mid-range phone.

So a new cosmetic, or a new place that shows one, is looked at on High,
Medium, Low and with Reduce motion before it is done
(`scripts/cosmetic-levels/`). Never write `if (lowGraphics()) return` or
`if (reduced) return` around something a player owns: draw its lighter
version there.

## Effects fade in and out, never blink

Visual effects (sparkles, glints, flashes, icons, highlights) appear and
disappear with a fade, an alpha ramp in canvas or CSS, never a hard switch
on or off at full strength (owner, 16 Dec: "những hiệu ứng chớp hiện/tắt
trong game từ giờ nên được thiết kế fade sẽ thẫm mỹ hơn"). A flash meant
as a warning may still be quick, but it ramps in and out over a few
frames. Reduce motion keeps its own rules. The rule is for magic and soft
effects (sparkles, glints, auras, rings, skill effects) and UI pops:
lights that blink hard in real life (neon signs, LEDs, arcade or marquee
chase lights, aircraft beacons, in the Lobby dens and scenery) keep their
hard blink, to look real (owner, 16 Dec). Nothing flashes more than about
3 times a second, for players sensitive to flashing light. Example: the Founder aura's
front-gem glint (`frontGlint`, `risingGlint` in
`apps/client/src/skins/founder-aura-fx.ts`; `tests/unit/founder-aura.test.ts`
checks its alpha never jumps between frames).

## New entrances and victories: a scene of their own

Every new entrance or victory, in a gift, an event, a season, a reward or
the Shop, is invented and drawn the way the redrawn ones are (owner, 23 Dec:
"từ giờ về sau nếu có đợt nào ra mắt quà tặng hiệu ứng victory hoặc entrance
mới thì phải sáng tạo và design theo hướng đang làm như hiện tại cho đẹp mắt
và cuốn hút"). This holds for every session on both accounts. Read
[docs/signature-effects.md](docs/signature-effects.md) before you draw. In
short:

- **One object or little scene you can name** at phone size, even without
  its colours, that suits the gift's own theme. Its idea and silhouette are
  new: check it against that doc's "Done" table. Never an old piece in new
  colours, nor the old recipe of a floor ring, a burst and drifting bits.
- **Real form and material:** light from above, a shaded side, a shadow
  where it stands, on the feet's line and behind the fighter.
- **It tells a small story:** it arrives, has its best moment, and leaves
  with a fade or sinks whole into the floor.
- **A gift is made with the same care as a Shop piece.** It keeps its
  tier's room and frame budget, and Low keeps the object.
- **Before it ships:** clips from a real match, on a light and a dark court,
  go to the owner or to the coordinator approving for them; then add its
  row to the "Done" table.

## New auras: a thing with a name, calm at your feet

Every new or redrawn aura, in the Shop, a gift, a raid, a season, a level
or an event, is made the way the 13 redrawn Shop auras are (owner, 23 Dec:
"ghi luật mới vô ghi nhớ giống hiệu ứng victory và entrance"). This holds
for every session on both accounts. Read `docs/shop-auras.md` before you
draw. In short:

- **A thing you can name from its silhouette** (a doughnut, a tide pool, a
  crown of crystals), with form, material, light from above and a shadow,
  that suits where it comes from. No two silhouettes match. Never a ring of
  dots or diamonds, nor an old aura in new colours.
- **Calm and in nobody's way.** It is worn all match: inside the team's
  ring, under the name and health bar, below the face, the feet in sight.
  Nothing hangs from a chin, from the front, the sides or the back.
- **Never like a warning:** no red or violet light on the floor, no pulse,
  nothing closing in. It turns slowly and repeats without a jump.
- **Richer with rarity,** in shape and material. Low keeps the thing and
  drops the extras; Reduce motion holds it still.
- **No heavier than its rarity's heaviest,** measured with six fighters.
- **Before it ships:** worn by all 18 champions, on a light, a dark and a
  green court, in the Lobby and the Shop, with a clip, to the owner or the
  coordinator approving for them. Its description names what is drawn, in
  all six languages.

## Painting scenery: the dens' and the comic's look

Every new or redrawn scene (a den, a comic backdrop, the Plaza, a world
map, a court's surroundings) is painted the way the Lobby dens and the
story comic's backdrops are (owner, 21 Dec: "ghi lại cho t phong cách
thiết kế phong cảnh ... Thêm vào docs luôn đi"). Read
[docs/scenery-style.md](docs/scenery-style.md) before you draw. It covers:

- painted once by a script and shipped as pictures;
- the thin warm pen;
- one sun, with shade and hanging things that obey physics, and light kept
  live;
- textured materials and haze;
- no words in a picture;
- nothing in front of the fighters;
- nothing odd or against nature: at 3x, what holds each thing up, where
  each string and path ends, which way each shadow falls (owner, 21 Dec);
- composited motion;
- checking before the owner sees it.

## Perspective and physics: measure it in Blender

Anything drawn that is seen from more than one angle, or that has to obey
physics, is measured on a simple 3D model first (owner, 28 Dec: "những gì
cần tới vẽ theo đúng vật lý và perspective với các góc nhìn và góc quay
khác nhau, m cân nhắc tham khảo blender nha", after a crate in the film
showed the same face whatever the camera did). This is for props, vehicles,
buildings and rooms, a figure holding, hugging or climbing something, and
things that fall, tumble, hang, cast a shadow or mirror in water.

- **Blender is the measure, not the picture.** Block the thing out (`bpy`
  from PyPI, CPU is enough), set the shot's real camera, and read from it
  which faces show, where edges run, what covers what, where shadow and
  mirror fall. The picture stays our own 2D drawing, in its line weight,
  colors and light from above.
- **One thing, one model.** Its size and marks are the same in every view,
  and one shared function draws it from the camera's numbers. Never one
  front view pasted into every shot.
- **Show the measure beside the drawing** when a new thing is approved:
  front, three-quarter, side, back, from above and from below, as far as
  they are used.
- **Use judgment.** A flat icon, a thing only ever seen from the front, or
  a small fix needs no model.

## Comics: feet on one line, nobody inside a thing

The owner measured a comic page with a line (22 Dec): Lumoth stood on a plant
pot, and four friends in a row had their feet at three heights ("soi kỹ chỗ
đứng của từng nhân vật"). In every comic panel, and any picture with figures
on a ground:

- **Read the scene's perspective before you place anyone** (owner, 22 Dec:
  "Nhớ phân tích khung cảnh để hiểu rõ perspective trước khi đặt nhân vật").
  For each backdrop, note first: where its eye line (horizon) is, where the
  walls meet the floor, which strip of floor is open to stand on, and the
  foot of every pillar, pot, step and bench in it. Then place: feet only on
  the open strip, and size by depth: a figure's height goes with how far its
  feet are below the eye line, so the same champion further back is higher
  up AND smaller by that much. Keep the notes beside the backdrop, so the
  next page reads them. A flat, head-on scene with no depth takes one row.
- **One row, one line.** Figures side by side share the same `spot.bottom`.
  A different height is allowed only when it is meant to be seen: a second
  row clearly further back (higher up the floor, drawn smaller, behind the
  front row), somebody on a step or a rock, or in the air.
- **Nearer covers further.** Whoever's feet are lower in the picture is
  nearer and is drawn on top. A figure drawn in front of a pillar, a pot or
  a bench has its feet below that thing's foot; one that stands behind it is
  covered by it. Never feet or a shadow on the side of a thing.
- **Check with a line.** Draw a line under the feet of each row at 3x, at
  the camera's resting place and along any walk, at 667x375, 852x393 and
  desktop (a backdrop can slide against the figures between shapes), and
  look at what each foot and shadow rests on.

## Courts have no background ambience

Courts have no background sound (owner, 10 Dec: "bỏ hết mấy cái tiếng
đó đi. Xoá luôn đừng bao giờ thêm lại nếu có design sân mới"): no crowd,
sea, forge or wind bed and no knockout drum, on any court, new courts
included. A match plays its recorded song and the sound effects only.
`tests/unit/no-court-ambience.test.ts` fails if one comes back
([docs/music.md](docs/music.md), "Courts have no background sound").

## Line weights

Some art has a line-weight standard, set by the owner. Draw at the usual
widths; a shared constant thins the lines where the picture is made. Never
bake the factor into a drawing, and never make the picture outside that
path. A dark line laid under a coloured line of the same shape is its
outline: only the dark edge showing past the colour thins.

- **Champions, skins and pets: 0.8** (owner, 6 Dec, for everything from now
  on). `OUTLINE_WEIGHT` in `apps/client/src/art-outline.ts`, applied in
  `creatureSvgRenderer` and `petLayers`. Draw a champion's outline at 2.1 and
  a pet's at 2, and never build a picture from `creatureLayers` without
  `outlined`. Tested by `tests/unit/art-outline.test.ts`
  ([docs/art-line-weight.md](docs/art-line-weight.md)).
- **Lobby dens: 0.6** (owner, 5 Dec). `INK_LINE` in
  `apps/client/src/lobby-dens/kit.ts`, applied by its `svg()` to ink lines
  drawn at the old widths (outlines 2–5). Tested by
  `tests/unit/den-ink.test.ts` ([docs/lobby-dens.md](docs/lobby-dens.md),
  "Drawing a den"). The dens are painted by a script and shipped as
  pictures, never painted in the game (painting at every start made the
  Lobby slow and turned main red, 8 Dec): after changing a den's drawing,
  its painter or `lobby-dens/kit.ts`, `paint-kit.ts` or `scenery.ts`, run
  `npx playwright test --config scripts/den-paint/playwright.config.ts`
  and commit `lobby-dens/painted/` in the same PR
  (`tests/unit/den-painted.test.ts`; docs/lobby-dens.md, "Painted when
  the game is built").
- **The Plaza's trees, bushes and boulders: 0.6** (owner, 6 Dec), the
  dens' pen. `TREE_LINE` in `apps/client/src/hub-art/tree-line.ts`, applied
  in `hub-art/gfx.ts` to each canopy's and bush's rim (filled discs past
  each leaf ball, drawn as `r + rim(offset)`), the pines' outline, the
  trunks' outline and the boulders' outline (`rim(width)`). Tested by
  `tests/unit/tree-line.test.ts` (docs/hub-redesign/PLAN.md, "Line
  weights").
- **The Plaza's ducks: 0.6** (owner, 8 Dec: "nét to quá"), the same pen:
  `rim()` from `hub-art/tree-line.ts` on every outline in the ducks' art
  (`hub-art/gfx-animals.ts`). Tested by `tests/unit/duck-line.test.ts`.
- **PvP courts, raid arenas, the Spire and the Plaza (except its trees,
  bushes, boulders and ducks) stay as they are** (owner, 6 Dec: "như vậy là đẹp
  rồi"; for the rest of the Plaza, "nếu không có khác biệt thì đừng sửa
  gì", since a thinner pen made no visible difference). They keep their
  current widths: don't thin them.

## Code stays tidy, easy to debug and easy to change

Every change leaves the code at least as tidy as it found it (owner, 12 Dec:
"sắp xếp code gọn gàng ngăn nắp dễ debug và update cho tương lai", the way
[docs/code-health-plan.md](docs/code-health-plan.md) is cleaning up
`server.ts` and `main.ts`). Hold yourself to it from the first draft:

- **One job per file and per function.** New code goes in the module that
  owns its job (`handlers/`, `net/`, `app/`, a screen's own folder). It
  doesn't go at the bottom of `main.ts` or `server.ts`, which the size caps
  in `tests/unit/file-size-cap.test.ts` hold down. A file that keeps
  growing gets split along its jobs. Don't add another section to it.
- **State in one place, changed one way.** Shared state lives in one
  module with named setters (`app/app-state.ts`, `RoomRecord`). It is not a
  new module-level `let` written from several places. A value that is read
  later is read live, not copied.
- **Names and shapes say what things are.** Clear names, typed data and
  schemas at the edges. The same thing is never two near-copies: reuse or
  extract the shared part.
- **Easy to debug.** Errors say what failed and with which input. Logs
  carry the room, match or step, never player data. A fix comes with a
  test that fails without it.
- **Easy to change later.** Content comes from shared data, not from
  branches for one champion, floor or screen. A pure move is its own PR,
  apart from behaviour changes, so each can be checked and reverted alone.
  The PR says what moved and what changed.

## What goes out uses the latest information

Anything published about the game (Instagram, the website, the README,
store listings, patch notes) states the game as it is on main now (owner,
6 Dec: "từ giờ về sau nhớ dùng thông tin mới nhất"). Before it goes out,
check every number and name in its words and pictures against the current
code (`packages/shared` RULES, arenas, champions, `apps/server`), never
against an older post, picture or doc, and read numbers from the code where
a generator can. Instagram details: docs/instagram.md, "Keeping the
pictures current".

## Rewards: worth the player's effort

Before you set or change any reward (coins, Void Shards, XP, titles,
cosmetics, prizes), think it through yourself and put the numbers in the
PR (owner, 4 Dec):

- **What the same time already pays.** Coins a minute from a match against
  people, Golden Hour, raids, the Plaza and missions
  ([docs/pvp-rewards.md](docs/pvp-rewards.md),
  [docs/economy-review.md](docs/economy-review.md)). A reward that pays less
  than the matches that earn it reads as "a bit extra", not a goal.
- **What it buys.** Its share of a Shop price (a Legendary skin is 5,500
  coins) and of a player's day.
- **Who gets it, and how often:** with today's few players, nearly everyone
  who plays places; a new player and a veteran should both find it worth
  their time.
- **What farming could get:** two accounts playing each other, bots, the
  daily caps.
- **Something only it gives** (a title, a frame, a badge others see) often
  draws more than coins.

Coins, shards and cosmetics only: real money still needs the owner first.

## Raid boss ids are the old names

The seven raid bosses got new identities (14 Nov), but their ids stayed,
because the database's runs, rewards, clears and cosmetics point at them
and older app versions send them. So `gloomshade` code is Inkpurr, not a
retired boss: never delete or rewrite boss code as "old" by its id
(`packages/shared/src/raid-roster.ts` has the list).

| id            | Boss                   |
| ------------- | ---------------------- |
| `grumblecrag` | Cragmuff               |
| `tidewyrm`    | Tidelotl               |
| `gloomshade`  | Inkpurr (Lantern Yard) |
| `somnara`     | Snoozaku               |
| `prismatail`  | Prismell               |
| `emberwing`   | Lumiwick               |
| `storm-twins` | Storm Twins            |

Renaming the ids needs a migration on player data: ask the owner first.

## Running tests quickly

The full visual suite (`tests/visual`, Playwright) has over 100 files and is
slow on one machine: the config runs **one worker** on purpose, and the
`panel-scroll` sweeps alone take over half an hour. CI splits it into thirty
shards of about equal running time (`.github/workflows/ci.yml`,
`scripts/visual-shards.mjs`, from each test's CI time in
`tests/visual/durations.json`). When the shards drift apart (new or slower
tests), run `node scripts/visual-durations-from-logs.mjs <run id>` on a green
full run of main and commit that file (or download the run's
`visual-durations` artifact over it); `node scripts/visual-shards.mjs --plan 30`
shows the split. Locally, don't run all of it: run what the change touches, in
parallel, in the background.

**1. Unit and integration tests first** (about 2–3 minutes for all):

```bash
npx vitest run tests/unit tests/integration
```

Run only the files you touched while working (`npx vitest run tests/integration/friends.test.ts`).

**2. Visual tests: pick the specs for the change.** Find them by the DOM ids,
classes or screen names you changed:

```bash
grep -l "pz-card\|pz-treats" tests/visual/*.spec.ts
```

Then run those with:

- `PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`, the
  Chromium already in the cloud container (don't run `playwright install`);
  check the path with `ls /opt/pw-browsers`.
- `--trace off`: traces cost a lot of CPU.
- `--workers=2`: twice as fast with 4 CPUs. Keep the timing and frame-rate
  specs on one worker, by themselves: `battle-performance`, `pvp-performance`,
  `roster-smooth`, `graphics-quality`, `ui-motion`, `touch-recovery`,
  `cosmetic-displays`, `panel-open-budget`.
- `-g "<part of a test title>"` while iterating on one test.
- Name spec files by path (`tests/visual/spire.spec.ts`). A bare word is a
  pattern on the whole path, so in a checkout like `/tmp/wt-spire` the word
  `spire` matches every spec.

```bash
PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome npx playwright test --config tests/visual/playwright.config.ts tests/visual/lobby.spec.ts tests/visual/plaza.spec.ts --trace off --workers=2 --reporter=line
```

**3. Keep `panel-scroll.spec.ts` apart.** It sweeps every panel at four
screen sizes. Run it only when a change can affect panel layout or
scrolling, in its own background run, at the same time as the other specs:

```bash
PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome npx playwright test --config tests/visual/playwright.config.ts panel-scroll --trace off --workers=2 --reporter=line
```

**4. Long runs go in the background** (`run_in_background`, output to a log
in the scratchpad) with a watch on the log for the `passed`/`failed`
summary. Don't block on them. The line reporter writes terminal codes at the
start of lines, so strip them before looking for failures, or a failed test
(`  1) tests/visual/...`) slips past the search:

```bash
sed 's/\x1b\[[0-9;]*[A-Za-z]//g' run.log | grep -E "^\s+[0-9]+\) |^\s+[0-9]+ (passed|failed|flaky)"
```

Don't edit source files while a run is going: the harness's Vite server
reloads the page and tests fail with "Execution context was destroyed".
Meanwhile, the typecheck and build:

```bash
npm run -s typecheck && npm run -s build
```

Other notes:

- The visual harness serves the client from
  `npx vite --config tests/visual/vite.config.ts` on port 4179 and reuses a
  server already running there. After changing the harness or its fakes
  (`tests/visual/*-fake.ts`), stop that server (`pkill -f tests/visual/vite.config`)
  so the next run starts a fresh one.
- `VISUAL_SHOTS=<folder>` saves a screenshot of each `snap()` to look over.
- A visual test that must not pass by luck: break the fix on purpose, check
  that the test fails, then restore the fix. Restart the harness server
  first (`pkill -f tests/visual/vite.config`): Vite can keep serving a
  stylesheet you just removed, so the broken run passes falsely.
- Measure an opened dialog, sheet or panel only after `await settle(page)`
  (`tests/visual/helpers.ts`; `box()` and `layoutProblems` call it). Their
  open animations scale them, and CI's slow renderer can still be at the
  first frame, so a 44 px control reads short (#703, #715, #719).
- After `setViewportSize` on an open screen, wait for what the screen itself
  sets for the new size before measuring. It hears of the window a moment
  later, and a wait that already held at the old size reads the old layout on
  a slow runner (`laidOutFor` in `tests/visual/plaza-control-place.spec.ts`,
  26 Dec).
- A visual test's time budget is the suite's 90 s or more
  (`tests/visual/playwright.config.ts`). Write `test.setTimeout` only to
  give a long test more room, about twice its slowest time on CI: CI runs a
  test one and a half to two and a half times slower than the cloud
  container, and one runner can be half again slower than the next.
  `tests/unit/visual-budget-floor.test.ts` fails on a budget under the
  suite's (the issue #1234, 13 Dec: a 60 s budget written before the
  language checks came to its screens turned main red on a slow runner).
- A test that holds a canvas's pixels to the bit calls
  `canvasesInMemory(page)` (`tests/visual/memory-canvases.ts`) before the
  page opens. CI's Chromium draws 2D canvases on its emulated GPU (the
  cloud container's draws them in memory), and on a GPU the same canvas
  calls can anti-alias small shapes a level differently from one painting
  to the next: no test can hold that to the bit (the issue #1447, 18 Dec;
  [docs/match-preload.md](docs/match-preload.md), "Two GPU paintings are
  not the same to the bit").
- Run Prettier only on the files you changed (`npx prettier --write <files>`),
  never on the whole repo.

## Startup size is not a constraint

The game is light and its first load is fast (owner, 6 Dec: "game vẫn còn
rất nhẹ ... Cứ thả ga đi game còn nhẹ mà"): a longer first load is fine as
long as everything is ready after it and little loads in the background. So
load what a player needs up front, not on demand: a screen's code and
styles, pets, anything that would flash in. Keep on demand only another
language (`i18n/locales/`), the battle kit with Phaser (warmed right after
start), big art, admin-only code and the share preview (its stylesheet
must load after the shared UI). `STARTUP_BUDGET` in
`scripts/verify-pwa.mjs` only guards the service worker's file cap
(`maximumFileSizeToCacheInBytes` in `apps/client/vite.config.ts`): when it
fails, raise the two together rather than split code out.

## Keeping battles smooth on older phones

Older Android phones lag when skills go off: effects add drawing work their
GPU pays for per pixel, on top of the court and fighters. Every new champion, skill, effect or battle UI
must stay within what we already ship. Details and measurements:
`docs/network-performance.md` (sections 5 and 8).

- **New champion, skill or effect:** run `tests/visual/effect-budget.spec.ts`
  (all champions, about 6 minutes; `EFFECT_BUDGET_MEASURE=1` prints each
  champion's glow cover, smoke cover and particles without judging). If a
  kit is over a limit, make the effect lighter (fewer or smaller glows,
  fewer particles, shorter trails). Raise a limit only on purpose, and say
  why in the pull request.
- **A new champion's ultimate** gets the moment every ultimate shares on
  its own (the name over the caster, flash, shake, your camera punch:
  `ultimate-moment.ts`). Its art is raised like the other 18 (owner, 4 Dec):
  extra layers behind `fx.lavish` (High and Medium; Low and Reduce motion
  keep the warning and the strike), lines and fills before glow, the
  warning in `fx.essential`
  ([docs/ultimate-moment.md](docs/ultimate-moment.md), "Raising an
  ultimate's art"). Look at its clip frame by frame (`scripts/ult-video/`)
  and add its row to that doc's table.
- **Nothing a match needs is made or fetched in the fight** (owner, 8 Dec:
  "preload everything a match needs, in every mode ... a longer loading
  screen is fine"). Art, textures, restyled layers, pets and music are made
  behind the loading screen (`arenaLoading` and `matchWarm` in main.ts;
  [docs/match-preload.md](docs/match-preload.md) lists what it waits for),
  never on first use. After adding something a fight draws or plays, run
  `tests/visual/match-nothing-loads.spec.ts`: it counts the textures made,
  canvas read-backs, files fetched and audio decoded while a fight runs,
  and all must be none.
- **A canvas never gets an SVG image in a frame** (owner, 15 Dec: Mythic
  skins lagged in the Lobby). A 2D canvas renders an SVG image's vectors
  again on every `drawImage`, and in the browser's GPU process, where the
  game's frame timer doesn't see it. Paint it once and draw the pixels: the
  stages' rigs (`animation/rig-raster.ts`), battles (`fighter-prepaint.ts`),
  the Plaza (`plaza/plaza-sprite.ts`). After changing what a stage draws,
  run `tests/visual/stage-rig-pixels.spec.ts`
  ([docs/network-performance.md](docs/network-performance.md), section 28).
- **A Mythical's still rings are pictures on a canvas, live in a fight**
  (`skins/ring-bake.ts`, section 30 of docs/network-performance.md). A
  stage or the Plaza paints a ring once if it never turns and keeps its
  size and colour (`groundRing(…, still)`, the Goldmend halo's bands); a
  fight's WebGL draws the same strokes cheaper live. A new still ring
  takes the same path; one that grows or turns never does. After changing
  one, run `tests/visual/ring-bake.spec.ts`.
- **Skill effects draw through the effects engine** (`fx-engine.ts`: `fx.g`,
  `fx.floor`, `fx.glow`, `fx.soft`, `fx.burst`, `fx.trail`, or `shot`),
  never with their own scene objects (`tests/unit/effect-rules.test.ts`).
  Only then do the graphics levels, Low's glow budget and the budget test
  see them.
- **Warnings stay full size:** a glow that warns players (a wind-up, a boss
  gathering power) goes inside `fx.essential(() => ...)`, so Low's glow
  budget never shrinks it. Wind-ups (`drawWindup`) and boss art
  (`boss-spell-art.ts`) already are.
- **Battle UI:** never read layout every frame (`offsetWidth`,
  `getBoundingClientRect`, `getComputedStyle` after a style change): measure
  once and cache. `tests/visual/match-flow-budget.spec.ts` counts layout
  reads during a real match, and checks that no fighter art loads mid-fight.
- **Write to the battle HUD through `hud-dom.ts`** (`setHudText`,
  `setHudHidden`, `setHudAttribute`, `setHudStyle`, `setHudDisabled`,
  `setHudMarkup`): they write only what changed. `textContent =` makes a new
  text node each time, and Chromium answers a node going in or out by
  restyling everything a `:has()` rule could reach (about 55 elements for
  each cooldown number, 25 Nov); `innerHTML` never compares equal to markup
  with an icon in it. Read the window's size from `viewport-size.ts`, not
  `innerWidth` each frame (section 20).
- **CSS anywhere in the client counts in battle**, even a closed screen's:
  every HUD change makes Chrome recheck the whole page's rules. Never write
  a broad `:has()`: one followed by a combinator and `*` or a bare tag
  (`.a:has(.b) > *`), or on `body`, `html` or a dialog. Use a class the
  screen's markup sets instead (`profile-view.ts`, `has-account`). Such
  rules twice made battle style work several times heavier (15 Nov; 25 Nov,
  a Pixel 8a at 23–29 fps: `docs/network-performance.md` section 14).
  `tests/unit/css-has-rules.test.ts` catches the `> *` form and any new
  `:has()` on `body`, `html`, `:root` or a `dialog` (the older ones are
  listed there, `KNOWN_PAGE_HAS`: that list may only shrink). After changing
  CSS or battle UI, run `tests/visual/battle-style-budget.spec.ts` (about
  30 s): it counts the elements restyled per recalculation in a real duel.
- **Test scenarios that swap in a new arena** in the same page must carry on
  its event numbering (`a.serial = previous.serial`): the client skips
  events whose id it has passed, so a fresh count silently hides casts.
- **Real phones:** the server logs one `arena-perf` line per match (frame
  rate, slowest frames, stutter share, graphics level, device memory and
  cores; no account) and keeps it for 180 days in the database
  (`arena_perf_reports`, readable with the service role:
  `docs/network-performance.md` section 10). Opening the game with
  `?perf=1` shows the same numbers over the battle, for a player to
  screenshot.

## Balancing champions and skills: measure with Expert and the human-like bot

The owner's players are skilled (owner, 30 Nov). Balance a new champion, a
new or changed skill, or a stat change with **both** balance-only bots in
`apps/server/src/bot.ts`, plus **Hard** as the check (Hard is what players
meet in bot matches), each compared against `origin/main` measured the same
way (a worktree of main), so the change is what moves (owner, 10 Dec: "Ok
làm cả hai đi"):

- **Expert** (`expert` level, `EXPERT_PROFILE`): a skilled player's hands
  and every counterplay, but it dodges 90 – 95% of what is fired at it, even
  from range, which no person does.
- **The human-like bot** (`human` level, `HUMAN_PROFILE`): Expert's hands
  without its look-ahead, but it takes in shots and marks as people do: a
  moment's reaction, and fewer far shots noticed, fewer still while it is
  busy (`HUMAN_PERCEIVE`). Calibrated against real duels of people against
  Hard with `scripts/balance/human-calibrate.ts` (`HUMAN_PERCEIVE` env to
  try other numbers; the duels it replays: `docs/balance-runs/human-vs-hard-duels.json`).

Run Expert first, then the human-like bot, then Hard. Tools:
`scripts/balance/round-robin.ts` (`expert`, `human` or `hard`;
`RR_ONLY=<id>` for one champion's pairings, `RR_COURTS=1` for the courts
players get, `EXPERT_OFF=lookAhead` as the passes measured it),
`scripts/balance/tune.ts`, `scripts/balance/tune-teams.ts`. Targets
(docs/balance-overhaul.md, "Sixth pass"): Expert within about 35–65% and
Hard within about 42–58% in duels; in 2v2 and free-for-all, near the fair
rate. Put the Expert, human-like and Hard numbers, before and after, in the
PR.

**When Expert and the human-like bot disagree, real matches decide.** Read
the duels of people against people in Supabase: read only, aggregates only
(`arena_matches` and `arena_match_players`, `vs_bot` false), never a
player's name or id. Pyranda shows why (kit proposal, 11 Dec): Expert rated
her a hard counter for Coilemur, Shadopus and Astrabun (0 – 1 wins in 48)
only because it dodged nearly every Ember Lob and mortar from range, while
people won 14 of 14 duels with her against them. Say in the PR which
numbers decided and why.

## Database migrations reach production on their own

A push to `main` that adds a file in `supabase/migrations/` applies it to the
production Supabase database (`.github/workflows/migrate.yml`,
`docs/auto-migrations.md`). So a new migration must be safe to run again
(`scripts/check-migrations.mjs <file>` runs it twice on an empty database),
must ship in the same push as the code that needs it, and a migration that
already ran is never edited: add a new one.

**The Supabase connector runs without asking** (owner, 4 Dec):
`.claude/settings.json` allows every `mcp__Supabase` tool, so no click stands
between a session and the production database. The care is yours instead:

- `execute_sql` is for reading (counts, logs, checking a row). Change the
  schema or player data only through a migration file in
  `supabase/migrations/` that ships in a PR, never with `execute_sql` or
  `apply_migration` straight on production.
- Deleting, exporting or exposing player data still needs the owner first,
  asked in your session (see "Claude sessions run this repo" above).

## Merging to main: fast lane or full lane

`main` is production: what is merged goes live, but gathered, not merge by
merge (owner, 31 Dec: "Gom gom lại và redeloy ở những lúc cần thiết thôi",
to save Render's pipeline minutes). The **Deploy live** workflow
(`.github/workflows/deploy-live.yml`) puts main live on the game server and
the game's page once a day, about 4 AM PT, unless main is red. A migration
goes live at once by itself. Start it by hand (Actions → Deploy live, with
the reason) only for what can't wait: a bug that stops people playing, a
security hole, a release or something announced for today, a store build that
needs the new server. Gather what is about to merge first, and see that main's
checks are green. "Merged" is not "live": say which one you mean. Never turn
Render's auto-deploy back on
([docs/static-frontend.md](docs/static-frontend.md), "Deploys are gathered").

A PR's full run (verify and 30 visual shards) mostly waits for runners, often
hours, so not every PR waits for all of it. Before merging, run:

```bash
node scripts/merge-lane.mjs
```

It prints the lane and why, from the files the branch changes against
`origin/main` (rules and tests: `scripts/merge-lane.mjs`,
`tests/unit/merge-lane.test.ts`). CI runs it too (the `lane` job in
`.github/workflows/ci.yml`): a FAST pull request runs verify only.

- **FAST** (a screen's own files, its tests, the server's non-battle routes,
  docs): run the visual specs the change touches locally (step 2 above),
  then merge once the PR's `verify` job is green. When the PR changes
  visual specs, CI also runs those specs on one runner (`visual (touched
specs)`): wait for it to be green too, since CI's renderer is far slower
  than the cloud container's (a test that passes locally can fail there).
- **FULL** (a migration, dependencies, CI, the build or deploy, the visual
  harness, the shared UI in `apps/client/src/ui/` and `style.css`, the
  battle, the game server's rooms, the shared rules, changed visual specs
  that together take over an hour on one runner, or more than 25 files):
  wait for the PR's whole run (verify and the 30 shards) to be green.
- **Main's full check is scheduled**, every three hours on main's latest
  commit (also Actions → Arena checks → Run workflow on `main`). A push to
  `main` runs verify only: a merge-started full run kept being replaced by
  the next merge before it found runners. GitHub drops scheduled runs when
  busy, so a push to `main` also starts a full run when none is waiting or
  running and none started in three hours (`scripts/full-run-due.mjs`). A
  red full run on main (scheduled
  or by hand) opens the issue "Main is red: the scheduled full run failed"
  (green closes it).
  **While it is open, merge nothing but its fix**, in either lane.
  A PR that fixes it says "Refs #<issue>", not "Fixes #<issue>": GitHub
  closes the issue at merge, before a full run has shown main green (#322
  and #323 each closed #321 early, and other merges slipped in). Close it
  by hand once main's full run is green. That goes for the whole PR body
  and every commit message, not just the first line: any close, fix or
  resolve word (closes, fixed, resolves…) right before the issue's number
  closes it at merge, even in "close #N only once main is green" (#831
  closed #830 that way, 3 Dec). Write "the issue (#N)" or "Refs #N".
  The issue also closes itself after any green full run, even one on an
  older commit that lacks the newest break. So the go signal is a green
  full run whose commit contains the fix's merge; reopen the issue, with
  a line saying why, if it closes before that (6 Dec).
  **The session fixing main says so in its title** (owner, 6 Dec): while
  it owns the fix, rename it with `set_session_title` to
  "🔴🟣 SỬA MAIN ĐỎ · HIGH · #<issue> → PR #<fix>", so the owner
  sees at a glance who is on it. Once the issue is closed after that
  green run, rename it back to its own task.
  **A fresh session fixes main** (owner, 7 Dec): when the issue opens,
  account 1's coordinator (owner, 1 Jan: "main có đỏ thì để m sửa nhé")
  starts a new session for it with `create_session`, model `opus`, effort
  `high`, whose one task is to find the cause and fix it at the root (a
  test loosened or rerun only when the record shows the game is right). It
  takes the 🔴🟣 title, says on the issue that it owns the fix, and talks
  with the sessions whose PRs are suspects: they answer its questions and
  measure on request, but don't open competing fixes.
  **Raise it to effort `xhigh`**, and to `max` only if that fails too, when the cause is still not found after
  about 1–2 hours and the first hypothesis is disproved, or the failure
  happens only on CI and can't be reproduced locally (a timing or ordering
  race). The coordinator then starts a new session (`create_session`, model
  `opus`, the higher effort, EXTRA or MAX in its 🔴🟣 title). The first session hands it
  everything it found (runs, logs, hypotheses ruled out) and stops, so two
  sessions never work the same fix.
  Judge the cost before you start (owner, 7 Dec): if the fix would
  likely bring this account near its usage limit, or a session's
  `rate_limit_info` already reads `allowed_warning` or worse, start no
  session and no PR: ask the owner's other account to take it straight
  away, in a comment on the issue, so no tokens go on a half-done fix.
- Say the lane and its reasons in the PR description. Once the lane says a
  merge is safe, the session that owns the PR merges it (see "Claude
  sessions run this repo" above); no one waits for the owner to ask.
- When a FULL rule turns out too wide or too narrow, change it in the script
  with its test, not case by case.
