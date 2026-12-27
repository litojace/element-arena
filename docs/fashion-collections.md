# Rare and Epic fashion collections

> Prices here are the ones the items were designed at, which apps 1.x still
> show and pay. Since 2.0 they cost more: [coin-packs.md](coin-packs.md).

Six collections add 108 champion skins: three Rare and three Epic for each of the
18 champions. Each champion now has 14 skins (3 Common, 5 Rare, 5 Epic and
1 Mythical). Common and Mythical designs and ownership are unchanged.

| Collection         | Rarity / base coins | Clothing and effects                                                                                                                                                                                                                                      |
| ------------------ | ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Wayfarer           | Rare / 1,500        | One tailored trail garment (a cape, jacket, smock or poncho) and one accessory (a compass pin on a red neckerchief, with a satchel, bedroll, map or soft hat on some), drawn for the 2.0 bodies in `skins/tailored/wayfarer/`; a short dash leaf trail    |
| Moonlit Tea        | Rare / 1,500        | A cotton summer robe of one dye with a small print at the hem, an obi tied in a bow behind, one blossom hairpin; a short petal dash trail                                                                                                                 |
| Astral Court       | Rare / 1,500        | One midnight velvet garment per champion in its own cut (tailcoat, short cape, wrapped tunic, surcoat, gown, jerkin...) with a small constellation of its own in pale thread, and a slim crystal diadem on the head; nothing lit; a short star dash trail |
| Abyssal Expedition | Epic / 3,500        | One deep-sea crew, a job and a dive outfit for each champion, one small still light on each; a bubble dash trail                                                                                                                                          |
| Nova Vanguard      | Legendary / 5,500   | Original hero suits, individual emblems and joint-mounted equipment; a signature effect, its own hero landing and victory, and a short movement trail                                                                                                     |
| Stars & Stripes    | Legendary / 5,500   | An American figure per champion in full costume with glowing pieces; a Walk-of-Fame landing, a star-fireworks victory, a motif per champion and a star trail                                                                                              |
| Neon Campus        | Epic / 3,500        | A school club per champion with its kit; something on it lights up, a confetti dash trail                                                                                                                                                                 |
| Hero Squad         | Epic / 3,500        | An original hero per champion in the suit and gear for its own power; one ornament of each glows softly, a star dash trail                                                                                                                                |
| Hồn Việt           | Legendary / 5,500   | A figure of Vietnamese heritage per champion in full costume with props of its story; glowing embroidery and lanterns, a drum landing, a water-puppet pavilion with chú Tễu for its victory, a motif per champion and a petal trail                       |
| Wa no Kokoro       | Legendary / 5,500   | A figure of Japanese heritage per champion in full costume with props of its story; glowing lanterns, bells and embroidery, a lantern-ring landing, a hanabi victory, a motif per champion and a sakura trail                                             |
| Arirang            | Legendary / 5,500   | A figure of Korean heritage per champion in hanbok with props of its story; a glowing norigae, lanterns and props, a bojagi landing, a maedeup knot for its victory, a motif per champion and a five-colour trail                                         |
| Hua Yun            | Legendary / 5,500   | A figure of Chinese heritage per champion in full costume with props of its story; a glowing Chinese knot, lanterns and props, a paper-cut landing, a silk-dragon victory, a motif per champion and a red-and-gold trail                                  |
| Alma Mexicana      | Legendary / 5,500   | A figure of Mexican heritage per champion in full costume with props of its story; glowing embroidery, papel picado and marigolds, a marigold landing, a papel-picado victory, a motif per champion and a marigold trail                                  |
| Rainy Day          | Rare / 1,500        | A raincoat per champion and its own way of keeping dry (a sou'wester, a boater, a frog hood, a duck cap, a bonnet, a leaf cap, an umbrella worn as a hat or held up, a long leaf, a lily pad, a toadstool); nothing lit, a raindrop dash trail            |
| Grand Prix         | Epic / 3,500        | A race day: every champion has its own job at the track or its own kind of racing (`skins/tailored/grand-prix/`, "Epic: Grand Prix" below), with one small, steady glow on its ornament and no numbers; a tyre-smoke dash trail                           |
| Starlight Idol     | Epic / 3,500        | A stage act per champion (rock frontman, disco dancer, crystal soprano, DJ...) each with its own music, instrument or stage style; one ornament of each glows softly, a pink and gold star dash trail                                                     |

## The rarity ladder

A skin's rank has to be readable at a glance, in the Shop and in a match: a
prettier skin still fits its place (owner, 25 Dec 2026: "dù đẹp hơn nhưng nhớ
design phù hợp theo ranking nha"). Mythical > Legendary > Epic > Rare > Common,
and a lower one never outshines a higher one beside it.

| Rarity    | What it wears                                                                                                                                                                        |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Common    | The champion in other colors; nothing worn                                                                                                                                           |
| Rare      | One well-cut garment and one accessory, in good cloth with real folds. No light, and no effects beyond the dash trail it has                                                         |
| Epic      | A full outfit with headwear or a held thing, two materials, and one ornament that catches the eye; at most a small, still shine                                                      |
| Legendary | A full tailored costume with headwear and a held or back piece, rich materials and pattern, and a motif of its own for the ultimate. The 2.0 Hồn Việt costumes are the mark to match |
| Mythical  | A whole transformation in three stages, with living light, a halo or a back piece, and scenes of its own. Only here                                                                  |

Drawing work, layers and texture area climb the same ladder, so a Rare stays the
lightest. Before a wave of new costumes is drawn, put one champion in a skin of
each rank side by side, at Shop size and at battle size
(`scripts/costumes-2-0/tier-lineup.ts`), and judge the wave against that.

A Common is its five palette colors (`skin-art.ts`, `birthstone-art.ts`). Where
one mark needs a color of its own (Mystowl's iris, Lapis's gold sun, Granite's
speckles), it goes in `COMMON_MARKS` (`skins/common-marks.ts`), never in the
champion's drawing: that table recolors the picture only, so skills and effects
keep the palette. Its words name what the picture shows
(`tests/unit/common-marks.test.ts`).

## Line weight

Skins are drawn at the usual stroke widths. The game draws every line at
0.8 of its width in one place (`OUTLINE_WEIGHT`), so never bake the thinner
weight into a skin: [art-line-weight.md](art-line-weight.md).

## Color stories

Each collection recolors the champion through `fashion-art.ts` (`TINTS`): the
hue moves to the collection's own color while every color keeps the
champion's lightness, so dark markings stay dark and light markings stay
light (Duskveil's void face, Shadopus's visor, Pyranda's mask, Coilemur's
white face). Never set `accent` or `dark` to an unrelated pastel: champions
draw anatomy with them.

| Collection         | Body                                        | Costume fabric                                   |
| ------------------ | ------------------------------------------- | ------------------------------------------------ |
| Wayfarer           | Honey and russet                            | Field green, cream                               |
| Moonlit Tea        | Blossom pink                                | Indigo cotton (tea green on five champions)      |
| Astral Court       | Midnight indigo                             | Midnight-blue velvet, silver-gold edge           |
| Abyssal Expedition | A deep-water hue per diver (`ABYSSAL_TEAM`) | Its job's own dive outfit, one small still light |

Rare coats replace the default scarf or towel, as Epic suits do.
`fashion-collections.test.ts` checks that the three Rares differ for every
champion and that `accent`/`dark` keep the champion's lightness.

## Individual tailoring

Each Rare collection has its own construction (`rare-fashion.ts`), so the
three read apart by silhouette at battle size, not just by colour. Pieces are
fitted to each champion's own torso cut (`fashion-fits.ts`, 54 front, side and
rear patterns) and head anchor in every facing, and sit on parts the rig keeps
steady: the body and the flame (head-top) part. A pack and hanging sleeves go
behind the part's own art (`UNDER` in `rare-fashion.ts`). From behind, shells
and glider membranes cover the back, so the pack, obi bow and mantle sit on the
scarf part, which is painted last there. Rare coats replace the default scarf.
`fashion-collections.test.ts` checks that no two Rare collections share more
than a fifth of their shapes for any champion or facing.

Epic equipment replaces conflicting default props, including Voltkit's goggles,
Tidefin's bandana and Sunbara's head ornament and towel. Cindrake has one
integrated crest per outfit. Epic collars and ruffs sit on the body behind the
head, so they do not cover beaks or faces. Organic ears, cheek fur and Halcyra's
beak remain intact.

Dream Carnival, the other Epic collection of that release, was retired on
18 Nov 2026 (migration `20261118170000_retire_dream_carnival.sql`): its
skins and set left the Shop, and anyone who had bought one got its price
back. Its drawing code in `epic-fashion.ts` is no longer reached.

## Animation and performance

The production articulated rig moves the clothing pieces with their joints.
Rare skins have no idle particle or drawing effect. Trails use the existing
dash particle budget; skills only
change color. These skins add no Mythical ornaments, Awakening stages,
full-screen flashes, large auras, changed hitboxes or ability timings.

## Legendary signature effects

Modelled on premium skins in League of Legends, Mobile Legends and Brawl
Stars: their effects live on the costume and on what the champion does
(abilities, movement, landing, victory), not on props circling it all the
time. Riot's VFX guidance puts readability first, so idle stays quiet on the
champion itself; the tier shows at the feet (the aura below).

- **Idle: light on the suit.** Nova Vanguard: energy runs up a seam into
  the chest emblem, which breathes. Sky Pirates: a glint sweeps the
  tricorne's gold brim, and the buckle holds a warm light that flashes a beat
  later. With the ambient budget, a few motes drift off (Nova's rise and
  slow; the pirates' gold dust settles).
- **A Legendary aura at rest**, so the tier reads from across the court
  and a 5,500-coin skin never looks like a 3,500 Epic (`legendaryGroundAura` in
  `epic-signature-fx.ts`). On every graphics level: a pool of the skin's
  light under the feet, a rim in Legendary gold (`TIER_COLORS.legendary`)
  and a comet of light running round it. With the ambient budget: a second
  comet, four marks of the collection turning slowly on the rim (Nova's hex
  pips in the suit's glow, the pirates' gold compass points, Hồn Việt's
  drum suns, Stars & Stripes' red and blue stars), a soft light behind the
  shoulders and two glints rising beside the body, off the face. While the
  ultimate's motif is out it steps back to the pool and rim. It stays below
  a Mythical's Stage II rune circle and Stage III seal: one thin rim, no
  orbiting shards. Idle frames now draw at most 19 calls compact and 36
  full (budgets 20 and 40).
- **Moving: its own trail at the feet.** Nova: energy ripples, light streaks
  on a dash. Pirates: sea-spray puffs that bloom and thin out, and gold
  dust. The generic skin trail is off for these skins, so there is only one.
- **The champion's motif is summoned**, not worn: it pops in with a little
  overshoot as it fades up, holds and eases out over 1.9 s. Both sets show it
  on an ultimate; Nova also on its landing and victory (the pirates have
  their anchor and chest there).
- **Moments with weight.** Particles have drag, a size and colour ramp over
  their life, a fade-in, an eased fade-out and a sway (`stepParticle` and
  `drawAnyParticle` in `skin-fx.ts`). The anchor falls faster as it drops,
  rebounds when it bites, and throws a bloom of dust; the chest lid springs
  open past its rest and settles, glows, and doubloons arc up and fall back.

The Abyssal Expedition Epics keep the small glint every Epic has.

| Champion  | Nova Vanguard motif           |
| --------- | ----------------------------- |
| Voltkit   | Pulse chevrons climbing above |
| Cindrake  | Solar halo behind the head    |
| Tidefin   | Riptide crescent              |
| Auralynx  | Prism hex panels              |
| Lumoth    | Lumen beacon orbs             |
| Mystowl   | Living star chart             |
| Terradon  | Hex bulwark ring              |
| Duskveil  | Echo waves                    |
| Coilemur  | Flux rings                    |
| Pyranda   | Flame heart                   |
| Glacelle  | Frost lattice                 |
| Halcyra   | Gale vortex                   |
| Sunbara   | Rising dawn                   |
| Astrabun  | Comet                         |
| Wombolder | Quake pulse                   |
| Shadopus  | Oracle eye                    |
| Pangrove  | Briar circle                  |
| Mossloth  | Cloud cushions                |

They draw on the rig's two Graphics layers, beside, behind, above the head or
on the ground, never over the face. Sizes come from the rig's head top and
shadow line, so they fit Shop previews and small battle fighters alike. With
the battle's ambient budget (one or two fighters, you first; only you on Low)
they draw in full: at most 40 calls and a few particles a second. Outside
it, a compact version: at most 20 calls and no idle particles.
An ultimate also throws one burst of the motif's own shape with a ground
ring. Defeated fighters draw nothing. Rares and Epics have no
motif; Mythicals keep their own Awakening effects. `epic-signature-fx.test.ts`
checks the budgets in every facing, that all 36 are distinct and no other
skin has one, that idle draws no motif, the summoned motif and its fade
(never a negative size or alpha), the trail and the defeat case.

### In a fight: the collection's pieces, the motif, the rim (Dec 2026)

An audit (14 Dec, the proposal with its clips and numbers on the branch
`claude/legendary-fx-proposal`, `docs/skins/legendary-fx-proposal/`) found a
Legendary special in the Shop but close to an Epic in a fight: its skills
only changed colour, as an Epic's do; its gold rim was lost on the seven
champions whose own feet ring is warm (Voltkit, Coilemur, Terradon,
Sunbara, Wombolder, Pyranda, Cindrake); its motif hid under the ultimate's
flash; and the Shop could not play it. So, above an Epic (colour only) and
below a Mythical (Awakening, rune circle and seal, gate, signature strike):

- **The collection's pieces** (`skins/legend-touch.ts`, one table by
  collection; `battle/fx-tokens.ts` draws them, `battle/legend-fx.ts` throws
  them): a skill (1–3) throws an arc of them out of the caster, mostly
  sideways, about 60 px out and 40 up at most, under its nameplate, out in
  about 300 ms: 7 at High and Medium, 3 on Low. A hit throws 5 where it
  lands, 2 on Low. With Reduce motion nothing flies: a skill and a hit each
  lay 3 still pieces where they would land, which fade in and out over 0.7 s
  (`Fx.lay`), a wearer's hits one such moment at a time. Doubloons (Sky
  Pirates), mai and đào blossoms (Hồn Việt), sakura petals (Wa no
  Kokoro), stars (Stars & Stripes), sand glints (Sun Dynasty), obang
  ribbons (Arirang), firecracker paper (Hua Yun), papel picado (Alma
  Mexicana), hex plates of armour light (Nova Vanguard). They are the
  effects engine's particles (kind `token`), drawn as Graphics with an ink
  (the petals a dark rose) edge, so they read on light and dark courts:
  no texture, no glow, nothing made mid-fight.
- **A rim that reads:** an ink edge under the gold rim, the rim a little
  thicker, the collection's marks larger (3.4 instead of 2.6). In the
  compact aura the ink takes the pool's call, so it stays within 20 calls.
- **The motif, once** (`skins/motif-cue.ts`): it comes out with the
  ultimate's wind-up and plays on through the cast, or fades out if the cast
  is called off. An ultimate without a wind-up brings it 350 ms after the
  cast, once the ultimate moment's flash has passed. It swells to 1.5× for at
  most 250 ms before easing back by 650 ms (with the ambient budget only).
  The burst and the ground ring, and a Mythical's strike, stay with the cast.
  An ordinary skill with a wind-up borrows the ultimate's pose, not its
  motif (`motif-cue.test.ts`).
- **Never over the face** (`skins/face-guard.ts`): while a motif is out, a
  shape it draws over the fighter that would cover the face is drawn behind
  the fighter instead. As drawn before, 22 of the 162 motifs crossed the
  face. `legend-motif-face.test.ts` checks every motif, from the front and
  in profile, as drawn and at 1.5×.
- **A living prop** (`skins/legend-props.ts`): the Đèn Ông Sao's candle
  flickers in its star lantern (with the ambient budget). A held prop that
  moves (the Moonsail Bosun's flag) needs its own rig part: an overlay
  drifted off the sail and crossed the face, so it was left out.
- **The Shop** doesn't play ultimates (owner, 26 Dec: "shop cũng ko có bán
  cái này nên ko cần xem"): its stage has Entrance and Victory, marked where
  the skin brings its own (`screens/own-scene-mark.ts`).

Measured (alone, on the cloud container): four Legendaries casting and
ulting together in free-for-all at High (`battle-performance` pvp4,
`PERF_SKIN`, `PERF_FX=1`) keep main's frame and scene-update times and its
textures; their pieces stay within the spread of main's own peak (main is
already near the engine's 700-particle cap there). `effect-budget` with a
collection on (`EFFECT_BUDGET_SKIN`) and `match-nothing-loads` with every
fighter in a Legendary (`MNL_LEGEND`) pass.

## Legendary: Nova Vanguard

Legendary sits between Epic (3,500) and Mythical (8,000) at 5,500 coins. Nova
Vanguard is a corps of eighteen heroes in one language (a suit with an
armoured chest plate whose seams carry light, the hero's mark on it, a
corps star on the belt, a spine of light from behind), each dressed for its
post with its own gear (`modern-vanguard.ts`): a courier's antenna and
satchel, a forger's hammer and sun core, a sentinel's hex shield and brow
crystals, a medic's drone, a crown of sun rays, a sonar dome, a rain
cloud... Each has a body colour of its own (`VANGUARD_TINTS`), and its
glow (`VANGUARD_LOOK`) colours its trail, skills and signature. Crests that
are part of the champion stay (Cindrake, Lumoth, Halcyra, Glacelle,
Pangrove), and champions keep their own weapons. On top of its signature
effect, each suit has its own hero landing (a column of its light behind it, a ground ring, motes of
its motif) and victory (armour plates lock into a crest behind it); both summon its
motif. Epics have neither. Legendary has no Mythic Trial or Awakening.
Migration `20261118100000_legendary_skins_and_skin_sets.sql` allows the
rarity and moves the 18 suits to it; owners keep theirs.

## Legendary: Sky Pirates

The second Legendary collection (5,500 coins): the crew of an airship, where
every champion has a job of its own (`skins/tailored/sky-pirates/`, one folder
each; where each piece comes from:
[sky-pirates-references.md](sky-pirates-references.md)) and a body color chosen
for it (`PIRATE_TINTS`). It is the sky, not the sea: canvas, rope, leather and
brass. Nobody carries a gun, and there is no skull, hook or missing limb.

Each captain has its own motif, summoned by its ultimate, and all of them land with an
anchor that drops beside them and bites the ground, and win with their
ship: it surfaces out of a bank of cloud behind them and its two sails fill
(`legend-victories/sky-ship.ts`).

| Champion  | Captain             | Its job on the ship, as drawn for 2.0                                                                     | Its motif on the ultimate       |
| --------- | ------------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------- |
| Voltkit   | Storm Corsair       | Weather pilot: a storm-grey coat, a tricorne, a compass on the palm whose needle is a bolt                | Storm compass, needle crackling |
| Cindrake  | Cinder Buccaneer    | Stoker: a scorched jerkin, a spotted scarf tied behind, a hand burner; its flame crest kept               | Swinging ship lantern           |
| Tidefin   | Tide Admiral        | Admiral: a tailcoat with epaulettes, a bicorne worn athwart, a cutlass in a loop of its sash              | Ship's wheel turning behind     |
| Auralynx  | Prism Navigator     | Navigator: a prism sight on the brow, a brass spyglass                                                    | Spyglass catching the light     |
| Lumoth    | Lantern Lookout     | Night lookout: a striped jersey, canvas dungarees, a wool cap, a ship's lantern                           | Glowing message in a bottle     |
| Mystowl   | Chart Quartermaster | Quartermaster: a broad hat with a quill, a chart half unrolled in its wing, a map case on its back        | Treasure map with a pulsing X   |
| Terradon  | Ironhull Captain    | Captain: a cap, a speaking trumpet, its shell strapped in iron like a hull, with a porthole               | Swinging anchor                 |
| Duskveil  | Ghost Ship Wisp     | The ship that never came down: a cloak cut from its torn sail, a plumed hat, a glass net float for a lamp | Rippling ghost flag             |
| Coilemur  | Rigging Runner      | Rigger: a climbing harness, a coil of line in its paw                                                     | Rope lasso overhead             |
| Pyranda   | Spice Raider        | Cook: a puffy canvas cook's cap with a peacock feather, a warm brass spice ball in both paws              | Doubloons                       |
| Glacelle  | Frost Privateer     | Sailmaker: a fur-trimmed jacket, a skirt of new sailcloth, a big needle                                   | Billowing sail                  |
| Halcyra   | Crow's Nest Ace     | Scout: a fleece flying jacket, a small propeller pack                                                     | Seagull wingman                 |
| Sunbara   | Sunset Skipper      | Helm of the evening watch: a long sunset coat, a broad hat with a parrot riding on its brim               | Shoulder parrot                 |
| Astrabun  | Moonsail Bosun      | Bosun: sailor whites and a cap, its mallet a mast with a moonlit sail                                     | Tiny moon galleon               |
| Wombolder | Anchor Warden       | Anchor keeper: a navy pea coat, an oilskin hat, sandbags, a small balloon anchor                          | Deck cannon smoke               |
| Shadopus  | Kraken Captain      | Treasure keeper: a frock coat, a hat a small kraken lives on, an open chest                               | Kraken tentacle                 |
| Pangrove  | Jungle Corsair      | Gardener: a waistcoat, a leafy scarf tied at the side under a hibiscus, a ship's bell                     | Ringing ship's bell             |
| Mossloth  | Hammock Pirate      | Night watch: a nightshirt, a nightcap with a sleep mask, a mug of cocoa, its hammock rolled on its back   | Swaying hammock                 |

Migration `20261118120000_sky_pirates.sql` adds the 18 skins and their set.

## Legendary: Hồn Việt

Vietnamese heritage at 5,500 coins (`HON_VIET_SKINS` in `shop.ts`,
`viet-art.ts`), the third Legendary collection. Every champion is a figure of its own, chosen for who it is,
with its own costume and accessories (`skins/tailored/costumes/`), and a body colour of its own (see Body
colours below).

| Champion  | Skin                | Figure and what glows                                                                                             |
| --------- | ------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Voltkit   | Đèn Ông Sao         | Mid-Autumn night: a blue silk áo bà ba, a checked khăn rằn, ông Địa's mask pushed up, a star lantern on a rod     |
| Cindrake  | Thánh Gióng         | The iron hat and laced iron armor of the tale, its flame crest kept, the golden bamboo it fought on with          |
| Tidefin   | Hoa Đăng            | A Huế student: blue silk áo dài with river scales, a lotus collar, a poem hat, a lotus lamp on a palm             |
| Auralynx  | Võ Sư Vovinam       | Blue practice clothes, a yellow belt, a red headband, a long staff                                                |
| Lumoth    | Đèn Lồng Hội An     | A lady of the Nguyễn court: a gold áo nhật bình, a wide khăn vành, a silk lantern on each antenna                 |
| Mystowl   | Liền Chị Quan Họ    | Three buttoned gowns, sashes knotted in front, a crow's-beak scarf under the great nón quai thao                  |
| Terradon  | Kim Quy             | Navy áo ngũ thân with the lake at its hem, khăn đóng, a gold-leaf shell, the returned sword                       |
| Duskveil  | Đèn Kéo Quân        | Black gauze áo the over white, a khăn đóng, a marching lantern with its riders                                    |
| Coilemur  | Nghệ Nhân Đàn Bầu   | A short gown of brown silk, a wine-red sash, a khăn đóng, the đàn bầu on a strap before it                        |
| Pyranda   | Hạt Dẻ Phố Cổ       | A cream áo tứ thân, a khăn mỏ quạ, a carrying pole with a stove and hot chestnuts                                 |
| Glacelle  | Sương Sa Pa         | Black H'Mông hemp: cross-stitch, a pleated batik skirt, a turban, silver that shines                              |
| Halcyra   | Chim Lạc Đông Sơn   | A bronze-brown dress with lines of gold, a green sash with a sun clasp, a tuft of plumes behind a bronze Lạc bird |
| Sunbara   | Xuân Hoa Mai        | Red áo tấc with a branch of mai in gold thread, a khăn vấn with a spray of mai, a red envelope                    |
| Astrabun  | Thỏ Ngọc Cung Trăng | White áo giao lĩnh, a cloud collar, the moon with its banyan, a rabbit lantern on a bamboo rod                    |
| Wombolder | Mùa Lúa Chín        | Brown homespun rolled up for the field, a khăn đầu rìu, a sickle and a sheaf of ripe rice                         |
| Shadopus  | Tướng Hát Bội       | Cloth armor, a pheasant-plumed helmet, four command flags on the back                                             |
| Pangrove  | Đầm Sen Đồng Tháp   | Pink áo bà ba, a checked khăn rằn, a lotus leaf worn as a hat, a lotus in one paw                                 |
| Mossloth  | Ông Đồ              | Long black gauze over white, a khăn đóng, round spectacles, a brush and a red scroll                              |

All eighteen wear tailored costumes on the 2.0 bodies
([costume-tailoring.md](costume-tailoring.md); where each garment comes from:
[hon-viet-references.md](hon-viet-references.md)). A champion brought back
in version 1's body still wears the drawing from before (`modern-viet.ts` and
five in `modern-designs.ts`; `skins/tailored/preview.ts`).

The glowing pieces are marked `lume` and light up in play (see Glowing costume
pieces below). The signature effects (`epic-signature-fx.ts`, table `viet`):

- Landing: the face of a Đông Sơn bronze drum (its 14-ray sun inside rings)
  lights up under the feet, spreads and fades, with a burst of mai and đào
  petals behind.
- Victory: the pavilion of the water puppets (thủy đình) rises out of its
  pond behind the champion, its lanterns light, a lotus opens and chú Tễu
  pops up to wave.
- Ultimate: the champion's own motif pops in for 1.9 s (star lanterns
  circling, Thánh Gióng's bamboo, floating lotus lamps, a Vovinam lotus
  ring, a string of Hội An lanterns, a spinning nón quai thao, the returned
  sword, revolving lantern figures, a monochord wave, chestnut embers,
  silver rings, Lạc birds, a hoa mai in bloom, the full moon and jade pestle,
  ripe rice, the general's flags, a lotus pond, a calligraphy stroke).
  The bamboo, the palm hat and the flags are drawn from the tailored costumes'
  own props, small, in `skins/ultimate-motifs/`, one file each: at most 22
  drawing calls a frame, 18 on Low (`tests/unit/ultimate-motifs.test.ts`).
- Moving: a trail of petals at the feet; idle, a soft gold glint at the
  collar (not on a tailored costume, which has no medallion there) and, with the ambient budget, a petal now and then. Names are
  Vietnamese: the display face loads its Vietnamese letters
  (`barlow-condensed-vietnamese-*.woff2`), and one-line names leave room in
  their clip for marks above and below. Migration
  `20261118140000_hon_viet.sql` adds the skins and their set.

## Legendary: Wa no Kokoro

Japanese heritage at 5,500 coins (`WA_NO_KOKORO_SKINS` in `shop.ts`,
`wa-art.ts`), the sixth Legendary collection and the first of the sets for
the game's languages (Japanese; Vietnamese has Hồn Việt, English Stars &
Stripes). "Wa no Kokoro" is "the heart of Wa", Japan's old name for itself
and the word for its harmony. Every champion is a figure of its own, chosen
for its animal and element, with a body colour of its
own (`WA_TINTS`, at least 26 ΔE from the champion's other bodies).

Names are in romaji, with no macrons: Anton and Archivo, Poster's faces,
carry Latin letters (and Vietnamese) but no kana or kanji, which would fall
back to the phone's own font, with Chinese letter forms on a device set to
English. Romaji reads in Poster's own type in every language.

| Champion  | Skin          | Figure and what glows                                                                                                                        |
| --------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Voltkit   | Raiju         | The thunder beast of folklore: a storm-indigo haori with a lightning fret, a cloud with a bolt on its headband, a toy drum on a stick        |
| Cindrake  | Wadaiko       | A festival drummer: an indigo happi with a wave hem, a twisted headband round its flame crest, a shime-daiko on a strap, a bachi in each paw |
| Tidefin   | Koinobori     | A carp streamer worn as a hood, a sky-blue summer jacket with clouds, an apron of carp scales, a pinwheel in one paw                         |
| Auralynx  | Maneki Neko   | The beckoning lucky cat: a padded red bib with a frill, a big brass bell, a red bow, a koban in its raised paw                               |
| Lumoth    | Hotaru        | A summer night: a navy yukata of reeds with blinking fireflies, morning glories by the antennae, an uchiwa fan                               |
| Mystowl   | Tanabata      | The star festival: a night-blue kimono the Milky Way flows across, a star kanzashi, a bamboo branch of blank wish strips                     |
| Terradon  | Yoroi Musha   | A warrior in laced armor: a kabuto with a gold crescent that its sprout grows through, shoulder plates, a folded war fan                     |
| Duskveil  | Chochin Obake | The friendly lantern ghost: its hood a paper lantern lit from within, an ash haori with will-o'-the-wisps, a red chochin that winks          |
| Coilemur  | Karakuri      | A wind-up doll of old Edo: a bamboo-green haori over a striped hakama, brass wheels on its cap, the key in its back                          |
| Pyranda   | Taiyaki       | The keeper of a festival stall: a wave-print tenugui, an indigo apron, a hot taiyaki hugged in one paw                                       |
| Glacelle  | Yukihime      | The snow princess: a white furisode with snow rings (yukiwa), a wide ice-blue obi in a bow, a camellia pin with silver drops                 |
| Halcyra   | Kyudoka       | An archer: a white jacket, an indigo hakama, a black chest guard and a glove, the tall yumi in its left wing, a quiver on its back           |
| Sunbara   | Yuzu Onsen    | A guest of a hot-spring inn: a striped yukata, a folded towel with a yuzu on top, a wooden pail of yuzu                                      |
| Astrabun  | Tsukimi Usagi | Moon viewing: a kimono of pampas grass and moonlight, plumes by the ear, a stand of dango, its mallet a wooden kine for mochi                |
| Wombolder | Daruma        | The lucky doll that always gets up: a padded crimson hood and coat with gold swirls, a small daruma in one paw, a brush in the other         |
| Shadopus  | Shinobi       | A ninja: dusk-indigo garb, a hood with a steel plate and flying ends, a throwing star and a scroll                                           |
| Pangrove  | Hanami        | Out to see the cherry trees: a pale pink kimono, a blossoming twig behind the ear, a red wagasa over the shoulder                            |
| Mossloth  | Matcha Sensei | A tea master: a moss-green haori over a hemp-leaf hakama, a bowl of frothy matcha in one paw, the bamboo whisk in the other                  |

All eighteen wear tailored costumes on the 2.0 bodies
(`skins/tailored/wa-no-kokoro/`; where each garment comes from:
[wa-no-kokoro-references.md](wa-no-kokoro-references.md)).

Kimono close left over right, as they are worn by the living. No flags, no
rising-sun rays, no house crests (mon), no shrine or temple objects and no
written words: every mark is a pattern (lightning fret, seigaiha waves,
hemp leaf, snow rings, sakura, plum blossom).

The signature effects (`epic-signature-fx.ts`, table `wa`, and its moments
in `legend-moments/wa-no-kokoro.ts`):

- Landing: paper chochin pop up one after another in a ring round the feet,
  on a gold ring of light that spreads and fades, with a puff of sakura.
- Victory: a hanabi: a rocket climbs, then a weeping willow of gold opens
  behind the champion's head and hangs round it, a cherry blossom at the
  end of its branches (`legend-victories/willow-rain.ts`).
- Ultimate: the champion's own motif for 1.9 s (a thundercloud and bolt, a
  great taiko pulsing, three carp streamers, koban coins, fireflies, the
  Milky Way, a gold crescent, a lantern parade, meshing gears, swimming
  taiyaki, snow rings, a kyudo target struck by an arrow, onsen steam and a
  yuzu, the harvest moon and susuki, a rocking daruma, shuriken, a cherry
  branch in bloom, a tea bowl and whisk).
