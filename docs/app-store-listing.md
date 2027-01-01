# App Store Connect: everything to fill in

**Version 1.1 live since 24 Dec 2026**; 1.0 since 21 Dec 2026:
https://apps.apple.com/app/id6834571864

The listing for the first App Store release of TussleTails (iPhone and
iPad), ready to paste, with each field's length beside it. Written 8 Dec
2026 from the code on `main` and Apple's pages as they read that day.
Store listing text stays in English (CLAUDE.md, "Six languages").

Points marked **OWNER:** need the owner's own decision or data. Nothing
here holds a password or a real person's contact details: those are
placeholders the owner fills in App Store Connect, never in this repo.

Screenshots: [app-store-screenshots.md](app-store-screenshots.md). Build,
TestFlight and Sign in with Apple setup: [ios-app.md](ios-app.md).

Character counts are checked by `node scripts/app-store/listing-lengths.mjs`,
which reads the fenced fields below.

## 1. Apple's limits (checked 8 Dec 2026)

| Field            | Limit                                     |
| ---------------- | ----------------------------------------- |
| App name         | 2 to 30 characters                        |
| Subtitle         | 30 characters                             |
| Promotional text | 170 characters (can change any time)      |
| Description      | 4,000 characters                          |
| Keywords         | 100 bytes, each keyword over 2 characters |
| What's New       | 4,000 characters                          |
| Review notes     | 4,000 characters                          |
| URLs, copyright  | no length limit stated                    |

The name, subtitle, description, keywords and screenshots change only with
a new version once the app is out; promotional text changes any time.

