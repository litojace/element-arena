# The 1.2 Reel: "Your friend is down. Now what?"

A real two-player Spire climb (floor 19), found by `cast.ts`, replayed by
`record.spec.ts` in a tall frame. Run it in a worktree at 1.2's commit
(`2e6ad5439`), with this folder copied in, so the film shows the game players
have. The chosen take is in `reel-1-2/take/` (`z2-31-3102801`; `z1-24-2400604` on floor 9
is the spare).

- The daily bonus, titles, Besties frame and High Five count raids and Spire
  floors won with a friend (`packages/shared/src/party-wins.ts`), not PvP.
- `SWAP=1` films it as the friend who does the rescuing. The High Five is put
  on that seat: it is earned with wins on 15 days.
- The bots play at the human-like level with no health floors and no cued
  ultimates (their turns are steadied, as in the App Store preview).
- Film it with `FROM=29.6 TO=51.9`; the camera follows `MOMENTS` in `plan.ts`.
  It opens close on both friends up, with a strip of the game's night sky over
  the wall, and is wide and still before one of them goes down (31.6 s).
- After the win everyone stands still and cheers (`afterWin`): the server's
  last snapshot still has them running.
- `film-patches.ts` hides the game's combo and ultimate words, which lay over
  the friends' names, and keeps the court drawn behind the end card.
- One music at a time (owner): the Spire song is gone when the victory music
  starts, and the Reel ends with the victory music's last note. `TO` follows
  from that.
- Then `sound.spec.ts` (`sound.wav`, the game's own song and sounds),
  `edit.ts` (words, end card, encode; `instagram` or `tiktok`) and
  `picture.ts` (the cover from 3 s, the story from 17.1 s). `plan.ts` has
  every time and word. The bare film and its sound are in `reel-1-2/film/`,
  so another cut needs no filming.
