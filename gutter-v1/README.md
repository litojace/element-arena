# Website: every section on the hero's gutter (branch claude/site-page-gutter, 7fba4e7)

Each picture: MAIN (a47d96d, the merged hero) above or left, PR (7fba4e7) below or right.
Named `<width>x<height>[-<lang>]-<band>.jpg`. Bands: 00-top (hero), 01-champions,
02-play, 03-shop, 04-mobile, 05-foot, zz-bottom (the very bottom of the page,
with the back-to-top button). Also `1694x1270-shop-pets` and `-shop-dens` (Shop
tabs), and `1694x900-account` (the Account page).

Zoom crops (PR only, 4x nearest-neighbour): `zoom-corner-1440`, `zoom-corner-1694`
(back-to-top button beside the language chips), `zoom-skins-667` (the champion
skin row on a 667x375 phone), `zoom-denpicks-760` (den picks at 760x400).

What to look at: the left edge of every section now matches the bar's logo
and the hero's words; past 1180 px each picture keeps its old size and the
words beside it get the room.
