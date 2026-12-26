/**
 * The Plaza (plaza/*: plaza-scene.ts, plaza-screen.ts, plaza-fishing.ts,
 * plaza-album.ts, plaza-gifts.ts, plaza-map.ts): its HUD, Plaza today, the
 * map, the photo spot and album, fishing and the Fish book, the cards you
 * get by tapping someone, and the words painted on its signs and LED wall
 * (canvas text, translated once when the sign is painted).
 * Keys start with "plaza.". docs/localization.md: the voice of each
 * language. Volt Boba (the boba truck) and Elemental Plaza stay as they are.
 *
 * Data from packages/shared is translated here by id, and shown through
 * `translated()` (its English stays the data's own):
 * - `plaza.quest.<id>`: Plaza today's quests (PLAZA_QUESTS);
 * - `plaza.spot.<id>`: the spots' labels (PLAZA_SPOTS);
 * - `plaza.place.<id>.name`, `.blurb` and `.pin`: the map's places
 *   (PLAZA_PLACES);
 * - `plaza.fish.name.<id>`, `plaza.fish.rarity.<rarity>` and
 *   `plaza.fish.title`: the pond's fish (PLAZA_FISH, PLAZA_FISH_RARITY,
 *   PLAZA_FISH_TITLE);
 * - `plaza.pair.<id>`: the pair emotes (PLAZA_PAIR_EMOTES);
 * - `plaza.led.heading.<span>` and `plaza.led.mode.<mode>`: the LED wall's
 *   play of the day (play-of-day.ts).
 * tests/unit/i18n-plaza.test.ts holds each English line to its data.
 */
