# Lumiwick: the lantern that combs its fire

The Lumiwick (`emberwing`) of version 2.0, sheet A of 27 December 2026: it
burned through its own roof, takes the fire for a new hairstyle and keeps
combing it. Its code is `apps/client/src/boss-redesign/lumiwick-hairdo/`. The
2.0 lantern before it stays as look `a`.

- [A raid, in motion](lumiwick-raid.mp4): combing, Ember Rain, Flame Ring, a
  new chapter
- [Beside the look before it](lumiwick-beside-today.webp)
- [Its paintings, before and after](lumiwick-paintings.webp)
- [Every picture that shows it](lumiwick-pictures.md)

## Its marks, for the comics

In the battle's pixels at scale 1, combing at rest. `x` is from its middle,
screen right positive; "up" is above the hem, where the gold hoop is (the rig's
`hem`), for how high it hovers is the pose's `h`. Side is facing screen right:
facing left mirrors all of it, the comb and its ribbon too.

| Chapter, view | Eyes                | Mouth       | Burnt rim, its middle | Hair: top, from – to |
| ------------- | ------------------- | ----------- | --------------------- | -------------------- |
| 1, front      | x −21 and 21, up 56 | x 1, up 36  | x 0, up 98            | up 176, x −87 to 79  |
| 1, side       | x 42 and 64, up 56  | x 53, up 36 | x 0, up 98            | up 170, x −95 to 77  |
| 3, front      | x −20 and 20, up 58 | x 1, up 38  | x 0, up 101           | up 175, x −101 to 91 |
| 3, side       | x 40 and 62, up 55  | x 50, up 35 | x 3, up 101           | up 175, x −108 to 94 |

- An eye is 26 wide in front; the far one narrows as it turns. The rim is 98
  across.
- The crown, where effects leave it (`crest`), is x 0, up 165 in chapter 1 and
  170 in chapter 3. It is inside the hair.
- The hair moves and flares: Ember Rain lifts it highest, up to 280 over the
  floor (`tests/unit/boss-redesign-lumiwick.test.ts`).
- From behind it has no face, and the comb is on the left. The burnt rim and the
  hair stay.

Eyes, mouth, rim and crown are worked out from the rig; the hair is measured on
a picture of it, to about 2 px.
