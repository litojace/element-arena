# How a title looks

A player's title is shown in full wherever it is worn: under the name in the
Lobby, on the Profile and the cards before a fight, over the fighter and in
the Plaza (owner, 2 Jan 2027). `titleTag()` (`apps/client/src/title-tag.ts`)
draws it, never a screen's own markup (`tests/unit/title-look.test.ts`).

## Its parts

- **Letters by tier, no plate behind them.** Common and Rare keep the game's
  Archivo. Epic, Legendary and Mythical have a display font each, named for
  its job in `themes/poster/title-fonts.css` ("Title Epic", "Title
  Legendary", "Title Mythic"): another choice is another file there and
  nothing else. Owner, 2 Jan 2027: "màu sắc của dàn title độ hiếm càng cao
  thì m có quyền đổi font, xài font chữ fancy và xịn có tính mỹ thuật hơn
  nha, đừng lố quá thôi, còn màu sắc thì đừng mix nó rối quá, vẫn cho m dùng
  gradient cho đẹp nhưng dễ đọc và thuận mắt xíu nha".
- **One hue a title,** light to deep, over its own dark side.
- **Common, Rare and Epic are the words alone** (owner, 2 Jan 2027: "3 bậc đó
  ko cần icon 2 đầu đâu"). Common is written as it is spelled and Rare in
  capitals, so the two, in one font, are told apart without their colors.
- **Legendary, Mythical and Limited stand between two icons,** never one
  alone, each title with a pair of its own: its own thing, silhouette and hue
  (`titles/designs.ts`, drawn in
  `titles/design-icons.ts`). Until a title has its own, it borrows its tier's: a
  medal in laurel, a winged star (`titles/badge-bodies.ts`). A title sold or
  given for a time has a wax seal.
- **One drawing an icon, at every size and place:** one clear thing in two or
  three tones with one light, no mark under 1.5 px in the Lobby. Rich means a
  good idea and shape, not many small lines.
- **An icon's box is as wide as its drawing** (`box` in `titles/designs.ts`),
  with room for the edge at 14 px, so a narrow icon leaves the words their
  room. In the Lobby no icon is under 1.6 letters' heights (14 px): keep the
  drawing simple and narrow rather than shrink it.
- **Icons stay vectors, not ready-made pictures:** the 1.2 px edge is the same
  at every size, and a picture's would grow with it. Painting a long list of
  titles measured 13% faster with pictures (2 Jan 2027), too little.
- **One edge,** `--name-edge` (1.2 px, `themes/poster/rank-badge.css`), for
  the letters, the icons (`ICON_EDGE_PX`, held equal by a test), the name, the
  crown and the rank's badge. The letters' edge is their shadow moved twelve
  ways round: a text stroke has pointed corners in Chrome.
- **About 3 px of air** between an icon and the letters at real size.

## What moves

Epic and Legendary have a band of light cross the letters, Mythical also two
sparks by its icons. Each plays a few times as the title shows, then rests. In
the Lobby four titles take turns, one light at a time (`--title-wait`,
`--title-plays`). Low graphics and Reduce motion keep every title whole and
still.

## The Lobby

- **In a party** each caption is two lines: the leader's crown, the rank's
  badge and the name, then the title (`lobby/seat-caption.ts`). A long name
  ends in "…"; a title never does: the row's icons, then its letters,
  shrink together until the widest fits (`lobby/title-fit.ts`, never under
  9 px), a long title reaches into the room its neighbors leave, and only then
  does it take two lines.
- **Alone,** your title stands under your fighter's name; without one, your
  Spire floor and win streak stand there. Your rank's badge is at the corner
  of your picture on your player card (`lobby/card-rank.ts`), its words on
  PLAY's Quick Match with the streak (`play-modes.ts`), and the element's sign
  is inside the fighter's name plate.

`tests/visual/lobby-titles.spec.ts` holds this at three sizes in English,
Vietnamese and Spanish, with the longest names and titles;
`tests/visual/title-look.spec.ts` holds the tiers themselves.
