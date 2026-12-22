# How the effects are drawn, looked at and filmed

Working scripts, not for main. Set `SCRATCH` to your scratch folder; the committed bench is
`scripts/effect-sheets/` on `claude/signature-effects` (its README explains the variables).

**Look** (seconds, while drawing): `look.sh <id> out.png 0.1,0.3,0.6 4` puts one entrance or
victory on a stage at the times asked, 4 in a row. `look.spec.ts` goes to
`scripts/effect-sheets/zz-look.spec.ts`; `PLAIN=1` is Low, `CHAMPION=` the fighter. It draws
entrances and victories only: an ultimate needs a match, so film it (below) for 2 s.

**Film** (about 95 s of machine time each, three at once): one worktree per side, each with its own
harness server: `VISUAL_PORT=4183 npx vite --config tests/visual/vite.config.ts` in main's, 4184 in
yours. Then `job.sh <name> <port> ultimate:<champion> <court> CHAMPION=… FILM_SECONDS=3.8`.
`g23.sh` queues a whole group and skips films already made.

- Film from a worktree, never from the folder you edit in: each save reloads the page.
- After moving the worktree to a new commit, restart its server, and film one alone to warm it.
  A server that lived through a checkout serves half the old files; three pages at once on a cold
  one hang without an error.
- A film is good when `frames/` holds every frame; read the log when it doesn't.
- Light court `frostbite-lake`, dark court `neon-rooftop`; also `GRAPHICS=low`, 667×375 and
  852×393 with `HUD=1`, one with `BESIDE=170,60`, one at the edge `AT=60,220`.

**Strips**: `strip.py out.webp <film> x0 x1 up down cols scale t0 t1 [step]`, in court units round
the fighter: `-290 290 330 130 5 0.72 0 2.8 0.2` for the whole scene, `-170 170 200 90 4 1.5` for a
zoom, step 0.1 where things overlap. **Stills**: `stills.py`. **Clip**: `build-g1.sh`.

**What the strips caught that single stills had not:** heavy things that seemed to float (they need
`contactShadow` from `signature/shapes.ts`: a soft pool alone is darkest where the thing hides it);
see-through fades that show a shape's seams (shrink or fold it away instead); wide ribbons that fold
over themselves at bends (narrow round-jointed lines); shapes cut off by their own mask on the first
frames.
