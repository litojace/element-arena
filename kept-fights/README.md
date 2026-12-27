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

The other folders work the same way. Each is saved by `keep.ts` from the newest version of its film
(27 Dec 2026), and was read back and compared with the fights it was filmed from:

| Folder         | Film                | State                                               |
| -------------- | ------------------- | --------------------------------------------------- |
| `1-roster/`    | `../1-roster-8/`    | Approved                                            |
| `3-pyranda/`   | `../3-pyranda-8/`   | Approved                                            |
| `4-plaza/`     | `../4-plaza-6/`     | Approved                                            |
| `5-terradon/`  | `../5-terradon-7/`  | Approved                                            |
| `6-sunbara/`   | `../6-sunbara-7/`   | Approved                                            |
| `cragmuff/`    | `../cragmuff-11/`   | Approved, to be filmed again on the boss's new look |
| `tidelotl/`    | `../tidelotl-5/`    | Approved, probably to be filmed again               |
| `inkpurr/`     | `../inkpurr-3/`     | Held for the boss's new look                        |
| `storm-twins/` | `../storm-twins-1/` | The story cut only                                  |

What earlier versions were made of is in this branch's history.

`4-plaza/` holds no fights: the Plaza's shots are played, not cast. It has the five shots as filmed, before
words, cuts and sound. They go to `reels-2-0/raw/`, `plaza-goal-told.json` and `plaza-pond-told.json` to
`reels-2-0/told/plaza-goal.json` and `plaza-pond.json`, and the two sounds to `reels-2-0/sound/` as plain WAVs:

```bash
for shot in goal pond; do
  ffmpeg -i plaza-$shot.flac -c:a pcm_s16le -fflags +bitexact -flags:a +bitexact \
    -map_metadata -1 reels-2-0/sound/plaza-$shot.wav
done
```
