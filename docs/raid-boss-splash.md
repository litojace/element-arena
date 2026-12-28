# Raid boss splash art

The approved seven-poster set uses hand-painted fantasy art with each boss's
current identity and its own arena:

- Cragmuff (`grumblecrag`): cracked stone coliseum, amber crystals and impact dust.
- Tidelotl (`tidewyrm`): turquoise lagoon, submerged masonry and pink coral.
- Inkpurr (`gloomshade`): lantern courtyard, wet living ink and shadow hands.
- Snoozaku (`somnara`): lavender marble Cloud Deck, gold star inlays and dream runes.
- Prismell (`prismatail`): sunlit crystal atrium, a mirror ball for a shell, heart sunglasses and
  prism mirrors; painted from its own rig (below).
- Lumiwick (`emberwing`): volcanic terrace, three braziers, a lantern combing the fire on its
  head. In 2.0 the arena is still the painting; the lantern in it is the game's own (below).
- Storm Twins (`storm-twins`): rain-soaked conductor arena, gold/cyan lightning and four pylons.
  In 2.0 the arena is still the painting; the twins in it are the game's own (below).

Each boss has three WebP files in `apps/client/src/art/raid-splash/`, named by
its stable storage ID: the 1536×1024 landscape hero, 600×900 portrait and
320×213 thumbnail. `raid-splash-art.ts` maps them to the existing raid IDs.

`BOSS_FRAMES` in `boss-frames.ts` supplies the body and face focal
points for the approved illustrations, including the zoom used on phones.
The portraits and thumbnails are cut by `docs/ui-remodel/tools/boss-art.py`
from a box around the whole creature (tails, ribbons, gills, hats) and its
face's x: the whole boss always fits, and within the room left over the cut
slides so the face sits as near the middle as it can. Where the painting runs
out, a soft filled strip sits under the card's name. The exact
boxes are in the commit that added them; `boss-portraits.sh` is the older
centre-strip cut and trims wide bosses.

**Prismell is painted by a script** (`scripts/prismell-art/splash.py`, which
says how to run it): the boss cut out of the game's own rig
(`scripts/boss-redesign/cutout.ts`), in the first painting's atrium, lit by its
sun, with the ball's light spots on the walls and floor. After its rig changes,
run it again. On its card it stands smaller and lower than in the wide picture,
clear of the stars and the lock's label.

## Bosses painted in from the game

When a boss is redesigned, its arena can stay and only the boss change. The
Storm Twins were done this way for 2.0:

1. `scripts/boss-art/plates/storm-twins.webp` is the old painting with nobody in
   it (the jellies filled in from the arena around them, once), and
   `storm-twins-sky.webp` the strip of sky the lower cut adds on top. They are
   kept: the game doesn't ship them.
2. `scripts/boss-art/cut.ts` cuts the boss out of its rig, a picture a part, in
   the poses of `poses.ts`. The avatars use the same cutouts.
3. `scripts/boss-art/paint_splash.py` lights the parts with the avatars' painter
   (`scripts/avatar-art/paint.py`) and sets them in the arena.

```bash
npx vite --config tests/visual/vite.config.ts --port 4291 --strictPort
npx tsx scripts/boss-art/cut.ts <cutouts>
python3 scripts/boss-art/paint_splash.py <cutouts> storm-twins <hero.png>
python3 docs/ui-remodel/tools/boss-art.py storm-twins <hero.png> 388 14 1080 770 1.1 735
```

Lumiwick is made the same way, in its own arena's light
(`scripts/boss-art/terrace.py`). Its plate is the old painting with the old
lantern filled in, and a piece of the back wall mirrored where the tassel hung:

```bash
python3 scripts/boss-art/paint_splash.py <cutouts> emberwing <hero.png>
python3 docs/ui-remodel/tools/boss-art.py emberwing <hero>-lower.webp 420 -70 925 666 1.12 668
cp apps/client/src/art/raid-splash/emberwing-portrait.webp <card.webp>
python3 docs/ui-remodel/tools/boss-art.py emberwing <hero.png> 420 32 925 602 1.1 748
cp <card.webp> apps/client/src/art/raid-splash/emberwing-portrait.webp
```

The tool writes every cut each time. Its card comes from the lower painting, so
the lock's label and the stars stay off its hair; the rest from the wide one.

The painter also writes `<hero>-lower.webp`, the cut the big cards use: copy it
to `raid-splash/<id>-lower.webp`. The website's boss card is the portrait
at 400×600.

The illustrations contain no UI or text. Original generation PNGs remain in
the chat's image artifacts; the repository contains optimized WebP exports.
See [boss-identity-refresh.md](boss-identity-refresh.md) for the identity map,
retired assets, migration and the two combat rigs still awaiting replacement.
