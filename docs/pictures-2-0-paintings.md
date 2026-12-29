# The paintings of TussleTails 2.0: what to paste in ChatGPT

**To paint now (26 Dec): three.** `ffa-ember-forge`, `title-plaza-mischief`
and `signup-pair`, which holds two small sign-up pictures to cut apart. The
other loading scenes below are written, but their references are from 23 Dec,
before the refitted costumes: draw those again first.

Until a painting is made, today's picture stays.

The 13 loading scenes the game shows today, painted again with the 2.0
bodies. Same scenes, same skins, same composition: only the creatures change. Nothing here goes live before 2.0 does.

**The cute look comes first.** If a painting is grand but its creatures are
less cute than their references, ask again.

The 7 raid posters are painted from the game's rigs, not in ChatGPT
([raid-boss-splash.md](raid-boss-splash.md)).

## The ready folders

One folder per painting: the pictures to attach, numbered, and `prompt.txt`
(the style block and the scene's words in one text). Made from this page by:

```bash
python3 scripts/loading-art/paintings-package.py <folder>                 # all
python3 scripts/loading-art/paintings-package.py <folder> ffa-ember-forge # some
```

The references are drawn by the game from the 2.0 bodies. After a champion's
drawing changes, make them again:

```bash
npx tsx scripts/loading-art/references.ts skins     # or only the skins named
npx tsx scripts/loading-art/references.ts welcome   # the welcome pictures' six
python3 scripts/loading-art/shrink-references.py
```

## How to make one

1. Start a **new chat** for each painting, so one scene's creatures don't
   leak into the next.
2. Attach every picture in the painting's folder and paste `prompt.txt`.
3. Compare it with the references, creature by creature: same face, body,
   outfit, colors and props. A skin painted differently from the one in the
   Shop misleads buyers.
4. If something is off, use a line from "When something is off" below.
5. Save it at full size (1536 x 1024) under the painting's name
   (`duel-corsairs.png`).

## Putting them in the game

`python3 scripts/import-loading-art.py <folder> --check`, then without
`--check`. Look at each on the curtain at 667 x 375 (`localStorage["ea-next-art"] = "<scene id>"`).

The welcome pictures: a session cuts them out and saves them at today's sizes
(`public/assets/welcome`: the title 1200 x 800, Terradon 600 x 400, the friends
560 x 700), Terradon's paws and the friends' feet on the lines
`themes/poster/onboarding.css` stands them on. Voltkit's stays.

## Style block: loading scenes

```text
Repaint the first attached picture for my mobile game TussleTails, a game of
cute elemental creatures. Keep its scenery, camera, light, colors and
composition. Replace every creature with its NEW design, shown in the other
attached pictures (each shows one creature from the front, the side and the
back on a plain background).

The creatures, most important:
- CUTE FIRST. They are soft, round, huggable plush-like creatures: a big
  round head a little over half of the whole height, big glossy eyes with
  star-shaped sparkles, a tiny nose and mouth, soft pink blush, a small round
  body, short limbs. Even in a fight they look brave and playful, never
  angry, scary or realistic.
- Follow the new design exactly: head shape, ears, eyes, markings, colors,
  outfit, hat and props. Do not copy the old bodies from the first picture;
  take only each one's place, size and action from it. Do not add, remove or
  restyle any piece.
- Arms and paws follow the scene's action, not the resting pose of the
  reference.
- Turn and pose them for the scene. Show the side or back the way the
  reference shows it. Two arms, two feet and one tail at most, unless the
  reference shows otherwise.
- Paint them with the same brush and light as the scenery: soft gradients, a
  thin dark outline in a deeper tone of their own color, warm rim light, a
  soft shadow where they touch the ground. They must belong in the scene,
  not look pasted on.

The picture:
- Hand-painted storybook fantasy, rich brushwork, clear light, real
  materials (stone, wood, water, cloth).
- Landscape, 1536 x 1024. All creatures (ears, hats and tails included) and
  all important effects stay between 20% and 58% of the height. The top 15%
  is calm sky, leaves or wall. The bottom 40% is calm, darker ground. The
  bottom-right quarter is empty: the game puts words there.
- Skill effects are bright and readable and never cover a face.
- Nothing against nature: everything stands on or hangs from something, and
  shadows fall away from the light.
- No text, letters, numbers, logos, buttons or watermarks. A small mark on
  an outfit in a reference may stay.
- Original creatures only, unlike any other game, film or brand.

The scene:
```

## Loading scenes

### duel-corsairs

Attach: voltkit-sky-pirates, tidefin-sky-pirates

```text
A playful 1v1 duel of two pirate captains in a stone coliseum at a purple and
orange sunset. Left: Voltkit, a slate-blue electric mouse with big round ears,
a feathered black captain's hat, a navy coat, little gliding wings and a
glowing blue ball on its tail, swings in on a rope and throws a curl of blue
lightning. Right: Tidefin, a mint axolotl with pink frilly gills, a navy
admiral's hat with gold tassels and a small saber, plants its feet and answers
with a jet of water. Lightning and water meet between them in sparks and
drops. Both are grinning: they love this.
```

### duel-skyline-lance

Attach: halcyra-stars-stripes, coilemur-sky-pirates

```text
A 1v1 duel in a blue and violet stone coliseum with warm light in its arches.
Right: Halcyra, a raspberry-pink kingfisher with a long dark beak, a brown
leather flying cap, goggles and vest, stands with wings half open and fires a
long, thin, straight beam of white, pink and blue light from its beak through
three rings of light to the wall on the far left, where it bursts. Left:
Coilemur, a pale gray lemur with big ears, a red headband, a striped sailor
shirt and a ringed tail with a glowing coil at its tip, slides safely under
the beam on one paw, tongue out, delighted with itself.
```

### ffa-ember-forge

Attach: cindrake-stars-stripes, wombolder-sky-pirates, tidefin-hon-viet, duskveil-eclipse

```text
A four-way free-for-all in a dark forge: stone floor with glowing round
grates, stone blocks, furnace arches in the back wall.
Far left: Cindrake, a red baby dragon with a crest of flames, brown horns, a
black headband with orange goggles, a black racing jacket with flames along
its hem, a black-and-white checkered scarf and a flame on its tail tip. It
raises one paw and waves its small checkered flag in the other. Its spell is a
spinning pillar of golden fire right of the middle.
Left of the middle: Wombolder, a green wombat in a yellow rain hat with a navy
band and a navy coat with gold buttons, a mossy gray boulder on its back and a
small gold anchor at its belt. It scoots low through a puff of dust.
Middle: Tidefin, a pink axolotl with six frilly gills, a wide woven cone hat,
a collar of lotus petals, a blue tunic with gold scales and a pink fin sword
on its back. It holds out a small bowl with a lit pink lotus and surfs a small
wave.
Upper right, floating: Duskveil, a round black-armored spirit with two big
curved horns lined in red light, a curled tip on its helmet and a dark round
face with two glowing red eyes and a tiny smile; a small lantern hangs from
its hook. It sends three small pink wisps across the top.
The fire lights everyone warmly from the right.
```

### ffa-shifting-ruins

Attach: pyranda-hon-viet, coilemur-hon-viet, auralynx-nova-vanguard, astrabun-nova-vanguard

```text
A four-way free-for-all in mossy forest ruins, green daylight through the
leaves, stone blocks on a paved court. Middle: Coilemur, a brown and white
lemur with big ears, a flat dark-brown turban, a brown tunic and a ringed tail
with a glowing coil at its tip, stands firm and casts a wide magnetic ring of
gold and pink light lines around itself. The ring gently drags in Pyranda on
the left, a golden-brown red panda with a dark head wrap, a small shoulder
pole with two baskets of chestnuts and a candle flame on its tail, looking
very worried; and on the right Auralynx, a pale lavender lynx with crystal ear
tips, an ice-blue crown, a navy vest and a floating crystal, digging in its
heels. Top right, outside the ring: Astrabun, a pale-blue bunny with star eyes,
one folded ear, a navy hero jacket and a star hammer, lands from a hop in a
small violet ring. One hot chestnut flies over with a little flame.
```

### ffa-tide-pools

Attach: glacelle-stars-stripes, shadopus-sky-pirates, pangrove-nova-vanguard, halcyra-stars-stripes

```text
A four-way free-for-all on a wet sandy beach by a blue sea, a stone-ringed
tide pool in the middle, four mossy stone blocks. Left, floating: Glacelle, a
violet-blue ice sprite with peach-pink ears and fin-like wings, no feet and a
pointed tail tip, in a dark-blue hood with cream fur trim, blows a swirl of
snow. In the swirl: Shadopus, a sky-blue octopus with pink spots, a black mask
over glowing pink eyes, a navy hat with a purple tentacle brim and a captain's
coat, stuck in a ring of ice crystals, mouth a small surprised "o". Right of
the middle: Pangrove, a green pangolin with leaf scales, a leaf sprout on its
head, round pink ears and a long curled leafy tail, flings a fan of green
leaves. Upper right, flying: Halcyra, a raspberry-pink kingfisher in a brown
leather flying cap, goggles and vest, shoots one glowing feather. Everyone is
having fun.
```

### rest-market

Attach: mossloth-hon-viet, sunbara-sky-pirates, lumoth-hon-viet

```text
A quiet morning at a sunny seaside market, striped awnings, flowers, leaf
shade on the cobbles. Left: Mossloth, a gray-violet sloth with round glasses,
a mossy green back with a tiny snail, a black tunic and a scroll with a brush,
holds a basket of carrots and greens. Middle: Sunbara, a warm brown capybara
with a square muzzle, happily closed eyes, a brown pirate hat with a feather,
an orange coat and a red parrot, reaches for one orange. Right, behind the
fruit stall: Lumoth, a peach moth with big dark eyes, eye-spotted wings, a
golden turban, a yellow dress and small lanterns hanging from its feathery
antennae, offers a pear with a smile. Make the three about a fifth smaller
than in the first picture, their feet above 58% of the height.
```

### rest-hoi-an

Attach: mossloth-hon-viet, lumoth-hon-viet

```text
Dusk in an old lantern town by a canal: yellow walls, tiled roofs, pink
flowers, silk lanterns, an arched bridge, gold reflections on dark blue water.
On the stone steps at the left, side by side: Mossloth, a gray-violet sloth
with round glasses, a mossy green back, a black tunic and a scroll with a
brush, and Lumoth, a peach moth with eye-spotted wings, a golden turban, a
yellow dress and small lanterns hanging from its feathery antennae. They lean
together a little and watch the lights, warm lantern glow on their faces.
```

### rest-moonlit-ruins

Attach: lumoth-starweaver, duskveil-eclipse

```text
A full moon over old arches, a far waterfall, a dark pond with water lilies
and big pale-blue flowers. On a mossy ledge left of the middle, side by side:
Lumoth, a black and gold moth with glowing golden eye spots on its wings,
round-tipped feathery antennae, a small dark crown and collar with gold runes;
and Duskveil, a tiny black hooded spirit with a curled hood tip, two small
horns, round glowing red eyes and a red lantern. Two shy friends enjoying the
night. Cool moonlight on their edges so their dark bodies stand out clearly;
a red lantern glow on the stone.
```

### rest-sky-harbour

Attach: sunbara-sky-pirates, astrabun-sky-pirates

```text
A bright turquoise sky full of floating islands, palm trees, small waterfalls
and sailing ships. On the beam of a wooden pier at the left, side by side:
Sunbara, a warm brown capybara with a square muzzle, peacefully closed eyes, a
brown pirate hat with a feather, an orange coat and a red parrot; and
Astrabun, a pink-lilac bunny with star eyes, one folded ear, a white sailor
hat and shirt. Its hammer, with a head like a small rolled sail, leans on the
beam beside it. Feet dangling, sea breeze, a perfect day off.
```

### rest-aurora

Attach: halcyra-starfletch, auralynx-celestial-sage

```text
A clear winter night, green and violet aurora over a frozen lake, snowy
mountains and pines, one small cabin with a lit window. On a snowy rock left
of the middle, side by side: Halcyra, a midnight-violet kingfisher with a tall
feather crest, a pale beak, a monocle and a small dark crown; and Auralynx, a
night-blue lynx with crystal ear tips, silver cheek fur, a small spiky crown
and a thin blue ring of light around it. They sit shoulder to shoulder looking
up, aurora colors on their edges so their dark bodies stand out clearly.
```

### rest-ring-toss

Attach: voltkit-sky-pirates, astrabun-sky-pirates

```text
A seaside fair at a pink sunset: striped tents, bunting without words, string
lights, a carousel and a Ferris wheel on the hill. Left of the middle, a
wooden ring-toss board with three pegs. Middle: Voltkit, a slate-blue electric
mouse with big round ears, a feathered black captain's hat, a navy coat and a
glowing blue ball on its tail, has just thrown a yellow ring, one paw out.
Right of it: Astrabun, a pink-lilac bunny with star eyes, one folded ear and a
white sailor hat and shirt, hops with a ring in each paw. Its hammer, with a
head like a small rolled sail, stands beside it. Pure joy.
```

### rest-picnic

Attach: terradon-nova-vanguard, glacelle-nova-vanguard

```text
A green hill on a spring day, blossoms, soft clouds, tiny windmills far away.
Left: Terradon, a light-green tortoise with a mossy shell that carries a tiny
garden and a mushroom, a leaf headband and leafy shoulder pieces, sits on a
red checkered blanket by a picnic basket, its small leaf shield resting
against it, and holds up a strawberry. Right of it, floating: Glacelle, a blue
ice sprite with peach-pink ears and fin-like wings, no feet and a pointed tail
tip, a cap of snow with small ice crystals and an icicle collar, flies a kite;
the string runs from its hand to the kite.
```

### rest-vanguard-hill

Attach: terradon-nova-vanguard, glacelle-nova-vanguard

```text
Sunset over a wide valley with a river, waterfalls, small houses and an old
coliseum far away. Under a big tree at the left, side by side: Terradon, a
light-green tortoise with a mossy shell that carries a tiny garden and a
mushroom, a leaf headband and leafy shoulder pieces, sits on a flat stone, its
small leaf shield beside it; and Glacelle, a blue ice sprite with peach-pink
ears and fin-like wings, no feet and a pointed tail tip, a cap of snow with
small ice crystals and an icicle collar, floats next to it. Two heroes after a
long day, golden light on their edges.
```

## Style block: welcome pictures

```text
Repaint the attached pictures of today for my mobile game TussleTails, a game
of cute elemental creatures. Keep each one's pose, joke, mood and drawing
style. Replace the creatures named below with their NEW design, shown in the
other attached pictures (each shows one creature from the front, the side and
the back on a plain background).

The creatures, most important:
- CUTE FIRST: soft, round and huggable, a big round head a little over half
  of the whole height, big glossy eyes, a tiny nose and mouth, pink blush, a
  small round body, short limbs.
- Follow the new design exactly: head shape, ears, eyes, markings, colors and
  what each one wears. Take only the place, size and action from today's
  picture. Do not add, remove or restyle any piece.
- Two arms, two feet and one tail at most, unless the reference shows
  otherwise.

The picture:
- The style of today's picture: a clean sticker cartoon, a bold dark brown
  outline of even width, flat bright color with one soft shade and small
  highlights, light from above.
- Transparent background (PNG). No sky, no paper, no frame, no white edge
  round the figures. Every ear, leaf, tail and spark is whole, clear of the
  picture's edges.
- Landscape, 1536 x 1024.
- No words, letters, logos or watermarks, except where the scene asks.
- Original creatures only, unlike any other game, film or brand.

The scene:
```

## Welcome pictures

### title-plaza-mischief

Attach: terradon, tidefin, pyranda, mossloth, shadopus

```text
Six friends fooling about on a low stone wall with grass, clovers, small
stones and strings of yellow, blue and pink flags. The wall fills the bottom
quarter, as wide as the picture.
Middle: Terradon lies on its belly on the wall like a big sleepy cushion, chin
on its front paws, half-shut green eyes, unimpressed. A tan tortoise with a
smooth round head, a sprout with two leaves and one pink flower on top, moss
pads on its shoulders and a brown tortoise shell with moss, small crystals and
a mushroom on its back.
On top of its shell: Shadopus, a purple octopus in a dark blindfold knotted at
the side, eyes shut in a happy smile, arms up, juggles three round element
badges: a green leaf, an orange flame, a blue drop.
Left of the shell: Pyranda, a red panda with tall cream-edged ears, a small
chestnut pouch on a strap and a striped tail with a flame at its tip, reaches
up for the badges, mouth open with joy. No earring and no sweat drop.
Right of the shell: Voltkit, the yellow glider with goggles, cheers exactly as
in today's picture: do not change it.
Far right, sitting on the wall: Tidefin, a blue axolotl with six frilly pink
gills, a navy headband with an orange shell, a navy strap over its chest and a
pink fin sword on its back, blows a big shiny soap bubble; three smaller
bubbles float up.
Far left: Mossloth, a sloth with a cap of moss, flowers and a two-leaf sprout
on its head and moss on its back, sleeps with its arms over the wall. A small
"z z z" floats above it: the only letters in the picture.
```

### signup-pair

Attach: terradon, pyranda, shadopus

```text
Two separate stickers side by side on one transparent picture, with a wide
empty gap between them. Nothing crosses the gap: they are cut apart later.
Left half: Terradon alone, asleep on its belly, seen from the front, chin on
its two front paws, eyes nearly shut, a tiny smile. A tan tortoise with a
smooth round head, a sprout with two leaves and one pink flower on top, moss
pads on its shoulders and a brown tortoise shell with moss, small crystals and
a mushroom rising behind its head. It lies flat, its paws on one level line.
No letters.
Right half: Pyranda and Shadopus huddle close together and look up to the left
in happy surprise, mouths open. Pyranda, a red panda with tall cream-edged
ears, a small chestnut pouch on a strap and a striped tail with a flame at its
tip, stands on the left with both paws at its cheeks. No earring, bell or
sweat drop. Shadopus, a purple octopus with pink rings on its head, a dark
blindfold knotted at the side with big pink eyes glowing through it, sits on
the right, one arm round Pyranda, the others curled in front with pink
suckers. Three small red surprise marks beside Shadopus's head. Both rest on
one level line.
```

## When something is off

```text
Cuter: bigger head, bigger and glossier eyes, smaller nose and mouth, softer
blush, rounder body, shorter limbs. Change nothing else.
```

```text
<name> does not match its reference picture: fix <what>. Keep everything
else in the painting exactly as it is.
```

```text
Same painting, zoomed out: make the creatures about 20% smaller and keep them
between 20% and 58% of the height, with the bottom-right quarter empty.
```