- Moving: a trail of sakura petals; idle, a soft glint at the collar and,
  with the ambient budget, a petal now and then. The aura's marks are
  sakura-pink and gold five-pointed blossoms.

## Legendary: Arirang

Korean heritage at 5,500 coins (`ARIRANG_SKINS` in `shop.ts`, `han-art.ts`),
the seventh Legendary collection and the second of the language sets
(Korean). Arirang is the folk song every Korean knows. Each champion is a
figure of its own in `modern-han.ts`, with a body colour of its own
(`ARIRANG_TINTS`, at least 26 ΔE from the champion's other bodies). Names
are in Revised Romanization, which has no diacritics, so Poster's own faces
draw them in every language; hangul would fall back to the phone's font.

| Champion  | Skin             | Figure and what glows                                                                                                                |
| --------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Voltkit   | Sangmo           | A farmers' band dancer: white hanbok, sashes in red, blue and yellow, the sangmo hat with its long white streamer, a sogo in one paw |
| Cindrake  | Hwarang          | A flower youth of Silla: a crimson coat over jade, a gold belt with pendants, peony and azaleas on a gold cord, a wooden sword       |
| Tidefin   | Haenyeo          | A Jeju sea diver: a dark cotton suit, a white head cloth, goggles pushed up, an orange float with its net and the catch              |
| Auralynx  | Taekwondo        | White dobok with a black V neck, a black belt with three gold grades, a red headband, half of a broken pine board in each paw        |
| Lumoth    | Cheongsa Chorong | A red-and-blue silk lantern on each antenna, a jade jeogori over a blue chima, a flower and a braid ribbon                           |
| Mystowl   | Seonbi           | A Joseon scholar: a jade dopo with a thin tasseled cord, a see-through black gat on a string of beads, a closed fan                  |
| Terradon  | Dol Hareubang    | Jeju's stone grandfather: a robe and a round hat of porous basalt with moss and a tangerine                                          |
| Duskveil  | Dokkaebi         | The playful goblin: a cap of thatch, a patched ramie coat, a club, its blue fire in a gourd lantern                                  |
| Coilemur  | Talchum          | A mask dancer: a smiling wooden mask pushed up on the head, long white dancing sleeves, a red sash                                   |
| Pyranda   | Gunbam           | A winter chestnut seller: a quilted coat, a fleece hat with ear flaps, a checked scarf, a warm paper bag of split chestnuts          |
| Glacelle  | Seollal          | New Year: sleeves in stripes of many colors, a pink chima with gold leaf, an embroidered winter cap with fur, a lucky pouch          |
| Halcyra   | Pansori          | The storytelling singer: a pale-blue durumagi, a black gat, a fan of plum blossom, the buk on the back                               |
| Sunbara   | Kimjang          | The kimchi-making day: a flowered scarf, a quilted waistcoat, an apron, long red rubber gloves, a cabbage with its seasoning         |
| Astrabun  | Buchaechum       | The fan dancer: a green jeogori over a red chima, a small jeweled crown, a great peony fan                                           |
| Wombolder | Ssireum          | The sand wrestler: a white jacket, shorts, red and blue satba, a towel, a red headband, a small golden bull                          |
| Shadopus  | Amhaengeosa      | The king's secret inspector: a patched coat, a battered hat, a bundle, the brass horse token at its side                             |
| Pangrove  | Hanok            | A roof of tiles with upturned eaves worn as a hat, a wind chime at its corner, a coat with a lit paper lattice window                |
| Mossloth  | Onggi            | The potter: a clay apron with a paw's print, an indigo headband, a brown onggi jar on straw ropes, its snail on the lid              |

All eighteen wear tailored costumes on the 2.0 bodies
([costume-tailoring.md](costume-tailoring.md); where each garment comes from:
[arirang-references.md](arirang-references.md)). A champion brought back in
version 1's body still wears the drawing from before (`modern-han.ts`;
`skins/tailored/preview.ts`).

