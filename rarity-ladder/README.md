# The rarity ladder: entrances and victories (26 Dec 2026)

The owner's rule (25 Dec): rarity reads at a glance, Mythical > Legendary > Epic >
Rare > Common, in the Shop and in a match; a lower tier never outshines a higher
one; draw cost follows the same ladder.

- `at-a-glance.webp`: the tiers side by side, the grandest, a middling and the slightest of each.
- `entrances.webp`, `victories.webp`: all 76, a row a tier.
- `shop-tiles.webp`: the Shop's tiles.

Taken from `claude/mythic-scenes` (3e58c6cf5), which holds main dd0c283ec and the
four new Mythical scenes. Voltkit, High graphics, each piece at the moment it names
as its best. Top: the Shop's stage at 844x390 (the Wardrobe shares it). Below: a
match on Frostbite Lake.

- **w×h**: the widest and tallest it gets, world units, sparks included.
- **paint**: units² covered at its fullest frame, fighter and floor ring not counted.
- **cost**: shapes plus path points in its heaviest frame, thousands. A count, not
  milliseconds on a phone.

There is no Common entrance or victory and no Rare victory.

| Median (lowest to highest) | Rare | Epic | Legendary | Mythical |
| --- | --- | --- | --- | --- |
| Entrance, width | 152 (145–163) | 242 (175–265) | 286 (one piece) | 333 (223–353) |
| Entrance, paint | 6k (3–12) | 17k (8–20) | 28k | 36k (13–49) |
| Victory, width | none | 247 (89–268) | 214 (167–280) | 344 (323–359) |
| Victory, paint | none | 10k (4–22) | 11k (5–18) | 36k (15–50) |
| Cost, both | 1.7k | 1.9k | 1.9k | 2.6k |

Entrances climb, but for Star-tunnel. Victories don't: Epic and Legendary are level.

Tools: `tools/rarity-ladder/` (the specs go to `scripts/ladder/`).

- `six-entrances-five-victories.mp4` (41 s, 30 frames a second): in a match, on 2.0 bodies: the entrances of
  Wa no Kokoro, Arirang, Alma Mexicana, Hua Yun, Stars & Stripes and Nova Vanguard, then the victories of
  Sun Dynasty, Nova Vanguard, Arirang, Hồn Việt and Sky Pirates (seen from a little further off: the game's
  camera comes closer as a round ends).
- `arrive-and-leave.webp`: frames of that film as each thing arrives and leaves, with their seconds.
- `legendary-beside-mythical.webp`: all nine Legendary skins' entrances and victories beside Void Knights and
  Goldmend, one scale, in a match, on today's bodies.

After LEAD's read (26 Dec), all in a match on 2.0 bodies:

- `legendary-again.mp4` (64 s, on 2.0 of 26 Dec with Alma Mexicana's new costumes; checked by
  `tools/rarity-ladder/check_film.py`): the nine Legendary skins' entrances (Sun Dynasty, Hồn Việt, Sky Pirates, Wa no Kokoro,
  Arirang, Hua Yun, Stars & Stripes, Nova Vanguard, and Alma Mexicana on Lumoth, Astrabun and Terradon), then seven
  victories (Sun Dynasty, Nova Vanguard, Arirang, Hồn Việt, Sky Pirates, Hua Yun, Alma Mexicana).
- `sun-dynasty.webp`: Sun Dynasty's new victory, the palace sun (no wings, no cobras), and its entrance with date palms
  where the jackals stood.
- `alma-skirt-4x.webp`: her skirt on three bodies: the hem on the floor all along, falling, drawn in and let go round the feet; the
  waist goes up with Astrabun's hop.
- `how-they-leave.webp`: Hua Yun's dragon into its cloud, the cannon into its smoke and the gold into the floor, Nova's
  badge in one flare.
- `palace-sun-tall.webp`: the palace sun under the bar on four tall champions.
- `motifs-again.webp`: Halcyra's Palace sun and Auralynx's Jade disc (drawn by the game's code on a plain sheet, not in a
  match).
- `cheaper-same-look.webp`: five drawings before and after they were cut with fewer corners (`claude/legendary-scenes`,
  fd9482f45).

## The Shop's tiles by rank (`claude/shop-tile-ranks`, 2a10c9fd6)

Voltkit's and Cindrake's Wardrobe and Shop, High graphics, 844x390 unless said.
- `shop-tiles-before-after.webp`: up to four a tier, from the fullest to the slightest. Before is 2.0 with #1859.
- `shop-tiles-all.webp`: all 54 pieces, after. The number is the paint in the tile, px².
- `shop-tiles-screens.webp`: the Wardrobe at 667x375, 844x390 and 1440x900.
- `shop-tiles-shop.webp`: a deal, a set's tiles, a raid's rewards.
- `motif-once.mp4`: a skin's motif, the burst and the floor ring before and after they play once per ultimate. Halcyra and Auralynx in their Legendaries, Pyranda in Goldmend at stage III, and Glacelle's ordinary Black Ice. Full speed, then half. Before is 2.0 with #1859.
