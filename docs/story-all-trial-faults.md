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
12. FIXED on `claude/one-connect-at-sign-in`, from main: real players have it.
    **"Connection lost" for a second as the game opens**: the client connected
    twice, and Socket.IO closes a connection that asks to join again.
    `account-wiring.ts`.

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

Known gap, not a fault: the packs of chapters 5, 6 and 7 are still being drawn,
and the 24-star prize is still coins from chapter 2 on.

## Chapter 2

1. Not a fault: `shallows-stowaways`, and `hum-cards` in the finale. A place in
   the scenery is measured in the layer's first picture, and that one is whole
   in both. The test asked it of every picture; mended here
   (`story-comic.test.ts`), for chapter 7's branch to take.
2. FIXED on `claude/story-chapter-2-next`. "Side stage 2" came before "Side
   stage 1" on the trail.

## Chapter 5

1. Tails: the pond's bendIt, mirrors thatNight, picture notOnePhoto, doingYou
   and pickThingsUp, gray dontLook, shade allAlone.
2. The glasses at dusk and bedtime end in sight 34 and begin in 52.

## Chapter 6

1. `chapter-6-opening.ts` lacks its second "Previously" page (Prismell), which
   its own comment promises once chapter 5's comics are there. They are.
2. Tail: ch6.opening, waxed-shut.
3. Spanish: "fríos" in waxedShut; c6-t2's name "Lluvia de brasas" is not the
   skill's.
4. Calm list: festival-ember (10), high-steps-bubble; on Low, first-hearth's zip.

## Chapter 7

1. Calm list: `ch7.marks`, sproing, mark-plus.
2. Not the game's fault: `story-why.spec.ts` wants one rule line on a card, and
   c7-t2 has two rules. FIXED here: one line for each rule; the card still fits.

## The finale

None left on the wired build. (Stages 4 and 5 were briefed "Beat every Echo! 0
waves" before it.)

Before the reveal nothing gives the secret away: every locked stop's card, the
chests, the world map, the Notebook, stage 2's results, the wardrobe and the
sticker pack from the 5-star chest say "?" or "A secret", or nothing.

## Outside the story

On every signed-in start in the trial the socket dropped once ("transport
close"), with "Connection lost. Reconnecting…", and was back in about a second.
The trial's own sign-in server may be why. Not checked on the live game.

## Memory over three chapters, no reload

844x390 at 3x, production build, the renderer after a collection: Lobby 290 MB,
after chapter 1 374, chapter 2 420, chapter 3 466, back in the Lobby 471. Not
given back: the comics' decoded pictures (`scenery/pictures.ts`) and songs.
(1,010 before was the test browser's own field-trial experiments.)

## What a player fetches

Each file once, code not compressed. Before the story 32.9 MB; chapter 1 16.6
(9.9 of it songs), 2 8.2, 3 8.6, 4 6.0, 5 11.1, 6 6.3, 7 6.5, the finale 10.0.
