# Rankings 2.0

The owner (2 Jan, PT): "thêm nhiều loại title và ranking nữa cho phong phú".
The owner approved direction A the same day, with all the rankings, the six
titles and no coins. What is built so far is under "Built", at the end; the
rest of this page is the proposal as approved. Sheets with Vietnamese captions: [docs/rankings-2-0/](rankings-2-0/).
The titles side is docs/achievements-2-0.md on `claude/achievements-2-0`.

## In short

1. **Every ranking is a ladder first.** You reach named ranks by your own
   count, so it works for a player who is alone on day one.
2. **Comparing comes second.** Friends as soon as you have one; Everyone only
   when 10 players are on that board.
3. **Eight new rankings:** this week, medals, champions, raids, the Spire,
   fishing, wins with friends, kindness. The PvP rank road stays as it is.
4. **No new coins.** Ranks give a badge for the player card and six new titles.
5. **Recommended screen: direction A,** kinds on the left and the board on the
   right, like the approved Achievements tab.

## How many players there are

Production, totals only, read 2 January UTC. The brief says about 35 accounts
have played a match; among **registered** accounts it is 15 of 24 (there are
also 39 guests, whom the boards leave out).

| What                                      | Registered players |
| ----------------------------------------- | -----------------: |
| Played a match, ever / in the last 7 days |             15 / 2 |
| Placed on the rated PvP board             |                  3 |
| Won a raid                                |                  8 |
| Climbed the Spire                         |                  4 |
| Has a fish in the book                    |                  4 |
| Won with a friend                         |                  4 |
| Honored by anyone                         |                  0 |

With the rule of 10, **no Everyone board would be open today.** That is the
reason for ladders: they are full on the first day whatever the crowd.

## The rankings

| Ranking   | What is counted                                                                                                                    | Since       | Ranks                                                                    | Compare with       |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------- | ----------- | ------------------------------------------------------------------------ | ------------------ |
| This week | One star a day each for: a match won, a raid won, a Spire floor, a story stage, a Plaza goal. The best 5 days count, so 25 at most | Each Monday | Warm-Up 5, Good Week 10, Big Week 17, Perfect Week 25                    | Friends, Everyone  |
| Medals    | Achievement medals                                                                                                                 | For good    | The five milestones: 10, 25, 45, 70, 90                                  | Friends, Everyone  |
| Champions | Ranks: today's mastery. Board: wins against people with that champion                                                              | For good    | Bronze 5, Silver 15, Gold 30, Crystal 60 matches, as today               | Friends, Everyone  |
| Raids     | Three stars a boss (won, nobody down, in time), solo and in a party: 42. Each boss also has a board of the fastest clean wins      | From 2.0    | Doorbell Ringer 4, Boss Botherer 12, Boss Headache 24, Boss Nightmare 42 | Friends, Everyone  |
| The Spire | Highest floor. Weekly race: the fastest finish of the weekly challenge                                                             | Both        | Today's eight Spire titles, floors 5 to 70                               | Friends, Everyone  |
| Fishing   | Kinds of fish in the book                                                                                                          | For good    | First Nibble, Pond Pal 10, Fish Whisperer 25, Legend of the Pond 52      | Friends, Everyone  |
| Together  | Days won with a friend                                                                                                             | For good    | Better Together 1, Besties 7, High Five 15, Inseparable 30               | Friends, Everyone  |
| Kindness  | Different registered people who honored you                                                                                        | For good    | Good Egg 3, Ray of Sunshine 8, Everybody's Favorite 20                   | Nobody, on purpose |

**Ties share a place** everywhere (1, 1, 3). Who got there first is never used.

### Why these, and why they can't be farmed or faked

Everything is counted by the server from rows it writes itself. The app sends
no number.

- **This week** is for players who do a little of everything. Two days off cost
  nothing, and playing all night adds nothing: a day gives 5 stars at most.
  Rows: `arena_match_players`, `arena_raid_runs`, Spire and story clears,
  `arena_plaza_days`. A match counts against people, or a Normal or Hard bot.
