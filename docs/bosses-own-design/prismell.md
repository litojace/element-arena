# Prismell, our own way: the mirror ball

The pearl snail keeps the heart in its coil and its vanity. Its shell is now a
mirror ball, its eyes sit on long stalks, and it wears heart sunglasses. The
fight is the same: hit areas, timings and warnings are the server's.

| Its skill               | What the body does                                           |
| ----------------------- | ------------------------------------------------------------ |
| Prism Lance, Refraction | the mirrors all turn one way and go bright                   |
| Fan Display             | the mirrors, all in one color                                |
| Glare                   | the ball flares; it winces and pushes its glasses up         |
| Halo Crush              | mirrors come loose off the ball                              |
| Light Relay, exposed    | the gold setting opens over the heart                        |
| Curled up, beaten       | the stalks fold, the glasses slide down and stay on the ball |

In its Glare it is about a sixth shorter, so its eyes stay under the sign to
look away. On Low its blazing ball does without the light over its band. What
fades out does so under Reduce motion too.

Beside the first 2.0 drawing, design A: `prismell-rig-2.webp`.

## The code: `apps/client/src/boss-redesign/prismell-disco/`

- `solids.ts` is its body as solids, marched by `boss-redesign/solids/`, which
  any boss can use.
- `build.ts` says where each piece hangs, on design A's joints; `moves.ts` how
  its stalks, glasses and mirrors move.
- After changing a drawing: `pictures.ts prismell-disco`, then `guides.ts` and
  `ends.ts` with `prismatail-disco`.
- The tools in `scripts/boss-redesign/` show it as the look `disco` and design
  A as `a`. `clip.ts <outDir> prismell-attacks disco` films it in a raid beside
  version 1 (`MOTION=reduced` with Reduce motion on).

## Its teeth

Its two moods with teeth, chapter 3 and the roar, had fangs. They have one flat
row now (owner, 27 Dec: no pointed teeth on a boss, the cat aside), drawn by
`boss-redesign/kit/flat-teeth.ts`:

![Before and after](prismell-mouths.webp)

## Its paintings

The raid splash and avatars 023, 049 and 075, before and after, then in the
game's own screens. The avatars are still these (`scripts/prismell-art/`); the
splash is a new poster now ([raid-boss-splash.md](../raid-boss-splash.md)):

![Before and after](prismell-paintings.webp)
