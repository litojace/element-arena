# Rig crop boxes, measured from the art

The rig draws a champion as about 16 parts (head, ears, eyes, arms, legs,
body, wings, tail, crest…), each rasterised to its own texture so it moves on
its own joint. Each texture is its part's drawing cut to a crop box. Those
boxes used to be set by hand and widened case by case whenever a skin's piece
was found cut (Halcyra's Goldmend wing, 15 Dec). The owner, the same day:
"tại sao lại có những cái limit khung hình như vày vậy. bỏ đi". So no box is
set by hand any more: each is measured from what the part really draws.

## How it works

- **`scripts/rig-bounds/`** draws every part of every champion × look (its
  own, and each skin at each Awakening stage that changes its art) × view ×
  expression, with each light layer and its glow (`lumeDrawings`), in the
  visual harness's Chromium, into a wide box at 1 px per art unit. It saves
  where any pixel (alpha above 0) reaches, plus a 2-unit margin, to
  `apps/client/src/animation/rig-bounds.data.ts`, and each look's fingerprint
  to `scripts/rig-bounds/rig-bounds.inputs.json`.
- **`animation/rig-drawings.ts`** lists the looks and their drawings: the
  one source for the script, the guard and the freshness test.
- **`animation/rig-bounds.ts`** reads the file; `box()` in
  `animation/assets.ts` crops each part to its measured box, grown to hold
  the part's joint. A part that draws nothing in a view gets a 2-unit box. A
  look missing from the file (never shipped: the test below) crops the
  champion's widest box for that part, and logs it.

- **Two casts.** The files above hold the 2.0 champions. Version 1's drawings
  keep files of their own (`rig-bounds.classic.data.ts`,
  `rig-bounds.classic.inputs.json`; `VISUAL_CAST=classic` measures them,
  `tests/unit/classic-bounds-fresh.test.ts` guards them), so a champion
  brought back in `champion-redesign/in-use.ts` is cropped as it was.

## When to run it

After changing any champion or skin drawing (creature art, skins, costumes,
Mythical or Goldmend pieces, lume pieces, proportions), run

```bash
PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome \
  npx playwright test --config scripts/rig-bounds/playwright.config.ts
```

and commit both files. `CHAMPIONS=halcyra,voltkit` measures only those
champions and keeps the rest (about 2 minutes for all with 4 pages;
`RIG_PAGES` sets how many).

## When two branches measured

Both files conflict whenever two branches changed any art. Settle the other
files first; then, with the merge still open, run
`npx tsx scripts/rig-bounds/merge.ts`. It fingerprints every look as the joined
code draws it, and takes the look whole, boxes and fingerprint, from the branch
that measured that very drawing. What neither branch measured it names, with
the command that measures it. `tests/unit/rig-bounds-fresh.test.ts` confirms the
result.

## The checks

- **`tests/unit/rig-bounds-fresh.test.ts`** recomputes every look's
  fingerprint (its drawings, ids numbered in order) and fails when one
  differs from the file, names a look the file lacks, or a part with no box.
  So a drawing can't ship with boxes measured from an older one.
- **`tests/visual/rig-crops.spec.ts`** measures again, one test per
  champion: its own look and every Legendary, Mythical and Goldmend skin, at
  every stage, view, part, expression and light layer. No pixel may lie past
  the crop `partLayout` gives. `SKINS=<ids>` narrows it.

## Why a box at all

An image needs a size, and on phones every texture pixel is GPU memory
(16 parts × 4 views per fighter, more for skins with light layers). A
measured box is the smallest that cuts nothing. The hand-set boxes were
mostly far bigger than their art (a costume widened whole parts to the
200 × 190 canvas), so measuring also cut texture memory: the numbers are
in the PR that brought this in.
