# App Store Connect: version 2.0

**APPROVED by the owner, 1 Jan 2027 (PT): "Duyệt chữ có truyện".** The story opens with 2.0, every chapter on the first day ("Mở hết một lượt"). The two lines on countries, in What's New and at the end of item 1 of the notes, were approved later that day. The steps: [coin-packs-owner-steps.md](coin-packs-owner-steps.md), [coin-packs-launch-day.md](coin-packs-launch-day.md) (its step 1 is out of date: the two legal pages are live since 31 Dec and need the coin packs added). Everything not named here stays as in [app-store-listing.md](app-store-listing.md).

Read again on the commit that goes to Apple, above all: the guided first match (a new account or guest meets it before the Lobby's modes, so the reviewer's steps must name it or the demo account must be past it), the line on courts, raid arenas and the Plaza (true only once all are in 2.0), the story-mode paragraphs (the build must hold the story's content, `STORY_MODE_ON` true, and the server's `STORY_ENABLED` on before the review), the path to each screen.

## The pictures

**The ten iPhone pictures are APPROVED by the owner, 1 Jan 2027 (PT): "Duyệt 10 ảnh, nhớ chụp lại khi sửa xong nha".** The layout stays as approved; once the last change is in 2.0 the screens are taken again with one command ([app-store-screenshots.md](app-store-screenshots.md), "The final take"), and each new picture goes to the owner beside the approved one.

