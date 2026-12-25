# The whole story joined: what the trial found

Trial branch only (`claude/story-all-trial`, never merged). Played with
`scripts/story-trial/` on the real game server, over the real migrations, as a
new player at 667x375: once in Vietnamese, once in English, and the finale
again in Vietnamese on its wired build. Both runs reached the finale's end: 61
stages, every comic, 92 prizes of 92 paid once, no page error. Worst first in
each part. FIXED: on `claude/story-shared-faults` (from main) unless another
branch is named (that branch is PR #1675).

## Shared by every chapter

1. FIXED. **A stage that deals you a champion kept it yours** until the game
   was opened again (after c3-t2). Fighter Roulette on main goes through the
   same lines; not tried there. `room/your-fighter.ts`.
2. FIXED, in chapter 2's branch (330b84e18). **Nothing led from one chapter to the
   next.**
3. FIXED. **A Keeper's briefing warned "No revive solo at ★★★ · one knockout
   ends the run"** (chapters 5, 6 and 7), while the allies do get you up.
   `raid-solo.ts`, `knockoutNote`.
4. FIXED. **"Go hunt the stars you missed" with every star won.**
5. FIXED. **A finished trail rested on its first comic.** `restingStop`.
6. FIXED. **The Void Shard toast covered "Stars saved"** on the results at
   667x375. Good news waits until the results are left. `app/toast.ts`.
7. FIXED on `claude/story-side-stage-view`, on chapter 1's code; into #1675
   once #1656 is on main. **Before a side stage the view went on with the
   token** and left the card's stop out of sight. `trail-arrival.ts`.
8. A Keeper's briefing cuts its three how-to texts behind a fade at 667x375;
   they scroll. The raids' own design, as on main.
9. FIXED on `claude/story-chapter-2-words`. Every chapter's first comic said
   "How it all starts", chapter 1's line.
10. FIXED. **A Keeper's fight went on without a player who left the app**: a
    bot played their fighter, and could win or lose the stage. It waits now, as
    the other stages do. `server.ts`, `detach`.
11. FIXED. **"Saving your stars..." for ever** when a win was saved while the
    player was away (a call as the last foe falls). Saved and paid all the same;
    the game is told again when it is back. `story-finish.ts`.
12. FIXED on main (#1678): real players had it.
    **"Connection lost" for a second as the game opens**: the client connected
    twice, and Socket.IO closes a connection that asks to join again.
    `account-wiring.ts`.
13. FIXED (161d3eda5). **A trail could open on black under its stops**: 5 of 21
    openings here on a busy machine, 0 of 21 after. `trail-view.ts`.
14. FIXED here, one commit per chapter. **15 captions were too close to the
    backdrop behind them**, by `story-captions.spec.ts` (contrast needs 4.5;
    the worst, ch4.edge `dont-look-down`, had 1.6). The spec comes with
    chapter 7, so main turns red if a chapter goes in after it without its own
    mend. Every chapter first merges `claude/story-caption-kit` (b412165ab, two
    commits on #1675: here 50db515df and 9409a3d04; a caption's top, its right
    side, ink words, a darker memory). Then: chapter 2 a01121ce3,
    3405a531b, a235b71ce, e7db30969; chapter 3 069110e39, 09204cb2c; chapter 4 f54a6d519, 370eacfb0,
    e5ab9edb7, 8003512c4; chapter 5 f810a5706; the finale 8298a6333, 5ae98538f. Mostly the camera or the
    caption's place moved. Three have ink words, on a pale sky that no camera
    makes dark enough (`dont-look-down`, `the-road`, `nobody-left`: 4.7 to 1 or more at the
    darkest spot behind them, six languages, both phones and desktop), and
    chapter 2's `previously` is a darker memory. The spec now reads all six
    languages: English and Japanese met the moon in `not-the-mountain` where
    Vietnamese and Spanish passed it.
15. FIXED here. **`arena-scene.ts` is over its size cap with every branch in.**
    #1700 moves the court's blocks out and lowers the cap by as much, so the
    story takes out 23 lines of its own: 30752e94b (chapter 2, the gems) and
    0216b26f5 (chapter 3, the name plates). It comes to 3,666 of 3,670.

### When 2.0 joins the story

Every comic page is black there (`claude/backgrounds-2-0`, `story.css`), and
every panel has a thin cream line. Whoever joins the two drops `outline` and
`outline-offset`, with their comment, from `.sc-panel.is-black` and keeps its
`background: var(--ink)` (account 1's request, 25 Dec 00:55 UTC on #320).

### Closing the app in a stage

`scripts/story-trial/away.mjs`, in a duel (c1-t1), waves (c1-t3) and a Keeper
(c1-t8), with 10 and 11 mended. In each kind:

| What the player does            | What happens                                  |
| ------------------------------- | --------------------------------------------- |
| A call: hidden 30 s, then back  | the fight waits, and goes on where it was     |
| Away 75 s (a seat is kept 60 s) | the Lobby, "Your session expired"; play again |
| App killed, opened at once      | the title; the stage starts afresh            |
| App killed, opened after 76 s   | the title; the stage starts afresh            |
| Then the stage is won           | paid once, the room gone, nothing stuck       |

A fight left for longer than a minute is lost, its stars and prizes are not.

### To measure on a real iPhone

Songs and comics are not given back while the game is open: +180 MB over three
chapters here. An iPhone closes a page that takes too much; how much is too
much was not measured.

Every prize is in: the packs of chapters 5, 6 and 7 (#1669), each in its
6-star chest, and the seven Keepers' knockout finishes (#1667 and
`claude/knockout-finishes-five`), each in its 24-star chest, chapter 1's
beside its entrance.

LEFT, for whoever merges last: with every part in, `battle/arena-scene.ts` has
3,780 lines, over its cap of 3,760 (`file-size-cap.test.ts`; no branch is over
it alone). Left red here. And `audio-startup.test.ts`' floor-game match needs
`players: []`, once the finale and the finishes are both in (done here).

## Chapter 2

1. Not a fault: `shallows-stowaways`, and `hum-cards` in the finale. A place in
   the scenery is measured in the layer's first picture, and that one is whole
   in both. The test asked it of every picture; mended here
   (`story-comic.test.ts`), for chapter 7's branch to take.
2. FIXED on `claude/story-chapter-2-next`. "Side stage 2" came before "Side
   stage 1" on the trail.

## Chapter 4

FIXED on its own branch (890d679661): "bonk" lay on Wombolder's brow in the
morning comic.

## Chapter 5

FIXED on `claude/story-chapter-5-comic` (28d88b6b5) and `claude/story-trail-c5`
(055a91439): speech tails off their speakers in seven comics, the glasses that
jumped between dusk and bedtime, and planters half over the trail.

## Chapter 6

1. FIXED on `claude/story-ch6-previously` (cdfdd92eb, which holds
   `claude/story-chapter-6` at e5fb9f000): the opening's second "Previously"
   page. It needs chapter 5's comics, so it goes in after them. Read whole in
   the eight settings.
2. FIXED on `claude/story-chapter-6` (46690a949): a speech tail, the embers and
   steps that stayed on for a calm page, two Spanish words, and "hah-hah-hah"
   and "pff" over faces.

## Chapter 7

FIXED on `claude/story-chapter-7` (b2c9cbfe5) and here: the calm page's "sproing"
(`mark-plus`), and one rule line for each rule on a card.

## The finale

None left on the wired build. (Stages 4 and 5 were briefed "Beat every Echo! 0
waves" before it.)

Before the reveal nothing gives the secret away: every locked stop's card, the
chests, the world map, the Notebook, stage 2's results, the wardrobe and the
sticker pack from the 5-star chest say "?" or "A secret", or nothing.

## Memory over three chapters, no reload

844x390 at 3x, production build, the renderer after a collection: Lobby 290 MB,
after chapter 1 374, chapter 2 420, chapter 3 466, back in the Lobby 471. Not
given back: the comics' decoded pictures (`scenery/pictures.ts`) and songs.
(1,010 before was the test browser's own field-trial experiments.)

## What a player fetches

Each file once, code not compressed. Before the story 32.9 MB; chapter 1 16.6
(9.9 of it songs), 2 8.2, 3 8.6, 4 6.0, 5 11.1, 6 6.3, 7 6.5, the finale 10.0.
