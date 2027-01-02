# Raid boss posters

Each raid boss has a poster in 2.0, painted by a script from the game's own rig
(owner, 27 Dec 2026: draw all seven anew and drop the old ones). The boss is
the rig in a pose made for its poster; the scene round it is its own arena:

- Cragmuff (`grumblecrag`): reared up in the cracked coliseum, the sun breaking
  through beside its crown.
- Crabalot (`tidewyrm`; Tidelotl before 2.0): ordering its own wave over its
  sandcastle, a beach spade up.
- Inkpurr (`gloomshade`): watching from its pot in the dark lantern yard, the
  moon on its tail.
- Snoozaku (`somnara`): asleep over the Cloud Deck, its snore winding the clouds
  into a whirl.
- Prismell (`prismatail`): on stage in its glasshouse, the Sun Atrium, morning
  sun falling through the dome in gold shafts.
- Lumiwick (`emberwing`): toasting its marshmallow at the crater's fire.
- Storm Twins (`storm-twins`): Fizz flying in at Crackle, who stands in his own
  puddle, the current forking between their tips.

Each boss has four WebP files in `apps/client/src/art/raid-splash/`, named by
its stable storage id:

| File                   | Size      | Where                                                |
| ---------------------- | --------- | ---------------------------------------------------- |
| `<boss>.webp`          | 1536×1024 | Instagram, the boss sheets; the game doesn't load it |
| `<boss>-lower.webp`    | 1536×1024 | The raid pick room, the App Store pictures           |
| `<boss>-portrait.webp` | 600×900   | The hall's cards, the boss page, a room, the Spire   |
| `<boss>-thumb.webp`    | 320×213   | The player card's trophies, the story's map          |

The portrait and the thumbnail are pictures of their own, not cuts: framed on
purpose, with the boss clear of the lock's label, the stars and the name. The
website's boss card (`apps/site/img/bosses/`) is the portrait at 400×600.
`raid-splash-art.ts` maps the files to the ids. `BOSS_FRAMES` in
`boss-frames.ts` says where the pick room looks in the wide picture and where a
narrow card looks across the vertical one.

## Painting them

```bash
npx vite --config tests/visual/vite.config.ts --port 4291 --strictPort
VISUAL_PORT=4291 npx tsx scripts/boss-posters/cut.ts <cutouts> <pose> [<pose> ...]
SCALE=1 FINER=3 npx tsx scripts/boss-posters/paint.ts <cutouts> <painted> <boss> [<picture>]
python3 scripts/boss-posters/ship.py <painted> <boss>
```

- `poses.ts`: how each boss holds itself; `page/hold-*.ts` what a poster changes
  of a rig's hold, so the rig itself stays as it is.
- `page/posters/<boss>/`: its scene, its light, and its four pictures.
- `page/glsl/`: what the scenes share: the light, the finish, soft clouds.
- `ship.py` writes the game's four files and the website's card, each under a
  limit: no heavier than the heaviest of the set before. All 35 together weigh
  3.9 MB, where the old ones weighed 5.1.

After a boss's rig changes, cut and paint its poster again.

The pictures contain no interface or words. What the owner chose, and the
drafts: [boss-posters-2-0](boss-posters-2-0/README.md). The identities behind
the ids: [boss-identity-refresh.md](boss-identity-refresh.md).

## The Spire's poster

`apps/client/src/art/spire/tower-portrait.webp` (900×1350: the hall's last card
and the Spire's page) is modeled in Blender, not painted by an AI (owner,
29 Dec 2026). The tower has seven tiers, each the home of its zone's boss, in
the order players climb them: Cragmuff's coiled horns and coliseum, Crabalot's
turrets and falls, Inkpurr's lanterns and moon, Snoozaku's clouds, Prismell's
heart and mirror roof, Lumiwick's balloon and fires, the Storm Twins' umbrellas
round the crystal. The climbers are the game's own drawings, from
`creatureSvg`. In the game, words cover about the lowest third.

To make it again, in an empty work folder (`$W`), with Python's `bpy`, `numpy`,
`scipy`, `pillow` and `opencv-python-headless`:

1. `npx tsx scripts/spire-poster/champions.ts $W/champ` (from the repository):
   the climbers. After a champion is redrawn, this and step 3 are enough, with
   the renders kept.
2. In `$W`, `python <repository>/scripts/spire-poster/model.py 1.0 24`: the
   tower, its line passes and the clouds (about 100 s on 4 CPUs).
3. In `$W`, `python <repository>/scripts/spire-poster/paint.py`: ink, light,
   sky, climbers and paper. Look at the climbers' feet at 3x, then copy
   `tower-portrait.webp` over the game's.