No flags, national emblems, national flower or written words, and nothing
from shamanist shrines: every mark is a pattern (saekdong, cloud scrolls,
lattice, obangsaek). The clasp is a norigae: a red knot, a jade bead in
gold and a tassel.

Signature effects (`epic-signature-fx.ts`, table `han`, and its entry in
`HERITAGE`): a landing on a bojagi (a patchwork wrapping cloth in the five
colours) that unfolds under the feet; a victory of silk cords tied into a
great maedeup knot, its tassels swinging; a trail of
five-colour confetti; aura marks as blue, red and yellow squares; and a
motif per champion on the ultimate (a sangmo ribbon, peonies, a float on a
ripple, a board break, silk lanterns, an ink stroke, a stone tower,
dokkaebi fire, a dancing mask, roasting chestnuts, a shield kite, the buk
drum and fan, cabbage and chillies, a fan flower, the sand ring, the royal
token, hanok eaves, a row of onggi).

## Legendary: Hua Yun

Chinese heritage at 5,500 coins (`HUA_YUN_SKINS` in `shop.ts`, `hua-art.ts`),
the eighth Legendary collection and the third of the language sets
(Simplified Chinese). "Hua yun" is the charm of Chinese culture. Each
champion is a figure of its own in `modern-hua.ts`, with a body colour of
its own (`HUA_YUN_TINTS`, at least 26 ΔE from the champion's other
bodies). On the 2.0 bodies each wears the costume in
`skins/tailored/hua-yun/` ([sources](hua-yun-references.md)). Names are in pinyin without tone marks, so Poster's own faces draw
them in every language.

