# The Reels of update 2.0

Six short upright films for people who have never seen the game: the picture
alone says what it is in the first seconds, and each ends on "Play free".
Nothing here posts anything, and nothing filmed here is shown before 2.0 is
out and the owner has approved it. The films go to `reels-2-0/` (not
committed; `REEL_OUT` for another folder).

The fights are real: `cast.ts` plays them on the game's own server code with
its bots, and `record.spec.ts` replays them in the real client, one stopped
frame at a time, at High graphics. The game only runs held sideways, so the
Reel is the middle of a sideways screen filmed 1920 pixels high.

| File                                                  | Its job                                                                                                                        |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `plan.ts`                                             | the frame, the filmed page, the folder                                                                                         |
| `scene.ts`                                            | what a fight is, as data                                                                                                       |
| `scenes.ts`, `raid-scenes.ts`                         | each fight: who, where, what is cast, the camera                                                                               |
| `play.ts`                                             | plays one fight; `boss.ts` has a raid boss attack on cue                                                                       |
| `footwork.ts`                                         | how the filmed fighters move: they stand and face, and take a clear step now and then                                          |
| `standing.ts`                                         | where one may stand: in sight, clear of the others, their blows and fire                                                       |
| `turns.ts`                                            | counts how often each one turns; `cast.ts` refuses a fight that is not calm                                                    |
| `script.ts`                                           | a fight played second by second: who runs, dashes, casts and strikes when                                                      |
| `skirmish.ts`                                         | how a fighter fights on between its acts: it fires, strafes and runs                                                           |
| `busy.ts`                                             | how much of a fight one idles, and the party goes without a basic                                                              |
| `pace.ts`                                             | the time between a boss fight's big moments, and the camera's moves                                                            |
| `scripted.ts`, `raid-fights.ts`, `champion-fights.ts` | the scripted fights, as data; Reels 1, 3, 5 and 6 have files of their own (`roster-…`, `pyranda-…`, `terradon-…`, `sunbara-…`) |
| `trials.ts`                                           | one shot alone with its sound, to be judged before its Reel is filmed                                                          |
| `marks.ts`                                            | the warning circles a fighter stands in, and walks out of                                                                      |
| `tools/last-standing*.ts`                             | which seconds of a round are worth a film, and looks for them in thousands of real rounds of four bots                         |
| `lull.ts`                                             | how long a fight goes quiet, and one fighter only stands there                                                                 |
| `dream.ts`                                            | Snoozaku's code: whose picture it is in, and when it is called                                                                 |
| `round.ts`                                            | a real round of the game's bots, joined partway and seen from one seat                                                         |
| `cast.ts`                                             | plays each fight: its `seed`, or the best of many                                                                              |
| `camera.ts`                                           | the upright picture's camera, for the film and for the casting                                                                 |
| `record.spec.ts`                                      | films them (`SCENES=a,b`, `STILLS=6` for a few frames)                                                                         |
| `slow-motion.ts`                                      | the end of a film in slow time, for a moment the game passes too soon                                                          |
| `throws.ts`, `drawn.spec.ts`                          | finds the hits that push a fighter, and measures how the client draws each push (`HZ=30` or `60`)                              |
| `lineup-layout.ts`, `lineup.ts`                       | films all 18 champions on the game's rig                                                                                       |
| `lineup_film.py`                                      | measures those films: feet, reach, how much shows                                                                              |
| `lineup-picture.py`                                   | all 18 on four steps, winning row by row                                                                                       |
| `lineup_shadow.py`                                    | the one soft shadow under each                                                                                                 |
| `beats.ts`                                            | a song's beats in the Reel's frames                                                                                            |
| `words.ts`, `draw.ts`                                 | the lines, the line-up's steps and the end card, and their pictures                                                            |
| `reel.ts`                                             | what a Reel is, and what all six share                                                                                         |
| `reels.ts`, `champion-reels.ts`                       | the Reels as data: shots, lines, song, end card                                                                                |
| `quiet.ts`                                            | the filmed fight with only its own move and its boss left to hear (all of a `live` one)                                        |
| `game-sound.ts`, `sound.spec.ts`                      | plays that through the game's own audio code, and the song                                                                     |
| `mix.ts`                                              | the song, the fights under their pictures, the few other sounds                                                                |
| `timing.ts`                                           | when each shot shows                                                                                                           |
| `overlays.ts`                                         | which words lie over the picture, and when                                                                                     |
| `named-moves.ts`                                      | which moves a Reel names as they are cast, and for how long                                                                    |
| `openings.ts`, `opening.ts`                           | what a Reel's opening says and over which film, and draws it: before `edit.ts`, once that film is made                         |
| `opened.ts`                                           | puts an opening in front of a finished Reel: its film, song, lines and names all start that much later                         |
| `plaza-scene.ts`, `plaza-scenes.ts`                   | what a shot of the Plaza is, and Reel 4's five                                                                                 |
| `plaza-page.ts`, `plaza-direct.ts`, `plaza.spec.ts`   | open the game's Plaza, walk its people through their lists, film it (`SCENES`, `STILLS` as above)                              |
| `plaza-ball.ts`, `plaza-heard.ts`                     | the pitch's ball, shown and heard at the moment its kicker is seen                                                             |
| `plaza-angler.ts`                                     | the one who fishes: the button, the bite, the catch, and what is heard of it                                                   |
| `heard.ts`                                            | what `mix.ts` knows of a film's sound, a fight's or a Plaza shot's                                                             |
| `plaza-reel.ts`                                       | Reel 4 as data                                                                                                                 |
| `edit.ts`                                             | joins it all into `<reel>.mp4`                                                                                                 |
| `repeatable.ts`                                       | a shot's chances from a seed and its clock from a set time, so that it comes out the same each time                            |
| `retake.ts`, `changed.ts`, `covers.ts`                | films a finished Reel again from its kept fights; its cover                                                                    |
| `keep.ts`, `kept.ts`                                  | saves a finished Reel's fights and sound for that                                                                              |
| `stories.ts`                                          | the story picture for the day after each Reel: another frame, another line                                                     |
| `same.ts`, `differs.ts`                               | proves that a second take is the first but for the fighters whose drawing changed                                              |