- **Medals** follow the Achievements rules, farming limits included. Their
  ranks are read from that catalogue's own milestones: it is growing to 200 to
  250 medals, so the numbers here and in the drawings will move with it.
- **Champions** reads `pvp-wins-as:<champion>`, which the achievements server
  already counts: only three wins a day against the same person.
- **Raids** reads `arena_raid_runs` and `arena_raid_players`. Solo and party
  are kept apart. Runs before 2.0 had other difficulties, so old times don't
  enter the boards. The solo clock is the one raid titles use; **the party
  clock doesn't exist yet** and has to be measured with bots in phase 2.
- **The Spire** can't be bought or repeated into a higher floor. The weekly
  challenge is the same for everybody, so its time is fair to race. Today only
  the first finish is kept; a race needs the best one.
- **Fishing** counts kinds, not fish, and the pond already caps a day's catches.
- **Together** counts days, not matches, so one friend and one evening is one day.
- **Kindness** counts people, not honors: two friends swapping honors stay at
  1. It is never a board, because a race for honors would be begged or traded.

### Left out

- **More PvP steps.** Three players are placed; more steps would spread them thinner.
- **A weekly fishing board:** it ranks free hours and luck.
- **Total coins, hours played, knockout ratio:** they reward grinding, or shame people.
- **Plaza laps:** one to three laps a week today.
- **Fastest climb of a Spire zone:** the time of each zone isn't recorded.

## A kind board

- **Your place is said in the upper half only.** Lower down your row says what
  the next step takes: "2 more to catch Dax". Nobody's row reads "last".
- **Everyone opens at 10 players** and closes again under 8, so it doesn't
  flicker. Until then the page says so kindly and points to your friends. It
  doesn't show the count.
- **Everyone shows ten rows on top and the rows around you.** Your own row
  sticks to the edge of the list wherever you scroll.
- **Your best comes first:** the week's page shows your best week.

**Working from the first day:** the ranks of all eight, your own bests, and
Friends for whoever has one. **Waiting for players:** every Everyone board, and
so the Spire's weekly race beyond friends.

## The PvP rank road stays

I agree with keeping it. Seven ranks of three steps are plenty for three placed
players, and it already pays its coins once. It moves under "PvP"
in the rail with its five views unchanged.

## What a rank gives

- **A badge for the player card:** you pick one of your ranks to show.
- **Six new titles,** each at the tier its deed deserves:

| Title                | For                   | Tier      |
| -------------------- | --------------------- | --------- |
| Ray of Sunshine      | 8 people honored you  | Rare      |
| Creature of Habit    | 4 Big Weeks           | Rare      |
| Everybody's Favorite | 20 people honored you | Epic      |
| Boss Headache        | 24 raid stars         | Epic      |
| Clockwork Paws       | 10 Perfect Weeks      | Epic      |
| Boss Nightmare       | all 42 raid stars     | Legendary |

- **Nothing is taken away.** A week stays as a stamp: its rank, and "First, week
  of Dec 21" when you led an open Everyone board.
- **No coins.** A win against people already pays 20, and raids, the Spire, the
  Plaza, missions and now achievements pay for the same deeds. Paying a third
  time would only raise prices. A weekly prize would also go to the same two or
  three players today.
- No Mythical title: the medals and the Spire already have theirs.

## The screen

|                             | A: rail and board (recommended) | B: wall of badges   |
| --------------------------- | ------------------------------- | ------------------- |
| Sheets                      | 1, 2, 4                         | 3                   |
| From one ranking to another | one tap                         | back, then a tap    |
| Same habit as Achievements  | yes                             | no                  |
| Badges                      | small, large on "My ranks"      | large               |
| A list of 10 at 667 px      | three rows and your own         | a podium takes half |

A opens on "My ranks", which already gives most of B's pleasure. B's podium
looks sad with fewer than three friends.