| Champion  | Skin       | Figure and what glows                                                                                                                                                           |
| --------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Voltkit   | Bianpao    | New-year firecrackers: a red brocade jacket with coins, a string of firecrackers on a bamboo stick whose end sparks softly, a cap like a firecracker's end with its fuse alight |
| Cindrake  | Wu Long    | A dragon dancer: a gold tunic in dragon scales with a red sash, the dragon's pearl on a red pole                                                                                |
| Tidefin   | Longzhou   | A dragon-boat paddler: a river-blue vest with a wave hem, a red headband, a paddle painted with a dragon's eye                                                                  |
| Auralynx  | Taiji      | A tai chi master: white silk with ink cuffs and frog knots, a red folding fan                                                                                                   |
| Lumoth    | Yuanxiao   | The Lantern Festival: a vermilion jacket with plum blossoms, a lantern lit on each antenna, a bowl of tangyuan on its palm                                                      |
| Mystowl   | Jingju     | A Peking opera heroine: a crimson robe with white water sleeves, a headdress of red pompoms and jewels, two pheasant plumes                                                     |
| Terradon  | Bingmayong | A terracotta warrior: clay armor of small plates with flecks of old paint, a topknot tied with a band, a small clay horse on its palm                                           |
| Duskveil  | Piying     | A shadow puppeteer: an indigo gown, a leather puppet on its rods, an oil lamp on its crook                                                                                      |
| Coilemur  | Xingshi    | A lion dancer: a gold tunic with fur trim, the lion's head for a hood, an embroidered ball on its palm                                                                          |
| Pyranda   | Tanghulu   | A candied-hawthorn seller: a padded jacket, a scarf and a felt hat, a straw stand of skewers tied on its back, a skewer in its paws                                             |
| Glacelle  | Bingdeng   | A Harbin ice lantern: a skirt of clear panes lit from within, a fur collar, a crown of icicles                                                                                  |
| Halcyra   | Fengzheng  | A kite flyer: a willow-green jacket, a swallow kite tied on its back and the reel in its wing                                                                                   |
| Sunbara   | Hongbao    | A lucky new-year visitor: a gold gown under a red jacket with coins, a black melon cap with its tangerine on top, a red envelope                                                |
| Astrabun  | Tuer Ye    | Lord Rabbit, the Beijing moon-festival clay figure: gold scale armor on a red robe, a gold helmet with a red plume, its own mallet, a mortar and pestle on its palm             |
| Wombolder | Cuju       | An ancient football player: a magenta coat, its front tucked in the belt, a headscarf, the leather ball on its palm                                                             |
| Shadopus  | Xiake      | A wandering swordsman of the wuxia tales: an ink-blue robe with leather bracers, a wide bamboo hat with a veil, a sword with a jade tassel tied on its back                     |
| Pangrove  | Caicha     | A tea picker of the terraces: an amber jacket with a green apron, a wide bamboo hat, a basket of new shoots in its paw                                                          |
| Mossloth  | Penjing    | A penjing master: a moss-green robe with dark edges, a tall soft scholar's cap, a little potted pine on its palm                                                                |

No flags, state emblems, political figures or symbols, nothing about
borders, no religious figures or objects, and no written characters: every
mark is a pattern (cloud scrolls, coins, waves, plum blossom, lattice). The
clasp is a red Chinese knot round a jade disc.

Signature effects (`epic-signature-fx.ts`, table `hua`, and its entry in
`HERITAGE`): a landing on a red paper-cut window flower opening under the
feet; a victory of a silk dance dragon that chases its pearl round the
winner and rears up to face it (`legend-victories/silk-dragon.ts`); a red-and-gold spark trail; aura marks as eight-point
stars in red and gold; and a motif per champion on the ultimate (a string
of firecrackers, a golden dragon, a dragon boat, a carved jade disc, lanterns, water
sleeves, a clay army, a shadow screen, an embroidered ball, tanghulu, ice
lanterns, a swallow kite, red envelopes, mooncakes, a juggled cuju ball,
sword light, tea leaves, a bonsai pine).

## Legendary: Alma Mexicana

Mexican heritage at 5,500 coins (`ALMA_MEXICANA_SKINS` in `shop.ts`,
`mex-art.ts`), the ninth Legendary collection and the last of the language
sets: Spanish, as most of the game's US players speak it (the owner kept
Mexico, 4 Dec). Each champion is a figure of its own (`skins/tailored/alma-mexicana/`, one folder
each; where each piece comes from: [alma-mexicana-references.md](alma-mexicana-references.md)),
with a body colour of its own (`ALMA_MEXICANA_TINTS`, at least 26 ΔE from
the champion's other bodies; Pangrove's nopal is prickly-pear purple, as
every green was already one of its bodies). Names are in Spanish; Anton and
Archivo carry its accents (Lotería, Folklórico, Piñata).

| Champion  | Skin       | Figure, as drawn for 2.0                                                                                                                                           |
| --------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Voltkit   | Cohetero   | A fiesta fireworks maker: a striped shirt and red sash, a rocket on its reed in one paw, a castillo wheel on the back                                              |
| Cindrake  | Alebrije   | The painted spirit creature of Oaxaca: carved shoulder pieces and a tunic in dots and zigzags, its own brush in the paw; its flame crest kept                      |
| Tidefin   | Xochimilco | The axolotl of the canals: an embroidered blouse and wrapped skirt, a trajinera's flowered arch on the head, a garlanded boatman's pole                            |
| Auralynx  | Mariachi   | A black charro suit with silver clasps, a great red moño, a vihuela played before the belly, an embroidered sombrero de charro                                     |
| Lumoth    | Monarca    | The monarch butterfly of Michoacán: monarch wings, a quechquémitl with the wings' own margin, a sprig of oyamel fir with two monarchs resting on it                |
| Mystowl   | Lotería    | The card-game caller: a waistcoat and bow tie, a flat-brimmed hat with a card in its band, papel picado along the hem, a fan of picture cards in the wing          |
| Terradon  | Talavera   | A Puebla potter: a smock and tool apron, glazed tiles on the shell, a painted bowl upturned on the head, a jar on the open palm                                    |
| Duskveil  | Catrina    | The elegant lady of the Day of the Dead parade: a gown of tiered lace with a standing collar, a wide plumed hat, its lantern a basket of glowing marigolds         |
| Coilemur  | Luchador   | A masked wrestler: a laced mask with a gold flame at each temple, open round the whole face, a champion's belt and a cape                                          |
| Pyranda   | Elotero    | A street-corn seller: a checked shirt and an apron, an elote with crema, cheese and red chile held in both paws                                                    |
| Glacelle  | Paletero   | An ice-pop seller: a jacket with mint piping and a striped bow tie, a peaked cap, an ice box with bells on its strap, a strawberry paleta                          |
| Halcyra   | Folklórico | A folk dancer: a Jalisco dress with a ruffle round the shoulders, its ribboned skirt spread in both wings, two braids in ribbon, a crown of flowers                |
| Sunbara   | Panadero   | A baker of pan dulce: a baker's jacket, a great basket of bread balanced on a rolled cloth on the head, a concha between the paws                                  |
| Astrabun  | Piñata     | A star piñata: tissue-paper fringes from the neck down, a five-coned star on the head, the ribboned piñata stick in the mitt                                       |
| Wombolder | Olmeca     | A player of the oldest ball game: a basalt helmet like the colossal heads', a padded hip yoke, beads and ear spools of jade, a rubber ball                         |
| Shadopus  | Marimba    | A marimba player: a guayabera with fine tucks, a marimba of rosewood bars played with a mallet in the curl of each arm, a straw hat                                |
| Pangrove  | Nopal      | The prickly-pear cactus: an embroidered blouse and striped skirt, a crown of pads in fruit and flower, a small basket of tunas                                     |
| Mossloth  | Chinampa   | A gardener of the floating gardens: a cotton shirt stitched in red, a broad hat, a tray of seedlings in one paw, a tall basket of greens and marigolds on the back |

No flags, no eagle-and-serpent emblem, no religious images, no skulls
painted on faces and no written words. No "sleepy man under a sombrero":
only the mariachi wears one, and every figure is busy at its craft.

Signature effects (`epic-signature-fx.ts`, table `mex`, and its entry in
`HERITAGE`): a landing in a ring of marigolds that bloom one after another
round the feet; a victory of papel picado on a line between two ribboned
poles in pots of marigolds, as confetti falls
(`legend-victories/paper-flags.ts`); a trail of marigold petals; aura marks as
marigolds in orange and pink; and a motif per champion on the ultimate (a
castillo wheel, an alebrije spiral, a trajinera, a serenata of notes,
monarchs, lotería cards, Talavera plates, a marigold path, the champion's
belt, elotes, paletas, a folklórico skirt, pan dulce, a star piñata, a
colossal head, marimba bars, a nopal in bloom, a floating garden).

## Epic: Hero Squad

Original superheroes at 3,500 coins (`HERO_SQUAD_SKINS` in `shop.ts`), drawn
anew for the 2.0 bodies in `skins/tailored/hero-squad/`, one folder each. Every
hero wears the working clothes of what it does for the squad and one small,
steady light. The outfits, what glows, the real things behind them and the marks
we never draw: [hero-squad-references.md](hero-squad-references.md). Every name
and mark is original; nothing borrows a published hero's.

A short star trail on a dash. Migration `20261118160000_hero_squad.sql` adds
the skins and their set.

## Epic: the champions' own

One Epic per champion outside the big sets, at 3,500 coins, in the Arcade,
Festival, Winter and Garden collections (`skins/tailored/singles/`, one folder
each). An Epic: a full outfit with headwear or a held thing, two materials and
one ornament, plainer than a Legendary. One soft glow each, painted and steady
(`softGlow`), on what the last column names. Names, skill colors, trails and
hit effects stay as they were.

