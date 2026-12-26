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

The other folders work the same way. `5-terradon/` and `3-pyranda/`
hold the fights and sound of `../5-terradon-4/` and `../3-pyranda-3/`.

`cragmuff/` is the fight of the approved film and of its cover. `1-roster/` holds
the two fights agreed for Reel 1's final film (seeds 42 and 34, each with an
answer to the big move), not those of the film in `../1-roster/`; it has no sound
yet: `retake.ts` renders it when `reels-2-0/sound/` has none for the Reel.