`openFight`, the words' look and the sound tools are Reel 30's
(`../launch-reel/`); the sound's level is `../level.ts`.

## Calm fighters

The game's bots shuffle all the time, and turn to their aim at each shot and
back again. From close up that is jerking, and the owner stopped a Reel for it.
So a filmed fighter stands and faces its foe, and one at a time takes a clear
step to a free spot in the picture, swinging only while it stands. `turns.ts`
replays the game's own facing rule over the finished fight, and `cast.ts` keeps
none where a fighter looks one way for under a quarter of a second, walks back
the way it just came, or turns more than `CALM.turns` times a second. A turn
that a hit's push makes is not counted.

No step ends on a friend's way to its foe, whose blows would cover it, in a
burning pool, or where a boss that dives comes up (`standing.ts`).
Where a scene says so (`leaves`), one that stands in a warning circle sees it
after a moment and walks out; one that sees it late is caught.
Nobody may stand behind one of the court's blocks from its foe: shots and blows
stop at it.

## Scripted fights

The owner stopped a Reel whose four friends stood in a row and poked. So each
shot is now a small story with one act per fighter: a warning, a run or a dash
out, the blow, the answer. `script.ts` gives each fighter its thumbs, by
second; the game's own rules decide what hits. A move that is cast is ready,
and somebody comes with less health if it is to be knocked out (`health`,
`falls`). `cast.ts` still refuses one that turns too much. Only the moves, basic
attacks and dashes in the script are heard (`quiet.ts`), unless the fight is `live`.

A fight's `path` moves its camera: a second, a place and how much of the world
is in the picture, eased from one to the next. A line `stays` its seconds and
fades; lay it on bare floor (`top`), never over a face or a stone.

A white flash is a hit: where one move hits several, stand them so that it hits
them one after the other. Courts with ice carry a runner past its goal.

`trials.ts` makes one shot with its line, song and sounds:

```bash
npx tsx scripts/instagram/reels-2-0/cast.ts 1 cragmuff-charge
SCENES=cragmuff-charge npx playwright test --config scripts/instagram/reels-2-0/playwright.config.ts record.spec.ts
npx tsx scripts/instagram/reels-2-0/draw.ts trial-cragmuff
REELS=trial-cragmuff npx playwright test --config scripts/instagram/reels-2-0/playwright.config.ts sound.spec.ts
npx tsx scripts/instagram/reels-2-0/edit.ts trial-cragmuff
```