| Champion  | Epic          | Figure                                                             | Glows                   |
| --------- | ------------- | ------------------------------------------------------------------ | ----------------------- |
| Voltkit   | Neon Arcade   | 80s arcade kid: satin bomber, pink shades on the brow, a joystick  | the joystick            |
| Auralynx  | Stained Glass | Glazier in a robe with leaded panes at hem and cuffs, a circlet    | the round window clasp  |
| Mystowl   | Clockwork     | Clockmaker: wine waistcoat, small top hat with one gear            | the open pocket watch   |
| Terradon  | Geode         | Cave explorer in canvas, its shell a split geode                   | the amethyst inside     |
| Coilemur  | Tesla Coil    | Inventor: rubber apron, long gloves, goggles up                    | the coil on its belt    |
| Glacelle  | Deep Glow     | Deep-sea dancer with ribbon sleeves like kelp, a scallop shell     | the pearl at the throat |
| Astrabun  | Space Cadet   | Puffy suit, soft cap, a plain moon patch, its mallet               | the cap's antenna       |
| Wombolder | Gold Rush     | River panner: crumpled felt hat, braces, neckerchief, a pan        | the nuggets             |
| Cindrake  | Volcano Forge | Volcano glassblower in a long coat, one long glove, a close cap    | the glass on the pipe   |
| Halcyra   | Paper Crane   | Coat of folded paper in white and crimson                          | the crane on the brow   |
| Tidefin   | Glacier       | Ice explorer: parka with a fur edge, a crown of ice                | the ice toggle          |
| Lumoth    | Aurora        | Night-sky shawl with ribbons of northern light, a headband         | the star on it          |
| Pyranda   | Fireside Knit | Cable sweater, bobble hat, a steaming mug in both paws             | its own tail flame      |
| Duskveil  | Candlelight   | Robe of running wax, a brass candle dish as its collar             | the flame on the hood   |
| Sunbara   | Sunflower     | Gardener: straw hat, green apron, a sack of seeds                  | the sunflower           |
| Shadopus  | Anglerlight   | Night fisher: oilskin cape and hood, a net on the hip              | the lure on its stalk   |
| Pangrove  | Golden Sap    | Sap collector: leaf cap, amber scarf, a wooden pail                | the drop of sap         |
| Mossloth  | Bonsai Keeper | Gardener's jacket and apron, shears, a bonsai in a pot on the head | one blossom             |

Kept apart from what the same champion wears elsewhere: Voltkit's grid is only
the jacket's lining; Mystowl's gears under glass and Coilemur's coil on the
helmet belong to Cyber; Wombolder's lamp helmet and pick to its Mythical;
Mossloth's Hua Yun holds its pine on the palm.

## Epic: Grand Prix

One race day, eighteen jobs, at 3,500 coins (`skins/tailored/grand-prix/`, one
folder each, shared pieces in `props/`). An Epic: a full outfit with headwear
or a held thing, two materials and one ornament, plainer than a Legendary. No
numbers or words (some views are mirrored), no real team, sponsor or car. One
soft glow each, painted and steady (`props/soft-glow.ts`), on the ornament in
the last column.

| Champion  | Figure                                              | Glows                       |
| --------- | --------------------------------------------------- | --------------------------- |
| Voltkit   | Circuit driver, open helmet                         | the bolt on the helmet      |
| Cindrake  | The winner: laurels, suit let down, a cup           | the cup's star              |
| Tidefin   | Powerboat racer in a life vest                      | the goggle                  |
| Auralynx  | Motorcycle racer in white leathers                  | the raised visor            |
| Lumoth    | Night rally co-driver                               | two brow lamps              |
| Mystowl   | Rally navigator with a map                          | the small goggles           |
| Terradon  | Motocross rider, peaked helmet                      | the chest guard's air slots |
| Duskveil  | Driver of a vintage car, checkered scarf            | the goggles                 |
| Coilemur  | Drift driver, cap back to front, a wheel in the paw | the wheel's horn button     |
| Pyranda   | Pit crew chief with ear guards and a stop board     | the board                   |
| Glacelle  | Snow racer in a down jacket                         | the wide goggle             |
| Halcyra   | Air racer in a harness                              | the feather on the helmet   |
| Sunbara   | Old-timer rally driver in a dust coat               | the cap's sun badge         |
| Astrabun  | Kart racer                                          | the helmet's star           |
| Wombolder | Monster truck driver, its boulder in a tire         | the zigzag on the suit      |
| Shadopus  | Pit wall strategist with a headset and a tablet     | the screen                  |
| Pangrove  | Jungle rally driver, tow rope and spare can         | the leaf on its headband    |
| Mossloth  | Track marshal in a bucket hat, a snail on its flag  | the lamp on the flagpole    |

## Legendary: Stars & Stripes

American popular culture at 5,500 coins (`STARS_STRIPES_SKINS` in
`shop.ts`, `stars-art.ts`), the fourth Legendary collection. Every champion
is a figure of its own (`skins/tailored/stars-stripes/`, one folder each;
where each piece comes from:
[stars-stripes-references.md](stars-stripes-references.md)):

| Champion  | Skin            | Figure, as drawn for 2.0                                                                                   | Its motif on the ultimate              |
| --------- | --------------- | ---------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| Voltkit   | Space Ranger    | A white flight suit with its pack, a cap with headphones and a microphone, a toy rocket on the palm        | A rocket climbing behind               |
| Cindrake  | Hot-Rod Racer   | A leather jacket with painted flames, a checkered scarf, goggles, the checkered flag; its flame crest kept | A checkered flag                       |
| Tidefin   | Malibu Surfer   | A printed beach shirt and board shorts, pink shades up on the head, the surfboard on its back              | A curling wave                         |
| Auralynx  | Jazz Cat        | Shirt sleeves and a pinstriped waistcoat, a hat with a note in its band, a golden saxophone                | Notes rising from the saxophone        |
| Lumoth    | Neon Diner      | An aqua diner dress with a frilled apron, a folded paper cap with cherries, a strawberry shake             | A neon milkshake sign                  |
| Mystowl   | Lady Liberty    | A draped gown in green copper, a crown of seven rays with lit windows, the torch in its wing               | The torch raised high                  |
| Terradon  | Sheriff         | A fringed vest with a star of its own, a brown cattleman hat, a ring of the jail's keys, no gun            | A sheriff's star turning on the ground |
| Duskveil  | Film Noir       | A belted trench coat, a dark fedora with a red feather, its lantern a brass street lamp                    | A film reel                            |
| Coilemur  | Rodeo Rider     | A fringed vest, a trophy buckle, a cream hat with a feather, the lasso coiled in its paw                   | A lasso loop overhead                  |
| Pyranda   | Ace Pitcher     | Pinstripes and a starred cap, the ball in a leather glove                                                  | A fastball streaking round             |
| Glacelle  | Aurora Alaska   | A parka, fur round the whole face and northern lights along its hem, a mug of cocoa                        | Northern lights                        |
| Halcyra   | Barnstormer     | A sheepskin jacket, a leather flying cap with goggles, a long silk scarf                                   | A biplane looping with a smoke trail   |
| Sunbara   | Fourth of July  | A starred jacket, a striped top hat with star shades and a sparkler, a cherry pie                          | A sparkler fountain                    |
| Astrabun  | Stage Magician  | Tails and a red bow tie, a top hat with a card in its band, a star-tipped wand for its mallet              | A fan of playing cards                 |
| Wombolder | Linebacker      | Shoulder pads under a starred jersey, a helmet open round the face, a football on its palm                 | A spiral pass                          |
| Shadopus  | Times Square DJ | A cropped jacket, a backwards cap with headphones, a turntable with faders at its belly                    | Equalizer bars                         |
| Pangrove  | Park Ranger     | Khaki with a green neckerchief, a flat-brimmed hat with a leaf, binoculars, a walking staff                | A ridge of pines round a campfire glow |
| Mossloth  | Woodstock Folk  | Tie-dye and a fringed vest, flowers round its head, an old guitar on its strap                             | A ring of flowers                      |

Landing: a pink terrazzo star with a gold rim lights up under the feet like
one on the Walk of Fame while two spotlights sweep behind. Victory:
fireworks open as five-pointed stars at the champion's sides, red, blue and
white, and weep gold (`legend-victories/star-shells.ts`). Moving: a
trail of red, white and blue star sparks. Migration
`20261118190000_stars_stripes.sql` adds the skins and their set.

## Rare: Astral Court

One court at 1,500 coins, on the 2.0 bodies: each a tailored costume
(`skins/tailored/astral-court/`, [costume-tailoring.md](costume-tailoring.md)).
A garment and a diadem, as a Rare has. The family is midnight velvet, a
silver-gold edge and clear crystal; the cut and the constellation are each
champion's own. Shared pieces are in `kit/`: the velvet and its sheen, the
diadem (cut from the measured head, low on the brow), the constellation.

A constellation is a few plain dots of unequal size joined by a thread. Look at
a new one at 3x: never a letter, a rune, a lone zigzag, a cross or a sign of the
zodiac. The diadem sits on the head; nothing floats over it.

| Champion  | Skin                | Garment                                                     | Constellation           |
| --------- | ------------------- | ----------------------------------------------------------- | ----------------------- |
| Voltkit   | Storm Astronomer    | A cutaway tailcoat                                          | A round-eared head      |
| Cindrake  | Solar Regent        | A regent's short cape, one drop on its brow                 | A crag                  |
| Tidefin   | Tidal Astrologer    | A wrapped tunic with a sash                                 | A wave                  |
| Auralynx  | Lunar Paladin       | A sleeveless surcoat, split to ride                         | A shield                |
| Lumoth    | Aurora Envoy        | A long bell of a gown                                       | A pair of wings         |
| Mystowl   | Star Archivist      | A scalloped capelet over the wings                          | An open book            |
| Terradon  | World Atlas         | A great drape from one shoulder                             | Two mountains           |
| Duskveil  | Eclipse Magister    | A magister's wide-sleeved robe                              | A thin crescent         |
| Coilemur  | Comet Acrobat       | A short-sleeved tunic with a fluted skirt                   | A comet                 |
| Pyranda   | Ember Constellation | A full-sleeved coat                                         | An ember                |
| Glacelle  | Polar Oracle        | A pointed mantle                                            | A small dipper          |
| Halcyra   | Celestial Falconer  | A short waistcoat, caps over its wings                      | A bird on the wind      |
| Sunbara   | Dawn Consul         | A floor-long mantle worn open                               | A low rise, on its back |
| Astrabun  | Moon Princess       | A ball gown with puffed sleeves; a young moon on its diadem | A moon on its back      |
| Wombolder | Meteor Sentinel     | A double-breasted guard's coat                              | A falling rock          |
| Shadopus  | Nebula Illusionist  | A high-collared cape                                        | A spiral, on its back   |
| Pangrove  | Verdant Zodiac      | A sleeveless jerkin cut in leaves                           | A bent twig             |
| Mossloth  | Dreaming Equinox    | A loose wrapped robe                                        | Two even knots          |

## Rare: Moonlit Tea

One tea house at 1,500 coins (`FASHION_ROSTER` in `shop.ts`), a tea for every
champion. On the 2.0 bodies each is a tailored costume
(`skins/tailored/moonlit-tea/`) by the Rare rule: one garment and one accessory,
no light and no rich pattern. All eighteen wear a plain cotton summer robe, left
over right, with a pink obi; the dye, the sleeves, the bow, the blossom and the
print at the hem differ with the tea. The table of teas, and where the garments
come from: [moonlit-tea-references.md](moonlit-tea-references.md).

Version 1's drawing, for a champion brought back in
`champion-redesign/in-use.ts`, is still in `rare-fashion.ts`.

## Epic: Abyssal Expedition

One crew at 3,500 coins, and a job of its own for every champion. On the 2.0
bodies each is a tailored costume (`skins/tailored/abyssal-expedition/`,
[costume-tailoring.md](costume-tailoring.md)) with one small, soft, still light
on its one ornament (`softLight`). What they share is the gear in its `props/`:
the bolted neck ring, the air hose, the weight belt and the dial.

