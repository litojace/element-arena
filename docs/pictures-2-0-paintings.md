# The 20 paintings of TussleTails 2.0: what to paste in ChatGPT

The 13 loading scenes and the 7 raid splashes the game shows today, painted
again with the 2.0 bodies. Same scenes, same skins, same composition: only
the creatures change. Nothing here goes live before 2.0 does.

**The cute look comes first.** If a painting is grand but its creatures are
less cute than their references, ask again.

## The ready folders

One folder per painting: the pictures to attach, numbered, and `prompt.txt`
(the style block and the scene's words in one text). Made from this page by:

```bash
python3 scripts/loading-art/paintings-package.py <folder>
```

The references are drawn by the game from the 2.0 bodies. After a champion's
or a boss's drawing changes, make them again:

```bash
VISUAL_PORT=4291 npx vite --config tests/visual/vite.config.ts   # for the bosses
npx tsx scripts/loading-art/references.ts                         # or: skins, bosses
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
   (`duel-corsairs.png`, `raid-grumblecrag.png`).

Order: the 13 loading scenes first. The bosses' paintings already show the
2.0 bosses closely (same creature, marks and colors; the eyes are smaller and
the bodies more realistic), so repainting them is polish, not a correction.

## Putting them in the game

- **Loading scenes:** `python3 scripts/import-loading-art.py <folder> --check`,
  then without `--check`. Look at each on the curtain at 667 x 375
  (`localStorage["ea-next-art"] = "<scene id>"`).
- **Raid splashes:** save as WebP over
  `apps/client/src/art/raid-splash/<boss id>-lower.webp`, cut the card and
  thumbnail with `docs/ui-remodel/tools/boss-art.py`, then set the boss's
  focal points in `apps/client/src/boss-frames.ts`. Snoozaku also has
  `somnara-mobile.webp`.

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

## Style block: raid splashes

```text
Repaint the first attached picture for my mobile game TussleTails, a game of
cute elemental creatures. It is the poster of a raid boss. Keep its scenery,
camera, light, colors and composition. Replace the boss with its NEW design,
shown in the second attached picture from the front, three-quarter, the side
and the back (the plain background and round shadow there are not part of
it).

The boss, most important:
- CUTE FIRST. It is big and mighty, and still a soft, round, huggable
  creature players fall in love with: big glossy eyes, soft blush, simple
  rounded shapes. Never scary, gross or realistic.
- Follow the new design exactly: body shape, face, eyes, markings, colors and
  every piece it wears. Do not add, remove or restyle any piece.
- Paint it with the same brush and light as the scenery, its material rich
  and touchable, with a soft shadow or reflection on the ground. It must
  belong in the scene, not look pasted on.

The picture:
- Hand-painted fantasy illustration, rich brushwork, cinematic light, real
  materials.
- Landscape, 1536 x 1024. The boss keeps the place and size it has in the
  first picture, whole, with nothing cut by the edge. The bottom quarter is
  calm ground: the game puts words there.
- Nothing against nature: everything stands on or hangs from something, and
  shadows fall away from the light.
- No text, letters, numbers, logos, buttons or watermarks.
- Original creature only, unlike any other game, film or brand.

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
grates, stone blocks, furnace arches in the back wall. Far left: Cindrake, a
red baby dragon with a tall flame on its head, brown horns, racing goggles, a
black vest and a flame on its tail, raises a paw; its spell is a spinning
pillar of golden fire right of the middle. Left of the middle: Wombolder, a
green wombat with a yellow sailor hat, a navy coat, a mossy boulder on its
back and an anchor, scoots low through a puff of dust. Middle: Tidefin, a pink
axolotl with frilly gills, a straw cone hat, a blue tunic and a lit pink lotus
lantern in its paw, surfs a small wave. Upper right, floating: Duskveil, a
tiny black hooded spirit with a curled hood tip, two small horns, round
glowing red eyes and a red lantern, sends three small pink wisps across the
top. The fire lights everyone warmly from the right.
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

## Raid splashes

### raid-grumblecrag

Attach: grumblecrag

```text
Cragmuff, a huge fluffy ram the color of sandstone, with amber spiral horns, a
white curly forelock, heavy white brows, a pout and a small glowing amber
crescent on its chest. It has just stamped: thin glowing cracks and a little
dust around its hooves. A cracked stone coliseum with amber crystals, blue
banners without words and mountains in golden light. It is grumpy the way a
toddler is grumpy: more adorable than angry.
```

### raid-tidewyrm

Attach: tidewyrm

```text
Tidelotl, a giant round teal axolotl with darker speckles, a pale belly, six
feathery coral-pink gills, a pink leaf-shaped tail fin, very big gentle eyes
and a pearl in a coral shell on its forehead. It floats at the surface of a
clear turquoise lagoon, half in the water, a big friendly wave curling up
behind it. Sunken masonry, small sand islands and pink coral around. The
sweetest smile in the sea.
```

### raid-gloomshade

Attach: gloomshade

```text
Inkpurr, a big cat made of glossy violet ink, with golden eyes, a gold diamond
on its brow, blushing cheeks, two tiny fangs and a long ink tail holding a
golden crescent moon. It hovers over a rippling ink puddle and holds out one
round paw, a few drops falling. A night courtyard with lanterns, wet paving
and violet flowers on the walls; small playful shadow paws peek from the
edges. A cheeky smile: it is about to play a trick.
```

### raid-somnara

Attach: somnara

```text
Snoozaku, a big purple dream tapir with a cream band round its middle, a short
soft trunk, sleepy half-closed eyes, a round little tail and a floppy violet
nightcap with gold stars, a twisted cream brim and a pompom. It pads across a
lavender marble terrace above the clouds, gold star inlays and four softly
glowing circles in the floor, small waterfalls, white flowers, a ribbon of
dream light curling round it. So sleepy, so soft.
```

### raid-prismatail

Attach: prismatail

```text
Prismell, a big pearl-lilac snail with soft sparkly skin, large violet eyes,
rosy cheeks, two violet ball-tipped feelers and a shining spiral shell of
pastel crystal with gold seams and a clear crystal heart in its center.
Sunbeams enter a white and gold crystal hall, pass from mirror to mirror and
through the shell, and leave small rainbows on the polished floor. Gentle,
proud and a little shy.
```

### raid-emberwing

Attach: emberwing

```text
Lumiwick, a big glowing paper sky lantern with a kind face, long lashes, rosy
cheeks, a small flame on its brass cap, a red studded band with two red paper
ribbons for arms, and a red tassel under a little heart of light. It floats
above a volcanic stone terrace with three burning braziers, red banners
without words, thin lava falls and a far volcano at dusk. Its warm light falls
on the floor. It looks like it is about to sing.
```

### raid-storm-twins

Attach: storm-twins

```text
The Storm Twins, two jellyfish made of soft glowing jelly, each with a curled
topknot and curly tentacles, close together like a pair. Upper left: Buzz,
golden yellow, laughing with closed happy eyes. Lower right: Fizz, sky blue,
unimpressed, with half-closed eyes and a tiny wavy mouth. A thin ribbon of
gold and blue lightning loops round both. A rainy night arena with four brass
pylons, wet reflecting stone and broken arches. One is thrilled, one is so
done: that is the joke.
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
