# Reel A "Glow-up": storyboard (not filmed yet)

About 34 s, 1080x1920, fades only (0.6 s smoothstep), one new thing at a time, no flashes.

| Time (s) | What shows |
|---|---|
| 0–3.5 | Wordmark, then "Same squad." and then "New glow-up.", each fading in on its own |
| 3.5–26 | 5 champions, 4.5 s each (Pyranda, Tidefin, Glacelle, Sunbara, Mystowl), on their element's colour: name plate and element; the old look fades in at 0.3 s; the new look fades in beside it at 1.8 s; both hold for about 2 s; crossfade to the next |
| 26–30.5 | "All 18.": the 18 new looks fade in one row at a time, 0.8 s apart |
| 30.5–34 | "Pick your main." / "Free on the App Store and in your browser." / PLAY FREE · LINK IN BIO |

- Both looks of a champion are drawn at one height (the tallest that fits both), on one feet line at y = 1450.
- Old look: origin/main's selection.svg. New look: the polished cast (export-cast-2-0.ts).
- Music: MUSIC_SONG=pvp-alt (the next song in the rotation).
- Fonts are checked on every card (assertNoFontFallback).

Re-run:
1. `npx tsx scripts/instagram/glowup-art-2-0.ts`
2. `STILLS=1 npx tsx scripts/instagram/glowup-reel-2-0.mjs` for the stills. Without STILLS it writes every frame at 30 fps.