| Champion  | Skin             | Job and kit; and what is lit                                                                        |
| --------- | ---------------- | --------------------------------------------------------------------------------------------------- |
| Voltkit   | Arc Diver        | The welder, in taped blue rubber, a round faceplate swung up; its torch                             |
| Cindrake  | Thermal Vent     | A quilted heat suit, its flame coming out of the copper vent on its cap; the vent's slots           |
| Tidefin   | Reef Submariner  | A roll-neck under bib trousers, the submarine's tower and periscope for a cap; the periscope's lens |
| Auralynx  | Cryo Naut        | An ice diver's drysuit, fleece at the hood and neck; the gauge on its chest                         |
| Lumoth    | Abyssal Lantern  | A short cape of oiled cloth; its netted jar of living plankton                                      |
| Mystowl   | Sonar Owl        | A cobalt duffle jacket and big padded headphones; the sonar dial on its chest                       |
| Terradon  | Reef Bastion     | An old-school hard-hat diver, a bronze cap; the coral that settled on it                            |
| Duskveil  | Diving Bell Wisp | An old diving bell worn whole, its bolted window round the face; its lamp                           |
| Coilemur  | Cable Runner     | A webbing vest, a yellow hard hat, a coil of cable; the live plug                                   |
| Pyranda   | Coral Rescuer    | A fat coral life vest, a mask pushed up; the bandaged starfish in its paws                          |
| Glacelle  | Bathyal Bell     | A jellyfish dress with ribbon tentacles; the moon jelly's four rings in its bell cap                |
| Halcyra   | Current Pilot    | A sea-blue jacket, an orange scarf, a leather flying cap; the compass on its chest                  |
| Sunbara   | Buoy Captain     | An amber oilskin, a life ring round its middle; the buoy lamp on its captain's cap                  |
| Astrabun  | Lunar Aquanaut   | A padded pale suit, a new-moon visor; the pearl moon on its mallet's stick                          |
| Wombolder | Trench Miner     | A leather waistcoat, a hand drill; the lamp behind its brass dive helmet's window                   |
| Shadopus  | Nautilus Captain | A teal frock coat, a glass lookout dome for a hat; the hub of its ship's wheel                      |
| Pangrove  | Kelp Bulwark     | A tunic and cap woven from kelp; the window of the bronze hatch it has for a shield                 |
| Mossloth  | Coral Keeper     | Coral rubber waders, a rolled knit cap; the one tiny fish in its bowl                               |

## Epic: Neon Campus

One school at 3,500 coins (`NEON_CAMPUS_SKINS` in `shop.ts`), and a club of
its own for every champion. On the 2.0 bodies each is a tailored costume
(`skins/tailored/neon-campus/`, [costume-tailoring.md](costume-tailoring.md))
with one small, soft, still light on its one ornament (`props/soft-light.ts`).
Version 1's drawings are still in `campus-art.ts`, `modern-designs.ts` and
`modern-campus.ts`.

| Champion  | Skin                | Club kit; and what is lit                                                          |
| --------- | ------------------- | ---------------------------------------------------------------------------------- |
| Voltkit   | Game Club Ace       | A zipped team jacket with a pixel heart on its back; the cups of a cat-ear headset |
| Cindrake  | Lab Prodigy         | A white lab coat and tie, goggles pushed up on the brow; the brew in its flask     |
| Tidefin   | Swim Team Star      | A team shirt, a swim cap and goggles; the winner's medal                           |
| Auralynx  | Council President   | A crested navy blazer and a big red bow; the head of its gavel                     |
| Lumoth    | Photo Club Snap     | A cardigan over a pleated skirt, a green bow; the camera on its strap              |
| Mystowl   | Library Prefect     | An argyle vest, round glasses, books strapped at its wing; their star bookmark     |
| Terradon  | Team Captain        | A green jersey, a striped sweatband, a basketball; the star on its chest           |
| Duskveil  | Drama Club Lead     | A velvet stage cape; the comedy mask on its stick                                  |
| Coilemur  | Robotics Whiz       | Denim dungarees, a toy robot on its palm; the lamp on its headband's spring        |
| Pyranda   | Bake Club Chef      | A scalloped apron, a tall pleated toque; a strawberry cake                         |
| Glacelle  | Choir Soloist       | A pleated choir robe and gold stole; the note on its open songbook                 |
| Halcyra   | Archery Ace         | A shooting shirt with a leather guard, a quiver; the target on its sweatband       |
| Sunbara   | Art Club Painter    | A gathered smock with dabs of paint, a red beret, a palette; the tip of its brush  |
| Astrabun  | Stargazer           | A duffle coat with a constellation on its hem; the lens of its telescope           |
| Wombolder | Garden Club Keeper  | Dungarees and a straw hat; the leaf on its watering can                            |
| Shadopus  | Mystery Club Sleuth | A caped tweed coat, a deerstalker; the lens of its magnifying glass                |
| Pangrove  | Band Drummer        | A band tunic, a snare drum and stick; the star on its plumed shako                 |
| Mossloth  | Nap Club Captain    | Dotted flannel pajamas and a nightcap; the moon on its pillow                      |

A short confetti trail on a dash. Migration `20261118180000_neon_campus.sql`
adds the skins and their set.

## Epic: Cyber Mecha

Toy robots at 4,000 coins (`cyber` in `shop.ts`), each built for a job
of its own. On the 2.0 bodies each is a tailored costume
(`skins/tailored/cyber/`, [costume-tailoring.md](costume-tailoring.md)); what is
sourced and what is our choice: [cyber-references.md](cyber-references.md). The
helmet has another color than the fur, with a seam and studs, so that head and
helmet part at fight size.

| Champion  | Skin          | Its job, as drawn                                                                                                       | What is lit                                 |
| --------- | ------------- | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| Voltkit   | Arc Unit      | Courier: cream helmet with a tin bolt, a letterbox in the chest, van doors behind                                       | The charge bars of the battery on its palm  |
| Cindrake  | Reactor       | Boiler: brass helmet with a flue, a pressure gauge, a pipe up its back                                                  | The fire behind the barred chest window     |
| Tidefin   | Hydro Frame   | Submarine: navy cap with a fin, a porthole, a screw and a paddle behind                                                 | The headlamp                                |
| Auralynx  | Prism Mech    | Surveyor: silver helmet, visor up, a spirit level on the chest                                                          | The long prism on its palm                  |
| Lumoth    | Photon        | Signal robot: a helmet and a bell of a skirt                                                                            | The shuttered signal lamp                   |
| Mystowl   | Psi Core      | Thinker: gears under a glass dome                                                                                       | The heart of the robot chick at its wing    |
| Terradon  | Tank Mk II    | Tank with no gun: sand turret with a hatch handle, rubber tracks round the shell, one sprig in a bolt hole              | The tip of the dish that only listens       |
| Duskveil  | Phantom OS    | Ghost in the machine: a screen's frame round its face, a cape of old cables                                             | The small screen in place of its lantern    |
| Coilemur  | Tesla Frame   | Electrician: a hard cap, a socket in the chest, a tool belt, a big plug                                                 | The ball on the cap's coil                  |
| Pyranda   | Afterburner   | Rocket mechanic: a nose cone for a hat, two small boosters                                                              | The engine bell it warms its paws on        |
| Glacelle  | Cryo Unit     | Freezer: a frosted blue helmet, a door in the chest, cooling pipes behind, an ice pop                                   | The thermometer in the door                 |
| Halcyra   | Sniper Drone  | Lookout: a white helmet, four still rotors on its back; it only shoots the view                                         | The amber lens on the helmet                |
| Sunbara   | Solar Mech    | Sunshine farmer: a wide hat of solar cells, a rubber coat, a watering can                                               | The teal core on the hat                    |
| Astrabun  | Warp Unit     | Traveler: a pearl helmet, a suitcase on its back                                                                        | The ring in the mallet's striking face      |
| Wombolder | Bulldozer     | The machine itself: a glass cab with a flat lime roof, a striped blade, an engine behind, treads for feet, a gear lever | The lamp on the roof                        |
| Shadopus  | Stealth Mk    | Repair robot: a lilac cap with two feelers, a wrench and a screwdriver                                                  | The dot on the cap                          |
| Pangrove  | Scale Roller  | Road roller: a drum on the belly, tin scales on the helmet and the back                                                 | The paw print on its paddle                 |
| Mossloth  | Treehugger Mk | Gardener: a green helmet with a sprout, a trough of plants on its back                                                  | The glass bell over the sapling on its palm |

## Rare: the garden's single skins

The thirteen Rares of the Garden set are one of a kind, one for a champion. On
the 2.0 bodies each is a tailored costume (`skins/tailored/rare-garden/`,
[costume-tailoring.md](costume-tailoring.md)): one garment and one accessory,
nothing lit, and the print its fur already had. That print stays on the fur:
`art/pattern-over.ts` keeps it off what a champion holds and off the cloth it
wears by nature (`wornCloth`, Shadopus's blindfold).

| Champion  | Skin             | Garment                                                   | Accessory                                        |
| --------- | ---------------- | --------------------------------------------------------- | ------------------------------------------------ |
| Cindrake  | Chili Pepper     | A pod vest of red satin                                   | A pepper's green stalk cap                       |
| Tidefin   | Koi Pond         | A half-coat with a koi's patches, its hem ending in a fin | A water-lily clasp                               |
| Auralynx  | Cherry Blossom   | A loose robe of blossom-pink silk with a petal collar     | One open blossom for its clasp                   |
| Lumoth    | Rosy Maple       | A velvet smock in butter and pink                         | A maple key for a pin                            |
| Mystowl   | Witch's Familiar | A short plum cloak lined in potion green                  | A crooked witch's hat, a plum band and no buckle |
| Terradon  | Bonsai           | An old hemp apron, snips in its pocket                    | The bonsai on its head                           |
| Pyranda   | Chestnut Grove   | A ribbed wool waistcoat with chestnut buttons             | Half a chestnut's spiny husk for a cap           |
| Glacelle  | Water Lily       | A dress of satin petals, row over row                     | An open lily by its ear                          |
| Astrabun  | Clover           | Linen overalls, a four-leaf clover on the bib             | A crown of white clover and leaves               |
| Wombolder | Mushroom Hollow  | A cream smock pleated like gills                          | A red toadstool cap with cream warts             |
| Shadopus  | Tide Pool        | A sand-colored linen wrap hemmed in shells                | A starfish clip                                  |
| Pangrove  | Blossom          | A rose pinafore over a white blouse                       | A crown of large cherry blossoms                 |
| Mossloth  | Acorn Nap        | A flannel nightshirt with acorn buttons                   | An acorn's cup for a nightcap                    |

## The Epic finish

Epic (3,500) sits between Rare (1,500) and Legendary (5,500). Next to a Rare
it now shows its price in the costume itself, in Epic's own language: cut
cloth, colour of its own and a lit piece, never Legendary's marks (the aura,
the gold rim and clasp, a two-tone body, a summoned motif).
`epic-tailoring.test.ts` checks all of it.

