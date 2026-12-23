# Reel A "Glow-up": storyboard v2 (not filmed; waiting for the final 2.0 arms)

21.5 s, 1080x1920. The champions are alive: the game's own rig on the
fitting room's stage (idle with breath and blink, then the Victory). Each is
recorded on today's cast (main) and on the 2.0 cast. Transitions are
crossfades and a soft light sweep masked to the figure, no flash.

| Time (s) | What shows |
|---|---|
| 0–3 | Old Pyranda big in the middle, alive from the first frame, with "Same squad." over it. At 1.0 s the new Pyranda comes in on the same spot (0.6 s crossfade with a light sweep) and "New glow-up." appears. The new one plays its Victory; the old one then shows small and dimmed in the corner. |
| 3–15 | Mystowl, Sunbara, Halcyra, Duskveil, 3 s each, the same way, with name plate and element. "Old look" / "New look" labels. |
| 15–19 | "All 18 got a glow-up.": two pages of 3x3 (figures about 300 px), 2 s each; on the second page the heading becomes "Even Mossloth woke up." (stills here; live idles once all the arms are final) |
| 19–21.5 | "Pick your main." / "Free on the App Store and in your browser." / gold PLAY FREE · LINK IN BIO |

- Figures are about 60% of the width, on one ground line (the shadow's bottom) at y 1380.
- Words stay clear of Instagram's right-side buttons (right margin 140) and its caption (nothing below about 1520).
- The stage's camera zooms out when a move starts. glowup-steady.py undoes that, so each figure keeps one size.
- The 5 champions come only from those whose arms stay.

Re-run:
1. `GLOWUP_LOOK=today npx playwright test --config scripts/instagram/playwright.config.ts scripts/instagram/glowup.spec.ts` (on main)
2. `VISUAL_CAST=polished VISUAL_PORT=4291 GLOWUP_LOOK=new …` (on the 2.0 branch)
3. `STILLS=1 npx tsx scripts/instagram/glowup-reel-2-0.mjs`