export const plaza = {
  // Plaza today (PLAZA_QUESTS).
  "plaza.quest.goal": "Score a goal on the pitch",
  "plaza.quest.lap": "Run 3 laps in a row in 30 s",
  "plaza.quest.cheers": "15 cheers on the runway",
  "plaza.quest.orbs": "Catch 10 falling orbs",
  "plaza.quest.photo": "Use the Photo Spot",
  "plaza.quest.fish": "Catch 10 fish",

  // The spots' labels (PLAZA_SPOTS): the interact button near one.
  "plaza.spot.photo": "Take photo",
  "plaza.spot.cafe": "Volt Boba",
  "plaza.spot.board": "Plaza map",
  "plaza.spot.leader": "Leaderboard",
  "plaza.spot.fish": "Fish",
  /** The truck's button: a drink costs nothing. */
  "plaza.interact.cafe": "Volt Boba · free",

  // The map's places (PLAZA_PLACES): a name, one short line, a pin's name.
  "plaza.place.fountain.name": "Fountain",
  "plaza.place.fountain.blurb": "Toss gift boxes, catch orbs",
  "plaza.place.runway.name": "Runway",
  "plaza.place.runway.blurb": "Show off your skin, collect cheers",
  "plaza.place.photo.name": "Photo Spot",
  "plaza.place.photo.blurb": "Take a photo for your album",
  "plaza.place.cafe.name": "Volt Boba",
  "plaza.place.cafe.blurb": "A free drink: 30 s of speed",
  "plaza.place.pitch.name": "Orb Ball pitch",
  "plaza.place.pitch.blurb": "Kick the ball into a goal",
  "plaza.place.track.name": "Dash Track",
  "plaza.place.track.blurb": "Run laps, jump the hurdles",
  "plaza.place.leader.name": "TOP DASH board",
  "plaza.place.leader.blurb": "This week's fastest laps",
  "plaza.place.leader.pin": "TOP DASH",
  "plaza.place.pond.name": "Fishing pond",
  "plaza.place.pond.blurb": "Cast a line, fill the Fish book",

  // The pond's fish (PLAZA_FISH), their tiers and the book's title.
  "plaza.fish.name.ember-minnow": "Ember Minnow",
  "plaza.fish.name.tide-guppy": "Tide Guppy",
  "plaza.fish.name.pebble-carp": "Pebble Carp",
  "plaza.fish.name.reed-perch": "Reed Perch",
  "plaza.fish.name.volt-shiner": "Volt Shiner",
  "plaza.fish.name.dawn-dace": "Dawn Dace",
  "plaza.fish.name.dusk-loach": "Dusk Loach",
  "plaza.fish.name.dream-darter": "Dream Darter",
  "plaza.fish.name.zap-eel": "Zap Eel",
  "plaza.fish.name.sunscale-koi": "Sunscale Koi",
  "plaza.fish.name.gloom-catfish": "Gloom Catfish",
  "plaza.fish.name.bubble-puffer": "Bubble Puffer",
  "plaza.fish.name.rust-trout": "Rust Trout",
  "plaza.fish.name.thorn-puffer": "Thorn Puffer",
  "plaza.fish.name.glow-tetra": "Glow Tetra",
  "plaza.fish.name.mindfin-betta": "Mindfin Betta",
  "plaza.fish.name.aura-angelfish": "Aura Angelfish",
  "plaza.fish.name.moon-lanternfish": "Moon Lanternfish",
  "plaza.fish.name.tidal-ray": "Tidal Ray",
  "plaza.fish.name.storm-ray": "Storm Ray",
  "plaza.fish.name.starlight-sturgeon": "Starlight Sturgeon",
  "plaza.fish.name.solar-marlin": "Solar Marlin",
  "plaza.fish.rarity.common": "Common",
  "plaza.fish.rarity.uncommon": "Uncommon",
  "plaza.fish.rarity.rare": "Rare",
  "plaza.fish.rarity.legendary": "Legendary",
  "plaza.fish.title": "Master Angler",

  // Pair emotes (PLAZA_PAIR_EMOTES): the card's buttons, the ask, the toast.
  "plaza.pair.highfive": "High five",
  "plaza.pair.hug": "Hug",
  "plaza.pair.dance": "Dance together",
  "plaza.pair.wants.highfive": "{name} wants a high five!",
  "plaza.pair.wants.hug": "{name} wants a hug!",
  "plaza.pair.wants.dance": "{name} wants to dance with you!",
  "plaza.pair.asked.highfive": "Asked {name} for a high five…",
  "plaza.pair.asked.hug": "Asked {name} for a hug…",
  "plaza.pair.asked.dance": "Asked {name} to dance…",
  "plaza.pair.failed": "That didn't go through. Try again.",
  "plaza.pair.cantAsk": "They can't be asked right now.",
  "plaza.pair.accept": "Accept",
  "plaza.pair.noThanks": "No thanks",
  "plaza.pair.failedShort": "That didn't go through.",
  "plaza.pair.ended": "That request has ended.",
  "plaza.pair.later": "{name} said maybe later.",
  "plaza.pair.laterThey": "They said maybe later.",

  // The LED wall over the stage: the play of the day or week
  // (play-of-day.ts), whoever is on the runway, or its own screen.
  "plaza.led.heading.day": "PLAY OF THE DAY",
  "plaza.led.heading.week": "PLAY OF THE WEEK",
  "plaza.led.mode.duel": "Duel",
  "plaza.led.mode.teams": "2v2",
  "plaza.led.mode.ffa": "Free-for-all",
  "plaza.led.ko.one": "{n} KO",
  "plaza.led.ko.many": "{n} KOs",
  "plaza.led.runway": "RUNWAY",
  "plaza.led.shower": "ORB SHOWER IN PROGRESS",
  "plaza.led.idle": "STEP UP TO SHOW OFF YOUR SKIN",
  /** The runway's card and the wall's heading while someone is on it. */
  "plaza.runway.on": "ON THE RUNWAY",

  // Words painted on the Plaza's signs and boards.
  "plaza.sign.dashTrack": "DASH TRACK",
  "plaza.sign.topDash": "TOP DASH",
  "plaza.sign.thisWeek": "THIS WEEK",
  "plaza.sign.best": "BEST {time}",
  "plaza.sign.noLaps": "No laps this week yet",
  "plaza.sign.beFirst": "Be the first!",
  "plaza.sign.map": "PLAZA MAP",
  "plaza.sign.photo": "PHOTO SPOT",
  "plaza.sign.orbBall": "ORB BALL",
  "plaza.sign.plazaCup": "PLAZA CUP",
  "plaza.sign.dash": "DASH",

  // The HUD.
  "plaza.aria": "Plaza",
  "plaza.busy": "The Plaza is packed. Try again soon.",
  "plaza.clock.title": "Preview day or night",
  "plaza.map.button": "Map",
  "plaza.map.buttonAria": "Plaza map (M)",
  "plaza.emote.button": "Emote",
  "plaza.emote.buttonAria": "Emotes (Q)",
  "plaza.emote.aria": "Emote {emote}",
  "plaza.gift.buttonAria": "Toss a gift box (T)",
  "plaza.gift.button": "Gifts",
  "plaza.album.button": "Album",
  "plaza.album.buttonAria": "Photo album",
  "plaza.dash": "Dash",
  // At the pitch, with the ball at your feet: in Dash's place.
  "plaza.kick": "Kick",
  "plaza.jump": "Jump",
  "plaza.card.aria": "Player",
  "plaza.ask.aria": "Pair emote request",
  // The keyboard's guide before the first click (desktop).
  "plaza.start.title": "Plaza",
  "plaza.start.click": "Click to start",
  "plaza.start.move": "move",
  "plaza.start.jump": "jump",
  "plaza.start.dash": "dash",
  "plaza.start.interact": "interact",
  "plaza.start.emote": "emote",
  "plaza.start.gift": "gift box",
  "plaza.start.map": "map",
  "plaza.start.book": "Fish book",
  "plaza.someone": "Someone",
  "plaza.folk.stroller": "Stroller",
  "plaza.folk.runwayModel": "Runway Model",
  "plaza.folk.jogger": "Jogger",
  "plaza.folk.dancer": "Dancer",
  "plaza.folk.cafeRegular": "Café Regular",
  "plaza.folk.photographer": "Photographer",
  "plaza.folk.sightseer": "Sightseer",
  "plaza.folk.sprinter": "Sprinter",
  "plaza.folk.striker": "Striker",
  "plaza.folk.winger": "Winger",
  "plaza.folk.captain": "Captain",
  "plaza.folk.goalie": "Goalie",
  "plaza.coins": "+{coins} coins",
  "plaza.tripped": "Oops, tripped! Press Space to jump the hurdles.",

  // Plaza today: the round button and its list.
  "plaza.today.title": "Plaza today",
  "plaza.today.button": "Today",
  "plaza.today.aria":
    "Plaza today, {done} of {total} done, {coins} coins to earn",
  "plaza.today.ariaDone": "Plaza today, {done} of {total} done",
  "plaza.today.row": "{quest}, {n} of {max}, {coins} coins. Go to {place}",
  "plaza.today.toEarn": "to earn",
  "plaza.today.allDone": "All done",
  "plaza.today.close": "Close Plaza today",

  // The feed (desktop) and toasts: coins, quests, catches, news.
  "plaza.feed.thanks": "Thanks for sharing your gifts · +{coins} {coin}",
  "plaza.toast.thanks": "Thanks for sharing! +{coins} coins",
  "plaza.feed.lucky": "Lucky coin orb · +{coins} {coin}",
  "plaza.toast.lucky": "Lucky coin! +{coins} coins",
  "plaza.feed.shower": "Orb Shower caught in full · {gift}",
  "plaza.feed.showerGift": "+1 gift box",
  "plaza.toast.shower": "You caught the whole Orb Shower! +1 gift box",
  "plaza.feed.quest": "Quest complete: {quest} · +{coins} {coin}",
  "plaza.feed.firstCatch": "First catch: {fish} · +{coins} {coin}",
  "plaza.feed.title": "Title earned: {title}",
  "plaza.toast.bookDone": "Fish book complete! The {title} title is yours!",
  "plaza.fx.goal": "GOAL!",
  "plaza.aloud.goal": "GOAL! You scored",
  "plaza.feed.goal": "{name} scored a goal on the pitch",
  "plaza.seconds": "{s} s",
  "plaza.toast.lapRecord": "New record: {s} s!",
  "plaza.toast.lap": "Finished: {s} s",
  "plaza.feed.lapMe": "You finished a lap in {time}",
  "plaza.feed.lapMeRecord": "You finished a lap in {time} · new record",
  "plaza.feed.lap": "{name} finished a lap in {time}",
  "plaza.feed.runway": "{name} hit the runway",

  // The card you get by tapping a player or a townsperson.
  "plaza.card.close": "Close",
  "plaza.card.addFriend": "Add friend",
  "plaza.card.invite": "Invite to party",
  "plaza.card.reportPicture": "Report picture",
  "plaza.card.report": "Report",
  "plaza.card.block": "Block",
  "plaza.card.local": "Plaza local",

  // The TOP DASH board, tapped.
  "plaza.board.week": "TOP DASH this week: {rows}",
  "plaza.board.row": "{name} {s}s",
  "plaza.board.none": "No laps this week yet. Go grab #1!",

  // The map.
  "plaza.map.title": "Plaza map",
  "plaza.map.hint": "Tap a place to walk there",
  "plaza.map.close": "Close the map",
  "plaza.map.go": "Go",
  "plaza.map.goTo": "Go to {place}",
  "plaza.map.walking": "Walking to {place}",

  // Gift boxes.
  "plaza.gift.hintTitle": "Gift boxes:",
  "plaza.gift.hintFeed":
    "{title} toss one for the players near you. You earn coins when they catch its orbs!",
  "plaza.gift.hintToast":
    "Toss gift boxes to players near you: you earn coins when they catch the orbs!",
  "plaza.gift.none":
    "No gift boxes left today. Plaza quests and rare fish earn more!",
  "plaza.gift.failed": "The gift box didn't go. Try again.",
  "plaza.gift.cant": "Gift boxes can't be tossed right now.",
  "plaza.gift.rainbow": "A rainbow gift box! Everyone near it sparkles!",
  "plaza.gift.golden": "A golden gift box! Everyone, grab the orbs!",
  "plaza.gift.tossed": "Gift box tossed! Its orbs are for everyone nearby.",
  "plaza.gift.caught": "{name} caught your gift!",
  "plaza.fx.lucky": "Lucky coin!",
  "plaza.fx.rainbow": "Rainbow gift!",
  "plaza.fx.golden": "Golden gift!",

  // Volt Boba.
  "plaza.boba.active": "Your boba boost is still active",
  "plaza.boba.failed": "Volt Boba didn't answer. Try again.",
  "plaza.boba.closed": "Volt Boba is closed right now.",
  "plaza.boba.done": "Volt Boba: 30% faster for {s} seconds",
  "plaza.boba.free": "FREE",
  "plaza.boba.speed": "30s speed",
  "plaza.boba.menu": "MENU",
  "plaza.boba.berry": "Berry",
  "plaza.boba.taro": "Taro",

  // The photo spot's polaroid; its caption is kept in the album.
  "plaza.photo.aria": "Photo",
  "plaza.photo.youAndPet": "{you} & {pet}",
  "plaza.photo.with": "{you} with {people}",
  "plaza.photo.withMore": "{you} with {people} +{more}",
  "plaza.photo.at": "{you} at the Photo Spot",
  "plaza.photo.alt": "Photo taken in the Plaza",
  "plaza.photo.save": "Save to album",
  "plaza.photo.keep": "Save picture",
  "plaza.photo.close": "Close",
  "plaza.photo.saving": "Saving…",
  "plaza.photo.savedDropped":
    "Saved to your album. The oldest photo made room.",
  "plaza.photo.saved": "Saved to your album ({n}/{max})",
  "plaza.photo.cantKeep":
    "This browser couldn't keep the photo. Use Save picture.",

  // The album.
  "plaza.album.title": "Album",
  "plaza.album.close": "Close the album",
  "plaza.album.note": "Saved on this device only · the newest {n} are kept",
  "plaza.album.open": "Open photo: {caption}",
  "plaza.album.emptyTitle": "No photos yet",
  "plaza.album.emptyText":
    "Strike a pose at the Photo Spot, then press Save to album.",
  "plaza.album.errorTitle": "The album can't open here",
  "plaza.album.errorText":
    "This browser won't keep photos. Use Save picture on the polaroid.",
  "plaza.album.delete": "Delete",
  "plaza.album.deleteSure": "Delete?",
  "plaza.album.back": "Back",
  "plaza.album.deleteFailed": "The photo couldn't be deleted. Try again.",

  // The runway, the Orb Shower's chip and banner, the lap timer.
  "plaza.event.soon": "Orb Shower in {time}",
  "plaza.event.where": "around the fountain",
  "plaza.event.banner": "Orb Shower!",
  "plaza.event.bannerSub": "grab orbs around the fountain",
  "plaza.event.on": "Orb Shower · {time} left",
  "plaza.event.onSub": "catch them for today's quest",
  "plaza.secondsShort": "{s}s",
  "plaza.lap.lap": "lap",
  "plaza.lap.best": "best {time}",
  "plaza.lap.run": "lap {n}/{max} · {time}",

  // Fishing: the HUD, the button's word, the hint line, the lost lines.
  "plaza.fish.leave": "Leave",
  "plaza.fish.leaveAria": "Leave fishing (Esc)",
  "plaza.fish.todayAria": "Fish counted today",
  "plaza.fish.today": "today",
  "plaza.fish.bookButton": "Book",
  "plaza.fish.book": "Fish book",
  "plaza.fish.bookClose": "Close the Fish book",
  "plaza.fish.noteEarned": "Title earned: {title} ✓ · today {n} / {max} count",
  "plaza.fish.noteGoal":
    "Catch all {total} for the title {title} · today {n} / {max} count",
  "plaza.fish.castFailed": "The line didn't go out. Try again.",
  "plaza.fish.cantFish": "You can't fish here.",
  "plaza.fish.walkedAway": "You walked away from the pond. Line reeled in.",
  "plaza.fish.lost.reel": "The reel slipped",
  "plaza.fish.lost.early": "Too soon! It swam off",
  "plaza.fish.lost.late": "Too late! It got away",
  "plaza.fish.lost.away": "It got away",
  "plaza.fish.lost.line": "The line slipped",
  "plaza.fish.lost.snap": "The line snapped!",
  "plaza.fish.lost.slow": "Too slow! It got away",
  "plaza.fish.btn.bite": "Reel!",
  "plaza.fish.btn.hold": "Hold",
  "plaza.fish.btn.reel": "Reel",
  "plaza.fish.btn.cast": "Cast",
  "plaza.fish.hint.casting": "Casting…",
  "plaza.fish.hint.wait": "Wait for the bite. A nibble doesn't count!",
  "plaza.fish.hint.bite": "It's biting! Reel it in!",
  "plaza.fish.hint.strain": "Ease off! The line is straining",
  "plaza.fish.hint.slack": "Reel in! It's swimming off",
  "plaza.fish.hint.fight":
    "{rarity} fish on! Hold to reel, keep it in the green",
  "plaza.fish.hint.got": "Got it!",
  "plaza.fish.hint.again": "{note}. Cast again!",
  "plaza.fish.hint.idle": "Tap Cast to throw your line",
  "plaza.fish.missed": "Missed!",
  // The Fish book's cards and the card a catch pops up.
  "plaza.fish.nightOnly": "Night only",
  "plaza.fish.dayOnly": "Day only",
  "plaza.fish.notCaught": "Not caught yet",
  "plaza.fish.caughtTimes": "Caught ×{n}",
  "plaza.fish.caught": "Caught",
  "plaza.fish.firstCoins": "1st catch +{coins} coins",
  "plaza.fish.new": "NEW",
  "plaza.fish.firstCatch": "First catch!",
  "plaza.fish.youCaught": "You caught",
};
