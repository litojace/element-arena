# Two Plaza Reels, January

Two vertical Reels (1080x1920) filmed in the game's own client, with the real
Plaza room behind it (`PlazaWorld`) in the visual harness. Everybody walks and
emotes by the game's own moves.

| Reel                              | Scene              |
| --------------------------------- | ------------------ |
| `lights`: the sloth and the wall  | `scenes/lights.ts` |
| `photo`: the group photo, party 1 | `scenes/photo.ts`  |

Render one again, whole:

```bash
PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome scripts/instagram/plaza-january/render.sh lights
```

It writes `instagram-clips/plaza-january/<reel>/` (git-ignored; `REEL_OUT` for
another folder). `STILLS=30 SCENES=photo npx playwright test --config
scripts/instagram/plaza-january/playwright.config.ts film` takes a still each
30 frames instead of the film.

- `scene.ts`, `scenes/`: who does what, and when; the camera's moves.
- `reels.ts`: the words, the song and the end card's second.
- `stage.ts`, `director.ts`, `camera.ts`, `film.spec.ts`: film a scene on a
  stopped clock.
- `patches.ts`, `large/`: what is changed in the served client for the film
  only: the ground and the props painted at four times their size (the game's
  own painters), our camera, the photo at twice its pixels, and no controls.
- `words.ts`, `edit.ts`, `song.ts`: the opening, the end card, the cut.