`cragmuff-reel.ts` is a whole Reel of one fight, two charges, a rockfall and two
ultimates, the last of which wins it;
`cragmuff-edit.ts` is its cut (`cragmuff`). Cast it on a game with the fix that
turns Cragmuff down its charge lane (#1796). `tidelotl-reel.ts` and
`tidelotl-edit.ts` (`tidelotl`) are Crabalot's, as 2.0 calls Tidelotl (ids and file names stay): two dives and two ultimates.

Each boss's film opens on what only that boss does, and has its own story,
heroes, song and order of moves.

## A real fight

The owner, on friends who stood and waited for their turn to cast: "trong trận
bình thường thì mấy tướng vẫn phải đánh chứ đâu đứng yên như vậy rồi xài chiêu
cuối". So a boss fight is `live`: all four run, strafe, dodge and fire basics at
the game's own rate from the first frame to the last, and an ultimate is a peak
inside that. The game's bots do so too, but even with 2.0's back-step (#1810)
they turn up to 3.7 times a second and keep doubling back, so `skirmish.ts` plays
the thumbs between the script's acts:

- `{ at, fight: [x, y], roam }` gives a fighter its ground from then on. It
  steps in on a slant as it fires, runs back or across, and comes in again. With
  the boss in reach all the way it fires on as it runs, facing it; with no room
  for a run it strolls a little way round the boss.
- It plants its feet before it turns, starts no run shortly before its next act,
  and keeps clear of the others and the pillars.
- The script still says when it dodges, and when and where each skill is cast.
  A melee friend with a big swing runs off while another's ultimate lands.

`cast.ts` keeps no `live` fight where one neither moves, strikes nor casts for a
tenth of the film or strikes from one spot for over 3.2 s, or a second passes
without a basic (`busy.ts`;
`tests/unit/reels-2-0-busy.test.ts`), nor one that is not calm or whose boss
hides somebody for over half a second. All of it is
heard, basics too. To look for a take, give the fight `seed: "any"`, `cast.ts` a
number of seeds, and write down the one you choose.

Tidelotl spends seconds under water. Nobody fires at it there, and that time
does not count as one without a basic; its gills hide who stands beside it
(`BODIES` in `standing.ts`). A bait's `run` goes all the way, so that the dive
lands where the script says. As it bursts up, everybody stands below it or well
to its side: the game thins the water in front of a raider, and it flickers.

## A fight that is won

A boss film ends on the win (`tests/unit/reels-2-0-won.test.ts`). A party gets a
boss down over minutes, so the film starts with what is left of its `health`
(`boss.ts`), in the `chapter` the game gives that share, and an ultimate takes the
last of it. The film goes on for more than 3 s after that blow: the boss lies down,
and everybody cheers. It shows the game's own numbers, each fighter's at a place of
its own (`aside`), three at once at most and none touching another
(`../launch-reel/boss-numbers.ts`), and the game's own boss bar (`boss-bar.ts`), which comes once the
opening is over; the words sit under it (`wordsTop`). The cream part of that bar
waits 0.45 s after each hit before it shrinks, so under steady hits it stays: the
game does that too (`raid-health-trail.ts`).

Inkpurr's is a game for whoever watches (`inkpurr-reel.ts`,
`tests/unit/reels-2-0-inkpurr.test.ts`): five cats, one shadow, three seconds to
find it before the friends hit the wrong one. Nothing may give it away: nobody
looks at the real one or stands on the shadow, and the words name the rule only
after the mistake. `run` in its cue is the raid's own seed, which decides where the
five stand; a search through its seeds found a night with all five in one
upright picture. In its last chapter it splits unwarned, as in the game.
The sleeping face shows for a sixth of a second in the game, so the film's end runs
in slow time (`ASLEEP`, `slow-motion.ts`) while the camera goes in on it. No game
sound is made for that part: it is a shot of its own in the cut.

The Storm Twins' (`storm-twins-reel.ts`, `tests/unit/reels-2-0-storm-twins.test.ts`)
is two tries with an open cut between them, as a twin that gets up again has more
health than a party wears down in a film. One twin falls and comes back after the
game's own seven seconds; then one shot goes through both. Each twin has a health
bar and a share of health of its own (`health` in its cue).

## The pace of every new Reel

The owner (27 Dec) finds the Reels a bit too fast: "t thấy reel hơi nhanh, chắc phải quay tầm trên 20s". So, for boss Reels
and every new one:

- Over 20 s of story, the end card not counted.
- Each line and each turn stays longer, with a breath between them.
- Never by slowing the picture down, and never with filler.

Those approved before (1, 3, 4, 5 and 6) stay as they are.

## One thing at a time

The owner, on a fight with a big moment every second: "reel cho nhịp độ chậm lại
xíu, nhanh quá nên bị rối". The game keeps its own speed; there is less in the
film, and more air (`pace.ts`, `tests/unit/reels-2-0-pace.test.ts`):

- Four or five big moments in a film, two of them the boss's. Between two of them (from the
  last piece of one to the warning or the cast of the next) at least 1.5 s of
  plain fighting.