| #   | Picture                  | Taken again when this is in 2.0                                                                                                   |
| --- | ------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Squad up. Boss down.     | The seven new raid arenas (Crabalot's, Inkpurr's and Snoozaku's are still coming); any change to Cragmuff's Coliseum or its marks |
| 2   | The world's off-key.     | Nothing known; look at chapter 1's first pages again                                                                              |
| 3   | 1v1 me, bestie           | Skills and blocks in the right order (`claude/skills-and-blocks-order-2-0`)                                                       |
| 4   | 18 fighters. 9 elements. | Nothing known                                                                                                                     |
| 5   | Bring your duo           | Skills and blocks in the right order; each champion in the same look on both sides (already in the scene)                         |
| 6   | Everyone vs. everyone    | Skills and blocks in the right order (a bowl covers a falling chestnut); each champion in one look (already in the scene)         |
| 7   | Climb 70 floors          | The Spire's new zones, zone 5 above all (the picture is floor 50); the fight further in (already in the scene)                    |
| 8   | The Plaza is the vibe    | The corgi and the cat (#2246)                                                                                                     |
| 9   | Fits for days            | The preview's new framing (#2242, in 2.0)                                                                                         |
| 10  | Pets that tag along      | The preview's new framing (#2242, in 2.0)                                                                                         |

Every picture with champions round the device (all ten) also waits for the champions' raised arms, mended at the shoulder (`claude/raised-arm-shoulder-2-0`; the owner saw it on picture 6's Pyranda). The retake draws the champions anew from the game by itself.

**The ten iPad pictures are APPROVED too, 1 Jan 2027 (PT): "Duyệt ảnh iPad".** One change since, asked for by the coordinating session: pictures 7 and 8 get a device about 10% larger on the iPad (already in the layout), so the owner sees those two beside the approved ones with that in mind.

**What the final take waits for** (taken only on the lead session's word):

- raised arms and mended shoulders (`claude/raised-arm-shoulder-2-0`), which the drafts already draw on;
- this branch brought up to 2.0, which has Voltkit's redrawn goggles (#2267);
- the bending tails and the accessories;
- the arenas still in draft;
- the in-app purchase review picture;
- the v9 header and search card, redrawn with the last take (then look at their tails again);
- the baker Pyranda's jacket (Neon Campus), which has a small see-through gap at the shoulder on our left, in the game too.

**New champions round the device, 1 Jan 2027: their poses approved 2 Jan 2027** ("duyệt dáng 20 ảnh", all but the baker Pyranda, which was squeezed: mended). The owner asked for more variety ("nhớ chọn tướng đứng đại diện trong hình được đa dạng và dáng đướng phong phú unique"). Besides the roster, which shows everybody, a champion is in one or two pictures, never twice in one look, and no act comes back (`tests/unit/app-store-stage.test.ts`). Every champion is the game's own rig caught at one moment of its own moves (`scripts/app-store/stage/stills.ts`, drawn by `rig-cutouts.ts`), its pose first and its outfit on that pose ("figure out dáng pose trước xong mặc áo quần vô sau"). Whoever isn't hopping or leaping stands flat on its feet, with the ground dark under both soles ("m đang cho 2 tướng này bay lơ lửng hả"); who is in the air has its shadow on the ground under its body, and Glacelle, who has no feet, floats over hers. No tail hangs under its floor or seat ("phần đuôi t nói nhiều lần rồi nè vẫn còn bị"): `rig-cutouts.ts` measures each one and stops on any that does. A move's squash or stretch is taken off the still, since in a picture it reads as a flattened drawing ("hơi bị dẹp"), and the same script stops on a head more than 3% out of its shape. They play with the device's frame ("m cho bọn nó tương tác với khung điện thoại/ipad luôn càng tốt", in all ten on both devices): they sit or hop on its top edge, or lean over it with their paws on its front (`OVER_THE_TOP` in stills.ts, `hold` in shots.json), never round its side, which no arm reaches. Heads and bodies stand upright ("đừng cho dàn tướng nghiêng đầu nhiều quá"; the test allows 6 degrees). A picture has one `size` (shots.json), and how far off a figure stands does the rest ("đo tỉ lệ body từng nhân vật trong ảnh hợp lý theo perspective"): nobody but the boss is sized by hand, and a pet is three fifths of a champion, as in the game (`scripts/app-store/stage/sizes.py`). The screens show the same champions in the same outfits:

| #   | Who stands outside                                                                              |
| --- | ----------------------------------------------------------------------------------------------- |
| 1   | Cindrake, Tidefin, Mystowl, Lumoth, as players first meet them                                  |
| 2   | Pyranda, Pangrove, Terradon, Wombolder, as chapter 1 draws them                                 |
| 3   | Cindrake (Hellforge) and Glacelle (Frostglaze)                                                  |
| 5   | Voltkit, Mossloth, Halcyra (Wa no Kokoro) and Auralynx (Arirang)                                |
| 6   | Pyranda (Neon Campus), Shadopus (Wa no Kokoro), Coilemur and Sunbara (Alma Mexicana)            |
| 7   | Voltkit (Sky Pirates) and Terradon (Wa no Kokoro)                                               |
| 8   | Tidefin (Stars & Stripes), Lumoth (Alma Mexicana), Wombolder (Hua Yun), Duskveil (Wa no Kokoro) |
| 9   | The Mythicals of Astrabun, Pangrove, Mystowl and Halcyra; Astrabun's is on the screen too       |
| 10  | Mossloth (Sky Pirates), Glacelle (Alma Mexicana) and the four pets                              |

Also changed since the approval, so the owner looks at them beside the approved ones at the retake: picture 2 (the tail flame's glow is whole; on the iPad Pyranda is about 5% smaller, clear of BACK) and picture 9 on the iPhone (the front two stand further out, clear of the menu's words and of EQUIP). At the retake, look at every champion and every glow in all twenty pictures at 3x, and see that nobody covers a button or a word that matters (picture 10's pets stand clear of PUT AWAY and the menu since 1 Jan, so the iPhone's device is a little smaller there).

## Promotional text (159 / 170 bytes)

```text
2.0 is here, and it brings a story! One note in the world's song came out wrong. Find out why, with every fighter, pet and raid boss redrawn from ears to tail.
```

## Description (2,793 / 4,000 bytes)

```text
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
- 1 to 4 players against seven giant bosses, each in an arena of its own
- Read the warnings, dodge the big hits, win cosmetics
- Climb the Spire: 70 floors, seven zones, elites halfway up and an Ascendant boss at the top of each
- The first four floors are open to everyone, and every climb gets one second try
- A new weekly challenge every Monday: five floors, one silly rule

STORY MODE: THE EIGHTH NOTE
- This whole world hums one song. Then one note came out wrong
- Read comics that rustle, rumble and giggle, then fight your way down the trail
- Seven chapters and a finale, all here from day one
- Win stars, chests and prizes the Shop never sells. Opens at level 7

HANG OUT
- The Plaza: bounce pads, a ball field, a dash track, a fishing pond, a photo spot, emotes, gift boxes and daily quests
- Friends, parties of four, chat, and watching a friend's match live
- Your party hangs out in the leader's den: eight dens to choose from

DRESS TO IMPRESS
- Hundreds of skins in five rarities. Earn coins by playing, or pick up a coin pack
- Mythical skins are never for sale: they unlock with Void Shards you earn in the game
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

## What's New (1,963 / 4,000 bytes)

```text
The big one. TussleTails got a glow-up from ears to tail!

Story mode is here: The Eighth Note
- This whole world hums one song. Then one note came out wrong. Go find out why.
- Comics that rustle, rumble and giggle, with fights in between. Seven chapters and a finale, all here today.
- Win stars, chests and prizes the Shop never sells. It opens at level 7.

New look:
- All 18 fighters are redrawn, and their outfits are cut again to fit. They walk like they have somewhere to be, too.
- Seven raid bosses, seven new faces. The crab king lives in a sandcastle, a cat lives in an ink pot, and the moon fell asleep at work.
- The Sproutling, Quillpup and Shellkin are redrawn in every skin. Yes, you can still boop them.
- All eight courts and all eight Lobby dens are rebuilt, and so are the raid arenas and the Plaza.
- Skills light up the floor where they land.

The Spire, rebuilt:
- The first four floors are open to everyone, and every climb gets one second try.
- New golden blessings after each elite. Some pairs team up.
- Every tenth floor has a prize you can only earn by climbing.
- New every Monday: the weekly challenge. Five floors, one silly rule, up to 150 coins and 15 Void Shards.

Also new:
- Legendary skins make their own entrance now, and win with a bigger finish.
- Five new songs for matches, raids, the Spire and the Lobby. They take turns, so your ears get a break.
- Bought something? Put it on right from the popup.
- On touch, attacks that leap or dash go for the enemy, unless you pull straight back.

Good to know:
- You can now buy coins in the Shop (not in every country yet). You can still earn them by playing, and nothing you buy gives an edge against other players.
- Most skins, auras, entrances, victories and frames cost more coins than before. Common skins, pets and Void Shard prices stay the same, and what you own stays yours.
- Your first name change is free. After that, it costs 1,000 coins.

See you on the court!
```

## Notes for the reviewer (2,924 / 4,000 bytes)

```text
What changed in 2.0: a story mode; new artwork for the fighters, raid bosses, pets, courts and Lobby dens; a reworked Spire (co-op tower) with a weekly challenge; new music; five coin packs; and a Terms of Use panel. Chat and moderation work as in 1.2, and the app collects the same types of data.

On first sign-in a panel asks the player to accept the Terms: tap Agree. Delete account is on that panel too.

TussleTails is a real-time online battle game for iPhone and iPad, landscape only.

How to try it:
1. Open the app and confirm a birth month and year (13 or older).
2. Log in with the demo account above, or tap "Play as a guest", or Sign in with Apple.
3. In the Lobby, tap PLAY. "Vs AI" plays a full match alone against a bot. Quick Match, 2v2 and Free-for-all fill empty seats with bots.
4. Move with the left joystick; aim and cast with the skill buttons on the right.
Raids and the Spire (on the PLAY screen) can be played alone.

STORY MODE (new): tap the story's card in the Lobby or on the PLAY screen. It opens at level 7; the demo account is past that. It is a series of comics with fights against computer opponents in between, and it sells nothing. All seven chapters and the finale are in this version, and finishing one opens the next.

IN-APP PURCHASES (log in with the demo account, then Lobby > Shop)
1. Five coin packs (Consumable, com.litojace.elementarena.coins.1 to .5) of in-game coins; each product's name says how many. Shop > last tab, Coins (on a small phone in some languages the tab shows only its coin icon). Each tile shows a base amount and, from the second pack on, a permanent bonus; their sum is the product's name and what arrives. They are consumed on purchase, so there is nothing to restore: the balance stays with the account. In the sandbox an account is credited for up to 10 packs a day. At launch they are not on sale in every country; the Shop shows only what the App Store sells to the player.
2. Founder Pack (Non-Consumable, com.litojace.elementarena.founder): on sale since 1.1, same price and items, now with more coins. Shop > Today, with "Restore purchases".
Coins buy skins and other looks, pets and Lobby dens. They never expire and can't be traded, sent or cashed out. Nothing is random. A pet helps only against bots and bosses, never against people. Guests can't buy: they are asked to save their account first. If the connection drops, a purchase is kept and delivered at the next sign-in.

Accounts: guests play without personal data. Account deletion: Settings > Player card > Delete account. It removes the account and its data at once.

Safety: chat is filtered on the server, links and contact details are refused, guests and strangers get quick chat only. Messages and player pictures can be reported; players can block and mute. Reports reach the developer, who acts on them.

No ads, no loot boxes, no tracking. The game needs an internet connection.
```
