# Kept fights

Every snapshot of a finished Reel's fights and its approved sound track, so that the
Reel can be filmed again without casting it again (`retake.ts` and "Filming a
take again" in `scripts/instagram/reels-2-0/README.md` on
`claude/instagram-2-0-reels`). From a checkout of that branch, with this branch
at `$PICTURES`:

```bash
mkdir -p reels-2-0/dumps reels-2-0/sound
for f in $PICTURES/kept-fights/cragmuff/*.json.gz; do
  gzip -dc "$f" > "reels-2-0/dumps/$(basename "$f" .gz)"
done
cp $PICTURES/kept-fights/cragmuff/*.m4a reels-2-0/sound/
```

The other folders work the same way. `3-pyranda/`, `5-terradon/`,
`6-sunbara/` and `tidelotl/` hold the fights and sound of `../3-pyranda-3/`,
`../5-terradon-4/`, `../6-sunbara-4/` and `../tidelotl-2/`.

`cragmuff/` holds those of `../cragmuff-7/` and of its cover, `1-roster/` those of
`../1-roster-2/` (seeds 42 and 34).

`4-plaza/` holds no fights: the Plaza's shots are played, not cast. It has the four
approved shots of `../4-plaza-4/` as filmed, before words, cuts and sound, so that
the pond can be cut in without filming them again. They go to `reels-2-0/raw/`,
`plaza-goal-told.json` to `reels-2-0/told/plaza-goal.json`, and the goal's sound
to `reels-2-0/sound/plaza-goal.wav` as a plain WAV:

```bash
ffmpeg -i plaza-goal.flac -c:a pcm_s16le -fflags +bitexact -flags:a +bitexact \
  -map_metadata -1 reels-2-0/sound/plaza-goal.wav
```
