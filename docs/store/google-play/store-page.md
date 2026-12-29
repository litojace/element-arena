# Google Play store page: draft

**Draft for the owner to approve. Nothing is published.** Written 29 Dec 2026
from the code on `main` (25df7ca). It is for the tests of today's game. For
2.0's launch, the pictures and words are made again from 2.0.

Paste into Play Console → Grow users → Store presence → **Main store
listing**. Lengths: `node scripts/app-store/listing-lengths.mjs docs/store/google-play/store-page.md`.

## Words

**App name** (30 at most). The App Store's live name and the logo's tagline,
so players find the same game in both stores:

```name
TussleTails: Creature Battles
```

**Short description** (80 at most):

```short
Cute critters, big fights. Duel, team up and raid with friends in 2v2 and more!
```

**Full description** (4,000 at most). It is the App Store text the owner
approved, without the iPad and Sign in with Apple lines, which are not true
on Android:

```description
Cute fighters. Real-time chaos. Your squad.

TussleTails is a fast, real-time battle arena where adorable creatures throw down. Jump into a 1v1, team up for 2v2, survive a four-way free-for-all, or take your friends on giant raid bosses. Matches take a few minutes, and every one feels different.

PICK YOUR MAIN
- 18 fighters across 9 elements: fire, water, electric, nature, earth, light, shadow, psychic and aura
- Each has a basic attack, three skills and an ultimate that lights up the whole court
- Tap any skill to see what it does before you play

PLAY YOUR WAY
- Duels: best-of-five 1v1 against a player or a bot (Easy, Normal or Hard)
- 2v2 teams: partners who stick close hit harder. Searching alone? Bots fill the seats
- Free-for-all: three or four fighters, last one standing takes the round
- Roulette: a random fighter for everyone, every round
- Eight courts, from a bamboo dojo to a windswept canyon, each with its own trick

RAID BOSSES AND THE SPIRE
- 1 to 4 players against seven giant bosses, each in its own hand-painted arena
- Read the warnings, dodge the big hits, win cosmetics
- Climb the Spire: 70 floors, seven zones, elites halfway up and an Ascendant boss at the top

HANG OUT
- The Plaza: bounce pads, a ball pitch, a dash track, a fishing pond, a photo spot, emotes, gift boxes and daily quests
- Friends, parties of four, chat, and watching a friend's match live
- Your party hangs out in the leader's den: eight dens to choose from

DRESS TO IMPRESS
- Hundreds of skins in five rarities, all for in-game coins or Void Shards you can earn by playing
- Try anything on for free before you buy it with coins
- Pets that follow you everywhere: a Sproutling, a Quillpup or a Shellkin

LEVEL UP
- A rank road that pays out every month, levels 1 to 100, daily missions, titles and rivals
- Golden Hour every weekend doubles match pay

Built for phones in landscape, with touch controls made for thumbs. Play as a guest straight away, or sign up with email to keep your progress across devices and on the web at play.tussletails.com.

Chat with care: messages are filtered, and you can report, block and mute. For ages 13 and up.

No ads. No trackers. No loot boxes. An internet connection is required.

Six languages: English, Vietnamese, Spanish, Simplified Chinese, Japanese and Korean.

Questions or feedback: tussletails.com/support
```

The story mode is not named: it is off for players (`STORY_MODE_ON`).

## Store settings

| Field          | Value                                                                  |
| -------------- | ---------------------------------------------------------------------- |
| App or game    | Game                                                                   |
| Category       | Action                                                                 |
| Tags           | Pick from Google's list in Play Console (not checked: which it offers) |
| Email          | **OWNER:** shown to everyone. Suggested: `privacy@tussletails.com`     |
| Phone          | Leave empty                                                            |
| Website        | `https://tussletails.com/`                                             |
| Privacy policy | `https://tussletails.com/privacy/` (entered under App content)         |

## Pictures (in `images/`)

The alt text goes in the field beside each picture.

| File                      | Alt text                                                                                |
| ------------------------- | --------------------------------------------------------------------------------------- |
| `icon-512.png`            | (no field) The same art as the app's own icon                                           |
| `feature-1024x500.png`    | Cindrake, Tidefin and Voltkit sing on a stage in front of a cheering crowd of creatures |
| `screenshot-1-raid.jpg`   | Co-op raid: four fighters face Lumiwick, a giant paper lantern boss                     |
| `screenshot-2-duel.jpg`   | One-on-one duel in Lily Marsh: Cindrake against Glacelle, best of five                  |
| `screenshot-3-roster.jpg` | The Fighters screen and all 18 fighters of 9 elements                                   |
| `screenshot-4-teams.jpg`  | A 2v2 team battle in the Toy Box court, blue team against red team                      |
| `screenshot-5-plaza.jpg`  | The Plaza: players hang out by the fountain with chat, a map and bounce pads            |
| `screenshot-6-shop.jpg`   | The Shop's skins, with one fighter in Rare, Epic, Legendary and Mythical outfits        |
| `screenshot-7-spire.jpg`  | Floor 50 of the 70-floor Spire: two players fight the Ascendant Prismell                |

The feature graphic is the owner's App Store header art (v8, "Open-mic
night"), laid out again for 1024 × 500. The screenshots are 2208 × 1242, 16:9.

Make them again:

```
DEVICES=play-phone SCENES=raid,duel,roster,teams,plaza,shop,spire npx playwright test --config scripts/app-store/playwright.config.ts --trace off screenshots.spec
npx tsx scripts/store-art/creative-assets.ts play-feature
```

They land in `app-store-screenshots/play-phone/` and
`docs/store/creative-assets/`; copy them to `images/`. The icon is
`apps/client/public/icons/arena-512.png` with an alpha channel. **Don't add
the Roulette shot as it is:** the capture runs a development build, whose
PLAY screen has a Story tile that players don't have.

## Checked, and not checked

- Checked in the code or README on 29 Dec: every number and mode above, the
  picture sizes and formats, and that the icon and graphic are under 1 MB.
- Google's [asset rules](https://support.google.com/googleplay/android-developer/answer/9866151)
  and [metadata policy](https://support.google.com/googleplay/android-developer/answer/9898842)
  were read through search results only; that site can't be opened from here.
  The 80 and 4,000 limits come from our older doc: Play Console shows the
  real counter.
- Two pictures say "All free to play" and "Try on free". Google's rule that I
  could find bans price words in the name, icon and developer name. If a
  reviewer objects, those two stickers are quick to drop.
