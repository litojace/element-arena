# Drawing a skill tile (2.0)

The look the owner approved on 29 Dec. `voltkit.ts` and `astrabun.ts` in
`apps/client/src/skill-things/` are the measure: read both, and `paint.ts`,
`fight-pen.ts`, `emblems.ts` and `kit.ts`, before drawing.

## The rules

1. **The thing the fight draws.** Work from the skill's own effect code
   (`skill-fx/<champion>/`, its ultimate in `ultimate-fx/`) and a film frame.
   Call the effect's own drawing functions through `fought(ink, (g, fx) => …)`
   where they fit; adding `export` is the only change allowed to effect code.
   Where the effect is a wash of light or many small bits, take its one
   telling shape in its own colors and draw that whole and large.
2. **One object**, large (about 50 of the 64 units), whole inside the round
   button (a circle of radius 30 round (32, 32)), named at a glance at 44 px.
   Two skills of one champion never look alike at that size: differ in
   silhouette and direction, not only in color.
3. **Thin outline in the thing's own dark color**, never black.
4. **Two or three clear tones** a material. No rim light, no gloss dots, at
   most one highlight. A soft glow only behind light, fire and electricity.
5. **A champion is only a sign:** one clean, rounded silhouette of its animal
   (`sign`, `egg`, `pair`), no face, no fold lines, pale in its own color,
   with the ears, tail or shell that name it. Use one only where the skill is
   the champion moving or hiding, at most two in a kit. A lone claw, paw,
   tail, tentacle or shell is a thing and is drawn as one. Never a part cut
   off at a stump: let it come out of the ground, a swirl or the tile's edge.
6. **A quiet scene:** the element's sky (`sky`) and two or three low shapes
   (`far`), low in contrast, different for each skill of a kit. The place
   suits the skill (water, a cave, a meadow).
7. No pointed teeth, no thumbs, no words, nothing like another game's icon.
8. Light from the top left. What stands has a `contact` shadow.
9. American English, tidy code: a comment line says what the thing is; shared
   parts are constants at the top of the champion's file.

## Looking

```bash
export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
python3 scripts/rites-2-0/fight-crop.py            # prints its three uses
npx tsx scripts/rites-2-0/tile-sheet.mts out.png <champion>
```

Crop the clearest moment of each skill first, the thing filling the square.
Then draw, look at the sheet at 256 and in the 44 px round, and at
`SIZE=512` for marks cut, holes where two forms run opposite ways and edges
that poke out of the round. Redraw what does not read as the thing beside it:
"a spoon", "a pelt", "a bird" is a miss, even when it is tidy.
