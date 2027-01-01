# The story's sound: what was measured

31 Dec 2026, before anything was changed. The owner on the whole story's music and effects: "hiện tại âm thanh tùm lum quá rối". This page is what the numbers say. [council.md](council.md) has three opinions on it, [direction.md](direction.md) what the owner decided: no music, and one sound a panel.

**Nobody who made this can hear.** Everything here is counted or computed: levels, starts and stops, pitches. Whether it is pretty is for the owner's ears.

## Why it sounds messy

All 107 comics, played on Auto in English: 61.6 minutes, 2,563 sounds of 161 kinds.

1. **Almost no music.** 15 seconds in 62 minutes: one fight song in chapter 1's opening.
2. **Most sounds are the page's own machinery.** 902 speech pops and 648 page turns are 60% of everything heard.
3. **The mix is upside down.** Median loudness as it leaves the phone (loudest 50 ms, 300 Hz to 9 kHz, default sliders): a pop −38 dB, a stray bird or gust −40, a Keeper's or plot note −41, a step −43, what happens in the picture −46. The bubble is louder than the event.
4. **Effects say what the lettering already says:** a quarter of chapter 1's, half of the finale's.
5. **The notes share no key.** The Keepers' notes are C major. The Hum is A flat, 27 cents sharp; the "mm" is B flat; the victory jingle is C minor; the fight songs are in five or more keys (estimates, some with low confidence).
6. **The joins are abrupt.** The map plays the Lobby's song, a comic holds it down and puts noise in its place, the fight brings a PvP song at full level, then a jingle, then the Lobby again: about 54 joins a chapter (worked out from two a comic and three a stage, not counted in play).

## Chapter by chapter

| Chapter | Comics | Minutes | Sounds a minute | Sounds a panel | Pops and turns | Three or more at once | Most at once | Music | Places, and changes of place |
| ------- | ------ | ------- | --------------- | -------------- | -------------- | --------------------- | ------------ | ----- | ---------------------------- |
| 1       | 16     | 6.9     | 47              | 4.2            | 52%            | 14%                   | 5            | 3.5%  | 29, 18                       |
| 2       | 15     | 6.5     | 46              | 4.2            | 53%            | 32%                   | 5            | 0     | 22, 11                       |
| 3       | 17     | 6.1     | 44              | 4.0            | 62%            | 21%                   | 5            | 0     | 22, 14                       |
| 4       | 11     | 6.3     | 40              | 3.6            | 63%            | 15%                   | 5            | 0     | 14, 15                       |
| 5       | 14     | 10.5    | 36              | 4.1            | 65%            | 12%                   | 5            | 0     | 18, 11                       |
| 6       | 15     | 8.5     | 44              | 3.9            | 63%            | 16%                   | 6            | 0     | 19, 15                       |
| 7       | 12     | 8.9     | 43              | 3.8            | 61%            | 19%                   | 5            | 0     | 15, 14                       |
| Finale  | 7      | 8.0     | 37              | 3.9            | 63%            | 14%                   | 9            | 0     | 14, 24                       |

## The worst ten moments

| #   | Comic, page              | At   | In 4 seconds | What                                                         |
| --- | ------------------------ | ---- | ------------ | ------------------------------------------------------------ |
| 1   | `ch2.ending` nobody-left | 10 s | 13 sounds    | Eight paddle strokes, page turn, water, a sit, a pop, a gull |
| 2   | `ch1.askWhy` gate-wins   | 0 s  | 13 sounds    | Seven steps, two pops, page turn, a bonk, a patter, a sit    |
| 3   | `ch6.wall` company       | 17 s | 11 sounds    | Seven steps, page turn, paper, a "mm", a flutter             |
| 4   | `ch6.square` first-bowl  | 5 s  | 9 sounds     | Four steps, two pops, page turn, fires, a slide              |
| 5   | `ch7.beat` the-climb     | 12 s | 9 sounds     | Four breakers, page turn, lever, thunder, a muffle, a pop    |
| 6   | `ch1.planB` roof         | 1 s  | 7 sounds     | Seven kinds: rumble, burst, patter, turn, pebbles, pop, bird |
| 7   | `c8.opening` road        | 14 s | 12 sounds    | Nine steps, page turn, the Hum, a pop                        |
| 8   | `ch5.mirrors` being-kind | 21 s | 8 sounds     | Four steps, a sigh, page turn, a pop, a crowd's gasp         |
| 9   | `ch4.morning` it-hid     | 28 s | 6 sounds     | Two pops, page turn, a bump, a landing, a sniff: 24 dB jump  |
| 10  | `ch2.marsh` half-right   | 8 s  | 8 sounds     | Three blips, two pops, page turn, a chime, a frog            |

`c8.seed` seven-names scores second (seven held notes at once), but that is the scene: it stays.

## The film

[game-sounds-only.mp4](game-sounds-only.mp4) is chapter 1's first and last comics as the running game plays them, on Auto, in English: sounds and the bubbles' pops, no music. It is raised 9 dB for listening; the game at its default sliders is that much quieter.

## Do it again

```bash
S=<a scratch folder>
npx tsx --import ./scripts/story-audio/asset-names.mjs scripts/story-audio/timeline.ts > $S/timeline.json
python3 scripts/story-audio/measure.py $S/timeline.json $S/measured.json
python3 scripts/story-audio/tables.py $S/measured.json       # the tables above
python3 scripts/story-audio/plan_tables.py $S/timeline.json  # checks the plan, writes sounds.md
# One comic as the game plays it; SOUND=1 again later puts only new sound under it.
COMICS=ch1.oneNight OUT=$S/game npx playwright test --config scripts/comic-clip/playwright.config.ts comic-clip.spec
```

Needs Python's numpy and scipy.