- The camera goes from one picture to the next in 0.8 to 1 s, between two big
  moments only, and is still the rest of the time.
- Each friend keeps to its own side; nobody is run over by a charge.

An ultimate takes as long as the game gives it. How long it shows is read off
the film, frame by frame, into `SHOWS`.

## A move must be seen

The owner could not make out the champions' moves in the first films. So:

- The camera is wide for the boss's attack and the dodge, then goes in on the
  answers: caster, move and boss fill the picture (about 600 world units).
- One big move at a time, once the dust has settled, two or three a boss. The
  others' basics go on round it, small, from the sides.
- It is cast from clear floor beside the boss and a little below it, so that it
  is seen from its side and lands on the side facing us.
- A still of each move, 270 px wide, must tell who does what.

## Reel 1

The last seconds of a real round between four of the game's bots, each for itself
(`roster-fights.ts`, `round.ts`): nobody is placed or told what to do. A search
through thousands of rounds found it (`tools/last-standing-search.ts`); its seed
plays it again to the hair, and a test holds the film to it. Only the camera is
ours: it always has the bunny in it, with the one the bunny deals with then
(`camera.keeps`), so that both can be read on a phone; the bird fires in from outside.
Where a swing goes past the picture's edge, the bunny is given room for it (`reach`). How much of the court is seen hardly changes (695 to 759 world units): nearer, the owner found it hard to follow. The film sees the round as the bunny's player would: its plate is
the player's own. After the win nothing hangs in the air: a round that is over
stands still in the game, shots and all. The last knock-out falls on a new part of the
song; nothing else in a real round waits for a beat.

Then all 18 on four steps (`lineup-layout.ts`), one row after the other at the best of
its win. A row's champions keep their faces clear of the row in front: look at
`lineup-picture.py 0,20,50,90` after moving one.

```bash
export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
npx tsx scripts/instagram/reels-2-0/cast.ts 1 roster-last
SCENES=roster-last npx playwright test --config scripts/instagram/reels-2-0/playwright.config.ts record.spec.ts
npx tsx scripts/instagram/reels-2-0/opening.ts 1-roster window
npx tsx scripts/instagram/reels-2-0/lineup.ts
npx tsx scripts/instagram/reels-2-0/draw.ts 1-roster
python3 scripts/instagram/reels-2-0/lineup-picture.py
REELS=1-roster npx playwright test --config scripts/instagram/reels-2-0/playwright.config.ts sound.spec.ts
npx tsx scripts/instagram/reels-2-0/edit.ts 1-roster
```

Any other Reel is the same without its line-up: `cast.ts`, `record.spec.ts`,
`opening.ts` if it has one, `draw.ts`, `sound.spec.ts`, `edit.ts`.

## Reel 2

Seven scripted fights (`raid-fights.ts`), one small story each: the boss's
attack, the step out of it, then one answer at a time from four friends. All 18
champions play, nobody more than twice, no move twice
(`tests/unit/reels-2-0-raid-cast.test.ts`).

`BOSS_SHOTS` in `reels.ts` is the cut: how many beats of the song each fight
stays, and where in its film it starts, so that its blow falls on a beat or
halfway between two. The first ram meets its stone on bar 20, where the song
breaks loose. The song steps back for each boss's blow, at the impact the game
tells of (`blowsOf` in `boss.ts`), not when the attack sets off.

