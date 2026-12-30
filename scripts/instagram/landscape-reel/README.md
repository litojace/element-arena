# The sideways Reel

A trial (owner, 26 Dec): a real free-for-all filmed sideways, so the viewer
turns the phone and sees it big. The file is an ordinary 1080 x 1920 Reel. An
upright opening asks for the turn, and the picture turns with it.

## The match is real

`bots.ts` plays free-for-alls on the game's own server code with its
human-like bot. Two things are steadied for the film, and nothing else:

- **Where they walk** (the previews' `SteadyBrain`): a bot's step doesn't
  tremble. It decides before the match is played, so the match is what it is.
- **Which way they are drawn** (`steady-look.ts`): a look that would flick to
  one side for a few frames stays. Shots, hits and health are not touched.

The panel's names, health, wins and clock are the match's own (`dump.ts`).

## The frame

`plan.ts` holds the numbers. The viewer turns the phone's **top to the left**.
The panel is then on the left, at the phone's top; Instagram's caption lies
over the court's right edge, its buttons along the top right, and its header
over the fighters' pictures only. So the match is not centred, and every word
is outside those areas (`draw.ts` stops if one isn't). `areas.ts` draws them
on a still. They are ../reel-page.ts's own figures, not measured in the app.

## The winner's moment

Between the last blow and the end card (owner, 30 Dec): `winner.spec.ts` films
the game's own results screen for the match's last snapshot. The winner plays
their victory alone on the court (`takes.ts` `victory`, one from the Shop),
then all four come up on the podium. `winner-look.ts` only lays it out for the
Reel: larger, in the middle, the words over them, nothing to press.

## The end card

`end-card.ts` (owner, 28 Dec, for every Reel): under Play free, "In-App
Purchases" and Apple's own white App Store badge, its file untouched, and one
quiet credit line at the foot. That line is 75 px up, not 45 as on the upright
Reels: this picture's foot is the file's long side, which a tall phone trims.

## Making it

```bash
export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
export REEL_OUT=landscape-reel D=scripts/instagram/landscape-reel TAKE=pools
npx tsx $D/cast.ts 12 1500 cast.json   # many matches, no pictures
npx tsx $D/choose.ts cast.json         # the best stretches; the chosen one goes in takes.ts
npx tsx $D/dump.ts $TAKE               # that match again, for the film
PW="npx playwright test --config $D/playwright.config.ts --trace off"
PART=1/8 $PW record.spec.ts            # and 2/8 to 8/8, three at once
npx tsx $D/join.ts $TAKE               # the parts, one film
$PW sound.spec.ts
$PW winner.spec.ts                     # the winner's moment
npx tsx $D/draw.ts $TAKE opening       # then wide (PART works too), then end
npx tsx $D/edit.ts $TAKE               # the Reel, and a plain 1920 x 1080 film
```

Start one server first (`npx vite --config tests/visual/vite.config.ts`), or
parts started together fight over its port.

For another match, add a take: its match, its stretch, the names, the seats the
upright window looks at (`opensOn`) and the big line.

## The shared wordmark

`scripts/app-store/wordmark.svg` cut the lower left corner of its "CREATURE
BATTLES" plate flat, at its own box, in every Reel and App Store picture that
draws it. The file itself now says `overflow:visible`, so the corner is whole
everywhere and no layout moves (`tests/unit/wordmark-plate.test.ts`).

## The background as sharp as the champions

The game paints the ground and cliffs past a court's walls at half density,
since a player hardly looks there; this film does. `sharp: true` on `openFight`
(`../launch-reel/sharp-court.ts`) has the filmed copy paint them at the court's
own density. The game itself is unchanged.
