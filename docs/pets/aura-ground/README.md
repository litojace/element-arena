# Mythic auras on the ground, seamless rings, Nebula Shell's orbit (15 Dec)

Proof for three owner notes (via LEAD, 15 Dec). The code is in
`apps/client/src/pets/` (mythic-fx*.ts, mythic/kit.ts, mythic/nebula-rings.ts).

## The aura stays on the ground

"mọi hành động cử chỉ của pet m đừng có động tới aura ... luôn giữ tròn
hoặc ellipse dưới đất ngay chỗ shadow". The aura's sprites carry `space`
("ground", or "float" for a flier's upright circle). Every renderer draws
them through a stand matrix (the pet's spot and facing), never its pose.
The shadow shrinks and fades with the hop (`petShade`), now in the Lobby too.

- `lobby-comet-king.webp`: tapped at frames 3 and 25. In the hop (top
  row, 3rd frame) the aura stays flat and the shadow shrinks.
- `lobby-nebula-shell.webp`: the tuck. The aura does not squash.
- `lobby-world-seed.webp`: a flier. The circle stays round behind it and
  moves only with its hover.
- `battle-*.webp`: trotting after the champion.

## Rings without a seam

"2 đầu corner nhìn như bị gãy chấp nối lại với nhau". Before, the far half
of a ring was a darker band whose end butted against the near half's end,
and a hairline showed there. Now:

- Both halves use the same pens.
- The far half reaches past the ends under the near half (`RING_OVERLAP`).
- Each lighter pen of the near half reaches a little further than the
  darker pen under it (`RING_NEAR_REACH`), so no dark edge is left over a
  light one.
- See-through glows are drawn whole, once.
- In a match, an ellipse is a 96-point path. Phaser's default 32 points
  turned a flat ellipse's ends into corners.

`nebula-ring-ends-6x.webp` and `world-seed-halo-ends-6x.webp` show each
end before and after at about 6×.

"aura magic circle hơi khó thấy chắc tại vẽ mỏng quá": the circle has a
glow, a dark edge and a thicker line (`SIGIL_PENS`).
`world-seed-circle-before-after.webp` and `nebula-before-after.webp` show
it before and after.

## Nebula Shell's worlds

"cái vòng ... cho nó phát quang ... hai hành tinh cho nó xoay quanh mượt mà
... m làm thuật toán cho hành tinh xoay qua phía sau đầu con rùa luôn đc".

The ring glows. On the canvases (Lobby, Shop stage, Plaza) it is drawn
live, riding the body's bone: its far half and glow behind the shell, its
near half right after the body, so the head covers it. A match keeps the
ring painted with the shell, in the same pens.

The worlds ride the ring at one speed. They are never faded; only what is
in front hides them. Near the ring's ends they are clear of the shell, so
there they ride on top of both halves of the ring. Each one tucks behind
the body a little way onto the far half (`WORLD_TUCK`), at the depth where
that change shows least.

The tuck depths were measured in a lab render. Each switch moment was
drawn 0.5 ms before and after, and the pixels near the world that changed
were counted, for both worlds together. At these moments the world itself
barely moves.

| view    | left end: depth, px | right end: depth, px |
| ------- | ------------------- | -------------------- |
| front   | 0.45, 303           | 0.55, 20             |
| front3q | 0.6, 60             | 0.55, 47             |
| side    | 0.1, 275            | 0.5, 182             |
| back3q  | 0.4, 1437           | 0.45, 268            |
| back    | 0.55, 19            | 0.45, 311            |

The px left over is mostly the worlds' see-through glow changing order
with the ring.

- **Side, left end:** the ring now ends under the head (tilt 0, half width
  42). There a world goes round behind the head instead of across the
  neck: 3,641 px at best before this change, 275 after.
- **Back-¾, left end:** the end lies by the crown, which is drawn over the
  world the whole way past it.

Pictures:

- `nebula-orbit-{front,front3q,side}.webp`: one full orbit, 30 frames, 3×.
  `nebula-orbit-front-before.webp` is the same orbit before the change.
- `nebula-behind-head-3x.webp` (front) and
  `nebula-behind-head-front3q-3x.webp`: a world goes behind the head and
  comes out the other side, 0.1 s apart.

Never over the face: each frame was rendered with and without its worlds,
60 moments round a full orbit in every view with a face (front, front3q,
side), and the pixels that differ inside the head's own shape were
counted. The result was 0 in every view: a world is always behind the
head there.

A world's glow is a tight starlight rim in its own colour that fades to
nothing by 1.9 of its radii (`PLANET_GLOW`). It was a flat pale disc,
which read as a grey bubble on the shell.

- `nebula-side-head-end-3x.webp`: the side view's head end.

## In the game, after all three changes

Frame sheets (100 ms apart, about 2×) from `scripts/pets/places.spec.ts`
with `PETS_FRAMES=40 PETS_GAP=100 PETS_TAP_AT=3,22`: `final-lobby-*`,
`final-shop-*`, `final-plaza-*-hop` (its pet hops at frame 3) and
`final-battle-*`, for Nebula Shell and World Seed.