A boss's wince lasts 0.3 s after a hit: a shot that ends on it is cut within
that time (Lumiwick's, the last picture before the card).

The cover is its own shot, `raid-cover`: the ram's stomp with the four friends
standing between the slabs, which the game draws see-through over whoever is
under one. Its frame is 1.67 s in, once no speck of earth lies on a friend, with the Reel's first line over it:

```bash
ffmpeg -ss 1.6667 -i reels-2-0/raw/raid-cover.mp4 -i reels-2-0/words/2-raid-bosses-line-0.png -filter_complex "[0][1]overlay=format=yuv444" -frames:v 1 -q:v 2 cover-b.jpg
```

`cragmuff-cover` and `tidelotl-cover` are the same fights as their films, seen
from nearer (`seenFrom` in `scripted.ts`).

A champion Reel's cover is a frame of its film with the first line on it. When
the line would lie over a face, film the fight again with another camera
(`pyranda-cover`):

```bash
ffmpeg -ss 2.9 -i reels-2-0/raw/pyranda-cover.mp4 -i reels-2-0/words/3-pyranda-line-0.png -filter_complex "[0]format=gbrp[a];[a][1]overlay=format=gbrp" -frames:v 1 -q:v 2 cover.jpg
```

## Filming a take again

When the game draws one fighter anew, a finished Reel is filmed again, never cast
again: `OUT/dumps/` holds every snapshot of its fights, so the fight, its pace
and its camera are the same. The kept fights and the approved sound track are in
`kept-fights/<reel>/` on `claude/instagram-2-0-reels-pictures`, packed:
`keep.ts <reel> <film.mp4> <folder>` saves them for each version the owner
approves, as nobody else has a copy. Unpack them into `OUT/dumps/` and `OUT/sound/`, then:

```bash
npx tsx scripts/instagram/reels-2-0/retake.ts cragmuff mochi
```

`roster-last` can only be filmed from its kept fight: bots played that round, and
bots have learned new things since, so casting its seed again gives another
round. Its test judges the kept one (`tests/unit/roster-last-round.json`).

It films, draws the words, cuts, lays the approved sound track under the new
picture (or renders the sound, if none is kept), makes the cover (`covers.ts`),
and compares each
new film with the one before, away from the fighters named (`mochi` is the
seat's name in the scene). A retake shows everything the game has changed since,
not only that fighter. To see one change alone, run it on the game just before
that change, then on the game just after.

Two takes on one game are alike but for each fighter's place in its breathing
and how a broken pillar's chips scatter: about 0.3% of the picture.

## Reel 4

A day off in the Plaza, from noon to night: a goal, a race, an Orb Shower, a
dance (`plaza-scenes.ts`). It is the game's own Plaza with its own rules, and
only our people in it, in their default looks but for three on
the stage (`skin`: a costume that holds nothing); `plaza-direct.ts` presses their
sticks and buttons. It draws its chances from the shot's `seed`, so a shot comes
out the same each time.

Each place has a small story: somebody sets off, something happens, somebody
else's face pays for it. No pigeons, corgi or wild birds, and in the orb shot
only the orbs that `orbs` names: one runner is enough to follow. "GG" (a
scowl) is the game's nearest to a loser's face, "💃" a winner's.

In the game a dance in a costume also plays the costume's celebration. Three at
once cover each other and the costumes, so the film leaves them out.

The camera goes nearer than a player may zoom (`zoom`), or nobody would be big
enough on a phone. Its `path` goes from place to place, as a fight's does. The
game writes "GOAL!" over the goal itself, and it climbs: keep room for it under
the Reel's own line.

The game draws other walkers a moment late and the ball ahead of them, for the
one who plays; somebody who watches sees the ball fly before the foot comes.
`plaza-ball.ts` shows it when its kicker is seen.

The song breaks loose as the ball crosses the line (`blow` of `plaza-goal`: move it
when the shot changes). Under the Reel's opening the two of them dance; that scene starts `OPENS` seconds sooner (`startsEarly`). The kicks and the goal
are the game's own, and so is the fishing: `sound.spec.ts` plays what the film
told (`OUT/told/`).

At the pond `plaza-angler.ts` presses the game's button for the one who plays,
since only that one can fish. The bite comes when the scene says, and the catch
is the scene's (`fish`). The leap and the catch's card are the game's own, for as
long as the game shows them; the card stands in the middle of the picture, larger,
without its coins. Left out: the reeling in, which is a screen of its own.

## Reels 3, 5 and 6

One champion each, three moves, each played to a script (`pyranda-fights.ts`,
`terradon-fights.ts`, `sunbara-fights.ts`). `blow` is when a move's best moment
shows, and its `lead` says how many beats after the cut that is
(`champion-reels.ts`). Each move is one small story of
about 4.5 s: the champion alone for most of a second, the foes one after
another, a held breath, the move, and a look at us. The picture is 450 to 580
units high, so that a phone shows who does what. A thrown foe flies for
0.1 to 0.18 s, so one that lands outside the picture is hardly seen to go: place
the foes so that each throw ends in sight, and measure how it is drawn with
`drawn.spec.ts` (`tests/unit/reels-2-0-terradon.test.ts`,
`reels-2-0-sunbara.test.ts`, `reels-2-0-pyranda.test.ts`).

As the champion casts, the move's own icon and name show (the owner, 26 Dec: "có
kèm icon skill là gì sẽ hữu ích hơn"), from the press till 0.75 s after the blow,
1.5 s at least (`named-moves.ts`). They sit at the left of the Reel's own words,
beside the caster: the lower third is where the foes and their rings are. A line
still up then makes way. No name may reach further right than 400 px, where the
caster stands.

The champion stands above its foes in the picture, so it looks at us: from
below, a Reel about it would show only its back. While words show, its feet are
at least 0.3 of the way down, or they lie over its ears.
