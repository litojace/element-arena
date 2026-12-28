# Every picture that shows the Storm Twins

28 December 2026. They are two living umbrellas now: Fizz gold and open,
Crackle blue and half shut. Any picture with two jellies, or with two round
bodies on cords with a plug and an outlet, is old. Each file was found by its
name (`storm-twins`, `twins`) or by looking through the repo's pictures;
[pictures-2-0.md](../pictures-2-0.md) lists the avatars.

## Done

- **Avatars 025, 026, 051, 052, 077** (`scripts/boss-art/cut.ts`).
- **Their raid frame,** star by star (`scripts/boss-frames/conductor.mjs`).
- **The website's raid stage,** `apps/site/img/raids/storm-twins-fight-*`.
- **What players own from them:** the entrance and the victory. The Spark
  aura is a storm cloud, with neither of them in it.

## Still to redo

- **Raid splash:** `apps/client/src/art/raid-splash/storm-twins.webp` and its
  `-portrait`, `-thumb` and `-lower` cuts show the plug pair. The new boss
  posters replace them. Until then `scripts/boss-art/poses.ts` already has the
  umbrellas in `splash-fizz` and `splash-crackle`.
- **The website's boss card,** `apps/site/img/bosses/storm-twins.webp`, cut
  from the splash.

On the story's branches (`claude/story-finale-join`), for the other account:

- **Chapter 6's last page** (`chapter-6-promise.ts`): the card with their shape,
  `storm-twins-shape`, is two jellies on one arm. Painter:
  `story/comic/scenery/paint/storm-twins-shape.ts`.
- **Sticker `c7-sigh`:** Crackle as a jelly
  (`story/stickers/paint/art-chapters-5-7.ts`).
- **Chapter 7's evening yard:** `fizz-shade` and `crackle-shade` are shadows
  with a jelly's arms (`story/comic/scenery/paint/magnet-yard-evening.ts`).
- **Chapter 7's comics and the finale** draw them live: see below.

## Stays as it is

- `docs/raid-splash-references/storm-twins.webp`, the sheet the first splash was
  painted from, and the old screens in `docs/ui-remodel/`: history.

## Follow by themselves

The raid, the Spire, the briefing pictures, the stand-in outline and the end
pictures (`boss-redesign/painted/`), all painted with the rig.

## Doesn't show them

The README, the store pictures, the Instagram stills, the rest of the website's
pictures and 2.0's stickers. The posted videos (`apps/site/social/*.mp4`) were
not looked through.

## Chapter 7's comics and the finale

Tried on the story's branch on 28 December, in English at 667 × 375, with the
umbrellas in place of the jellies ([four pages](storm-twins-chapter-7.webp)).
Chapter 6 has them only as the painted card above. They are drawn live in
`chapter-7-ring.ts`, `-answer`, `-last-note`, `-listen`, `-yard`, `-opening` and
the finale. Their faces, their bubbles and their size work as they are.

What `story/comic/cast/storm-twins-rig.ts` needs:

- **Their page before the first frame:** `await readyAtlas()` from
  `boss-vector-twins-rig.ts` in `prepareTwin`, and what it gives back called
  with the scene, as `tidelotl-rig.ts` does. With `prewarmAtlas` alone the
  first panels show the stand-in outline.
- **`aloft: true` in the pose of a twin in the air:** no puddle or drops under
  Crackle, and Fizz doesn't hop. Without it the puddle hangs in the sky, and
  the comic counts it in the figure's height, so Crackle shrinks.
- `holds` does nothing here: an umbrella has no arm to hold the ribbon with.

**The ribbon's ends** float free where the curls used to be. Tie them to the
gold ends of the twins' wires, at the hem, in each panel's spots. (The rig can't
do it: a comic fits what a figure draws to its spot, so moving the body in the
rig changes nothing.) From a twin's spot of height `h`, facing us:

| Twin    | The wire's end from its middle | Up from its foot |
| ------- | ------------------------------ | ---------------- |
| Fizz    | 0.30 `h`                       | 0.32 `h`         |
| Crackle | 0.22 `h`                       | 0.20 `h`         |

So `inset` is about 0.26 `h` (it was about 0.38 `h`), the ribbon's middle is
about 0.04 `h` right of theirs (`aside` or `x`), and its ends (`bottom` plus
`height` for a slack one) are at 0.32 `h` over Fizz's `bottom`, plus `floats`.
Crackle then wants to be about 0.12 `h` higher than Fizz for the ends to be
level. Tried on `heard-you`, where it was `x: 50, bottom: 20.1, width: 40`: at
`x: 51, bottom: 14.8, width: 43.4` both ends meet the wires, Crackle's a little
high.

Where the faces are, for bubbles: "Their marks" in
[storm-twins.md](storm-twins.md).
