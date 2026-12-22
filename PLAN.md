# Full-color Poster: audit, plan, two directions

Step 1 of the owner's request of 22 Dec 2026: a livelier interface, with color
where the player has to notice or learn something. Nothing here reaches
players. The looks live in `scripts/color-study/looks/` and only the visual
harness can switch them on. Pictures: branch
`claude/poster-full-colour-pictures` (data only, never merged).

## The rule both directions follow

**A place is deep, a thing is bright.**

- A **place** (Shop, Missions, Fighters…) is a deep field with cream words on it.
- A **thing** (an element, a rarity, a mode, a reward, a state) keeps the bright
  color it already has, with ink words on it.

So a purple Wardrobe and a purple Epic are never confused: one is the room, the
other is a tag in it. Learned meanings stay: red leaves or endangers, gold is
what to press and coins, cream is chosen. No place is red, gold or cream.

## New tokens

| Place     | Masthead and rail icon | Board behind the content | Why this color                            |
| --------- | ---------------------- | ------------------------ | ----------------------------------------- |
| Fighters  | `#2a4fc2`              | `#16296b`                | blue: calm behind every element           |
| Shop      | `#a3226c`              | `#4f1238`                | magenta: festive, far from sale red       |
| Wardrobe  | `#6b38b8`              | `#33195c`                | violet: the Shop's neighbor, kept apart   |
| Missions  | `#0a7265`              | `#073e3a`                | teal: next to the green of "done"         |
| Ranks     | `#0e6a94`              | `#083a52`                | steel blue: quiet behind the rank colors  |
| Friends   | `#a84a0c`              | `#4f2408`                | burnt orange: warm, clear of gold and red |
| Lobby bar | `#2b1d5c`              | `#1a2f63`                | PLAY's own rays, already in the game      |

Cream on a masthead measures 4.8 to 5.9 to 1, and on a board 10 to 12 to 1
(AA asks 4.5). Green, blue and red words fail on a masthead, so anything that
isn't cream sits in an ink block there. Journey keeps its season's color.
Settings and Mail stay ink.

One change to a learned color, in both: **XP is blue everywhere** (it is
already `--tx-time` blue on missions). Today its bar is gold, like coins.

## Audit: every main screen on main today

