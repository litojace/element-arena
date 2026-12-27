**The pond and the fishing rod in 2.0's hands [skip ci]** (base `claude/game-2-0`)

In 2.0 a costume draws its own hands, often round a thing of its own. While you fish, that thing is put away, and the costumes' own soft mitt closes over the rod's cork and, once you land one, over the fish.

![The rod, twelve costumes](https://github.com/litojace/element-arena/blob/claude/plaza-2-0-pictures/grips/grips-rod.png?raw=true)
![The fish, eight costumes](https://github.com/litojace/element-arena/blob/claude/plaza-2-0-pictures/grips/grips-fish.png?raw=true)

## How
- The mitt's shape and size come from the costumes' own code (`closed-paw.ts`, `hand-size.ts`), its colours from the paw or glove itself. A bare arm and its mitt are one shape. So a new costume needs nothing here if what it holds has a name (docs/costume-tailoring.md, "Name what it holds").
- Seven things had no name or were drawn as one with the arm, and stayed in the paw: Mystowl's torch, books, cards, map and watch, Cindrake's drumsticks, and the Starlight Idol players' strumming arm. They have one now.
- From the front the back of the hand is outside and the fingertips are on the belly's side; the two paws mirror each other.
- Pyranda's Wa no Kokoro arm reaches the rod. The cork ends beyond Glacelle's clear fin. The arm over a fish has a round shoulder, not a square of sleeve.
- Painted once, only for your own fighter, only once you fish.

## Checks
- 19,532 unit and integration tests, typecheck, lint; the pond's and the robes' visual specs.
- Looked at: all 504 costumes with the rod and with the other paw closed at the belly, at small size; about 60 at 3x to 4x; a whole catch with a real fish for about 20 looks, four each on Low and with Reduce motion.
- Frame with the rod in hand, 844x390 at 3x, cloud container, Voltkit, three runs each: main 1.8 to 2.0 ms, this 1.9 ms, 84 image draws both. Not measured on a real phone.
- To do before it opens: take the last costume round, look at its Rares and Astrabun's new pose.
