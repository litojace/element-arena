# Champions 2.0: the style sheet

One page every champion of version 2.0 is drawn by. It is taken from the three
that came first (Terradon, Sunbara, Glacelle). **Status: sketches, not in the
game.** Code: `apps/client/src/champion-redesign/`. State and plan:
[champions-2-0-notes.md](champions-2-0-notes.md).

## One idea, in the body

Each champion is one animal and one sentence ("a tortoise that carries a
mountain"). The sentence is built into the body, never pinned on it. What does
not serve it goes. The element shows as something the body is made of or lit by
(ice you see through, fur lit by a sun), not as sparks floating round it.

Players must still know their champion: same animal, element color, name and
temper, and the one or two marks they know it by.

## Proportions

- About 133 units tall, crown to feet, without crest, ears or horns. The head is a
  bit over half of that: big heads are the game's look, and hats are made for them.
- The crown stays near y 54, the eyes at y 93 (art units before the game's
  proportions), so headwear lands where it lands today.
- The outline of the head is the animal's own (a capybara's square muzzle, a
  tortoise's beak). **No plain circles**: if the head could be anyone's, redraw it.
- Width from the front stays inside the 48-unit hit circle: 140 art units as drawn,
  70 each side of the middle (`width.ts` measures it). Say where it does not.

## Light and shading

This settles the gap between flatter new art and today's glossy balls: all 18
use this light, and the gloss goes.

- **One light, high on the viewer's left.** Each form gets one straight
  gradient: light at the crown, its own color through the middle, a deeper warm
  or cool tone at the foot. No round highlight in the middle of a ball.
- **One shade shape** with an edge you can see, under the chin or on the far
  side, 25 to 45% strong.
- **One light shape** cut the way the material breaks: locks for fur, planes for
  ice and stone, a rim for wet skin.
- Shade is a deeper tone of the same color, never black or gray.

## Detail

- Three kinds of mark at most on a body, one of them the material's texture
  (short ticks of fur, cracks, veins), faint and sparse.
- Detail gathers in one place, where the idea is. The rest stays calm.
- At battle size only the silhouette, the eyes and the idea need to read. If a
  mark turns to noise there, take it out.

## Outline

The game's own: drawn at 2.1, thinned to 0.8 by the renderer, in the palette's
`dark`. Where one part grows out of another (arm from shoulder, neck from head)
the line is left open. Inner lines are 1.5 to 2.1.

## Face

- Eyes are the game's own drawing, each champion keeping its style and ring
  color. 7.5 to 10 wide, set low and well apart. Every mood must still work.
- The nose and mouth are the animal's. Blush stays, at about 60%.

## The back

Players see it as often as the front. It carries the idea too, shows the head
and any hat clear above it, and has its own drawing: never a plain ball. What is
on the back lies over the body and is seen from the side and the front as well.

## Room for clothes

- The crown is clear or carries one piece a hat can replace (`flame`).
- A neck or a chest a collar can sit on, and a torso a garment can go round.
- Nothing on the back rises past the middle of the head.
- Every color comes from the palette, so a recolor reaches all of it.

## Never

Another game's character; a black blob for a silhouette; a part that floats, or
is held up by nothing; two champions that could swap outlines.