**Badges:** nine things (calendar, shield, cup, champion's ring, Cragmuff
with a plaster on the brow, tower, fish, hearts, sun) in five materials: wood, riveted
steel, violet enamel with gems, gold with laurel, crystal with wings and a
crown. A rank not reached yet is gray. PvP keeps each rank's own color. The same
five materials are proposed for the titles' small badges, so one look means one
tier everywhere.

### Design check

- Cream is chosen: the rail, the view, today, your own row. No red: nothing
  here leaves. Gold is only on stars and coins; there is no main action to press.
- Colors come from tokens, a PvP rank's own color or mastery's own colors. The
  badges' materials are drawings and have their own shades.
- Words on the page's ground have no ink box; rows and tiles keep theirs.
- Looked at: 667×375 in Vietnamese and Spanish, 852×393 with the Dynamic
  Island, 1180×820 and 1440×900, in every state on the sheets. A script found
  no cut word, nothing past the panel and no touch target under 44 px.
- Enlarged: all badges; place discs, avatars, stars, ticks, the champion ring,
  open and reached badges. All whole.
- Not checked yet: 844×390, the four other languages in the screen, the
  contrast and font specs. They come with the real screen.

## Privacy and safety

A row shows name, avatar and title, what the boards show today. Guests,
suspended and deleted accounts are left out, as now; a guest still climbs the
ranks and sees their own row. Reporting a photo works as on today's boards.
Kindness never says who honored you.

## What it costs the server

Measured with `scripts/ranking-drafts/board-cost.ts` on a made-up crowd far
larger than ours: 2,000 players, 100,000 matches. The heaviest board is one
champion's wins for Everyone, with the ten first and the rows around you.

| How                                          | Median | Slowest of 15 |
| -------------------------------------------- | -----: | ------------: |
| Counting the match history each time         |  42 ms |         49 ms |
| The achievements' counters, as they are      |  21 ms |         22 ms |
| The counters with an index on name and value |   5 ms |          6 ms |

The work is the database's; the game server passes on about 1 KB. Shared by
everyone for 60 seconds, one board costs at most one query a minute, so it is
nothing for 0.5 CPU. These times are from this container, not from production.
Not measured: adding up a week's stars. It reads one player's own rows of one
week, when that player earns a star.

## What others would need to do

**The achievements' server session** (one table, `arena_player_counters`; no second):