| Screen          | Flat today                                   | Matters most to the player     | Stays plain                 |
| --------------- | -------------------------------------------- | ------------------------------ | --------------------------- |
| Lobby           | rail, name block, top switch (den is lively) | PLAY, where to go, badges      | gear, chat, arrows          |
| PLAY modes      | lower half of each card, bottom tiles        | which mode                     | close, Solo / Party         |
| Rooms, a room   | the info panel only                          | open seats, team, mode         | already good                |
| Fighters        | masthead, board; element is a faint glow     | element, who you play          | range icon                  |
| A fighter       | five identical ink skill rows                | skills, stats                  | descriptions                |
| Shop            | stage, board, art of non-Mythical items      | rarity, sale, price            | collection names            |
| Wardrobe        | nearly all ink and gray                      | what is worn, what is new      | empty slots                 |
| Missions        | all black                                    | progress, reward, what is done | change button               |
| Journey         | black with the season's accents              | next reward, time left         | tier numbers                |
| Ranks           | panel (the ladder has its rank colors)       | your rank, next step           | other steps                 |
| Friends         | black, green edges                           | online, joinable, requests     | friend code                 |
| Mail            | ink                                          | unclaimed gifts (already gold) | the rest                    |
| Settings        | ink                                          | nothing urgent                 | all of it                   |
| Raids, Spire    | side panels (page rays and art are good)     | boss, difficulty, start        | already good                |
| Raid briefing   | gold sheet, ink cards                        | the three steps                | "your fighter" fold         |
| Battle HUD      | minimal on purpose                           | the fight                      | leave as it is              |
| Results         | win flat gold, loss flat black, gray tiles   | win or loss, what you earned   | footer notes                |
| Dialogs, toasts | ink with a colored edge                      | the action, how serious        | body text                   |
| Plaza HUD       | bare icons on the scene                      | the event strip                | leave (account 2's screens) |

## The two directions

**A, color bands.** Poster stays black; color marks where you are and what
counts. Colored mastheads and rail squares, boards barely tinted, element foot
lines, colored reward icons, green on finished missions, a night-blue loss.

**B, color worlds.** Each section is its own colored world: rays and halftone on
the board and behind the fighter, whole PLAY cards in their mode, roster cards
and Shop art on element and rarity rays, the Lobby bar in PLAY's rays with
sticker icons, a sunburst win. Ink stays on what is read or pressed.

## Recommendation: B, with A's result screens

B answers the request. Side by side, A still reads as a black interface with
colored headers; B is what looks different at first glance, most of all in
PLAY, the Shop and the roster. The result screens are the exception: B's burst
and five colored tiles compete with the score, and its coin and mastery tiles
turn muddy brown. A's are calmer and the rewards stand out better.

B's costs, to accept with open eyes:

- **It changes a rule.** docs/ui-themes.md says a fighter's stage carries the
  fighter's element color. In B the Shop's, Wardrobe's and fighter page's stages
  take the section's color; the floor ring keeps the element.
- **Matching colors separate less.** Blue Flame on Rare blue and a fire fighter
  on fire rays are held apart by their outline and a light patch, less strongly
  than on black. In the rollout each fighter and skin gets checked on its field.
- **More to maintain:** about 1.7 times A's CSS, on shared kit files (FULL lane).

## What was checked

- Both looks and today's: `poster-contrast.spec.ts` passes. A and B also pass
  `poster-text-colour.spec.ts` and `battle-style-budget.spec.ts` (median 4
  elements restyled per recalculation, 90th percentile 16, limit held).
- The words of every pictured screen, on the darker and lighter part of the
  rays. Left under AA: the "Level 3!" line on a win, in all three looks, so it
  is on main today (fixed on its own branch, below).
- No fallback fonts in any picture; no `:has()` in the new CSS.
- Zoomed 4 times: rail icons and labels, badge, name plate, mission rows and
  tags, rarity bands, NEW tags, result icons, roster tags, PLAY tiles, masthead.
- Color is never the only signal: each colored thing keeps its word or icon.

- 852x393 with the Dynamic Island inset (B: Lobby, PLAY, Shop, Missions,
  Fighters): nothing under the island, nothing cut. Roulette's two tags take
  two lines there and in Vietnamese at 667x375.
- Color-blind simulation (Machado 2009, full strength; deuteranopia,
  protanopia, tritanopia) of B's Fighters, Missions, PLAY and Shop. Every word
  stays readable and a finished mission still stands apart from an open one.
  Some places lose their own color: Shop and Missions both turn gray
  (deuteranopia), Fighters and Wardrobe both blue (protanopia, close in
  deuteranopia too), Missions and Ranks both teal (tritanopia). So a place's
  color may never be its only sign: the icon and name on the rail, and the
  masthead's title, stay.

**Not checked:** a real phone, Spanish, Chinese, Japanese and Korean in the new
looks, and scrolling speed with rays on an older phone. Wardrobe, Ranks, Friends
and a fighter's page were tried in both looks but are drafts, not in the
pictures. Rooms, Journey, raids and the Spire were not restyled.

## Second round on B (the lead's notes, 22 Dec)

- Fighters on their own element: near-white right behind the body and deeper
  rays, so Cindrake, Pangrove and Mossloth stand clear. All 18 looked at.
- Rarity art in the Shop: the dark ray is a deeper hue, not the color with ink
  in it. Legendary is gold and orange, no longer mustard; a price stays the
  paler `--gold` on ink.
- PLAY cards: bigger names, and Roulette's two tags on one line at 844x390, so
  the four share a shorter row of words. Each card's sentence stands on its
  foot, so no card ends in an empty field. No words added.
- Finished missions: a leaf green (`#24480d`) with an ink edge, clear of the
  teal page (Lab distance 31).

## Found on main along the way

Fixed on `claude/poster-cut-words`, a PR of its own:

- Missions on a phone: the two lines were taller than the 44 px masthead. In
  English the line over the title was pressed against the panel's edge (not cut,
  as an earlier version of this page said). In Vietnamese the masthead's cream
  line covered the dots under NHIỆM VỤ, which read NHIÊM VU.
- Results on a phone: the "Level 3!" line sat in the 40 px that fade out over
  the buttons when the sheet scrolls, so its words fell to about 2 to 1. Its own
  colors were fine; it had to move, and now stands over the tiles.

## Rollout, once the owner has chosen

1. Tokens, mastheads, boards and rail (shared kit, FULL lane), with
   docs/ui-themes.md and CLAUDE.md's color rules.
2. Lobby and PLAY.
3. Shop and Wardrobe.
4. Fighters and a fighter's page.
5. Missions, Journey, Ranks, Friends.
6. Results, dialogs, toasts; raids and the Spire where they need it.

Each PR brings its own color checks in `tests/visual` and its README pictures.

Where the color goes, agreed with account 2 on the issue (#320): in `tokens.css`
and `kit.css` as far as it can. `story*.css` comes last, since they are drawing
the comic's bubbles there. The Plaza is theirs: they get the tokens and apply
them, after `claude/plaza-controls-line` is on main.

Their open branches (22 Dec) also change `theme.css`, `lobby.css`, `screens.css`,
`spire.css` and `vietnamese.css`, so the Lobby and result PRs agree their merge
order there first.

## Running it

    LOOKS=today,a,b SIZES=phone SCREENS=shop OUT=<folder> npx playwright test --config scripts/color-study/playwright.config.ts

`CONTRAST=1` also writes the words under AA to `contrast.txt` in that folder.