- **Tailored cloth** (`tailorFront` / `tailorBack` in `modern-designs.ts`,
  for the Epic themes `campus`, `hero` and `kit`): light on the shoulders,
  shade at the hem and the sides, princess or side seams, a stitched hem and
  topstitching round the garment's edge in the cloth's own light. From
  behind, a Neon Campus back panel has sloped shoulders, a
  curved hem and a collar, and the panel or cape gains a yoke seam, a
  centre back seam and fold lines, so it reads as a jacket or a cape rather
  than a flat block. A see-through piece (Deep Glow's jelly bell) is not
  sewn.
- **One sea per diver.** The Abyssal Expedition divers no longer share one
  teal: each takes a deep-water hue (lantern-fish blue, kelp green, vent
  red, abyssal violet...) and a team colour (`ABYSSAL_TEAM` in
  `collection-colours.ts`), which its bubble trail also carries.
- **No Epic is a recolour alone.** The champions' own Epics are tailored
  costumes since 2.0 ("Epic: the champions' own", below). The pieces eleven of
  them wore before (`modern-kit.ts`, accessory `modern-kit`) are drawn only on
  a version 1 champion.
- **A signature prop per Neon Campus skin** (`epic-props.ts`),
  big enough to read at battle size and changing the outline, its lit part
  in lume. The chibi head hides the shoulders from the front, so pieces sit
  at the hand (`held`), spread beside the body below the head and out past
  the line of the back in profile (`onBack`),
  or on a shaft across the back with the head beside the face (`slung`):

| Champion  | Neon Campus prop                                                                 |
| --------- | -------------------------------------------------------------------------------- |
| Voltkit   | An RGB gaming backpack, lit straps and side pockets                              |
| Cindrake  | A great bubbling flask                                                           |
| Tidefin   | A striped swim ring round the waist                                              |
| Auralynx  | The school banner on a staff                                                     |
| Lumoth    | A big camera with a long lens, flash blinking                                    |
| Mystowl   | A stack of books                                                                 |
| Terradon  | The game ball                                                                    |
| Duskveil  | A stage-red velvet cape with tassels                                             |
| Coilemur  | A robot buddy clipped at its side                                                |
| Pyranda   | A strawberry layer cake, candle lit                                              |
| Glacelle  | Its choir robe flaring into a bell                                               |
| Halcyra   | A longbow on the back                                                            |
| Sunbara   | A paint palette and brush, paint glowing                                         |
| Astrabun  | A brass telescope in place of its mallet (the club kit's pole telescope removed) |
| Wombolder | A watering can                                                                   |
| Shadopus  | A giant magnifying glass                                                         |
| Pangrove  | Drumsticks crossed on the back                                                   |
| Mossloth  | A big striped pillow                                                             |

Props are built like objects, not cut paper: each solid shape takes light at
its top left and shade at its bottom right (`shadeProp`), and the props carry
their construction (the watering can's riveted bands, label, filler cap and
pierced rose; the cake's dripping cream tiers and strawberries; the camera's
leather grip and ringed lens...). Bake Club Chef's chestnut comes off
(`heldOff`) so its cake sits in that hand. Astrabun's mallet is a held piece too
(`data-held`), so Stargazer takes it off and holds its own piece along its line
(`inMalletFrame`), turning with the paw in every view.

Goggle straps (Lab Prodigy) run round the
head in every view (`headStrap`): in profile they stop at the head's edge,
and from behind they cross the back of the head.

Pieces sit on the body, scarf (back) and head-top parts in all four views and
stay clear of the eyes (`costume-fit.spec.ts`).

## The Legendary finish

On top of each collection's own costume, every Legendary carries three
marks an Epic never has, so its price shows on the fighter itself:

- **A two-tone body** (`legendPalette` in `fashion-art.ts`, hues in
  `legend-colours.ts`). The body keeps its figure's colour; its light
  markings (ear insides, masks, wing undersides, tail stripes, bellies)
  take a second hue chosen for the figure: a gold Kim Quy with jade
  markings, a night-indigo Đèn Kéo Quân with lantern orange, a periwinkle
  Space Ranger with mission orange. Light markings are near white on most
  champions, where no hue shows, so they come down to at most 0.8
  lightness, never within 0.1 of the body. Champions whose face is drawn
  in that colour (Voltkit, Coilemur, Mossloth, Pangrove, Wombolder) keep it
  at 0.88 with half the colour, so a face never looks unwell. `accent` and
  `dark` keep their lightness (Mystowl's and Duskveil's faces use accent).
- **Metal-edged garments** (`legendTrim` in `modern-fashion.ts`): every
  garment drawn through the kit's `garment` (and `torso`) gets a band along
  the inside of its edge with a darker bevel, gold for the Sky Pirates,
  Hồn Việt and Stars & Stripes, the suit's own light for Nova Vanguard
  (breathing with its pulse layer). The back is a garment too: `backUnder`
  and the áo dài's `aoDaiBack` draw through `garment` with the champion's
  back cut (`fashion-fits.ts`), so from behind the costume keeps the
  pattern and the edge it has in front and in profile, never a plain box
  (4 Dec). A piece seen only from behind (a cape, a panel) shows from the
  front and side as well, behind the body.
- **A clasp at the collar** (`legendClasp`), front and side views, under the
  chin, a step below a Mythical's rune gorget: Nova's hex gem in its light,
  the pirates' doubloon set with a ruby, Hồn Việt's jade ngọc bội with a
  red knot, Stars & Stripes' star medal on a ribbon; its gem glints.
  `CLASP_SKIP` lists any costume whose own collar piece it would crowd.

## Tailoring for the 2.0 bodies

A costume drawn on the 2.0 body itself, in the body's own art units: how to cut
one, the kit it is made with, the files it touches and its checks are in
[costume-tailoring.md](costume-tailoring.md).

## Legendary headwear and props

Every Legendary's own headwear and signature prop is worked up past its
Epic-level drawing, from its own story, in one file per collection
(`legend-details-pirates.ts`, `-vanguard.ts`, `-vietlegend.ts`,
`-stars.ts`): a design per champion that `legendDetails`
(`legend-details.ts`) draws after the costume's own, on the same parts and
from the costume's own coordinates, in all four views. A few pieces too
small to carry detail were redrawn larger in the costume files themselves
(the Neon Diner's cap and sundae, the noir fedora, the magician's top hat,
the pitcher's glove, Liberty's torch; Nova's satchel, hammer, jets, drone
and cloud). Some examples:

- Sky Pirates: Storm Corsair's ostrich plume and filigreed bolt cockade,
  its compass's engraved bezel and chain; a tentacle wrapped round the
  Kraken Captain's brim with lit suckers; ice shards behind the Frost
  Privateer's tricorne; a real bosun's call for the Moonsail Bosun.
- Nova Vanguard: a segmented antenna mast with a caged beacon; forge
  goggles and a rune-lit hammer with a sun core; a faceted hex shield; a
  sonar bell; a rain cloud with a silver lining and a rainbow.
- Hồn Việt: an ông Địa mask over the Trung Thu lantern bearer; Thánh
  Gióng's iron band with a Đông Sơn star; a Huế poem hat for Hoa Đăng;
  Chim Lạc's plumes and drum patterns; a checked khăn rằn; H'Mông
  cross-stitch, silver coins and a khóa bạc; the scroll mounted in silk.
- Stars & Stripes: the Sheriff's band of silver conchos; Liberty's lit crown
  windows; a top hat with a card in its band; a backwards cap for the Times
  Square DJ.

Astrabun's mallet is re-forged for each Legendary, as Hồn Việt first did
with its rabbit lantern: Nova's Comet Strider holds a comet staff (a silver
shaft, a night-blue orb with a glowing star and a streaming tail), the
Moonsail Bosun a little mast flying a moonsail with a gold crescent, and
the Stage Magician its magic wand (a black wand, a white tip, a gold star
in a burst of sparkle; the little wand it carried on its back is gone).
Each recolours the handle and head through `SkinArt.weapon` and draws over
the head at `malletHead` (`legend-details.ts`), so it swings with the arm.

The other champions who hold or carry something get theirs re-forged the
same way where a collection's figure calls for it. The champion's own art
marks the piece `data-held` (front and profile), and `SkinArt.heldOff`
takes it off so the design can hand over its own (`bladeLine`,
`CHESTNUT`, `lanternSpot` in `legend-details.ts`):

| Champion                                | Nova Vanguard                       | Sky Pirates                               | Hồn Việt                                           | Stars & Stripes                        |
| --------------------------------------- | ----------------------------------- | ----------------------------------------- | -------------------------------------------------- | -------------------------------------- |
| Tidefin (fin-blade)                     | a riptide blade of hard light       | a cutlass with a gold basket hilt         | the lotus lamp (drawn over it)                     | none: its surfboard is what it carries |
| Pyranda (chestnut, front)               | an ember flask with a medic's cross | a round bomb with a lit fuse              | its own chestnut (the figure is a chestnut seller) | a baseball in its glove                |
| Duskveil (lantern body; its glow stays) | a signal beacon in a hex cage       | a brass ship's lantern, ghost-green flame | a red silk lồng đèn                                | a brass street lamp of the thirties    |

The other champions hold nothing but their own paws, claws, wings or
tentacles, so there is nothing of theirs to re-forge.

Small prop details (chains, seals, inlay, a press card) read in the Shop
more than at battle size; plumes, crests, masks, badges and redrawn props
read in play. `costume-fit.spec.ts` keeps all of it inside the rig's crops
and off the eyes.

## Headwear sits on the head

Hats, bands, circlets and crowns sit on the head, not in it (owner, 4 Dec:
too many looked laid across the middle of the forehead, or of the back of
the head). The rules learned fixing them:

- **A band reaches the head's edges.** A band, circlet, hachimaki or strap
  worn on the head meets the head's own outline on both sides at its
  height, in every view, and curves round the skull the way a ring round a
  ball does seen from a little above: its middle lower than its ends from
  the front and from behind, near level in profile. The old pasted strip
  (an arc arched _up_ in the middle, its ends stopping wherever a guessed
  width left them, inside the head) read as a sticker on the forehead.
  Draw bands with `wrapBand` / `wrapBandPath` / `wrapBandLine` /
  `onWrapBand` / `bandFront` (`skins/head-fit.ts`), and put jewels, dots,
  knots and stripes on the band through them, so they follow its curve.
  `tests/unit/head-fit.test.ts` fails on the old shape in the Legendary
  files.
- **A band on a hat follows the hat.** A band round a headcloth, cap or
  tall crown follows that piece's own lower edge, not the head (Sun
  Dynasty's `hatBand`), or it pokes out past the hat.
- **Measure from the skull, not a guess.** `skins/head-shape.ts` holds each
  champion's head outline per view (the skull's top, the brow, the edges
  every 2 units), measured from the art by
  `npx tsx scripts/skins/measure-heads.ts`; `headSpan`, `skullTop` and
  `browLine` read it. `costume-fit.spec.ts` checks it still matches the art,
  so re-measure after a head changes.
- **Know the anchors that sit low.** Designs anchor headwear on `k.ht`
  (`HEAD` in `skin-art.ts`), which is within a few units of the skull for
  most champions. Mossloth's sits 12 units below its skull (its moss is part
  of the head), so a band or cap drawn from `k.ht` sinks into the middle of
  its head: measure Mossloth's headwear from `skullTop(k)`. Pangrove's
  outline includes its leaf crown, where hats sit like hats in hair, and
  Cindrake's sits low from behind only. The unit test lists these gaps; a
  new one must be handled the same way, then listed.
- **A small hat rides the crown.** A small cap (the Moonsail Bosun's
  sailor cap) sits on top of the head with its brim well above the brow,
  not pinned across the forehead.
- **A band's ends in profile.** In profile the head's layers are drawn 8%
  wider about x = 100 (`PROFILE_HEAD_WIDTH`), headwear with them, and the
  outline is measured after that. `head-fit.ts` draws through `layerX`, so
  a band's ends land on the head's line; without it they poked 2 to 4
  units past it (9 Dec).

## A hat is worn: the side view first

A hat is worn, not laid on the head (owner, 9 Dec: the Mariachi's sombrero
"lưng chừng giữa đầu và lộ da đầu": in profile it sat halfway down the
head, its crown a third of the skull's width, bare scalp between crown and
brim). The audit of every skin found 23 hats like it. They shared one
cause: a brim ellipse and a crown 26 to 60 units wide, drawn from one
centre point (`k.hx`, `k.ht`), on heads 90 to 110 wide whose outline, and
whose centre, differ from the front to the side.

Draw every brimmed hat, cap and cone hat with `hatOn` or `coneOn`
(`skins/head-fit.ts`), which build it from the champion's measured outline
in that view:

