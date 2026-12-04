/**
 * Misc: the small pieces around the screens that had no area of their own:
 * the update banner (pwa.ts), full screen steps (fullscreen-help.ts),
 * connecting and the startup curtain (server-connection.ts,
 * server-startup.ts, startup-curtain.ts, connection-loss.ts,
 * renderer-lifecycle.ts), room and party invitations (room-invites.ts),
 * the rank chip (rank-chip.ts), sharing a result (share-card.ts,
 * share-preview*.ts), the app's update notes (app-outdated.ts,
 * iphone-beta.ts), the Journey's level bar (adventure-ui.ts) and the
 * game's news (announcements.ts).
 * Keys start with "misc.". docs/localization.md: the voice of each language.
 */
export const misc = {
  // The update banner and its full-screen ask (pwa.ts).
  "misc.pwa.updateNow": "Update now",
  "misc.pwa.later": "Later",
  "misc.pwa.readyKicker": "Update ready",
  "misc.pwa.newVersion": "New version",
  "misc.pwa.takeoverNote":
    "Updating takes a few seconds. Your coins and progress stay.",
  "misc.pwa.updating": "Updating to the latest arena version…",
  "misc.pwa.accepted":
    "Update accepted · applies after closing menus and returning to the Lobby or the Plaza.",
  "misc.pwa.asking": "New version ready. Updating takes a few seconds.",
  "misc.pwa.ready":
    "Update ready · you can install it after closing menus and returning to the Lobby or the Plaza.",
  "misc.pwa.afterPractice": "Update after practice",
  "misc.pwa.afterMatch": "Update after this match",
  "misc.pwa.installOff":
    "App installation is unavailable right now. Browser play still works.",
  "misc.pwa.installed": "TussleTails installed. Open it from your home screen.",
  "misc.pwa.noProblem":
    "No problem. You can add it to your home screen any time.",
  "misc.pwa.blocked":
    "This browser blocked fullscreen. Add the game to your home screen instead.",
  "misc.pwa.offline":
    "You are offline. Live battles require a connection; the game will try to reconnect.",

  // "Want fullscreen?" (fullscreen-help.ts). {params} in bold are the
  // phone's own buttons, as the phone names them in this language.
  "misc.fs.alreadyTitle": "You are already fullscreen",
  "misc.fs.already.phone":
    "TussleTails is running from your home screen, so there are no browser bars in the way. Turn your phone sideways for the best view.",
  "misc.fs.already.ipad":
    "TussleTails is running from your home screen, so there are no browser bars in the way. Turn your iPad sideways for the best view.",
  "misc.fs.ipadNote":
    "The clock and battery along the top belong to iPadOS, which keeps them on screen for home-screen apps; a web game cannot hide them. If the game opens in a window, use its window buttons (top left) to make it full screen.",
  "misc.fs.openIn": "Open this page in {app}.",
  "misc.fs.apple.share":
    "Tap {share} (the square with an arrow; on newer iOS it may be under the {more} button).",
  "misc.fs.apple.add": "Choose {add}, then {confirm}.",
  "misc.fs.openGame":
    "Open {app} from your home screen and turn your phone sideways.",
  "misc.fs.android.menu": "Tap the {menu} menu in the top corner.",
  "misc.fs.android.install": "Choose {install} (or {add}).",
  "misc.fs.desktop.install":
    "In Chrome or Edge, click the {install} icon at the right end of the address bar.",
  "misc.fs.desktop.key":
    "Or press {key} ({mac} on Mac) to make the browser fullscreen.",
  "misc.fs.ui.share": "Share",
  "misc.fs.ui.addHome": "Add to Home Screen",
  "misc.fs.ui.add": "Add",
  "misc.fs.ui.installApp": "Install app",
  "misc.fs.ui.addHomeAndroid": "Add to Home screen",
  "misc.fs.ui.install": "install",
  "misc.fs.addButton": "Add to home screen",
  "misc.fs.nowButton": "Fullscreen for now",
  "misc.fs.title": "Want fullscreen?",
  "misc.fs.intro":
    "Add TussleTails to your home screen. It then opens like an app, with no address bar or browser buttons taking up space, and starts faster next time.",
  "misc.fs.oneTap": "Your browser can do it in one tap:",
  "misc.fs.iphoneNote":
    "iPhone browsers only hide their bars for home-screen apps, so this is the way to get fullscreen there.",
  "misc.fs.free":
    "It is free and takes no extra setup. Online battles still need an internet connection.",

  // Connecting: the startup curtain and the server waking up
  // (server-connection.ts, server-startup.ts, startup-curtain.ts).
  "misc.connect.connected": "Connected",
  "misc.connect.waitingYou": "Waiting for your connection",
  "misc.connect.pausedRetry": "Connection paused. Try again.",
  "misc.connect.waitingServer": "Waiting for the game server",
  "misc.connect.entering": "Connected. Entering the arena…",
  "misc.connect.aria": "Connecting to TussleTails",
  "misc.connect.opening": "Opening the arena…",
  "misc.connect.barAria": "Game server connection",
  "misc.connect.tryAgain": "Try again",
  "misc.connect.connecting": "Connecting to the game server…",
  "misc.connect.waking":
    "The server is waking up. You’ll enter automatically when it’s ready.",
  "misc.connect.offline":
    "You’re offline. We’ll reconnect when your connection returns.",
  "misc.connect.failed":
    "Connection is taking longer than expected. Check your connection and try again.",
  "misc.connect.paused": "Connection paused",
  "misc.connect.offlineTitle": "You’re offline",
  "misc.connect.enteringArena": "Entering the arena…",
  "misc.connect.slow":
    "The game server is taking longer to connect. Please try again.",
  "misc.curtain.account": "Checking your account…",
  "misc.curtain.profile": "Loading your profile…",
  "misc.curtain.connecting": "Entering Elemental Plaza…",
  "misc.curtain.fighter": "Preparing your fighter…",
  "misc.curtain.lobby": "Getting the Lobby ready…",

  // A dropped connection (connection-loss.ts) and a lost drawing surface
  // (renderer-lifecycle.ts).
  "misc.drop.hidden":
    "Connection lost while the game was in the background. Reconnecting…",
  "misc.drop.offline":
    "Your device lost its internet connection. Reconnecting…",
  "misc.drop.timeout": "The connection stopped responding. Reconnecting…",
  "misc.drop.dropped": "The network connection dropped. Reconnecting…",
  "misc.renderer.restoring": "Restoring the arena display…",
  "misc.renderer.reload": "Reload and reconnect",

  // A friend's invitation, a join request and a ready check
  // (room-invites.ts). {name} and {leader} come bold.
  "misc.invite.room": "Room invitation",
  "misc.invite.partyTitle": "Party invitation",
  "misc.invite.waiting": "{n} waiting",
  "misc.invite.play": "{name} invited you to play",
  "misc.invite.party": "{name} invited you to their party",
  "misc.invite.partyOf": "{name} invited you to {leader}'s party",
  "misc.invite.partyNote": "Stand together in the Lobby, then play",
  "misc.invite.joinParty": "Join party",
  "misc.invite.joinRoom": "Join room",
  "misc.invite.joining": "Joining…",
  "misc.invite.leaveFirst": "Leave your current room before joining.",
  "misc.invite.partyGone": "That party is full or no longer open.",
  "misc.invite.roomGone":
    "Room unavailable. It may be full or already started.",
  "misc.invite.joinFailed":
    "Couldn't join. Check your connection and try again.",
  "misc.invite.readyTitle": "Ready check",
  "misc.invite.seconds": "{n} s",
  "misc.invite.readyAsk": "{name} asks if you're ready to play",
  "misc.invite.readyNote": "Answer before the time runs out",
  "misc.invite.notReady": "Not ready",
  "misc.invite.ready": "Ready",
  "misc.invite.askTitle": "Join request",
  "misc.invite.ask": "{name} wants to join your party",
  "misc.invite.askNote": "They'll stand with you in the Lobby",
  "misc.invite.accepting": "Accepting…",

  // The rank chip under your fighter, and a rank's news after a match
  // (rank-chip.ts). Ranks and tiers (Spark II, Legend) are names.
  "misc.rank.unrankedLabel": "Your rank: unranked",
  "misc.rank.placing": "Placing {n}/{of}",
  "misc.rank.placingLabel": "Placement matches: {n} of {of} played",
  "misc.rank.label": "Your rank: {rank}",
  "misc.rank.labelShield": "Your rank: {rank}. Shield ready",
  "misc.rank.shieldHeld": "Your shield held: you stay in {tier}.",
  "misc.rank.placed":
    "You're ranked: {rank}. The {tier} title is yours to keep.",
  "misc.rank.newTier": "New tier: {tier}! Its title and a shield are yours.",
  "misc.rank.newTierCoins":
    "New tier: {tier}! Its title, {coins} coins and a shield are yours.",
  "misc.rank.up": "Rank up! You're now {rank}.",

  // Sharing a match's result: the picture (drawn on a canvas, in capitals),
  // the words that go with it, and the preview (share-card.ts,
  // share-preview.ts, share-preview-ways.ts).
  "misc.share.lastStanding": "Last one standing!",
  "misc.share.victory": "Victory {mine}–{best}",
  "misc.share.foughtHard": "Fought hard {mine}–{best}",
  "misc.share.won":
    "I just won {mine}–{best} against {versus} in TussleTails. Think you can beat me?",
  "misc.share.wonWith":
    "I just won {mine}–{best} against {versus} in TussleTails with {fighter}. Think you can beat me?",
  "misc.share.lost":
    "Close one against {versus} in TussleTails ({mine}–{best}). Rematch me!",
  "misc.share.you": "You",
  "misc.share.stats": "{dmg} dmg · {kos} KO",
  "misc.share.statsRounds": "{rounds} rounds · {dmg} dmg · {kos} KO",
  "misc.share.mvp": "{stats} · MVP",
  "misc.share.playFree": "Play free · {site}",
  "misc.share.scan": "Scan to play",
  "misc.share.scanTop": "Scan",
  "misc.share.scanBottom": "to play",
  "misc.share.label": "Your match result as a picture",
  "misc.share.close": "Close",
  "misc.share.save": "Save image",
  "misc.share.share": "Share",
  "misc.share.failedSave":
    "Sharing didn't open here. Save image keeps the picture.",
  "misc.share.failedHold":
    "Sharing didn't open here. Press and hold the picture to save it.",
  "misc.share.saved": "Saved to your downloads.",
  "misc.share.holdPhotos": "Press and hold the picture, then {photos}.",
  "misc.share.ui.photos": "Save to Photos",
  "misc.share.holdDownload": "Or press and hold the picture to download it.",

  // The iPhone app's update notes (app-outdated.ts) and the iPhone beta's
  // invitation (iphone-beta.ts).
  "misc.app.outTitle": "A new version is out",
  "misc.app.outText":
    "TussleTails {version} is on the App Store, with the game’s newest fighters, skills and fixes. Your coins and progress stay.",
  "misc.app.update": "Update",
  "misc.app.comingTitle": "An update is on its way",
  "misc.app.comingText":
    "The game has new skills this version of the app doesn’t know yet. You can keep playing, but you won’t see them in battle. A new version of the app is coming soon.",
  "misc.beta.kicker": "iPhone beta",
  "misc.beta.title": "Play it as an app",
  "misc.beta.text":
    "TussleTails for iPhone is in beta on TestFlight, Apple's app for testing new apps, with {places} places. Same account, same progress: install TestFlight from the App Store, then join.",
  "misc.beta.join": "Join the beta",
  "misc.beta.notNow": "Not now",

  // Settings → App icon, when the phone says no (app-icon-setting.ts).
  "misc.appIcon.failed": "The app icon didn't change: {reason}.",
  "misc.appIcon.tryAgain": "try again",

  // What a run's XP was made of, on a raid's result (adventure-ui.ts).
  "misc.xp.aria": "Experience earned",
  "misc.xp.run": "{n} from this run",
  "misc.xp.firstWin": "{n} First Win bonus",
  "misc.xp.missions": "{n} from daily missions",
  "misc.xp.spark": "{n} Daily Spark bonus",
  "misc.xp.levelUp": "LEVEL UP · {before} → {after}",

  // An admin's announcement banner (announcements.ts): its kind and its
  // button. The message itself is the admin's own words.
  "misc.news.event": "Event",
  "misc.news.warning": "Heads up",
  "misc.news.info": "Announcement",
  "misc.news.ok": "OK",

  // Read out after a price, for a screen reader (ui/components.ts): "was
  // 120", "100 coins", "40 Void Shards".
  "misc.price.was": "was",
  "misc.price.coins": "coins",
  "misc.price.shards": "Void Shards",

  // Main's leftovers (main.ts): a room after a server update, a match the
  // records couldn't keep, Settings' note on a browser without the graphics
  // card ({off} comes bold), and Settings → Credits.
  "misc.moved.room":
    "The game moved to its new version: open or join the room again.",
  "misc.records.failed": "Couldn’t save this match to your records.",
  "misc.gpu.off": "This browser is not using the graphics card",
  "misc.gpu.note":
    "{off}, so the game is drawn by the processor and can lag on any setting. In Edge: Settings → System and performance → turn on “Use graphics acceleration when available”, then restart Edge (in Chrome: Settings → System). If it is already on, the computer’s graphics driver may need an update.",
  "misc.credits.title": "Credits",
  "misc.credits.tagline": "Real-time creature duels from Elemental Plaza.",
  "misc.credits.world": "Creatures & world",
  "misc.credits.worldText":
    "{n} original creatures, each an articulated shaded-vector rig with front, back and side views, plus the Plaza and the coliseum.",
  "misc.credits.music": "Music",
  "misc.credits.musicText":
    "Original music played on instrument recordings from the {vcsl} and {vsco} (CC0 public domain).",
  "misc.credits.built": "Built with",

  // Your own picture as your avatar, made small on the device
  // (avatar-photo.ts).
  "misc.photo.pick": "Pick a photo (an image file).",
  "misc.photo.big": "That photo is over 10 MB. Pick a smaller one.",
  "misc.photo.open": "That photo couldn't be opened. Try another one.",
  "misc.photo.small": "That photo couldn't be made small enough. Try another.",
};
