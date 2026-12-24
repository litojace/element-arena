# The whole story joined: what the trial found

Trial branch only (`claude/story-all-trial`, never merged). Played with
`scripts/story-trial/` on the real game server, over the real migrations, as a
new player in Vietnamese at 667x375. Worst first in each part.

## Shared by every chapter

1. **A stage that deals you champions keeps the last one.** After c3-t2 (the
   copies pick for you) the player is Mossloth instead of Voltkit in the
   comics, the stages and the shards that follow, until the game is opened
   again. `net/snapshot-intake.ts` takes the server's champion as the player's
   own pick, and leaving the room never gives the own pick back
   (`lastHomeFighter()`). Fighter Roulette on PLAY goes through the same lines.
2. **Nothing leads from one chapter to the next.** After "Next: Chapter 2 …"
   the player stands on the finished trail, whose card offers to read the same
   comic again; back on the world, the finished chapter is still the one
   picked, with no Continue. `world-map.ts`, `read()` and `goBack()`.
3. **Only chapter 1's chests hold a prize besides coins.** The packs of
   chapters 2, 3 and 4 are on main and given nowhere; 5, 6 and 7 have none.
4. **"Go hunt the stars you missed" at 24 of 24 stars** (`storymap.done` on the
   world's card).
5. **The Void Shard toast covers "Your stars are saved"** on the results at
   667x375 whenever a chest opens too.
6. **A comic on the way to a side stage** leaves the card on that stage (or the
   comic) while the trail stands on another stop, the side stage out of sight.

## Chapter 2

1. "Side stage 2" comes before "Side stage 1" on the trail.