- **The opening is the head's own width** at the height the hat is pulled
  down to (`depth` below the skull's top), centred where the head is in
  that view. A wide head gets a wide hat; Shadopus' dome, deeper in profile
  than from the front, gets a deeper one.
- **The crown encloses the skull.** It rises from the opening and follows
  the outline wherever the skull is wider than its taper, and its top
  clears the skull's, so nothing of the head shows above the brim.
- **The brim is one ring round the opening**, seen from a little above: its
  far half goes behind the crown, its near half crosses the forehead (the
  temple in profile, the back of the head from behind). It is pulled down
  only as far as keeps its lowest point above the brow.
- **A small hat is the same hat pulled down less** (`depth` 3 to 6): it
  rides the crown of the head, its opening the head's width up there, and
  still shows no scalp above its brim.
- **Ears and crests.** The hat is on the head-top layer: ears set on the
  side of the head (Auralynx, Coilemur, Voltkit) stand outside the crown
  and the brim passes in front of their roots; a crest on top goes under
  the crown, or through it where the design says so (Cindrake's flame).
- **A hood threaded through.** Duskveil's head is a hood with a tall tip:
  a hat sits at a height of its own (`y`) with `through: true`, as wide as
  the hood there, its crown following the hood's shoulders and letting the
  tip out.
- **A cone hat** (`coneOn`: a douli, a tea picker's hat) is as wide as it
  takes for its straight sides to clear the skull all the way up.
- **Details come from the same hat.** A band is `hat.band(h0, h1)`, a line
  round the crown `hat.ring(h)`, a pin `hat.on(h, u)`, a lip or stitching
  `hat.rim(v)`. A Legendary's worked-up details call `hatOn` with the
  costume's own options (`STARS_HATS`, `SHERIFF_HAT`, `krakenHat`), so
  they never drift from the hat. Pieces go on the layer through
  `hat.wrap` (which also undoes the profile widening); what hangs from the
  hat or stands on it (a veil, a bead string, a raindrop, a plume) goes
  through `hat.drape`.

Look before you ship: `npx tsx scripts/skins/contact-sheets.ts <folder>
[champions] [skins]` renders skins front, side and back next to each other
(a head close-up with the fighter at battle size in the corner; `VIEWS`,
`SIZE`, `COLS`, `ALL=1`), and `npx tsx scripts/skins/headwear-audit.ts`
ranks every skin by the scalp its headwear leaves bare.

Tests: `tests/unit/head-fit.test.ts` holds `hatOn` and `coneOn` to the
rules above for every champion and view, and fails on a hat pasted at the
anchor again. `tests/visual/costume-fit.spec.ts` ("a worn hat shows no
scalp above its brim") measures the pictures: for every piece `hat.wrap`
marks (`data-hat`), in all four views, the bare skull above the brow with
the hat below it in its column must stay under 6 units² (the Mariachi's
side view measured 197), and the hat covers the skull's top.

## Headwear over an animated crest

Cindrake's flame flickers in the rig (its whole head-top layer scales in
and out, and swells on attacks), Terradon's sapling sways and Sunbara's
yuzu rocks. A costume's pieces on that layer used to move with the crest:
a pirate bandana pulsing with the flame, a lantern at the hip swinging with
it. For these champions (`ANIMATED_CRESTS` in `creature-design.ts`) a
skin's pieces on the head-top layer go on a `hat` layer instead, which
rides the head rigidly (no flicker, sway, spring or attack swell) and is
drawn over the face in profile. A piece that is the crest itself (the flame
the Cinder Buccaneer redraws, the ring round Solar Flare's orange) is
marked `data-crest` and stays on the crest's layer, animating with it.
Only these three champions load a hat texture (`partsFor` in
`animation/assets.ts`). Hip pieces never go on a head layer: the Cinder
Buccaneer's lantern rides the torso on the scarf layer.

## Back pieces over a spinning ring

Auralynx's `wings` layer is not wings: it is its aura ring, which the
battle rig, the Lobby, the Shop preview and its equipped portraits spin
(`auraRingAngle` in `animation/rig.ts`, `fighter-aura-ring` in
`style.css`). A skin's back pieces drawn on `wings` spun with it: the
Spectral Warden's cape and Stage III sword fan, the Prism Mech's pack
(owner, 7 Dec). For these champions (`SPINNING_WINGS` in
`creature-profile.ts`) a skin's pieces on `wings` go on a `backpiece`
layer instead (`skinPieceLayer`): behind the body and legs in front and
in profile, on the back under the ring from behind, moving, leaning and
breathing with the torso on its joint and never turning. Draw back pieces
on `wings` as for every champion; the move is automatic. A skin's pattern
on `wings` still paints the ring itself. Only these champions load a
back piece texture (`partsFor`). `tests/unit/spinning-wings.test.ts` and
`tests/visual/auralynx-backpiece.spec.ts` check it; a champion whose own
`wings` layer starts spinning joins `SPINNING_WINGS` (the unit test
fails until it does).

## Back pieces from behind: the nearest layer

From behind, the `wings` layer is drawn over the body but under the head
(`profilePartOrder`): right for a cape, which hangs below the head, wrong
for a piece that rises past it from the back. The Void Knight's Stage III
sword fan sat on `wings` in every view, so from behind the head hid its two
inner blades (owner, 12 Dec: what is nearer the camera covers the rest). A
piece worn on the back that reaches up beside the head goes on `scarf`
from behind (`v.back ? "scarf" : "wings"` in `skins/mythic-art.ts`), over
the back, the shoulders and the head, the tail still over it.

`scarf`'s own crop is a collar's (x 35–185, y 90–174), and the rig, the
Lobby and the Plaza draw each layer from its crop: a piece past it is cut
off in play though the composed SVG shows it whole. Each layer's crop
is measured from what it draws in each look and view (docs/rig-bounds.md),
so the fan's blades get the room they reach. `tests/unit/mythic-sword-fan.test.ts` checks the
layer in every view and the blades against `partLayout`'s crop
(`tests/unit/svg-reach.ts`); `scripts/skins/mythic-back-sheet.ts` draws
the 18 Void Knights from the front, the side and behind. Mystowl's own
`wings` layer is its near wing, over the body in profile, so its back
pieces go on `backpiece`, behind the body (`BACK_PIECE_LAYER`,
`art/skin-piece-layer.ts`). Where a redesigned champion's pieces go:
[champion-style-2-0.md](champion-style-2-0.md), "Dressing the new bodies".

## Body colours

Every Legendary and modern Epic collection (Nova Vanguard, Sky Pirates,
Hồn Việt, Stars & Stripes, Hero Squad and Neon Campus) gives every
champion a body colour chosen for its figure (`collection-colours.ts`,
`PIRATE_TINTS`, `VANGUARD_TINTS`): a
gold Kim Quy, a lotus-pink Hoa Đăng, a candy-red hot-rod racer, a
copper-green Lady Liberty, a magnet-red Magnetail, a velvet-red drama lead.
`tintPalette` (`fashion-art.ts`) moves the champion's light, mid, dark and
accent colours toward that hue and keeps their lightness, so faces, eyes,
cheeks and markings read the same; the glow colour is kept. Within a
collection the hues are spread so no two champions look alike.

## Glowing costume pieces

A costume marks pieces that give off light with
`<g class="lume" data-lume="pulse|blink|chase|twinkle" data-i="n">`. The part's
texture shows them lit; `rigAssets` adds a light layer per way of glowing
(chases, blinks and twinkles split into even and odd lights), the part's own
drawing with only those pieces showing and a soft glow, at the part's crop.
`FighterRig` lays each over its part with additive blending and fades it over
time (`lumeStrength`): pulses breathe, chases alternate like marquee bulbs,
twinkles glint, blinks flash once a second per light (under the
three-flashes-a-second line). Only fighters with the ambient budget get the
layers (on Low, only you). `lume-layers.test.ts` checks the layers, their crops and
the timings.

## Full-roster skin sets

Eleven sets, one per collection that dresses all 18 champions in one theme
at one rarity: Wayfarer, Moonlit Tea, Astral Court, Cyber Mecha, Abyssal
Expedition, Nova Vanguard, Sky Pirates, Hồn Việt, Hero Squad, Neon Campus
and Stars & Stripes (`SKIN_BUNDLES` in
`shop.ts`).
Like the Look sets, a set costs 80% of the skins you don't own yet (the
database's `arena_item_price`); buying one grants each skin, and a complete
Cyber Mecha set earns its frame as usual. Void Knight Mythicals are never
bundled: each opens with its own champion's Mythic Trial. Sets show in the
Shop's Collections tab, under the Look sets, with the fighter you're trying
on in each set's skin, and among the Today tab's Bundles.

## Shipping

The three migrations `20261117170000_fashion_collections.sql`,
`20261117170001_distinct_epic_collections.sql` and
`20261117170002_nova_vanguard.sql` ship with the client. The main-branch
migration workflow applies them automatically. They add 108 sellable rows and
can run again without changing ownership or balances. The second migration
retires Clockwork Reverie without deleting ownership. These champion costume
collections do not promise universal cosmetic bundles or completion frames.

Relevant validation: `fashion-collections`, `shop-catalog`, `skin-art`,
`fitting-room`, `shop-ui`, `skin-loading`, `skin-effects-budget` unit tests;
`shop-storage` integration test; `fashion-collections.spec.ts` visual flow on
1440×900 and 844×390. The review lookbook also checks garment crop bounds
against the actual per-part rig assets in all four facings.

## Nova Vanguard original hero collection

`hero-fashion-preview.ts` and `vanguard-equipment.ts` author 18 original hero
costumes with individual emblems, equipment and front/profile/rear construction.
The preview reuses native anatomy, facing depth order and joint coordinates.
It clears conflicting props, preserves organic ears, cheek fur and beaks, and
provides a modest idle/walk demonstration. Costume pieces fit the actual rig
crop boxes across all 72 views. Shop, Wardrobe and battles use the production
skin renderer; the review wrapper calls that same renderer.

`vanguard-fx.ts` supplies the suit lights shown in the review sheet's
preview (follow the body and limb joints, at most 32 drawing calls). In the
Shop and in battle, the signature effect above replaces them.

| Champion  | Costume            | Signature equipment                                            |
| --------- | ------------------ | -------------------------------------------------------------- |
| Voltkit   | Pulse Courier      | Conductive ear coils, pulse vest and tail clasp                |
| Cindrake  | Solar Forger       | Asymmetric forge mantle, vented gauntlet and furnace clasp     |
| Tidefin   | Riptide Ranger     | Hydrofoil cape, gill fittings and a replacement fin tool       |
| Auralynx  | Prism Sentinel     | Split prism browpiece and articulated hexagonal bracers        |
| Lumoth    | Lumen Warden       | Wing lanterns, ribbed light pod and antenna neck fittings      |
| Mystowl   | Night Cartographer | Folded flight cape, rear constellation map and wrist folio     |
| Terradon  | Bulwark Grove      | Hexagonal seed shield on the shell and root bracers            |
| Duskveil  | Echo Beacon        | Acoustic hood hardware and a cage on its actual tail lantern   |
| Coilemur  | Flux Runner        | Twin induction spools, ear coils and speed greaves             |
| Pyranda   | Cinder Medic       | Petal rescue emblem, supply pack and healing pod               |
| Glacelle  | Frost Weaver       | Lattice ice mantle, woven panels and ribbon combs              |
| Halcyra   | Gale Captain       | Navigation crest, wing-tip fins and directional flight harness |
| Sunbara   | Dawn Defender      | Folded solar canopy, sunrise tabard and asymmetric poncho      |
| Astrabun  | Comet Strider      | Forked comet baton replacing the mallet and glide boots        |
| Wombolder | Quake Marshal      | Compression gauntlets, reinforced brow and rear impact core    |
| Shadopus  | Deepwatch Oracle   | Shell sensory crown, pearl cuffs and an oracle pod             |
| Pangrove  | Briar Bastion      | Layered leaf shield, sprout comb and angular forearm bucklers  |
| Mossloth  | Cloud Keeper       | Cushioned cloud cape, soft mitts and a folded cap              |
