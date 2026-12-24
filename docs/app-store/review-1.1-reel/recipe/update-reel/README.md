# The version 1.1 Reel

About 15 s, one cover and one story picture that say version 1.1 is on the
App Store. It shows the app players have, so **run it in a checkout of that
app's commit** (1.1 is build 584, `cfb6c90de`), never on a newer main.

1. `record.spec.ts` films each shot of `plan.ts` in the real client
   (`OUT/raw/`) and writes the round it was (`OUT/rounds/`).
2. `scripts/skill-sfx/play-match.spec.ts` plays those rounds through the
   game's own sound (`ROUND=OUT/rounds/<shot>.json PLAYER=0 ONLY=new
OUT=OUT/game/<shot>`), for the shots `mix.ts` gives a game sound.
   `tap.spec.ts` records the button's tap.
3. `edit.ts` cuts the shots on the song's beats, lays the words
   (`words.ts`) and the sound (`mix.ts`), and checks the file.
4. `poster.spec.ts`, then `poster.ts`, make the cover and the story
   (`posters.ts`).

`words-check.ts` stops a render when a count is not the game's, or when a
shot wears a piece no player can have now: a season's pieces are earned only
in that season's month. Whether a Shop piece is on sale is in the database
(`arena_shop_items.active`), so look there before choosing one.

`OUT` is `REEL_OUT` (`plan.ts`).