- an index on `(name, value desc)`;
- these numbers kept as counters, since a board can't work them out for
  everybody on each read: `medals`, `spire-floor`, `fish-kinds`,
  `party-days`, `raid-stars`, `honored-by` (different people), and
  `week:<Monday>` (the week's stars, which also keeps every past week);
- `raid-solo-time:<boss>` and `raid-party-time:<boss>`, where the **lowest**
  wins: a new way beside add, most and day.

**Account 2** (I touch none of these files):

- Plaza: nothing new, if a goal keeps writing `arena_plaza_days`. Story: a
  replayed stage keeps one row with its last date, so its star must be given
  when the clear arrives, not worked out later. Both to confirm with them.
- `feature-unlocks.ts` and `lobby/openings.ts`: whether Ranks opens as now.
- The Spire's weekly challenge: keep the best time, not only the first.

## Phase 2, once approved

1. Server: counters, `/api/rankings`, best weekly Spire time, tests.
2. Measure the party raid clocks with bots.
3. The screen in direction A, in six languages, with its visual specs.
4. The badge on the player card, the six titles, the week's stamps, the README.

## New names

The other ranks use names the game or the Achievements proposal already has, in
all six languages. Besties and High Five are a frame and a victory today; as
ranks they take those names without the word "frame" (Đôi Bạn Thân, Đập Tay Ăn
Mừng).

| English              | Vietnamese           | Spanish                 | Chinese      | Japanese         | Korean           |
| -------------------- | -------------------- | ----------------------- | ------------ | ---------------- | ---------------- |
| Warm-Up              | Khởi Động            | Calentando              | 热身中       | 準備運動         | 몸풀기           |
| Good Week            | Tuần Ngon Lành       | Semana rica             | 这周不错     | いい感じの週     | 알찬 한 주       |
| Big Week             | Tuần Bung Nóc        | Semanón                 | 超棒一周     | 神回ウィーク     | 폼 미친 한 주    |
| Perfect Week         | Tuần Hoàn Hảo        | Semana redonda          | 满分一周     | パーフェクトな週 | 완벽한 한 주     |
| Doorbell Ringer      | Kẻ Bấm Chuông        | Tocatimbres             | 按门铃的     | ピンポン係       | 초인종 담당      |
| Boss Botherer        | Chuyên Quấy Boss     | Molestajefes            | 专烦Boss     | ボスいじり担当   | 보스 귀찮게 하기 |
| Boss Headache        | Nỗi Đau Đầu Của Boss | Dolor de jefes          | Boss的头疼事 | ボスの頭痛のタネ | 보스의 두통      |
| Boss Nightmare       | Ác Mộng Của Boss     | Pesadilla de jefes      | Boss的噩梦   | ボスの悪夢       | 보스의 악몽      |
| Good Egg             | Người Tốt Việc Tốt   | Buena gente             | 小好人       | いい子           | 착한 애          |
| Ray of Sunshine      | Cục Nắng             | Solecito                | 小太阳       | ひだまり         | 햇살 그 자체     |
| Everybody's Favorite | Ai Cũng Quý          | Te quiere todo el mundo | 人见人爱     | みんなの推し     | 모두의 최애      |
| Creature of Habit    | Chăm Thấy Ghét       | Animal de costumbres    | 打卡达人     | 皆勤の生き物     | 출석 요정        |
| Clockwork Paws       | Đều Như Đồng Hồ      | Patitas de reloj        | 准点小爪     | 時計じかけの肉球 | 칼같은 발바닥    |

## Built

Part 1, the screen and every ladder counted from rows that already exist:

- **Counts:** `arena_rankings` (migration `20270102200000_rankings.sql`) for the
  service role only, served by `GET /api/rankings`
  (`apps/server/src/rankings/`): yours, and your friends' with their name,
  avatar, PvP rank and counts alone. The ladders are data in
  `packages/shared/src/rankings/`.
- **Screen:** `apps/client/src/screens/rankings/`, styled in
  `themes/poster/rankings.css`. It opens on My ranks. PvP keeps its page and
  its five tabs; champions, the Spire, fishing and together have Ranks and
  Friends; kindness has no board.
- **The PvP road on a phone** lies on its side: seven tiles from Sprout to
  Legend, no scrolling, each at least 44 px wide. Larger screens keep the rows.
- **A place** shows only in a board's upper half, and ties share it.
- **Titles:** Ray of Sunshine and Everybody's Favorite. A rank that gives a
  title says "Title"; no badge is worn.
- **Rank badges:** one drawing per PvP rank (`art/rank-badge.ts`), wherever a
  rank shows: the Lobby's chip, the PvP card, road and boards, the friends'
  rows, the profile, the card before a fight and the result's rank medal.
  The step (I, II, III) shows only on the large ones. Its black edge is
  1.2 px on screen at every size (`--name-edge`; owner, 2 Jan). No badge
  while a player is placing. A friend's rank is the one the Friends board
  already tells; a seat's and a party member's is an optional field the
  server fills, so older apps never see a difference.
- **Not yet:** medals, raids and this week (part 2); the Everyone boards and
  the Spire's weekly race (part 3).

Sheets:

- `7-real-667-vi.webp`: the built Ranks screen at 667×375 in Vietnamese (the harness player).
- `9-road-phones.webp`: the PvP road on phones, 667×375 and 852×393: seven
  tiles side by side, all in sight (the sheets before it never showed this page).
- `8-rank-badges.webp`: the seven PvP rank badges (owner, 2 Jan: direction A),
  drawn by the game's own component: `apps/client/src/art/rank-badge.ts`, the
  signs in `rank-signs.ts`, the sheet by
  `scripts/ranking-drafts/rank-badge-sheet.mjs`. No crown (before a name it
  means the party's leader) and no cut gem (the Epic titles' icon).
