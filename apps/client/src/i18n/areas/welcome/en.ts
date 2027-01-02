/**
 * Getting in and learning: sign-in and account forms, the welcome gate, onboarding, How to play, Controls, Getting started (accounts.ts, how-to-play.ts, controls-screen.ts, getting-started.ts, getting-started-screen.ts, welcome and onboarding files).
 * Keys start with "welcome.". docs/localization.md: the voice of each language.
 *
 * Kept English on purpose (owner approves legal wording first): the age
 * gate's question, its note and its under-13 message (age-gate.ts), and the
 * account-deletion messages (accounts.ts). Errors from the server or
 * Supabase pass through as they come.
 */
export const welcome = {
  "welcome.cancel": "Cancel",

  // The age gate: its controls only (see above).
  "welcome.age.month": "Month",
  "welcome.age.year": "Year",
  "welcome.age.cancel": "Cancel",
  "welcome.age.continue": "Continue",

  // The welcome screen's MENU.
  "welcome.tools.aria": "Quick options",
  "welcome.tools.menu": "MENU",

  // Sign in, sign up, guest, passwords.
  "welcome.auth.login.title": "Welcome back",
  "welcome.auth.login.lead": "Log in to step back into Elemental Plaza.",
  "welcome.auth.signup.title": "Create your account",
  "welcome.auth.signup.lead":
    "Free to play. Your level, skins and friends follow you everywhere.",
  "welcome.auth.forgot.title": "Reset your password",
  "welcome.auth.forgot.lead":
    "Enter your email and we'll send you a recovery link.",
  "welcome.auth.reset.title": "Choose a new password",
  "welcome.auth.reset.lead": "Use at least 8 characters.",
  "welcome.auth.tabs": "Account",
  "welcome.auth.login": "Log in",
  "welcome.auth.signup": "Create account",
  "welcome.auth.displayName": "Display name",
  "welcome.auth.displayName.placeholder": "Your name",
  "welcome.auth.email": "Email",
  "welcome.auth.email.placeholder": "Your email",
  "welcome.auth.password": "Password",
  "welcome.auth.newPassword": "New password",
  "welcome.auth.password.placeholder": "Min. 8",
  "welcome.auth.confirmPassword": "Confirm password",
  "welcome.auth.confirmPassword.placeholder": "Again",
  "welcome.auth.showPassword": "Show password",
  "welcome.auth.hidePassword": "Hide password",
  "welcome.auth.remember": "Remember me",
  "welcome.auth.forgot": "Forgot password?",
  "welcome.auth.forgot.submit": "Send recovery link",
  "welcome.auth.reset.submit": "Update password",
  "welcome.auth.or": "or",
  "welcome.auth.guest": "Play as a guest",
  "welcome.auth.guest.placeholder": "Nickname",
  "welcome.auth.guest.aria": "Guest nickname (optional)",
  "welcome.auth.guest.note":
    "No email needed. Save your account later from your profile to keep your progress.",
  "welcome.auth.back": "← Back to log in",
  "welcome.auth.appleReveal": "Signed up with Apple?",
  "welcome.auth.apple": "Continue with Apple",
  "welcome.auth.google": "Continue with Google",
  "welcome.auth.unavailable":
    "Sign-in isn't available right now. Try again in a bit.",
  "welcome.auth.signingIn": "Signing you in…",
  "welcome.auth.appleFailed": "Sign in with Apple didn't work.",
  "welcome.auth.googleFailed": "Sign in with Google didn't work.",
  "welcome.auth.guest.wait": "Setting up your guest pass…",
  "welcome.auth.guest.off":
    "Guest play isn't on yet. Sign up or log in to jump in.",
  "welcome.auth.mismatch": "Passwords don't match.",
  "welcome.auth.nameNotAllowed":
    "That name isn't allowed. Please choose another.",
  "welcome.auth.wait": "One sec…",
  "welcome.auth.created": "Account created! You're signed in.",
  "welcome.auth.problem.wrong":
    "Email or password doesn't match. Check both and try again.",
  "welcome.auth.problem.inUse":
    "That email already has an account. Log in, or use another email.",
  "welcome.auth.problem.weak":
    "Easy to guess! Make your password longer, or add numbers and symbols.",
  "welcome.auth.problem.leaked":
    "That password was in a data leak, so it isn't safe. Pick another.",
  "welcome.auth.problem.samePassword":
    "That's the password you already have. Pick a new one.",
  "welcome.auth.problem.email":
    "That email won't work here. Check it for typos, or use another one.",
  "welcome.auth.problem.tries":
    "Too many tries. Take a snack break and try again in a few minutes.",
  "welcome.auth.problem.emails":
    "Too many emails in a row. Give it a while, then try again.",
  "welcome.auth.reset.needLink":
    "Open the password recovery link from your email first.",
  "welcome.auth.reset.done": "Password updated.",
  "welcome.auth.profileFailed": "Couldn't load your profile.",

  // The account corner.
  "welcome.nav.shopCoins": "Shop: {coins} coins",
  "welcome.nav.shopUnlimited": "Shop: unlimited coins",
  "welcome.nav.shopYour": "Shop: your coins",
  "welcome.nav.level": "Lv {level}",
  "welcome.nav.logout": "Log out",
  "welcome.nav.signup": "Sign up",

  // Logging out of a guest pass.
  "welcome.guestLogout.kicker": "Guest account",
  "welcome.guestLogout.title": "Log out of your guest pass?",
  "welcome.guestLogout.text":
    "Guest accounts can't be recovered after logging out: your records and titles would be lost. Save your account with an email first to keep them.",
  "welcome.guestLogout.save": "Save my account",
  "welcome.guestLogout.leave": "Log out anyway",

  // Blocking and pictures.
  "welcome.block.kicker": "Block player",
  "welcome.block.title": "Block {name}?",
  "welcome.block.friends": "Friends",
  "welcome.block.friendsWhat": "Removed, with any requests",
  "welcome.block.requests": "Requests and invites",
  "welcome.block.requestsWhat": "They can't send you any",
  "welcome.block.plaza": "Plaza",
  "welcome.block.plazaWhat": "You won't see them",
  "welcome.block.note":
    "They aren't told. You can unblock them under Friends → Recent.",
  "welcome.block.confirm": "Block",
  "welcome.photo.needAccount": "Make an account to use your own picture.",
  "welcome.photo.saveFailed": "That picture couldn't be saved.",
  "welcome.avatar.pick": "Choose an avatar from the library.",
  "welcome.photoReport.kicker": "Report a picture",
  "welcome.photoReport.title": "Report {name}'s picture?",
  "welcome.photoReport.what": "What happens",
  "welcome.photoReport.whatText":
    "Our team looks at it. Pictures that break the rules are removed.",
  "welcome.photoReport.confirm": "Report",
  "welcome.photoReport.done": "Thanks. The picture was reported.",

  // Screens that could not load, or a session that changed.
  "welcome.party.unavailable": "Parties aren't available.",
  "welcome.invites.unavailable": "Invites are unavailable here.",
  "welcome.raids.unavailable":
    "Your raid records didn't load, so bosses may look locked. Leave and come back to try again.",
  "welcome.fit.raidsFailed":
    "Your raid rewards could not load. Close and reopen to try again.",
  "welcome.fit.shopFailed":
    "The Shop's shutters got stuck. Tap “Try again” to give them a push.",
  "welcome.journey.unavailable":
    "Your levels and season got lost on the way. Tap “Try again” to call them over.",
  "welcome.missions.unavailable":
    "Your missions are running late. Tap “Try again” to hurry them up.",
  "welcome.accounts.unavailable": "Accounts aren't available.",
  "welcome.records.failed": "Your records couldn't load right now.",
  "welcome.ranks.failed": "Couldn't load the standings.",
  "welcome.ranks.friendsFailed": "Couldn't load your friends' ranks.",
  "welcome.session.shop": "Your session changed. Reopen the Shop to continue.",
  "welcome.session.journey": "Your session changed. Reopen the Journey.",
  "welcome.session.missions": "Your session changed. Reopen Missions.",
  "welcome.session.card": "Your session changed. Reopen your card.",
  "welcome.session.friendCard": "Your session changed. Reopen the card.",

  // Friends.
  "welcome.friends.now": "You're friends!",
  "welcome.friends.already": "You're already friends.",
  "welcome.friends.sent": "Friend request sent.",
  "welcome.friends.sendFailed": "Couldn't send that request.",
  "welcome.friends.failed": "Couldn't load your friends.",
  "welcome.friends.recentFailed": "Couldn't load recent players.",
  "welcome.friends.onlyFriends": "Only friends can see each other's matches.",
  "welcome.friends.incoming.one":
    "{name} wants to be friends. Open Friends to answer.",
  "welcome.friends.incoming.other":
    "{count} players want to be friends. Open Friends to answer.",

  // Report a problem.
  "welcome.report.needLogin": "Log in to report a problem.",
  "welcome.report.kicker": "Help us fix it",
  "welcome.report.title": "Report a problem",
  "welcome.report.player": "Report {name}",
  "welcome.report.intro":
    "Tell the admins what happened. Your current screen is included automatically.",
  "welcome.report.intro.player":
    "Tell the admins what happened. Your current screen and who you're reporting are included automatically.",
  "welcome.report.intro.room":
    "Tell the admins what happened. Your current screen and room code {room} are included automatically.",
  "welcome.report.intro.playerRoom":
    "Tell the admins what happened. Your current screen and who you're reporting and room code {room} are included automatically.",
  "welcome.report.kind": "What kind of problem?",
  "welcome.report.category.bug": "Bug or glitch",
  "welcome.report.category.player": "Player behavior",
  "welcome.report.category.account": "Account or login",
  "welcome.report.category.other": "Something else",
  "welcome.report.what": "What happened?",
  "welcome.report.placeholder": "What were you doing, and what went wrong?",
  "welcome.report.send": "Send report",
  "welcome.report.thanks": "Thanks! Your report is with the admins now.",
  "welcome.report.failed": "Couldn't send the report.",

  // Toasts after a match.
  "welcome.shards.gained": "+{got} Void Shards · {fighter} {have}/{need}",
  "welcome.shards.gainedOne": "+1 Void Shard · {fighter} {have}/{need}",
  "welcome.shards.ready":
    "+{got} Void Shards · {fighter} {have}/{need}: Mythical ready to unlock",
  "welcome.rival.beat": "You beat a rival! [coins]+{coins} coins[/coins]",
  "welcome.cup.points": "+{got} Cup points · {points} this weekend",
  "welcome.cup.prize": "Weekend Cup: #{place} · [coins]+{coins} coins[/coins]",
  "welcome.cup.prizeShards":
    "Weekend Cup: #{place} · [coins]+{coins} coins[/coins], +{shards} Void Shards",
  "welcome.cup.prizeChampion":
    "Weekend Cup champ! [coins]+{coins} coins[/coins], +{shards} Void Shards, and the Cup frame is yours",
  "welcome.bounty.claimed": "Bounty claimed! [coins]+{coins} coins[/coins]",
  "welcome.bounty.onYou":
    "{wins} wins in a row! Bounty on you: [coins]{coins} coins[/coins]",

  // Getting started.
  "welcome.guide.title": "Getting started",
  "welcome.guide.kicker": "{count} of {total}",
  "welcome.guide.cardKicker": "Getting started · {count} of {total}",
  "welcome.guide.allDone": "All done!",
  "welcome.guide.bot.title": "Play your first match",
  "welcome.guide.bot.hint":
    "A short match against an Easy bot. Move, dodge and use your skills.",
  "welcome.guide.story.title": "Win the story's first stage",
  "welcome.guide.story.hint":
    "One note has gone off-key. Go and find out whose.",
  "welcome.guide.raid.title": "Defeat Cragmuff",
  "welcome.guide.raid.hint":
    "Your first boss! Solo is fine: you get a self-revive.",
  "welcome.guide.wear.title": "Equip your first reward",
  "welcome.guide.wear.hint":
    "Cragmuff gives you an entrance. Put it on in the Wardrobe.",
  "welcome.guide.lead":
    "A few minutes to see what the game's got. Go in any order, and skip any you like.",
  "welcome.guide.leadDone":
    "You're all set: you've tried everything a new player needs. Have fun!",
  "welcome.guide.done": "Done",
  "welcome.guide.go": "Go",
  "welcome.guide.goAria": "{step}: go",
  "welcome.guide.opensAt": "Opens at level {level}",
  "welcome.guide.footDone": "{count} of {total} done",
  "welcome.guide.footHidden": "{count} of {total} done · hidden from the Lobby",
  "welcome.guide.hide": "Hide guide",
  "welcome.guide.show": "Show on the Lobby",
  "welcome.guide.complete": "Getting started complete. Let's go!",
  "welcome.guide.progressToast": "Getting started · {count} of {total} done",

  // The Lobby tour.
  "welcome.tour.play.title": "Press PLAY to fight",
  "welcome.tour.play.text":
    "PLAY opens every mode, Solo or with your Party: Quick Match, bots, rooms, boss raids, the Spire and practice.",
  "welcome.tour.rail.title": "Everything else is here",
  "welcome.tour.rail.text":
    "Fighters (every kit and skin), Shop, daily Missions, Ranks and Friends. A padlock opens as you level up.",
  "welcome.tour.cards.title": "Your next step",
  "welcome.tour.cards.text":
    "Getting started shows your next step. Later this star opens your season Journey; ×2 on it is double XP today.",
  "welcome.tour.fighter.title": "Your fighter",
  "welcome.tour.fighter.text":
    "The arrows switch fighter. Each one has its own basic attack, three skills and an ultimate.",
  "welcome.tour.scenes.title": "Lobby and Plaza",
  "welcome.tour.scenes.text":
    "The Plaza is a square to walk around with other players, with small daily quests that pay coins.",
  "welcome.tour.menu.title": "Settings and help",
  "welcome.tour.menu.text":
    "The gear opens Settings. Its Help tab has How to play, Controls and Getting started; How to play can replay this tour.",
  "welcome.tour.skip": "Skip tour",
  "welcome.tour.back": "Back",
  "welcome.tour.next": "Next",
  "welcome.tour.done": "Got it",

  // How to play.
  "welcome.help.title": "How to play",
  "welcome.help.topics": "Topics",
  "welcome.help.replayTour": "Replay the Lobby tour",
  "welcome.help.guide": "Getting started",
  "welcome.help.basics": "Basics",
  "welcome.help.basics.lead":
    "Real-time battles between elemental fighters. Here's the whole idea.",
  "welcome.help.win.title": "Win the match",
  "welcome.help.win.text":
    "A duel or 2v2 is best of {bestOf}: the first side to win {rounds} rounds takes it. Free-for-all is first to {rounds} round wins, however many rounds that takes. A round lasts up to {minutes} minutes.",
  "welcome.help.play.title": "Press PLAY",
  "welcome.help.play.text":
    "PLAY starts the mode in the bar above it. Quick Match finds another player, or offers a practice bot if nobody is around.",
  "welcome.help.fighter.title": "Pick a fighter",
  "welcome.help.fighter.text":
    "{count} fighters, each with a basic attack, three skills and an ultimate. Switch with the arrows in the Lobby; Fighters shows every kit and its combo.",
  "welcome.help.practise.title": "Practice first",
  "welcome.help.practise.text":
    "Solo test puts you on a court with a training target to try every skill. Vs AI Easy is a gentle first real match.",
  "welcome.help.battle": "Battle",
  "welcome.help.battle.lead":
    "What wins fights. Every fighter plays by these rules.",
  "welcome.help.attack.title": "Keep attacking",
  "welcome.help.attack.text":
    "Basic attacks have no cooldown. Each one that lands takes {seconds} s off your three skills' cooldowns.",
  "welcome.help.ultimate.title": "Charge your ultimate",
  "welcome.help.ultimate.text":
    "The gold meter fills as you deal and take damage. When it's full, your fourth skill is ready. Losing a round gives you a head start on the next.",
  "welcome.help.ex.title": "Power up with EX",
  "welcome.help.ex.text":
    "Press the ultimate before it's full to arm EX ({cost}% of the meter): your next skill hits {damage}% harder and {radius}% wider.",
  "welcome.help.jump.title": "Dash and jump",
  "welcome.help.jump.text":
    "Dash (every {seconds} s) dodges shots. Jump over glowing ground zones.",
  "welcome.help.cover.title": "Take cover",
  "welcome.help.cover.text":
    "Stone blocks stop shots, yours and theirs. Play around them.",
  "welcome.help.orbs.title": "Grab the orbs",
  "welcome.help.orbs.text":
    "Orbs appear at the top and bottom of the court. Green heals {heal}% health; gold gives {energy} ultimate charge. In 1v1 only one comes at a time; in 2v2 and free-for-all, one at every spot.",
  "welcome.help.ring.title": "Stay inside the ring",
  "welcome.help.ring.text":
    "In a round's last {seconds} seconds the safe circle shrinks to the middle. Outside it you lose health.",
  "welcome.help.time.title": "When time runs out",
  "welcome.help.time.text":
    "The side with more health left wins the round. A tie goes to overtime: everyone loses health until someone falls.",
  "welcome.help.controls": "Controls",
  "welcome.help.controls.lead":
    "Your controls on this device. Switch to see the others.",
  "welcome.help.modes": "Modes",
  "welcome.help.modes.lead":
    "Everything PLAY can start. Pick it in the bar above PLAY.",
  "welcome.help.quick.title": "Quick Match",
  "welcome.help.quick.text":
    "A 1v1 against another player. If nobody's searching, you're offered a bot to spar with while you wait.",
  "welcome.help.bots.title": "Vs AI",
  "welcome.help.bots.text":
    "Easy, Normal or Hard bots, best of five. Your first two are shorter: one round, then first to two. Bot matches never change your rank.",
  "welcome.help.rooms.title": "Private rooms",
  "welcome.help.rooms.text":
    "1v1, 2v2 Teams or Free-for-all (3–4 players). Share the room code; friends can join or watch.",
  "welcome.help.raids.title": "Boss Raids",
  "welcome.help.raids.text":
    "Team up (1–4 players) against a giant boss. Before the fight each raider picks {picks} of {offer} rites. Stand by a downed ally to revive them. Easier bosses give a solo raider one self-revive.",
  "welcome.help.spire.title": "The Spire",
  "welcome.help.spire.text":
    "A climb, floor by floor, against waves of Echoes and a boss at the top of each zone. Pick a blessing after every floor; cleared floors are saved at once.",
  "welcome.help.progress": "Progress",
  "welcome.help.progress.lead":
    "What you earn by playing. Levels never change combat stats.",
  "welcome.help.level.title": "Level and XP",
  "welcome.help.level.text":
    "Matches, raids and missions give XP. Levels unlock rewards to wear; a fight stays fair for everyone.",
  "welcome.help.missions.title": "Daily missions",
  "welcome.help.missions.text":
    "New missions every day, paid in coins and XP. Tap a mission to see exactly what counts.",
  "welcome.help.journey.title": "Journey",
  "welcome.help.journey.text":
    "The season's track: play to climb its tiers and unlock its frames and rewards.",
  "welcome.help.ranks.title": "Ranks",
  "welcome.help.ranks.text":
    "Matches against other players change your rating. Climb the rank road from Sprout to Legend: each tier's title is yours to keep.",
  "welcome.help.shop.title": "Shop and Wardrobe",
  "welcome.help.shop.text":
    "Spend coins on skins and looks. Put on what you own, including raid rewards, in the Wardrobe.",
  "welcome.help.social": "Plaza & friends",
  "welcome.help.social.lead": "Play together, or just hang out.",
  "welcome.help.plaza.title": "The Plaza",
  "welcome.help.plaza.text":
    "Walk around with other players, emote and chat. Plaza Today has small daily quests (a goal, a lap, catching falling orbs) that pay coins.",
  "welcome.help.gifts.title": "Gift boxes",
  "welcome.help.gifts.text":
    "In the Plaza, tap the gift button (T) to toss a box: its orbs are for the players near you. Every {every} they catch pay you {coins} coins (up to {daily} a day). You get {free} a day; quests and rare fish earn more.",
  "welcome.help.catch.title": "Catch the orbs",
  "welcome.help.catch.text":
    "Walk over other players' gift orbs. A gold coin orb pays {coins} coins ({daily} a day). Catch all {orbs} orbs of an Orb Shower for a free gift box. A rare rainbow box makes everyone near it sparkle.",
  "welcome.help.friends.title": "Friends and parties",
  "welcome.help.friends.text":
    "Add friends, see who's online, and invite them from the Lobby's empty slots. A party plays and raids together.",
  "welcome.help.chat.title": "Chat",
  "welcome.help.chat.text":
    "The chat button next to your profile: talk to your party, your team, the room or the Plaza, and message friends.",
  "welcome.help.go.mode": "Choose a mode",
  "welcome.help.go.fighters": "See fighters",
  "welcome.help.go.practice": "Solo test",
  "welcome.help.go.raids": "Open Raids",
  "welcome.help.go.spire": "Open the Spire",
  "welcome.help.go.missions": "Open Missions",
  "welcome.help.go.journey": "Open Journey",
  "welcome.help.go.ranks": "Open Ranks",
  "welcome.help.go.shop": "Open Shop",
  "welcome.help.go.plaza": "Go to the Plaza",
  "welcome.help.go.friends": "Open Friends",
  "welcome.help.go.keys": "Change keys",
  "welcome.help.device": "Device",
  "welcome.help.device.touch": "Touch",
  "welcome.help.device.keys": "Keyboard",
  "welcome.help.device.pad": "Controller",
  "welcome.help.touch.move": "Left side",
  "welcome.help.touch.moveWhat": "Drag anywhere on the left half to move",
  "welcome.help.touch.attack": "Attack",
  "welcome.help.touch.attackWhat":
    "The big button. Hold it to keep attacking; aim follows the nearest enemy",
  "welcome.help.touch.skills": "Skills",
  "welcome.help.touch.skillsWhat":
    "The three round buttons; the large fourth is your ultimate (or EX before it's full)",
  "welcome.help.touch.dash": "Dash · Jump",
  "welcome.help.touch.dashWhat": "Dodge shots · hop over ground attacks",
  "welcome.help.touch.target": "Target",
  "welcome.help.touch.targetWhat": "The crosshair picks which enemy to aim at",
  "welcome.help.touch.settings": "Settings",
  "welcome.help.touch.settingsWhat":
    "The gear: sound, graphics, controls and more",
  "welcome.help.keys.move": "Move · The mouse aims",
  "welcome.help.keys.movePad": "Move · Right stick aims",
  "welcome.help.keys.basic": "Basic attack · hold to keep attacking",
  "welcome.help.keys.skills":
    "Skills · the last is your ultimate (or EX before it's full)",
  "welcome.help.keys.skillsPreview":
    "Skills · the last is your ultimate (or EX before it's full) · hold to preview, release to cast",
  "welcome.help.keys.dash": "Dash",
  "welcome.help.keys.jump": "Jump",
  "welcome.help.keys.settings": "Settings · change keys under Controls",

  // Settings → Controls.
  "welcome.controls.title": "Controls",
  "welcome.controls.heading": "Make it yours.",
  "welcome.controls.back": "Back to settings",
  "welcome.controls.touch": "Touch",
  "welcome.controls.raidCourt": "Whole court in raids",
  "welcome.controls.raidCourtHint":
    "Boss fights show the entire court instead of following your champion. Fighters look smaller.",
  "welcome.controls.touchNote":
    "The joystick and buttons fit your screen on their own. Aim follows the nearest opponent; the crosshair button picks another.",
  "welcome.controls.more": "Keyboard, mouse and controller",
  "welcome.controls.cast": "Skill casting",
  "welcome.controls.cast.preview": "Aim preview",
  "welcome.controls.cast.previewHint":
    "Hold a skill key to see where it lands; let go to cast. A quick tap casts right away.",
  "welcome.controls.cast.instant": "Instant",
  "welcome.controls.cast.instantHint": "Cast the moment you press the key.",
  "welcome.controls.assist": "Aim assist (mouse)",
  "welcome.controls.assistHint":
    "Basic attacks snap to an opponent close to your cursor. Skills always go exactly where you aim.",
  "welcome.controls.bindingsAria": "Key bindings",
  "welcome.controls.groupAria": "{group} keys",
  "welcome.controls.group.movement": "Movement",
  "welcome.controls.group.combat": "Combat",
  "welcome.controls.head.action": "Action",
  "welcome.controls.head.main": "Main",
  "welcome.controls.head.backup": "Backup",
  "welcome.controls.mainKeyAria": "{action}, main key",
  "welcome.controls.backupKeyAria": "{action}, backup key",
  "welcome.controls.action.up": "Move up",
  "welcome.controls.action.left": "Move left",
  "welcome.controls.action.down": "Move down",
  "welcome.controls.action.right": "Move right",
  "welcome.controls.action.basic": "Basic attack (hold)",
  "welcome.controls.action.skill1": "Skill 1",
  "welcome.controls.action.skill2": "Skill 2",
  "welcome.controls.action.skill3": "Skill 3",
  "welcome.controls.action.skill4": "Ultimate (skill 4)",
  "welcome.controls.action.dash": "Dash",
  "welcome.controls.action.jump": "Jump",
  "welcome.controls.bindingNote":
    "Click a box, then press a key or click it with the mouse button you want. Delete clears it, Esc cancels.",
  "welcome.controls.reset": "Reset to defaults",
  "welcome.controls.resetDone": "Back to the default keys.",
  "welcome.controls.listening": "Press a key…",
  "welcome.controls.reserved":
    "{key} is reserved by the browser. Pick another key.",
  "welcome.controls.clearedMain": "{action}: main key cleared.",
  "welcome.controls.clearedBackup": "{action}: backup key cleared.",
  "welcome.controls.bound": "{key} is now {action}.",
  "welcome.controls.boundTaken": "{key} is now {action} (taken from {from}).",
  "welcome.controls.pad": "Controller",
  "welcome.controls.pad.connected": "Connected",
  "welcome.controls.pad.waiting":
    "Plug in or pair a controller and press any button.",
  "welcome.controls.pad.menu": "Menu",
  "welcome.controls.pad.move": "Move",
  "welcome.controls.pad.aim": "Aim (centered: aims at the nearest opponent)",

  // "Check your email" after a step that sends a link (auth/email-sent.ts).
  "welcome.sent.kicker.signup": "Almost there",
  "welcome.sent.kicker.reset": "Password reset",
  "welcome.sent.kicker.change": "New email",
  "welcome.sent.kicker.save": "Save your account",
  "welcome.sent.kicker.unconfirmed": "Not confirmed yet",
  "welcome.sent.title.signup": "Check your email",
  "welcome.sent.title.reset": "Check your email",
  "welcome.sent.title.change": "Confirm your new email",
  "welcome.sent.title.unconfirmed": "Confirm your email first",
  "welcome.sent.to.signup": "We sent a confirmation link to",
  "welcome.sent.to.reset":
    "If an account uses this address, a reset link is on its way to",
  "welcome.sent.to.change": "We sent a link to",
  "welcome.sent.to.unconfirmed":
    "Your account is waiting on the link we sent to",
  "welcome.sent.note.signup":
    "Tap it to confirm your account, then log in. On a phone with the app, the link opens TussleTails.",
  "welcome.sent.note.reset": "Tap it to choose a new password.",
  "welcome.sent.note.change":
    "Tap it to finish the change. If your old address gets a link too, confirm both. Until then, log in with your current email.",
  "welcome.sent.note.save":
    "Confirm it, then pick a password with “Forgot password?” on the login screen. Keep playing meanwhile!",
  "welcome.sent.note.unconfirmed":
    "Tap the link in that email, then log in. Can't find it? Send it again.",
  "welcome.sent.spam": "Not there? Peek in spam or promotions.",
  "welcome.sent.resend": "Resend",
  "welcome.sent.resendIn": "Resend in {seconds}s",
  "welcome.sent.sending": "Sending…",
  "welcome.sent.again": "Sent again! Check your inbox.",
  "welcome.sent.failed": "Couldn't send it. Try again in a bit.",
  "welcome.sent.ok": "Got it",

  // The page an email link opens on the web (auth/landing.ts).
  "welcome.link.checking": "Checking your link…",
  "welcome.link.confirmed.kicker": "Email confirmed",
  "welcome.link.confirmed.title": "You're in!",
  "welcome.link.confirmed.text":
    "Your TussleTails account is ready. See you in the arena.",
  "welcome.link.changed.kicker": "Email changed",
  "welcome.link.changed.title": "All set!",
  "welcome.link.changed.text":
    "Your account uses this address now. Log in with it next time.",
  "welcome.link.halfway.kicker": "Email change",
  "welcome.link.halfway.title": "One more link",
  "welcome.link.halfway.text":
    "This address is confirmed. Open the link we sent to your other address to finish the change.",
  "welcome.link.reset.kicker": "Password reset",
  "welcome.link.reset.title": "Choose a new password",
  "welcome.link.reset.save": "Save password",
  "welcome.link.reset.short": "Make it at least 8 characters.",
  "welcome.link.resetDone.kicker": "Password changed",
  "welcome.link.resetDone.title": "New password saved!",
  "welcome.link.resetDone.text": "Use it the next time you log in.",
  "welcome.link.expired.kicker": "Link expired",
  "welcome.link.expired.title": "This link has expired",
  "welcome.link.expired.text":
    "Email links work once, and only for a while. Already confirmed? Just log in. If not, ask for a new link in the game.",
  "welcome.link.failed.kicker": "Link problem",
  "welcome.link.failed.title": "That didn't go through",
  "welcome.link.failed.text": "Check your connection and try again.",
  "welcome.link.app.login":
    "Playing in the app? Go back to TussleTails and log in.",
  "welcome.link.app.newEmail":
    "Playing in the app? Go back to TussleTails and log in with your new email.",
  "welcome.link.app.newPassword":
    "Playing in the app? Go back to TussleTails and log in with your new password.",
  "welcome.link.play": "Play on the web",
  "welcome.link.retry": "Try again",
};