Sources: [Platform version information](https://developer.apple.com/help/app-store-connect/reference/app-information/platform-version-information),
[App information](https://developer.apple.com/help/app-store-connect/reference/app-information/app-information).

## 2. App information

### Name (25 / 30)

```name
TussleTails: Live Battles
```

The owner's pick (8 Dec). Bundle display name on the Home Screen stays
`TussleTails` (Info.plist).

### Subtitle (27 / 30)

```subtitle
Real-time PvP & co-op raids
```

### Category

- **Primary: Games**, subcategories **Action** and **Casual**.
- **Secondary: Entertainment** (optional; Games subcategories already cover it).

### Content rights

"Does your app contain, show, or access third-party content?" **No.** The
fighters, courts, bosses and art are the game's own; the music was made
with AI (Google Gemini and ElevenLabs), whose terms allow commercial use
(owner confirmed, 8 Dec 2026; ElevenLabs' music terms read 30 Dec 2026, see
docs/music.md). The fonts
(Anton, Barlow Condensed, Archivo, DM Sans) are under the SIL Open Font
License, which allows this; their licenses ship in
`apps/client/public/assets/fonts/`. **OWNER:** confirm no art or sound
came from a third party under another license.

### Copyright

```copyright
2026 <OWNER: your legal name or company>
```

Apple shows it as "© 2026 …". **OWNER:** the name the app is published
under (the same as the developer account).

### Made for Kids

**No.** The game asks for a birth month and year before anyone makes an
account and refuses under-13s (`apps/client/src/age-gate.ts`); the privacy
policy says it isn't for children under 13; it has chat between players and
pictures players upload. The Kids category would forbid all of that.

## 3. Version page (1.0)

### Promotional text (155 / 170)

```promo
Squad up against giant raid bosses, 1v1 your bestie in real-time duels, or battle it out in 2v2 and free-for-all. 18 cute fighters, 9 elements, zero chill.
```

### Description (2,259 / 4,000)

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
- The Plaza: bounce pads, a ball field, a dash track, a photo spot, emotes, gift boxes and daily quests
- Friends, parties of four, chat, and watching a friend's match live
- Your party hangs out in the leader's den: eight dens to choose from

DRESS TO IMPRESS
- Hundreds of skins in five rarities, all for in-game coins or Void Shards you can earn by playing
- Try anything on for free before you buy it with coins
- Pets that follow you everywhere: a Sproutling, a Quillpup or a Shellkin

LEVEL UP
- A rank road that pays out every month, levels 1 to 100, daily missions, titles and rivals
- Golden Hour every weekend doubles match pay

Built for phones in landscape, with touch controls made for thumbs, and a layout of its own on iPad. Play as a guest straight away, or sign in with Apple or email to keep your progress across devices and on the web at play.tussletails.com.

No ads. No trackers. No loot boxes.

Six languages: English, Vietnamese, Spanish, Simplified Chinese, Japanese and Korean.

Questions or feedback: tussletails.com/support
```

Every number checked against `main` on 8 Dec 2026, and again on 25 Dec: 18 `FIGHTER_IDS` and
their 9 elements (`packages/shared/src/index.ts`), best of five
(`RULES.roundsToWin` 3), seven raid bosses (`raid-roster.ts`), 70
`SPIRE_FLOORS` (`spire.ts`), eight courts, eight dens, levels 1 to 100 and
Golden Hour as the README's "What's in the game" states them. The skins
line is new in 1.2 (the owner approved it on 25 Dec 2026, PT): since 1.1 the
Founder Pack sells 6,000 coins, so it no longer says "all for coins you earn
by playing". Every other line is 1.1's. Recheck them before a later version's
text goes out (CLAUDE.md, "What goes out uses the latest
information").

### Keywords (98 / 100 bytes)

```keywords
arena,multiplayer,duel,2v2,boss,fighter,cute,animal,pets,skins,friends,party,action,spire,creature
```

Apple already indexes the name and subtitle, so their words (TussleTails,
live, battles, real-time, PvP, co-op, raids) are not repeated. "creature"
left the name on 8 Dec, so it took the place of "team" (2v2 covers it). No
spaces after commas, no other games' names (Guideline 2.3.7).

### What's New, first release (179 / 4,000)

```whatsnew
Welcome to TussleTails! Duels, 2v2, free-for-all, Roulette, seven raid bosses, the 70-floor Spire, the Plaza, pets and hundreds of skins, all in your pocket. See you on the court.
```

### URLs

| Field              | URL                                | Checked 8 Dec 2026 |
| ------------------ | ---------------------------------- | ------------------ |
| Support URL        | `https://tussletails.com/support/` | 200                |
| Marketing URL      | `https://tussletails.com/`         | 200                |
| Privacy Policy URL | `https://tussletails.com/privacy/` | 200                |

The game's own copies, `https://play.tussletails.com/support.html` and
`https://play.tussletails.com/privacy.html`, also answer 200 and say the
same; ios-app.md named those earlier. Either works; the website's are the
public face.

## 3b. Version 1.1 (texts approved 23 Dec 2026, live 24 Dec)

**The owner approved both texts** on 22 Dec 2026 (PT), and on 23 Dec the
changes for the final build: in What's New, the number of entrances and
finales (17, now over 50) and three new lines (sounds, auras, raid boss
frames); in the notes, the new sound effects, auras and avatar frames. A
change of meaning in either text goes back to the owner first. They tell
iPhone and iPad players what changed since 1.0's build (`1957671`).

**Live since 24 Dec 2026, 12:15 PM PT.** Submitted the same day at 1:25 AM PT, with the Founder Pack in the same
submission: build 584, which is main at `cfb6c90` (worked out from the build's
time: GitHub doesn't show build numbers). A fix for 1.1 starts from that
commit. The texts were checked at `6d6a51f` (build 583, `release/ios-1.1`); in
the app, 584 differs from it only in four CSS files (the match Reveal's cards
and the Vietnamese loading line), which no line here names. If another build
takes its place, check this section again. The rest of the version page (promotional text, description,
keywords, URLs) stays as in section 3.

### What's New, 1.1

```whatsnew
The Plaza got a glow-up! The meadow, the trees, the square and the dock all have a fresh coat of paint. Come take a photo.

Also new:
- New music: a fresh Lobby song, and a second song for PvP matches. They take turns, so your next match sounds different.
- New sounds all over: every champion's skills, hits, raid bosses, even a button tap. Turn it up!
- New entrances and victory finales: over 50 of them are now little scenes of their own.
- Fresh auras: 27 of them are redrawn. Yes, one is a giant doughnut.
- Raid boss frames grow with you: every star adds something new.
- Snow Cabin for everyone: reach level 15 and the den is yours, free.
- Clearer raid buttons: in Prismell's raid, Turn mirror and Look away have new icons. Only Turn mirror turns a mirror now, so attack all you want.
- Easier raids to read: boss callouts stand out on every court, and High Tide's water shows as soon as it can hurt you.
- Lumiwick's braziers are freshly forged, with coals that really glow.
- Enjoy the KO: after a knockout, you get a second to see it before the next screen comes in.
- Smoother hits: when you take a hit in a match, your fighter slides back instead of jumping.
- Steadier fights: hits and skills give the camera one smooth push instead of a shake, and your fighter twitches far less while taunted.
- Easy to spot: everything you can use in the Plaza, from fishing to the Photo Spot, now has a bright blue button.
- Bigger fighters: on larger iPhones, the Fighters screen gives your main a lot more room.
- A new look for the Spire's icon, and bigger icons on the PLAY screen.
- On Low graphics, the Plaza moves more smoothly and menus have less work to do.

See you on the court!
```

Where each line comes from, checked in the code (the changed and new lines, and
Turn mirror's, at `6d6a51f`; the others at `ca940c4`, and the files named for
them are the same at `6d6a51f`):

| Line                  | Change                                                                                                                                                                                                                                  |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Plaza repaint         | #1525: `plaza/plaza-painted.ts` loads the painted pictures                                                                                                                                                                              |
| New music             | #1571: `music/pvp-song.ts`, the two PvP songs take turns, one a match                                                                                                                                                                   |
| New sounds            | #1595: `skill-audio/`, `game-audio/`                                                                                                                                                                                                    |
| Entrances and finales | #1566 and #1583, then #1611, #1626 and #1632: `skins/signature/index.ts`, 25 entrances and 26 victories                                                                                                                                 |
| Fresh auras           | #1642 (the Shop's 13) and #1646 (14 earned): `skins/auras/index.ts`; the doughnut is Sprinkle                                                                                                                                           |
| Raid boss frames      | #1619: `scripts/boss-frames/`, levels 0 to 5 ([portrait-frames.md](portrait-frames.md))                                                                                                                                                 |
| Snow Cabin            | #1580, in #1597: `lobby-dens.ts`, `cabin` opens at level 15                                                                                                                                                                             |
| Raid buttons          | #1597: `prismatail-controls.ts`; the server's `raid-prismatail.ts` turns a mirror only for Turn mirror; #1614: the button no longer attacks                                                                                             |
| Easier raids          | #1597: the raid callout's contrast; #1586: High Tide's water is in when it starts to hurt                                                                                                                                               |
| Braziers              | #1597: `sky-terrace/`                                                                                                                                                                                                                   |
| Enjoy the KO          | #1558: `battle/knockout-pause.ts`, 1.1 s, in PvP matches                                                                                                                                                                                |
| Smoother hits         | #1534: `battle/knockback-shove.ts`, eased over 100 ms; plain knockback on your own fighter in matches (pulls, combos and raids are drawn as before)                                                                                     |
| Steadier fights       | #1542: `battle/camera-push.ts`, for hits, skills, ultimates and boss slams (none with Reduce motion on, as before); #1543: `predict-fighter.ts` `carryTaunt`, 125 corrections down to 34 in its replays, so "far less", not "no longer" |
| Blue buttons          | #1509: `--pz-act` in `themes/poster/plaza-album.css`                                                                                                                                                                                    |
| Bigger fighter        | #1524: `themes/poster/roster-stage.css`, phones only; 932 × 430 (Pro Max) goes from 192 to 276 px wide, while 667 × 375 and 852 × 393 with the island barely change                                                                     |
| Spire and PLAY        | #1510: `menu-icons.ts`, `themes/poster/play-modes.css`                                                                                                                                                                                  |
| Low graphics          | Plaza: `plaza/plaza-low-pace.ts` (the 30 frames a second cap is gone); menus: #1521 `ui/hub-panel.ts`, #1535 the portraits                                                                                                              |

Left out on purpose: what only Android or Chrome gets (#1512, #1523, the
still-fighter pictures of #1527, off on iPhone and iPad), the pacing for
screens near 90 Hz (#1518: no iPhone has one), measurements, and work that
is switched off in the app.

### Notes for the reviewer, 1.1

Paste above the notes in section 6, which still hold.

```notes
What changed in version 1.1: new artwork in the Plaza, smoother drawing when a fighter is knocked back or taunted, a gentler camera when hits and skills land, clearer buttons in the Plaza, a larger fighter on the Fighters screen on larger iPhones, new icons, and lighter work at the Low graphics setting. It also has new music in the Lobby and in matches, new sound effects, new entrance and victory animations, redrawn auras and avatar frames, clearer buttons in one raid, and a short pause after a knockout. Accounts, chat and moderation work as in version 1.0, and the app collects the same types of data.

To see the Plaza: in the Lobby, tap PLAZA at the top.

In-app purchase, submitted with this version: the Founder Pack (Non-Consumable, com.litojace.elementarena.founder).
- Where: log in with the demo account, then in the Lobby tap Shop > Today. The Founder Pack card is at the top, with "Buy" and the App Store's price.
- It needs a saved account (email and password, or Sign in with Apple). A guest sees a note to save the account first, so a purchase is never lost.
- What it gives, once per account: 6,000 in-game coins, the Founder frame, the Founder aura and the "Founder" title. They arrive right after the purchase.
- Restore purchases: the button beside "Buy". It asks the App Store what this Apple Account owns and brings the pack back to the game account that bought it. It never adds the coins twice. Once the pack is owned, the card says "Yours!" instead of both buttons.
- If the App Store returns no price, the card is hidden and only "Restore purchases" shows, at the bottom of the Today tab.

The app also contains a small amount of unfinished code for a future story mode. It is switched off and players cannot reach it.
```

The line about no price describes a build with #1550 in it: drop it if 1.1 is
built without that change.
The story mode sentence is true of a build with or without #1551, which leaves
the mode's pictures, sounds and words out of the app; "a small amount" needs
#1551 in it.
**OWNER:** the demo account's login goes only in App Store Connect (section
6), never here.

## 3c. Version 1.2 (texts approved 25 Dec 2026)

**The owner approved both texts** on 25 Dec 2026 (PT), as they stand at
`4f3ade1`: What's New and the notes for the reviewer. They replace the ones
approved on 24 Dec, from before Orb Ball. Later the same day the owner approved
two more sentences: how the reviewer reaches Orb Ball (the Plaza opens at
level 4, `feature-unlocks.ts`), and the description's skins line. Last, the two
sentences on Orb Ball's bots: they always play and people join in, which is
right with the build's four bots (#1761).

On 26 Dec the owner approved five changes for the newer build: the 30 coins for
the day's first goal (#1780), the iPad line now covers fights (#1777), Practice's
camera and court (#1776), three ultimates' warnings (#1796), and the reviewer's
note on the controls and Practice.

**Paste for 1.2:** What's New and the notes from this section, and the
[description](#description-2259--4000) from section 3, which is whole and up to date.
A change of meaning in any of them goes back to the owner first.

They say what iPhone and iPad players get since 1.1's build (`cfb6c90`),
checked against `main` at `cbaf9b8` and again at 1.2's commit, `2e6ad54`
(build 589; build 587, `3b6a3e2`, is not to be submitted). **If another build
goes out, read both against it** before you paste them.

### What's New, 1.2

```whatsnew
Bring a friend! Winning together finally pays.

New:
- Orb Ball leveled up: the ball goes where you see it go, and Dash turns into Kick when it's at your feet. Bots in soccer uniforms keep the match going, so jump in anytime. Your first goal of the day now pays 30 coins.
- Better together: win a raid or clear a Spire floor with a friend, and your first win together each day pays 60 coins. Keep going for titles, the Besties frame and the High Five victory finale. Only friends can earn those.
- Bigger finishes: nine Legendary sets now win with a scene of their own. Yes, one is a whole sky ship. Void Knight and Goldmend get new entrances too. Wearing your own pick? Yours gets the stage to itself.
- Main character moment: tap your fighter in the Lobby, and the menu steps aside when a big entrance or victory needs the room.
- Playing on Low graphics or with Reduce motion? The Lobby now shows a picture of your entrance or victory instead of nothing.
- The Ember Festival aura has a new look: its paper dragon is asleep, curled around your feet. Shh.
- Comfier on iPad: in fights and in the Plaza, the stick and buttons now fit your iPad's size.
- Practice feels like a real match now: same camera, calmer court.

Fixed:
- After a match, entrances, victories and auras could look very wrong in the Lobby, the Wardrobe and on a fighter's page. That giant pink block? Gone.
- Full Moon, Radiant Flare and Overgrowth now warn exactly where they land, even next to a wall.
- A friend's big entrance no longer hides the fighters next to them.
- On the Fighters screen, fancy skins no longer call themselves Common.
- Fewer false "Connection lost" messages when you open the game.

See you on the court!
```

Where each line comes from:

| Line                | Change                                                                                                                                                                                                  |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Orb Ball            | #1733, #1761: `packages/shared/src/plaza-pitch.ts`, four bots (`packages/shared/src/plaza-cast.ts`), `plaza.kick`; 1.1 already gets part of the steadier ball from the server, not Kick or the uniforms |
| Better together     | #1623: `packages/shared/src/party-wins.ts`, `PARTY_WIN.coins` 60, once a Pacific day; both must take part                                                                                               |
| Bigger finishes     | #1694, #1698: `skins/legend-victories/index.ts` (nine sets), `skins/mythic-moments/`; neither folder is in 1.1                                                                                          |
| Your own pick       | #1712: `skins/own-scene.ts`; a skin's own scene plays whole when nothing is worn in that slot                                                                                                           |
| The menu makes way  | #1660: `lobby/stage-aside.ts`, only for a scene that reaches the menu or INVITE; since #1694 for a skin's own scene too                                                                                 |
| Low, Reduce motion  | #1664: `lobby/still-stage.ts`                                                                                                                                                                           |
| Ember Festival aura | #1727: `skins/auras/season-ember.ts`; a season reward, so only its owners see it on themselves                                                                                                          |
| Plaza on iPad       | #1659: `plaza/plaza-screen-size.ts`; smaller controls on every iPad but the 13-inch                                                                                                                     |
| Wrong after a match | #1697: `graphics-list/webgl-layer.ts`; 1.1 has the fault, the pink block was Twin Spark's victory                                                                                                       |
| A friend's entrance | #1664: `stage-scene/scene-canvas.ts`, the scene lies under everyone in the row                                                                                                                          |
| Not Common          | #1722: `cosmetic-tier.ts`, the window that opens from Fighters › Skins                                                                                                                                  |
| Connection lost     | #1678: `app/account-wiring.ts`, one cause of it at a start, so "fewer", not "no more"                                                                                                                   |

Left out on purpose:

- **Story mode** (off).
- **Android or Chrome only:** #1621, #1740 and the kept small pictures of #1714.
- **Already with 1.1 through the server:** #1734 (late packets), #1687 (the
  Founder Pack's thank-you).
- **Unseen, and not measured on a phone:** less drawing in the Plaza while you
  stand still (#1714, #1731) and behind the results (#1726).
- **Small:** the share picture's YOU tag (#1671) and a tapped victory that now
  plays to its end (#1660), both in the text approved before; boss blows that
  also played Tidefin's or Duskveil's ultimate, only with that champion in the
  raid (#1724); a pinch in the Plaza that starts on somebody (#1711); the
  Galaxy entrance's tail (#1713); marks in the Shop (#1661, #1668).

### Notes for the reviewer, 1.2 (3,546 / 4,000)

The whole field, ready to paste: what is new in 1.2, then section 6's notes
word for word, from "TussleTails is a real-time online battle game". They hold
no login: the demo account's goes in its own fields in App Store Connect.

```notes
What changed in version 1.2: a more responsive ball game in the Plaza, small rewards for winning with a friend, new entrance and victory animations for some skins, a Lobby menu that makes room when a fighter's entrance or victory animation plays, still pictures of entrances and victories at the Low graphics setting and with Reduce motion, controls sized for each iPad in fights and in the Plaza, a practice mode that uses a match's camera, and bug fixes. Accounts, chat, moderation and the in-app purchase work as in version 1.1, and the app collects the same types of data.

To try the ball game (Orb Ball): log in with the demo account (the Plaza opens at level 4), then in the Lobby tap PLAZA at the top and walk onto the field. Bots are always playing, so one person can join in. Beside the ball, the Dash button becomes Kick.

To see the rewards for winning with a friend: log in with the demo account, then in the Lobby tap Missions. The first raid or Spire floor won with someone on your friends list pays 60 in-game coins, once a day. Earning it takes two saved accounts that are friends. Raids and the Spire can still be played alone.

The app also contains unfinished code for a future story mode, with the names, short descriptions and artwork of the rewards planned for it. The mode's painted scenes, recorded sounds and dialogue are not in the app. The mode is switched off in this version: players cannot open it or earn its rewards, and turning it on would take a new version of the app.

TussleTails is a real-time online battle game for iPhone and iPad, played in landscape only.

How to try it quickly:
1. Open the app and confirm a birth month and year (13 or older).
2. Tap "Play as a guest", or Log in with the demo account above, or Sign in with Apple.
3. In the Lobby, tap PLAY. "Vs AI" (Easy, Normal or Hard) plays a full match alone against a bot, with no other players needed. Quick Match, 2v2 and Free-for-all fill empty seats with bots if nobody else is searching.
4. Move with the left joystick; aim and cast with the skill buttons on the right.

Also in the app: Raids and the Spire (co-op against bosses, playable alone), the Plaza (a shared hangout), the Shop (skins and pets for in-game coins and Void Shards), Friends and chat.

Accounts: guests play without any personal data. An account (email and password, or Sign in with Apple) keeps progress across devices and the web version. Account deletion is in Settings > Player card > Delete account and removes the account and its data at once.

Safety: chat text is filtered on the server, links and contact details are refused, guests and strangers get quick chat only. Every message and player picture can be reported, and players can block and mute. Reports reach the developer, who acts on them.

In-app purchase: one Non-Consumable, the Founder Pack (product ID com.litojace.elementarena.founder), once per account. It gives 6,000 in-game coins plus three cosmetics only the pack gives: the Founder frame, the Founder aura and the "Founder" title. To find it, log in with the demo account above, then in the Lobby tap Shop > Today: the Founder card is at the top, with "Buy" and "Restore purchases". Guests can't buy: the card asks them to save their account first, so a purchase is never lost. Everything else in the Shop is paid for with in-game coins and Void Shards earned by playing; nothing else is sold for real money.

There are no ads, no loot boxes and no tracking.

The game needs an internet connection: it talks to our game server for matches.
```

How the story mode paragraph was checked, on `main` at `cbaf9b8`: the web
part of the app was built as Xcode Cloud builds it (`vite build --mode ios`)
and its files read.

- **Left out** by `build-tools/story-cut.ts`: every story picture, recorded
  sound and line of dialogue; none is in the build.
- **Still in:** about 76 KB of the mode's code, of 11.9 MB of scripts (35 KB
  on 22 Dec; chapter 1's comic and the drawn star chests came since), its
  styles, and the names, short descriptions and artwork of its rewards: 20 of them, seven frames (#1670),
  seven titles, the Trail's End entrance and five sticker packs (names only:
  their pictures are left out). So 1.1's "a small amount of unfinished code"
  no longer says enough.
- **Closed:** every way in asks `STORY_MODE_ON`, which is fixed when the app
  is built. A reward's name shows only to a player who owns it, and only
  story stages give them.

`STORY_MODE_ON` is off on 1.2's commit, `2e6ad54`, and nothing in it since `3b6a3e2` touches the mode.
If another commit goes out, check it there.

## 4. Age rating

Apple's questionnaire (the version with 4+, 9+, 13+, 16+ and 18+), answered
from what the game has:

| Question                                    | Answer       | Why                                                                                                                                                                                                        |
| ------------------------------------------- | ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Parental Controls                           | No           | None in the app                                                                                                                                                                                            |
| Age Assurance                               | No           | Apple defines it as confirming age (its Declared Age Range API, age estimation, an ID check). The game's gate is a self-declared birth month and year (`age-gate.ts`), so No. It doesn't change the rating |
| Unrestricted Web Access                     | No           | No browser in the app; email links open Safari                                                                                                                                                             |
| User-Generated Content                      | Yes          | Player names, player pictures, chat                                                                                                                                                                        |
| Messaging and Chat                          | Yes          | Party, room, Plaza nearby chat, and friends' messages                                                                                                                                                      |
| Advertising                                 | No           | No ads                                                                                                                                                                                                     |
| Shared Location                             | No           |                                                                                                                                                                                                            |
| Social Media                                | No           | No feed or public posts                                                                                                                                                                                    |
| Cartoon or Fantasy Violence                 | **Frequent** | Every match is cartoon creatures fighting (no blood, knockouts only): 13+                                                                                                                                  |
| Realistic Violence                          | None         |                                                                                                                                                                                                            |
| Guns or Other Weapons                       | None         | Fantasy skills; a few skins hold toy-like props. **OWNER:** Infrequent if you count them (9+, no change)                                                                                                   |
| Profanity or Crude Humor                    | None         | Game text has none; chat is filtered                                                                                                                                                                       |
| Horror/Fear Themes                          | None         | Cute bosses, no horror                                                                                                                                                                                     |
| Mature or Suggestive Themes                 | None         |                                                                                                                                                                                                            |
| Sexual Content or Nudity                    | None         |                                                                                                                                                                                                            |
| Alcohol, Tobacco, or Drug Use or References | None         |                                                                                                                                                                                                            |
| Medical or Treatment Information            | None         | The "medic" skins are costumes                                                                                                                                                                             |
| Health or Wellness Topics                   | No           |                                                                                                                                                                                                            |
| Simulated Gambling                          | None         | No casino games                                                                                                                                                                                            |
| Gambling (real money)                       | No           |                                                                                                                                                                                                            |
| Contests                                    | **Frequent** | The ranked ladder is always open, and the Weekend Cup runs every week (in-game prizes only): 13+. See the note below                                                                                       |
| Loot Boxes                                  | No           | No paid random items; Shop items are shown and chosen                                                                                                                                                      |
| Dating and Relationships                    | No           |                                                                                                                                                                                                            |

Apple lists Cartoon or Fantasy Violence at Infrequent 9+ and Frequent 13+
([age ratings](https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions));
Messaging and Chat and User-Generated Content start at 4+. Guideline 1.2
asks a game with user content for filtering, reporting with timely
answers, blocking and published contact details: the game has all four
(server filter, report on messages and pictures, block and mute,
`privacy@tussletails.com` on the support page).

**Contests: Frequent**, as declared in App Store Connect (the owner's
picture and choice, 22 Dec 2026; this doc said None before). The same Apple
page defines contests as "Events that allow users to compete with one another
for rankings, rewards, or the achievement of personal goals", with
"skill-based competitions" as an example, but doesn't say where Infrequent
ends and Frequent begins. Frequent contests are 13+, which the game already
is. On 21 Dec (PT) the owner's App Store Connect said apps with contests can't
be sold in Morocco (seen by another session, not checked at Apple).

**Result: 13+.** **OWNER:** confirm the answers in App Store Connect; it
shows the rating it computes, and you can choose a higher one there.

## 4b. App Compliance (General → App Compliance)

Apple moved regulatory declarations to this page on 16 Nov 2026.

- **EU Digital Services Act (trader status):** being verified by Apple, see
  App Store Connect (Business) for today's state. The owner's first answer
  (8 Dec), made when the game sold nothing, was "This is not a trader
  account." A trader shows an address, phone and email on the EU store, and
  selling an In-App Purchase may make the account a trader under the DSA.
  On 25 Dec 2026 (PT) the owner took the Founder Pack off sale in the 27
  EU countries; the pack's Availability reads "148 of 175 countries or
  regions selected". The app itself stays in the EU stores. Which
  status is right is a legal call, not checked here. **OWNER:** settle it
  before anything is sold in the EU again.
- **China mainland** (ICP, game license, AI-generated content, Security
  Assessment): not needed, because China mainland is left out of
  availability (section 9). Games there need a Chinese game license.

## 5. App Privacy (the "nutrition label")

From the code and the privacy policy (`apps/client/public/privacy.html`).
No ads, no outside analytics or crash SDK (the client's dependencies are
Capacitor, Supabase, Phaser, Socket.IO and a QR code library), no tracking.

**Do you or your third-party partners collect data from this app? Yes.**

| Data type (Apple's name)            | What it is in TussleTails                                                                                      | Linked to the user | Purpose           |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------- | ------------------ | ----------------- |
| Contact Info → Email Address        | Accounts by email, and the address (or Hide My Email relay) Sign in with Apple shares                          | Yes                | App Functionality |
| Contact Info → Name                 | The name Sign in with Apple may share (privacy policy, "Your account")                                         | Yes                | App Functionality |
| User Content → Photos or Videos     | A player's own avatar picture (256 px, shown to everyone, reportable; `avatar-photo.ts`, docs/hidden-picks.md) | Yes                | App Functionality |
| User Content → Gameplay Content     | Match results, rating, raid and Spire results, progress, coins and items                                       | Yes                | App Functionality |
| User Content → Other User Content   | Player name, messages between friends (last 200 a pair), reports a player sends                                | Yes                | App Functionality |
| User Content → Customer Support     | Reports and their message, screen, device type and screen size                                                 | Yes                | App Functionality |
| Identifiers → User ID               | The account ID (and the friend code made from it)                                                              | Yes                | App Functionality |
| Diagnostics → Performance Data      | Frame rates (`arena-perf`, without the account) and battle load times (`arena-load`, with it)                  | Yes                | App Functionality |
| Diagnostics → Other Diagnostic Data | Connection drop logs with the account ID; the phone model and iOS version in match reports (`native.ts`)       | Yes                | App Functionality |
| Purchases → Purchase History        | The Founder Pack purchase: store, transaction ID, product, date, coins, refund (`arena_iap_purchases`)         | Yes                | App Functionality |

Not collected: Health, Financial Info, Location, Sensitive Info, Contacts,
Browsing or Search History, Usage Data for
analytics, Crash Data, Device ID (no IDFA, no IDFV), audio, phone number,
physical address.

**Used for tracking? No** for every type. The app never asks for App
Tracking Transparency (no `NSUserTrackingUsageDescription`, no ad SDK).

- The privacy policy names the avatar pictures players upload and the
  phone model and iOS version in match reports since 8 Dec 2026 (the
  owner approved the wording).
- **OWNER:** Apple counts data "collected" when it is kept longer than
  needed to answer a request. The game server uses IP addresses only for a
  moment, but the hosting providers keep request logs with them. Apple's
  guidance leaves standard server logs out unless you use them for other
  purposes; answer "not collected" for location unless you use those logs.
- Chat in a party, a room or nearby in the Plaza isn't stored (only in
  memory while the chat is open), so it isn't listed; a reported message is
  kept with its report (Customer Support above).

## 6. App Review information

| Field            | Value                                                |
| ---------------- | ---------------------------------------------------- |
| First name       | **OWNER:** yours                                     |
| Last name        | **OWNER:** yours                                     |
| Phone            | **OWNER:** yours (Apple calls only about the review) |
| Email            | **OWNER:** yours (or `privacy@tussletails.com`)      |
| Sign-in required | Yes, with a demo account (below)                     |
| User name        | **OWNER:** the demo account's email                  |
| Password         | **OWNER:** the demo account's password               |

**Demo account: give one.** Guests play every mode, but friends, typed
chat, the player picture, keeping progress and the Founder Pack need an
account, and the reviewer must be able to reach every feature without
making one (Guideline 2.1). **OWNER:** make a normal email account for
Apple (not your own), signed in, not a guest; play it to **level 5 or
higher**, where the Shop opens (`feature-unlocks.ts`), so the reviewer can
reach the Founder card; add a friend so the Friends tab and messages show
something; and type its email and password only in App Store Connect.
Never put them in this repo. It must **not own the Founder Pack** yet, so
the reviewer sees Buy.

### Notes for the reviewer (2,040 / 4,000)

**The owner approved these notes on 21 Dec 2026** (PT); in 1.1 they go below
the notes of section 3b, and 1.2's block (section 3c) ends with them: change
both together. A change of meaning goes back to the owner first.
Keep `FOUNDER_PACK_ENABLED` on ([founder-pack.md](founder-pack.md)) while
Apple reviews a version, or the reviewer finds no card.

```notes
TussleTails is a real-time online battle game for iPhone and iPad, played in landscape only.

How to try it quickly:
1. Open the app and confirm a birth month and year (13 or older).
2. Tap "Play as a guest", or Log in with the demo account above, or Sign in with Apple.
3. In the Lobby, tap PLAY. "Vs AI" (Easy, Normal or Hard) plays a full match alone against a bot, with no other players needed. Quick Match, 2v2 and Free-for-all fill empty seats with bots if nobody else is searching.
4. Move with the left joystick; aim and cast with the skill buttons on the right.

Also in the app: Raids and the Spire (co-op against bosses, playable alone), the Plaza (a shared hangout), the Shop (skins and pets for in-game coins and Void Shards), Friends and chat.

Accounts: guests play without any personal data. An account (email and password, or Sign in with Apple) keeps progress across devices and the web version. Account deletion is in Settings > Player card > Delete account and removes the account and its data at once.

Safety: chat text is filtered on the server, links and contact details are refused, guests and strangers get quick chat only. Every message and player picture can be reported, and players can block and mute. Reports reach the developer, who acts on them.

In-app purchase: one Non-Consumable, the Founder Pack (product ID com.litojace.elementarena.founder), once per account. It gives 6,000 in-game coins plus three cosmetics only the pack gives: the Founder frame, the Founder aura and the "Founder" title. To find it, log in with the demo account above, then in the Lobby tap Shop > Today: the Founder card is at the top, with "Buy" and "Restore purchases". Guests can't buy: the card asks them to save their account first, so a purchase is never lost. Everything else in the Shop is paid for with in-game coins and Void Shards earned by playing; nothing else is sold for real money.

There are no ads, no loot boxes and no tracking.

The game needs an internet connection: it talks to our game server for matches.
```

**OWNER:** check the path to account deletion reads as in the build you
submit (Settings, Player card, Delete account), and that guest play is on
in production (Supabase anonymous sign-ins: when it is off the game says
"Guest play isn't on yet"). The game server on Render must
be awake and healthy while Apple reviews (ios-app.md).

### Attachment

Optional. A short screen recording of a match helps if a reviewer asks;
`scripts/site-clips/` can make one.

## 7. Export compliance

`ITSAppUsesNonExemptEncryption` is `false` in
`apps/client/ios/App/App/Info.plist`: the app uses only the encryption
built into iOS (HTTPS and secure WebSockets to our servers). App Store
Connect then asks no export questions for each build. If it asks anyway:
"Does your app use encryption?" **Yes**, "exempt: only standard encryption
from Apple's operating system" (no documentation needed). Uploading to the
French store needs nothing more for this case.

## 8. Advertising identifier and tracking

No IDFA: no ad or analytics SDK, no `AppTrackingTransparency` prompt, no
`NSUserTrackingUsageDescription`. On the version page, "Does this app use
the Advertising Identifier (IDFA)?" **No.**

## 9. In-app purchases and pricing

- **Price: Free** (tier 0), every territory except **China mainland**
  (games there need a Chinese game license).
- **One In-App Purchase: the Founder Pack** (owner, 15 Dec 2026;
  [founder-pack.md](founder-pack.md)). Non-Consumable, product ID
  `com.litojace.elementarena.founder`, $9.99, once per account: 12,000
  coins from version 2.0 on (6,000 before), the Founder frame, the Founder
  aura and the "Founder" title
  (`packages/shared/src/founder-pack.ts`). Sold in the app
  (Lobby › Shop › Today; the website sells none), with Restore purchases on the same card; guests
  must save their account first. Not sold in the 27 EU countries since
  25 Dec 2026 (section 4b). Coins and Void Shards are otherwise
  earned in the game, and nothing else is sold.
- **On sale with 1.1**: the server switch `FOUNDER_PACK_ENABLED` is on in
  production since 24 Dec 2026, 1:31 AM PT.
- **OWNER:** the Paid Apps Agreement (Active, as the owner reported on 21 Dec
  2026), tax and banking forms, the product in
  App Store Connect, its review screenshot and the new app version it goes
  with: founder-pack.md, "What the owner must do" (Guideline 3.1.1).

## 10. Sign in with Apple (Guideline 4.8)

The app offers **email and password, guest play, and Sign in with Apple**
(native sheet, `AppleSignIn.swift`, `accounts.ts`). It has no Google (the Android app does),
Facebook or other third-party sign-in, so 4.8 is met: Sign in with Apple
is there, as the guideline asks of an app with third-party login, and it
needs nothing else. If a third-party login (Google, Discord) is ever added,
Sign in with Apple must stay. Account deletion in the app revokes the Apple
token first (ios-app.md, "Account deletion and Apple"), as Apple asks
(Guideline 5.1.1(v)).

## 11. Checklist before Submit

- [ ] Build uploaded from Xcode and processed in TestFlight (ios-app.md).
- [ ] Screenshots: the iPhone medium set (2622 × 1206, required) and the iPad 13" set (2752 × 2064, required), from the script ([app-store-screenshots.md](app-store-screenshots.md)). The iPhone large set is optional.
- [ ] Name, subtitle, promotional text, description, keywords, What's New, URLs (above).
- [ ] Category, copyright, content rights, age rating, Made for Kids: No.
- [ ] App Privacy answered as in section 5, Purchase History included (the privacy policy names pictures and phone model since 8 Dec).
- [ ] App Review contact, demo account and notes (**OWNER** for contact and account).
- [ ] Price Free, every territory but China mainland; the Founder Pack In-App Purchase added to this version, `FOUNDER_PACK_ENABLED` on; App Compliance: the trader status as Apple shows it, and nothing sold in the 27 EU countries until it is settled (section 4b): a new In-App Purchase leaves them out too.
- [ ] Game server awake; then Add for Review and Submit.
