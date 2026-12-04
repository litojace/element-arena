/**
 * Getting in and learning: sign-in and account forms, the welcome gate, onboarding, How to play, Controls, Getting started (accounts.ts, how-to-play.ts, controls-screen.ts, getting-started.ts, getting-started-screen.ts, welcome and onboarding files).
 * Keys start with "welcome.". docs/localization.md: the voice of each language.
 *
 * Kept English on purpose (owner approves legal wording first): the age
 * gate's question, its note and its under-13 message (age-gate.ts), and the
 * account-deletion messages (accounts.ts). Errors from the server or
 * Supabase pass through as they come.
 */
import { strings } from "../define";

export const welcome = strings(
  {
    "welcome.cancel": "Cancel",
    "welcome.requestFailed": "Request failed.",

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
    "welcome.auth.unavailable":
      "Sign-in isn't available right now. Please try again later.",
    "welcome.auth.signingIn": "Signing you in…",
    "welcome.auth.appleFailed": "Sign in with Apple failed.",
    "welcome.auth.guest.wait": "Setting up your guest pass…",
    "welcome.auth.guest.off":
      "Guest play isn't switched on yet. Please sign up or log in.",
    "welcome.auth.mismatch": "Passwords do not match.",
    "welcome.auth.nameNotAllowed":
      "That name isn't allowed. Please choose another.",
    "welcome.auth.wait": "Please wait…",
    "welcome.auth.created": "Account created. You are signed in.",
    "welcome.auth.confirmEmail":
      "Check your email to confirm your account, then log in.",
    "welcome.auth.forgot.sent":
      "If this email has an account, a recovery link will arrive shortly.",
    "welcome.auth.reset.needLink":
      "Open the password recovery link from your email first.",
    "welcome.auth.reset.done": "Password updated.",
    "welcome.auth.failed": "Sign-in failed.",
    "welcome.auth.emailConfirmed": "Email confirmed. You can now log in.",
    "welcome.auth.profileFailed": "Unable to load your profile.",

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
    "welcome.save.sent":
      "Check your inbox and confirm the email. Then choose a password with “Forgot password?” on the login screen, or keep playing here.",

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
    "welcome.party.unavailable": "Parties are unavailable.",
    "welcome.invites.unavailable": "Invites are unavailable here.",
    "welcome.raids.unavailable": "Raid records are not available yet.",
    "welcome.pets.failed": "Your pets could not load.",
    "welcome.fit.raidsFailed":
      "Your raid rewards could not load. Close and reopen to try again.",
    "welcome.journey.unavailable": "Levels and seasons are not available yet.",
    "welcome.missions.unavailable": "Missions are not available yet.",
    "welcome.accounts.unavailable": "Accounts are not available.",
    "welcome.records.failed": "Your records couldn't be loaded right now.",
    "welcome.ranks.failed": "Couldn't load the standings.",
    "welcome.ranks.friendsFailed": "Couldn't load your friends' ranks.",
    "welcome.session.shop":
      "Your session changed. Reopen the Shop to continue.",
    "welcome.session.journey": "Your session changed. Reopen the Journey.",
    "welcome.session.missions": "Your session changed. Reopen Missions.",
    "welcome.session.card": "Your session changed. Reopen your card.",
    "welcome.session.friendCard": "Your session changed. Reopen the card.",

    // Friends.
    "welcome.friends.now": "You're now friends.",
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
    "welcome.report.thanks": "Thanks! Your report was sent to the admins.",
    "welcome.report.failed": "Could not send the report.",

    // Toasts after a match.
    "welcome.shards.gained": "+{got} Void Shards · {fighter} {have}/{need}",
    "welcome.shards.ready":
      "+{got} Void Shards · {fighter} {have}/{need}: Mythical ready to unlock",
    "welcome.rival.beat": "You beat a rival! +{coins} coins",
    "welcome.bounty.claimed": "Bounty claimed: +{coins} coins",
    "welcome.bounty.onYou":
      "{wins} wins in a row! Bounty on you: {coins} coins",

    // Getting started.
    "welcome.guide.title": "Getting started",
    "welcome.guide.kicker": "{count} of {total}",
    "welcome.guide.cardKicker": "Getting started · {count} of {total}",
    "welcome.guide.allDone": "All done",
    "welcome.guide.bot.title": "Play your first match",
    "welcome.guide.bot.hint":
      "A short match against an Easy bot. Move, dodge and use your skills.",
    "welcome.guide.raid.title": "Defeat Cragmuff",
    "welcome.guide.raid.hint":
      "Your first boss. Solo is fine: you get a self-revive.",
    "welcome.guide.wear.title": "Wear your first reward",
    "welcome.guide.wear.hint":
      "Cragmuff gives you an entrance. Put it on in the Wardrobe.",
    "welcome.guide.lead":
      "A few minutes to see what the game has. Do them in any order; skip any you like.",
    "welcome.guide.leadDone":
      "You're all set: you've tried everything a new player needs. Have fun!",
    "welcome.guide.done": "Done",
    "welcome.guide.go": "Go",
    "welcome.guide.goAria": "{step}: go",
    "welcome.guide.opensAt": "Opens at level {level}",
    "welcome.guide.footDone": "{count} of {total} done",
    "welcome.guide.footHidden":
      "{count} of {total} done · hidden from the Lobby",
    "welcome.guide.hide": "Hide guide",
    "welcome.guide.show": "Show on the Lobby",
    "welcome.guide.complete": "Getting started complete. You're all set!",
    "welcome.guide.progressToast": "Getting started · {count} of {total} done",

    // The Lobby tour.
    "welcome.tour.play.title": "Press PLAY to fight",
    "welcome.tour.play.text":
      "The bar above PLAY picks what you play: Quick Match, a bot, a private room, a boss raid or practice.",
    "welcome.tour.rail.title": "Everything else is here",
    "welcome.tour.rail.text":
      "Fighters (every kit and skin), Shop, Raids, daily Missions, Ranks and Friends. A padlock opens as you level up.",
    "welcome.tour.cards.title": "Your goals for today",
    "welcome.tour.cards.text":
      "Your next step (Getting started, later the season Journey) and today's missions. Tap a card to open it.",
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
      "Real-time battles between elemental fighters. Here is the whole idea.",
    "welcome.help.win.title": "Win the match",
    "welcome.help.win.text":
      "A match is best of {bestOf}: the first side to win {rounds} rounds takes it. A round lasts up to {minutes} minutes.",
    "welcome.help.play.title": "Press PLAY",
    "welcome.help.play.text":
      "PLAY starts the mode in the bar above it. Quick Match finds another player, or offers a practice bot if nobody is around.",
    "welcome.help.fighter.title": "Pick a fighter",
    "welcome.help.fighter.text":
      "{count} fighters, each with a basic attack, three skills and an ultimate. Switch with the arrows in the Lobby; Fighters shows every kit and its combo.",
    "welcome.help.practise.title": "Practise first",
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
      "The gold meter fills as you deal and take damage. When it is full, your fourth skill is ready. Losing a round gives you a head start on the next.",
    "welcome.help.ex.title": "Power up with EX",
    "welcome.help.ex.text":
      "Press the ultimate before it is full to arm EX ({cost}% of the meter): your next skill hits {damage}% harder and {radius}% wider.",
    "welcome.help.jump.title": "Dash and jump",
    "welcome.help.jump.text":
      "Dash (every {seconds} s) dodges shots. Jump over glowing ground zones.",
    "welcome.help.cover.title": "Take cover",
    "welcome.help.cover.text":
      "Stone blocks stop shots, yours and theirs. Fight around them.",
    "welcome.help.orbs.title": "Grab the orbs",
    "welcome.help.orbs.text":
      "Orbs appear at the top and bottom of the court. Green heals {heal}% health; gold gives {energy} ultimate charge.",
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
      "A 1v1 against another player. If nobody is searching, you are offered a bot to spar with while you wait.",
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
      "Add friends, see who is online, and invite them from the Lobby's empty slots. A party plays and raids together.",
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
      "The three round buttons; the large fourth is your ultimate (or EX before it is full)",
    "welcome.help.touch.dash": "Dash · Jump",
    "welcome.help.touch.dashWhat": "Dodge shots · hop over ground attacks",
    "welcome.help.touch.target": "Target",
    "welcome.help.touch.targetWhat":
      "The crosshair picks which enemy to aim at",
    "welcome.help.touch.settings": "Settings",
    "welcome.help.touch.settingsWhat":
      "The gear: sound, graphics, controls and more",
    "welcome.help.keys.move": "Move · The mouse aims",
    "welcome.help.keys.movePad": "Move · Right stick aims",
    "welcome.help.keys.basic": "Basic attack · hold to keep attacking",
    "welcome.help.keys.skills":
      "Skills · the last is your ultimate (or EX before it is full)",
    "welcome.help.keys.skillsPreview":
      "Skills · the last is your ultimate (or EX before it is full) · hold to preview, release to cast",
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
    "welcome.controls.pad.aim": "Aim (centred: aims at the nearest opponent)",
  },
  {
    vi: {
      "welcome.cancel": "Huỷ",
      "welcome.requestFailed": "Yêu cầu bị lỗi rồi.",
      "welcome.age.month": "Tháng",
      "welcome.age.year": "Năm",
      "welcome.age.cancel": "Huỷ",
      "welcome.age.continue": "Tiếp tục",
      "welcome.tools.aria": "Tuỳ chọn nhanh",
      "welcome.tools.menu": "MENU",
      "welcome.auth.login.title": "Chào mừng quay lại",
      "welcome.auth.login.lead": "Đăng nhập để trở lại Elemental Plaza nè.",
      "welcome.auth.signup.title": "Tạo tài khoản",
      "welcome.auth.signup.lead":
        "Chơi miễn phí. Cấp độ, skin và bạn bè theo bạn khắp nơi.",
      "welcome.auth.forgot.title": "Đặt lại mật khẩu",
      "welcome.auth.forgot.lead":
        "Nhập email, tụi mình gửi link khôi phục cho bạn.",
      "welcome.auth.reset.title": "Chọn mật khẩu mới",
      "welcome.auth.reset.lead": "Ít nhất 8 ký tự nha.",
      "welcome.auth.tabs": "Tài khoản",
      "welcome.auth.login": "Đăng nhập",
      "welcome.auth.signup": "Tạo tài khoản",
      "welcome.auth.displayName": "Tên hiển thị",
      "welcome.auth.displayName.placeholder": "Nhập tên",
      "welcome.auth.email": "Email",
      "welcome.auth.email.placeholder": "Nhập email",
      "welcome.auth.password": "Mật khẩu",
      "welcome.auth.newPassword": "Mật khẩu mới",
      "welcome.auth.password.placeholder": "8 ký tự",
      "welcome.auth.confirmPassword": "Nhập lại mật khẩu",
      "welcome.auth.confirmPassword.placeholder": "Gõ lại",
      "welcome.auth.showPassword": "Hiện mật khẩu",
      "welcome.auth.hidePassword": "Ẩn mật khẩu",
      "welcome.auth.remember": "Ghi nhớ tôi",
      "welcome.auth.forgot": "Quên mật khẩu?",
      "welcome.auth.forgot.submit": "Gửi link khôi phục",
      "welcome.auth.reset.submit": "Đổi mật khẩu",
      "welcome.auth.or": "hoặc",
      "welcome.auth.guest": "Vào làm khách",
      "welcome.auth.guest.placeholder": "Biệt danh",
      "welcome.auth.guest.aria": "Biệt danh khách (không bắt buộc)",
      "welcome.auth.guest.note":
        "Không cần email. Sau này lưu tài khoản từ hồ sơ để giữ tiến trình nha.",
      "welcome.auth.back": "← Quay lại đăng nhập",
      "welcome.auth.appleReveal": "Đăng ký bằng Apple?",
      "welcome.auth.apple": "Tiếp tục với Apple",
      "welcome.auth.unavailable":
        "Hiện chưa đăng nhập được. Thử lại sau xíu nha.",
      "welcome.auth.signingIn": "Đang đăng nhập…",
      "welcome.auth.appleFailed": "Đăng nhập bằng Apple không thành công.",
      "welcome.auth.guest.wait": "Đang chuẩn bị vé khách cho bạn…",
      "welcome.auth.guest.off":
        "Chế độ khách chưa mở. Bạn đăng ký hoặc đăng nhập nha.",
      "welcome.auth.mismatch": "Hai mật khẩu chưa khớp.",
      "welcome.auth.nameNotAllowed":
        "Tên này hổng dùng được. Chọn tên khác nha.",
      "welcome.auth.wait": "Chờ xíu…",
      "welcome.auth.created": "Tạo tài khoản xong. Bạn đã đăng nhập.",
      "welcome.auth.confirmEmail":
        "Kiểm tra email để xác nhận tài khoản, rồi đăng nhập nha.",
      "welcome.auth.forgot.sent":
        "Nếu email này có tài khoản, link khôi phục sẽ tới ngay thôi.",
      "welcome.auth.reset.needLink":
        "Mở link khôi phục mật khẩu trong email trước nha.",
      "welcome.auth.reset.done": "Đã đổi mật khẩu.",
      "welcome.auth.failed": "Đăng nhập không thành công.",
      "welcome.auth.emailConfirmed":
        "Email đã xác nhận. Giờ đăng nhập được rồi nè.",
      "welcome.auth.profileFailed": "Không tải được hồ sơ của bạn.",
      "welcome.nav.shopCoins": "Shop: {coins} xu",
      "welcome.nav.shopUnlimited": "Shop: xu vô hạn",
      "welcome.nav.shopYour": "Shop: xu của bạn",
      "welcome.nav.level": "Lv {level}",
      "welcome.nav.logout": "Đăng xuất",
      "welcome.nav.signup": "Đăng ký",
      "welcome.guestLogout.kicker": "Tài khoản khách",
      "welcome.guestLogout.title": "Đăng xuất khỏi vé khách?",
      "welcome.guestLogout.text":
        "Tài khoản khách không khôi phục được sau khi đăng xuất: thành tích và danh hiệu sẽ mất hết. Lưu tài khoản bằng email trước để giữ lại nha.",
      "welcome.guestLogout.save": "Lưu tài khoản",
      "welcome.guestLogout.leave": "Vẫn đăng xuất",
      "welcome.save.sent":
        "Mở hộp thư và xác nhận email nha. Sau đó chọn mật khẩu bằng “Quên mật khẩu?” ở màn hình đăng nhập, hoặc cứ chơi tiếp ở đây.",
      "welcome.block.kicker": "Chặn người chơi",
      "welcome.block.title": "Chặn {name}?",
      "welcome.block.friends": "Bạn bè",
      "welcome.block.friendsWhat": "Bị xoá, kèm mọi lời mời",
      "welcome.block.requests": "Lời mời và lời rủ",
      "welcome.block.requestsWhat": "Họ không gửi cho bạn được nữa",
      "welcome.block.plaza": "Plaza",
      "welcome.block.plazaWhat": "Bạn sẽ không thấy họ",
      "welcome.block.note":
        "Họ không được báo đâu. Bỏ chặn ở Bạn bè → Gần đây.",
      "welcome.block.confirm": "Chặn",
      "welcome.photo.needAccount":
        "Tạo tài khoản để dùng ảnh của riêng bạn nha.",
      "welcome.photo.saveFailed": "Không lưu được ảnh này.",
      "welcome.avatar.pick": "Chọn một avatar trong thư viện nha.",
      "welcome.photoReport.kicker": "Báo cáo ảnh",
      "welcome.photoReport.title": "Báo cáo ảnh của {name}?",
      "welcome.photoReport.what": "Chuyện gì xảy ra",
      "welcome.photoReport.whatText":
        "Đội ngũ tụi mình sẽ xem. Ảnh vi phạm luật sẽ bị gỡ.",
      "welcome.photoReport.confirm": "Báo cáo",
      "welcome.photoReport.done": "Cảm ơn bạn. Ảnh đã được báo cáo.",
      "welcome.party.unavailable": "Hiện chưa lập nhóm được.",
      "welcome.invites.unavailable": "Ở đây chưa mời được.",
      "welcome.raids.unavailable": "Chưa có thành tích raid.",
      "welcome.pets.failed": "Không tải được thú cưng của bạn.",
      "welcome.fit.raidsFailed":
        "Không tải được phần thưởng raid. Đóng rồi mở lại để thử nha.",
      "welcome.journey.unavailable": "Cấp độ và mùa giải chưa có.",
      "welcome.missions.unavailable": "Nhiệm vụ chưa có.",
      "welcome.accounts.unavailable": "Tài khoản hiện chưa dùng được.",
      "welcome.records.failed": "Giờ chưa tải được thành tích của bạn.",
      "welcome.ranks.failed": "Không tải được bảng xếp hạng.",
      "welcome.ranks.friendsFailed": "Không tải được hạng của bạn bè.",
      "welcome.session.shop":
        "Phiên đăng nhập đã đổi. Mở lại Shop để tiếp tục nha.",
      "welcome.session.journey": "Phiên đăng nhập đã đổi. Mở lại Lộ trình nha.",
      "welcome.session.missions":
        "Phiên đăng nhập đã đổi. Mở lại Nhiệm vụ nha.",
      "welcome.session.card": "Phiên đăng nhập đã đổi. Mở lại thẻ của bạn nha.",
      "welcome.session.friendCard": "Phiên đăng nhập đã đổi. Mở lại thẻ nha.",
      "welcome.friends.now": "Hai bạn giờ là bạn bè rồi!",
      "welcome.friends.already": "Hai bạn đã là bạn bè rồi mà.",
      "welcome.friends.sent": "Đã gửi lời mời kết bạn.",
      "welcome.friends.sendFailed": "Không gửi được lời mời đó.",
      "welcome.friends.failed": "Không tải được danh sách bạn bè.",
      "welcome.friends.recentFailed": "Không tải được người chơi gần đây.",
      "welcome.friends.onlyFriends": "Chỉ bạn bè mới xem được trận của nhau.",
      "welcome.friends.incoming.one":
        "{name} muốn kết bạn nè. Mở Bạn bè để trả lời.",
      "welcome.friends.incoming.other":
        "{count} người chơi muốn kết bạn nè. Mở Bạn bè để trả lời.",
      "welcome.report.needLogin": "Đăng nhập để báo lỗi nha.",
      "welcome.report.kicker": "Giúp tụi mình sửa nha",
      "welcome.report.title": "Báo lỗi",
      "welcome.report.player": "Báo cáo {name}",
      "welcome.report.intro":
        "Kể admin nghe chuyện gì đã xảy ra. Màn hình hiện tại được gửi kèm tự động.",
      "welcome.report.intro.player":
        "Kể admin nghe chuyện gì đã xảy ra. Màn hình hiện tại và người bị báo cáo được gửi kèm tự động.",
      "welcome.report.intro.room":
        "Kể admin nghe chuyện gì đã xảy ra. Màn hình hiện tại và mã phòng {room} được gửi kèm tự động.",
      "welcome.report.intro.playerRoom":
        "Kể admin nghe chuyện gì đã xảy ra. Màn hình hiện tại, người bị báo cáo và mã phòng {room} được gửi kèm tự động.",
      "welcome.report.kind": "Lỗi loại gì?",
      "welcome.report.category.bug": "Lỗi hoặc trục trặc",
      "welcome.report.category.player": "Hành vi người chơi",
      "welcome.report.category.account": "Tài khoản hoặc đăng nhập",
      "welcome.report.category.other": "Chuyện khác",
      "welcome.report.what": "Chuyện gì đã xảy ra?",
      "welcome.report.placeholder": "Bạn đang làm gì, và chỗ nào bị sai?",
      "welcome.report.send": "Gửi báo cáo",
      "welcome.report.thanks": "Cảm ơn nha! Báo cáo đã tới tay admin.",
      "welcome.report.failed": "Không gửi được báo cáo.",
      "welcome.shards.gained": "+{got} Void Shards · {fighter} {have}/{need}",
      "welcome.shards.ready":
        "+{got} Void Shards · {fighter} {have}/{need}: sẵn sàng mở khoá Thần thoại",
      "welcome.rival.beat": "Bạn hạ được đối thủ truyền kiếp! +{coins} xu",
      "welcome.bounty.claimed": "Nhận tiền treo thưởng: +{coins} xu",
      "welcome.bounty.onYou":
        "Thắng {wins} trận liên tiếp! Bạn bị treo thưởng: {coins} xu",
      "welcome.guide.title": "Hướng dẫn tân thủ",
      "welcome.guide.kicker": "{count}/{total}",
      "welcome.guide.cardKicker": "Tân thủ · {count}/{total}",
      "welcome.guide.allDone": "Xong hết rồi",
      "welcome.guide.bot.title": "Đánh trận đầu tiên",
      "welcome.guide.bot.hint":
        "Một trận ngắn với bot Dễ. Di chuyển, né và tung chiêu thôi.",
      "welcome.guide.raid.title": "Hạ Cragmuff",
      "welcome.guide.raid.hint":
        "Boss đầu tiên của bạn. Đi solo cũng được: có một lần tự hồi sinh.",
      "welcome.guide.wear.title": "Mặc phần thưởng đầu tiên",
      "welcome.guide.wear.hint":
        "Cragmuff tặng bạn một màn xuất hiện. Mặc vào ở Tủ đồ nha.",
      "welcome.guide.lead":
        "Vài phút để xem game có gì. Làm theo thứ tự nào cũng được, bỏ qua tuỳ bạn.",
      "welcome.guide.leadDone":
        "Xong xuôi rồi: bạn đã thử hết những gì người mới cần. Chơi vui nha!",
      "welcome.guide.done": "Xong",
      "welcome.guide.go": "Đi",
      "welcome.guide.goAria": "{step}: đi",
      "welcome.guide.opensAt": "Mở ở cấp {level}",
      "welcome.guide.footDone": "Xong {count}/{total}",
      "welcome.guide.footHidden": "Xong {count}/{total} · đang ẩn khỏi Sảnh",
      "welcome.guide.hide": "Ẩn hướng dẫn",
      "welcome.guide.show": "Hiện ở Sảnh",
      "welcome.guide.complete": "Xong hướng dẫn tân thủ. Bạn sẵn sàng rồi!",
      "welcome.guide.progressToast": "Hướng dẫn tân thủ · xong {count}/{total}",
      "welcome.tour.play.title": "Bấm CHƠI để vào trận",
      "welcome.tour.play.text":
        "Thanh phía trên nút CHƠI chọn bạn chơi gì: Đấu nhanh, đấu bot, phòng riêng, raid boss hay tập luyện.",
      "welcome.tour.rail.title": "Mọi thứ khác ở đây",
      "welcome.tour.rail.text":
        "Tướng (đủ bộ chiêu và skin), Shop, Raid, Nhiệm vụ mỗi ngày, Xếp hạng và Bạn bè. Ổ khoá sẽ mở khi bạn lên cấp.",
      "welcome.tour.cards.title": "Mục tiêu hôm nay",
      "welcome.tour.cards.text":
        "Bước tiếp theo (Hướng dẫn tân thủ, sau đó là Lộ trình mùa) và nhiệm vụ hôm nay. Chạm vào thẻ để mở.",
      "welcome.tour.fighter.title": "Tướng của bạn",
      "welcome.tour.fighter.text":
        "Mũi tên để đổi tướng. Mỗi tướng có đánh thường, ba chiêu và một tuyệt chiêu riêng.",
      "welcome.tour.scenes.title": "Sảnh và Plaza",
      "welcome.tour.scenes.text":
        "Plaza là quảng trường để dạo chơi cùng người khác, có nhiệm vụ nhỏ mỗi ngày được trả xu.",
      "welcome.tour.menu.title": "Cài đặt và trợ giúp",
      "welcome.tour.menu.text":
        "Bánh răng mở Cài đặt. Tab Trợ giúp có Cách chơi, Điều khiển và Hướng dẫn tân thủ; Cách chơi xem lại được tour này.",
      "welcome.tour.skip": "Bỏ qua",
      "welcome.tour.back": "Lùi",
      "welcome.tour.next": "Tiếp",
      "welcome.tour.done": "Hiểu rồi",
      "welcome.help.title": "Cách chơi",
      "welcome.help.topics": "Chủ đề",
      "welcome.help.replayTour": "Xem lại tour Sảnh",
      "welcome.help.guide": "Hướng dẫn tân thủ",
      "welcome.help.basics": "Cơ bản",
      "welcome.help.basics.lead":
        "Đấu thời gian thực giữa các tướng nguyên tố. Toàn bộ ý tưởng đây nè.",
      "welcome.help.win.title": "Thắng trận",
      "welcome.help.win.text":
        "Mỗi trận đánh BO{bestOf}: bên nào thắng {rounds} hiệp trước là thắng. Một hiệp dài tối đa {minutes} phút.",
      "welcome.help.play.title": "Bấm CHƠI",
      "welcome.help.play.text":
        "CHƠI mở chế độ trên thanh phía trên nó. Đấu nhanh tìm người chơi khác, hoặc mời bạn đấu bot tập nếu chưa có ai.",
      "welcome.help.fighter.title": "Chọn tướng",
      "welcome.help.fighter.text":
        "{count} tướng, mỗi tướng có đánh thường, ba chiêu và một tuyệt chiêu. Đổi tướng bằng mũi tên ở Sảnh; mục Tướng có đủ bộ chiêu và combo.",
      "welcome.help.practise.title": "Tập trước đã",
      "welcome.help.practise.text":
        "Tập solo đưa bạn vào sân với bia tập để thử mọi chiêu. Đấu AI mức Dễ là trận thật đầu tiên nhẹ nhàng.",
      "welcome.help.battle": "Chiến đấu",
      "welcome.help.battle.lead":
        "Bí kíp thắng trận. Tướng nào cũng theo luật này.",
      "welcome.help.attack.title": "Đánh liên tục",
      "welcome.help.attack.text":
        "Đánh thường không có hồi chiêu. Mỗi đòn trúng giảm {seconds} giây hồi chiêu cho cả ba chiêu.",
      "welcome.help.ultimate.title": "Nạp tuyệt chiêu",
      "welcome.help.ultimate.text":
        "Thanh vàng đầy dần khi bạn gây và nhận sát thương. Đầy rồi là chiêu thứ tư sẵn sàng. Thua một hiệp sẽ được nạp trước cho hiệp sau.",
      "welcome.help.ex.title": "Bùng nổ với EX",
      "welcome.help.ex.text":
        "Bấm tuyệt chiêu khi chưa đầy để kích EX ({cost}% thanh): chiêu kế tiếp mạnh hơn {damage}% và rộng hơn {radius}%.",
      "welcome.help.jump.title": "Lướt và nhảy",
      "welcome.help.jump.text":
        "Lướt (mỗi {seconds} giây) để né đạn. Nhảy qua những vùng đất phát sáng.",
      "welcome.help.cover.title": "Núp sau đá",
      "welcome.help.cover.text":
        "Khối đá chặn đạn, của bạn lẫn của đối thủ. Đánh vòng quanh chúng.",
      "welcome.help.orbs.title": "Nhặt ngọc",
      "welcome.help.orbs.text":
        "Ngọc xuất hiện ở trên và dưới sân. Ngọc xanh hồi {heal}% máu; ngọc vàng nạp {energy} tuyệt chiêu.",
      "welcome.help.ring.title": "Ở trong vòng an toàn",
      "welcome.help.ring.text":
        "Trong {seconds} giây cuối mỗi hiệp, vòng an toàn thu nhỏ về giữa. Ra ngoài là mất máu.",
      "welcome.help.time.title": "Khi hết giờ",
      "welcome.help.time.text":
        "Bên còn nhiều máu hơn thắng hiệp. Hoà thì đá hiệp phụ: ai cũng mất máu cho tới khi có người gục.",
      "welcome.help.controls": "Điều khiển",
      "welcome.help.controls.lead":
        "Cách điều khiển trên máy này. Đổi tab để xem loại khác.",
      "welcome.help.modes": "Chế độ",
      "welcome.help.modes.lead":
        "Mọi thứ nút CHƠI mở được. Chọn ở thanh phía trên nút CHƠI.",
      "welcome.help.quick.title": "Đấu nhanh",
      "welcome.help.quick.text":
        "1v1 với người chơi khác. Nếu chưa ai tìm trận, bạn được mời đấu bot trong lúc chờ.",
      "welcome.help.bots.title": "Đấu AI",
      "welcome.help.bots.text":
        "Bot Dễ, Thường hoặc Khó, BO5. Hai trận đầu ngắn hơn: một hiệp, rồi ai thắng hai trước. Đấu bot không bao giờ đổi hạng.",
      "welcome.help.rooms.title": "Phòng riêng",
      "welcome.help.rooms.text":
        "1v1, Đội 2v2 hoặc Hỗn chiến (3–4 người). Chia sẻ mã phòng; bạn bè vào chơi hoặc xem được.",
      "welcome.help.raids.title": "Raid Boss",
      "welcome.help.raids.text":
        "Lập đội (1–4 người) đánh boss khổng lồ. Trước trận mỗi người chọn {picks} trong {offer} phù chú. Đứng cạnh đồng đội bị hạ để hồi sinh họ. Boss dễ hơn cho người đi solo một lần tự hồi sinh.",
      "welcome.help.spire.title": "Spire",
      "welcome.help.spire.text":
        "Leo từng tầng, đánh các đợt Echo và một boss trên đỉnh mỗi khu. Chọn một phước lành sau mỗi tầng; tầng đã qua được lưu ngay.",
      "welcome.help.progress": "Tiến trình",
      "welcome.help.progress.lead":
        "Những gì bạn nhận khi chơi. Cấp độ không bao giờ đổi chỉ số chiến đấu.",
      "welcome.help.level.title": "Cấp độ và XP",
      "welcome.help.level.text":
        "Trận đấu, raid và nhiệm vụ cho XP. Lên cấp mở phần thưởng để mặc; trận nào cũng công bằng cho mọi người.",
      "welcome.help.missions.title": "Nhiệm vụ mỗi ngày",
      "welcome.help.missions.text":
        "Nhiệm vụ mới mỗi ngày, thưởng xu và XP. Chạm vào nhiệm vụ để xem chính xác cái gì được tính.",
      "welcome.help.journey.title": "Lộ trình",
      "welcome.help.journey.text":
        "Đường đua của mùa: chơi để leo bậc, mở khung và phần thưởng.",
      "welcome.help.ranks.title": "Xếp hạng",
      "welcome.help.ranks.text":
        "Đấu với người chơi khác làm đổi điểm hạng. Leo từ Sprout tới Legend: danh hiệu mỗi bậc là của bạn mãi mãi.",
      "welcome.help.shop.title": "Shop và Tủ đồ",
      "welcome.help.shop.text":
        "Tiêu xu vào skin và trang phục. Mặc đồ bạn có, cả quà raid, ở Tủ đồ.",
      "welcome.help.social": "Plaza & bạn bè",
      "welcome.help.social.lead": "Chơi cùng nhau, hoặc chỉ tụ tập chill thôi.",
      "welcome.help.plaza.title": "Plaza",
      "welcome.help.plaza.text":
        "Dạo quanh với người chơi khác, thả biểu cảm và chat. Plaza Hôm nay có nhiệm vụ nhỏ mỗi ngày (ghi bàn, chạy một vòng, hứng ngọc rơi) được trả xu.",
      "welcome.help.gifts.title": "Hộp quà",
      "welcome.help.gifts.text":
        "Ở Plaza, chạm nút quà (T) để tung hộp: ngọc trong đó dành cho người chơi gần bạn. Cứ {every} viên họ hứng là bạn nhận {coins} xu (tối đa {daily} mỗi ngày). Mỗi ngày bạn có {free} hộp; nhiệm vụ và cá hiếm cho thêm.",
      "welcome.help.catch.title": "Hứng ngọc",
      "welcome.help.catch.text":
        "Đi qua ngọc quà của người khác. Ngọc xu vàng cho {coins} xu ({daily} mỗi ngày). Hứng đủ {orbs} viên của một Mưa Ngọc để nhận hộp quà miễn phí. Hộp cầu vồng hiếm làm mọi người xung quanh lấp lánh.",
      "welcome.help.friends.title": "Bạn bè và nhóm",
      "welcome.help.friends.text":
        "Kết bạn, xem ai đang online, và mời họ từ ô trống ở Sảnh. Cả nhóm cùng đấu và cùng raid.",
      "welcome.help.chat.title": "Chat",
      "welcome.help.chat.text":
        "Nút chat cạnh hồ sơ: nói chuyện với nhóm, đội, phòng hoặc Plaza, và nhắn tin bạn bè.",
      "welcome.help.go.mode": "Chọn chế độ",
      "welcome.help.go.fighters": "Xem tướng",
      "welcome.help.go.practice": "Tập solo",
      "welcome.help.go.raids": "Mở Raid",
      "welcome.help.go.spire": "Mở Spire",
      "welcome.help.go.missions": "Mở Nhiệm vụ",
      "welcome.help.go.journey": "Mở Lộ trình",
      "welcome.help.go.ranks": "Mở Xếp hạng",
      "welcome.help.go.shop": "Mở Shop",
      "welcome.help.go.plaza": "Tới Plaza",
      "welcome.help.go.friends": "Mở Bạn bè",
      "welcome.help.go.keys": "Đổi phím",
      "welcome.help.device": "Thiết bị",
      "welcome.help.device.touch": "Cảm ứng",
      "welcome.help.device.keys": "Bàn phím",
      "welcome.help.device.pad": "Tay cầm",
      "welcome.help.touch.move": "Bên trái",
      "welcome.help.touch.moveWhat":
        "Kéo ở bất kỳ đâu nửa trái màn hình để di chuyển",
      "welcome.help.touch.attack": "Đánh",
      "welcome.help.touch.attackWhat":
        "Nút to. Giữ để đánh liên tục; tự ngắm kẻ địch gần nhất",
      "welcome.help.touch.skills": "Chiêu",
      "welcome.help.touch.skillsWhat":
        "Ba nút tròn; nút lớn thứ tư là tuyệt chiêu (hoặc EX khi chưa đầy)",
      "welcome.help.touch.dash": "Lướt · Nhảy",
      "welcome.help.touch.dashWhat": "Né đạn · nhảy qua đòn dưới đất",
      "welcome.help.touch.target": "Mục tiêu",
      "welcome.help.touch.targetWhat": "Nút tâm ngắm chọn kẻ địch để nhắm",
      "welcome.help.touch.settings": "Cài đặt",
      "welcome.help.touch.settingsWhat":
        "Bánh răng: âm thanh, đồ hoạ, điều khiển và nhiều nữa",
      "welcome.help.keys.move": "Di chuyển · Chuột để ngắm",
      "welcome.help.keys.movePad": "Di chuyển · Cần phải để ngắm",
      "welcome.help.keys.basic": "Đánh thường · giữ để đánh liên tục",
      "welcome.help.keys.skills":
        "Chiêu · phím cuối là tuyệt chiêu (hoặc EX khi chưa đầy)",
      "welcome.help.keys.skillsPreview":
        "Chiêu · phím cuối là tuyệt chiêu (hoặc EX khi chưa đầy) · giữ để xem trước, thả để tung",
      "welcome.help.keys.dash": "Lướt",
      "welcome.help.keys.jump": "Nhảy",
      "welcome.help.keys.settings": "Cài đặt · đổi phím ở mục Điều khiển",
      "welcome.controls.title": "Điều khiển",
      "welcome.controls.heading": "Tuỳ chỉnh theo ý bạn.",
      "welcome.controls.back": "Về Cài đặt",
      "welcome.controls.touch": "Cảm ứng",
      "welcome.controls.raidCourt": "Toàn sân khi raid",
      "welcome.controls.raidCourtHint":
        "Đánh boss thấy cả sân thay vì bám theo tướng của bạn. Tướng sẽ trông nhỏ hơn.",
      "welcome.controls.touchNote":
        "Joystick và nút tự vừa màn hình. Tự ngắm kẻ địch gần nhất; nút tâm ngắm để đổi mục tiêu.",
      "welcome.controls.more": "Bàn phím, chuột và tay cầm",
      "welcome.controls.cast": "Cách tung chiêu",
      "welcome.controls.cast.preview": "Xem trước khi ngắm",
      "welcome.controls.cast.previewHint":
        "Giữ phím chiêu để thấy chỗ trúng; thả ra để tung. Chạm nhanh là tung liền.",
      "welcome.controls.cast.instant": "Tung liền",
      "welcome.controls.cast.instantHint": "Bấm phím là chiêu ra ngay.",
      "welcome.controls.assist": "Hỗ trợ ngắm (chuột)",
      "welcome.controls.assistHint":
        "Đánh thường tự bắt vào đối thủ gần con trỏ. Chiêu luôn bay đúng chỗ bạn nhắm.",
      "welcome.controls.bindingsAria": "Gán phím",
      "welcome.controls.groupAria": "Phím {group}",
      "welcome.controls.group.movement": "Di chuyển",
      "welcome.controls.group.combat": "Chiến đấu",
      "welcome.controls.head.action": "Hành động",
      "welcome.controls.head.main": "Chính",
      "welcome.controls.head.backup": "Phụ",
      "welcome.controls.mainKeyAria": "{action}, phím chính",
      "welcome.controls.backupKeyAria": "{action}, phím phụ",
      "welcome.controls.action.up": "Đi lên",
      "welcome.controls.action.left": "Sang trái",
      "welcome.controls.action.down": "Đi xuống",
      "welcome.controls.action.right": "Sang phải",
      "welcome.controls.action.basic": "Đánh thường (giữ)",
      "welcome.controls.action.skill1": "Chiêu 1",
      "welcome.controls.action.skill2": "Chiêu 2",
      "welcome.controls.action.skill3": "Chiêu 3",
      "welcome.controls.action.skill4": "Tuyệt chiêu (chiêu 4)",
      "welcome.controls.action.dash": "Lướt",
      "welcome.controls.action.jump": "Nhảy",
      "welcome.controls.bindingNote":
        "Bấm vào một ô, rồi nhấn phím hoặc bấm nút chuột bạn muốn. Delete để xoá, Esc để huỷ.",
      "welcome.controls.reset": "Về mặc định",
      "welcome.controls.resetDone": "Đã về phím mặc định.",
      "welcome.controls.listening": "Nhấn một phím…",
      "welcome.controls.reserved":
        "{key} bị trình duyệt giữ rồi. Chọn phím khác nha.",
      "welcome.controls.clearedMain": "{action}: đã xoá phím chính.",
      "welcome.controls.clearedBackup": "{action}: đã xoá phím phụ.",
      "welcome.controls.bound": "{key} giờ là {action}.",
      "welcome.controls.boundTaken": "{key} giờ là {action} (lấy từ {from}).",
      "welcome.controls.pad": "Tay cầm",
      "welcome.controls.pad.connected": "Đã kết nối",
      "welcome.controls.pad.waiting":
        "Cắm hoặc ghép nối tay cầm rồi nhấn nút bất kỳ.",
      "welcome.controls.pad.menu": "Menu",
      "welcome.controls.pad.move": "Di chuyển",
      "welcome.controls.pad.aim": "Ngắm (để giữa: tự ngắm đối thủ gần nhất)",
    },
    es: {
      "welcome.cancel": "Cancelar",
      "welcome.requestFailed": "La solicitud falló.",
      "welcome.age.month": "Mes",
      "welcome.age.year": "Año",
      "welcome.age.cancel": "Cancelar",
      "welcome.age.continue": "Continuar",
      "welcome.tools.aria": "Opciones rápidas",
      "welcome.tools.menu": "MENÚ",
      "welcome.auth.login.title": "Qué bueno verte",
      "welcome.auth.login.lead": "Inicia sesión para volver a Elemental Plaza.",
      "welcome.auth.signup.title": "Crea tu cuenta",
      "welcome.auth.signup.lead":
        "Gratis. Tu nivel, skins y amigos te siguen a todos lados.",
      "welcome.auth.forgot.title": "Restablece tu contraseña",
      "welcome.auth.forgot.lead":
        "Escribe tu email y te mandamos un enlace de recuperación.",
      "welcome.auth.reset.title": "Elige una contraseña nueva",
      "welcome.auth.reset.lead": "Usa al menos 8 caracteres.",
      "welcome.auth.tabs": "Cuenta",
      "welcome.auth.login": "Iniciar sesión",
      "welcome.auth.signup": "Crear cuenta",
      "welcome.auth.displayName": "Nombre visible",
      "welcome.auth.displayName.placeholder": "Tu nombre",
      "welcome.auth.email": "Email",
      "welcome.auth.email.placeholder": "Tu email",
      "welcome.auth.password": "Contraseña",
      "welcome.auth.newPassword": "Contraseña nueva",
      "welcome.auth.password.placeholder": "Mín. 8",
      "welcome.auth.confirmPassword": "Confirmar contraseña",
      "welcome.auth.confirmPassword.placeholder": "Repite",
      "welcome.auth.showPassword": "Mostrar contraseña",
      "welcome.auth.hidePassword": "Ocultar contraseña",
      "welcome.auth.remember": "Recordarme",
      "welcome.auth.forgot": "¿Olvidaste tu contraseña?",
      "welcome.auth.forgot.submit": "Enviar enlace",
      "welcome.auth.reset.submit": "Cambiar contraseña",
      "welcome.auth.or": "o",
      "welcome.auth.guest": "Modo invitado",
      "welcome.auth.guest.placeholder": "Apodo",
      "welcome.auth.guest.aria": "Apodo de invitado (opcional)",
      "welcome.auth.guest.note":
        "Sin email. Guarda tu cuenta luego desde tu perfil para no perder tu progreso.",
      "welcome.auth.back": "← Volver a iniciar sesión",
      "welcome.auth.appleReveal": "¿Te registraste con Apple?",
      "welcome.auth.apple": "Continuar con Apple",
      "welcome.auth.unavailable":
        "Ahorita no se puede iniciar sesión. Intenta más tarde.",
      "welcome.auth.signingIn": "Iniciando sesión…",
      "welcome.auth.appleFailed": "No se pudo iniciar sesión con Apple.",
      "welcome.auth.guest.wait": "Preparando tu pase de invitado…",
      "welcome.auth.guest.off":
        "El modo invitado aún no está activo. Regístrate o inicia sesión.",
      "welcome.auth.mismatch": "Las contraseñas no coinciden.",
      "welcome.auth.nameNotAllowed":
        "Ese nombre no se permite. Elige otro, porfa.",
      "welcome.auth.wait": "Un momentito…",
      "welcome.auth.created": "Cuenta creada. Ya iniciaste sesión.",
      "welcome.auth.confirmEmail":
        "Revisa tu email para confirmar tu cuenta y luego inicia sesión.",
      "welcome.auth.forgot.sent":
        "Si este email tiene cuenta, el enlace de recuperación llegará en un ratito.",
      "welcome.auth.reset.needLink":
        "Primero abre el enlace de recuperación de tu email.",
      "welcome.auth.reset.done": "Contraseña actualizada.",
      "welcome.auth.failed": "No se pudo iniciar sesión.",
      "welcome.auth.emailConfirmed":
        "Email confirmado. Ya puedes iniciar sesión.",
      "welcome.auth.profileFailed": "No se pudo cargar tu perfil.",
      "welcome.nav.shopCoins": "Tienda: {coins} monedas",
      "welcome.nav.shopUnlimited": "Tienda: monedas ilimitadas",
      "welcome.nav.shopYour": "Tienda: tus monedas",
      "welcome.nav.level": "Nv {level}",
      "welcome.nav.logout": "Cerrar sesión",
      "welcome.nav.signup": "Registrarse",
      "welcome.guestLogout.kicker": "Cuenta de invitado",
      "welcome.guestLogout.title": "¿Cerrar tu pase de invitado?",
      "welcome.guestLogout.text":
        "Las cuentas de invitado no se recuperan al cerrar sesión: perderías tus récords y títulos. Guarda tu cuenta con un email primero para conservarlos.",
      "welcome.guestLogout.save": "Guardar mi cuenta",
      "welcome.guestLogout.leave": "Cerrar sesión igual",
      "welcome.save.sent":
        "Revisa tu bandeja y confirma el email. Luego elige una contraseña con “¿Olvidaste tu contraseña?” en la pantalla de inicio, o sigue jugando aquí.",
      "welcome.block.kicker": "Bloquear jugador",
      "welcome.block.title": "¿Bloquear a {name}?",
      "welcome.block.friends": "Amigos",
      "welcome.block.friendsWhat": "Se elimina, con sus solicitudes",
      "welcome.block.requests": "Solicitudes e invitaciones",
      "welcome.block.requestsWhat": "Ya no te puede mandar ninguna",
      "welcome.block.plaza": "la Plaza",
      "welcome.block.plazaWhat": "No lo vas a ver",
      "welcome.block.note":
        "No se le avisa. Puedes desbloquearlo en Amigos → Recientes.",
      "welcome.block.confirm": "Bloquear",
      "welcome.photo.needAccount": "Crea una cuenta para usar tu propia foto.",
      "welcome.photo.saveFailed": "No se pudo guardar esa foto.",
      "welcome.avatar.pick": "Elige un avatar de la biblioteca.",
      "welcome.photoReport.kicker": "Reportar una foto",
      "welcome.photoReport.title": "¿Reportar la foto de {name}?",
      "welcome.photoReport.what": "Qué pasa",
      "welcome.photoReport.whatText":
        "Nuestro equipo la revisa. Las fotos que rompen las reglas se quitan.",
      "welcome.photoReport.confirm": "Reportar",
      "welcome.photoReport.done": "Gracias. La foto fue reportada.",
      "welcome.party.unavailable": "Los grupos no están disponibles.",
      "welcome.invites.unavailable": "Aquí no se puede invitar.",
      "welcome.raids.unavailable":
        "Los récords de raids aún no están disponibles.",
      "welcome.pets.failed": "No se pudieron cargar tus mascotas.",
      "welcome.fit.raidsFailed":
        "No se cargaron tus premios de raid. Cierra y vuelve a abrir para intentarlo.",
      "welcome.journey.unavailable":
        "Los niveles y temporadas aún no están disponibles.",
      "welcome.missions.unavailable": "Las misiones aún no están disponibles.",
      "welcome.accounts.unavailable": "Las cuentas no están disponibles.",
      "welcome.records.failed": "Ahorita no se pudieron cargar tus récords.",
      "welcome.ranks.failed": "No se pudo cargar la clasificación.",
      "welcome.ranks.friendsFailed":
        "No se pudieron cargar los rangos de tus amigos.",
      "welcome.session.shop":
        "Tu sesión cambió. Vuelve a abrir la Tienda para seguir.",
      "welcome.session.journey":
        "Tu sesión cambió. Vuelve a abrir la Travesía.",
      "welcome.session.missions": "Tu sesión cambió. Vuelve a abrir Misiones.",
      "welcome.session.card": "Tu sesión cambió. Vuelve a abrir tu tarjeta.",
      "welcome.session.friendCard":
        "Tu sesión cambió. Vuelve a abrir la tarjeta.",
      "welcome.friends.now": "¡Ya son amigos!",
      "welcome.friends.already": "Ya son amigos.",
      "welcome.friends.sent": "Solicitud de amistad enviada.",
      "welcome.friends.sendFailed": "No se pudo enviar esa solicitud.",
      "welcome.friends.failed": "No se pudieron cargar tus amigos.",
      "welcome.friends.recentFailed":
        "No se pudieron cargar los jugadores recientes.",
      "welcome.friends.onlyFriends":
        "Solo los amigos pueden ver las partidas del otro.",
      "welcome.friends.incoming.one":
        "{name} quiere ser tu amigo. Abre Amigos para responder.",
      "welcome.friends.incoming.other":
        "{count} jugadores quieren ser tus amigos. Abre Amigos para responder.",
      "welcome.report.needLogin": "Inicia sesión para reportar un problema.",
      "welcome.report.kicker": "Ayúdanos a arreglarlo",
      "welcome.report.title": "Reportar un problema",
      "welcome.report.player": "Reportar a {name}",
      "welcome.report.intro":
        "Cuéntale a los admins qué pasó. Tu pantalla actual se incluye sola.",
      "welcome.report.intro.player":
        "Cuéntale a los admins qué pasó. Tu pantalla actual y a quién reportas se incluyen solos.",
      "welcome.report.intro.room":
        "Cuéntale a los admins qué pasó. Tu pantalla actual y el código de sala {room} se incluyen solos.",
      "welcome.report.intro.playerRoom":
        "Cuéntale a los admins qué pasó. Tu pantalla actual, a quién reportas y el código de sala {room} se incluyen solos.",
      "welcome.report.kind": "¿Qué tipo de problema?",
      "welcome.report.category.bug": "Bug o falla",
      "welcome.report.category.player": "Conducta de un jugador",
      "welcome.report.category.account": "Cuenta o inicio de sesión",
      "welcome.report.category.other": "Otra cosa",
      "welcome.report.what": "¿Qué pasó?",
      "welcome.report.placeholder": "¿Qué estabas haciendo y qué salió mal?",
      "welcome.report.send": "Enviar reporte",
      "welcome.report.thanks": "¡Gracias! Tu reporte les llegó a los admins.",
      "welcome.report.failed": "No se pudo enviar el reporte.",
      "welcome.shards.gained": "+{got} Void Shards · {fighter} {have}/{need}",
      "welcome.shards.ready":
        "+{got} Void Shards · {fighter} {have}/{need}: Mítico listo para desbloquear",
      "welcome.rival.beat": "¡Venciste a un rival! +{coins} monedas",
      "welcome.bounty.claimed": "Recompensa cobrada: +{coins} monedas",
      "welcome.bounty.onYou":
        "¡{wins} victorias seguidas! Hay recompensa por ti: {coins} monedas",
      "welcome.guide.title": "Primeros pasos",
      "welcome.guide.kicker": "{count} de {total}",
      "welcome.guide.cardKicker": "Primeros pasos · {count} de {total}",
      "welcome.guide.allDone": "Todo listo",
      "welcome.guide.bot.title": "Juega tu primera partida",
      "welcome.guide.bot.hint":
        "Una partida cortita contra un bot Fácil. Muévete, esquiva y usa tus habilidades.",
      "welcome.guide.raid.title": "Derrota a Cragmuff",
      "welcome.guide.raid.hint":
        "Tu primer jefe. Solito está bien: tienes un auto-revivir.",
      "welcome.guide.wear.title": "Ponte tu primer premio",
      "welcome.guide.wear.hint":
        "Cragmuff te da una entrada. Póntela en el Clóset.",
      "welcome.guide.lead":
        "Unos minutos para ver lo que trae el juego. En el orden que quieras; sáltate los que quieras.",
      "welcome.guide.leadDone":
        "Todo listo: ya probaste todo lo que un jugador nuevo necesita. ¡A divertirse!",
      "welcome.guide.done": "Hecho",
      "welcome.guide.go": "Ir",
      "welcome.guide.goAria": "{step}: ir",
      "welcome.guide.opensAt": "Se abre en el nivel {level}",
      "welcome.guide.footDone": "{count} de {total} hechos",
      "welcome.guide.footHidden":
        "{count} de {total} hechos · oculta en el Lobby",
      "welcome.guide.hide": "Ocultar guía",
      "welcome.guide.show": "Mostrar en el Lobby",
      "welcome.guide.complete": "Primeros pasos completos. ¡Estás listo!",
      "welcome.guide.progressToast":
        "Primeros pasos · {count} de {total} hechos",
      "welcome.tour.play.title": "Presiona JUGAR para pelear",
      "welcome.tour.play.text":
        "La barra sobre JUGAR elige qué juegas: Partida rápida, un bot, una sala privada, un raid de jefe o práctica.",
      "welcome.tour.rail.title": "Todo lo demás está aquí",
      "welcome.tour.rail.text":
        "Luchadores (cada kit y skin), Tienda, Raids, Misiones diarias, Rangos y Amigos. Los candados se abren al subir de nivel.",
      "welcome.tour.cards.title": "Tus metas de hoy",
      "welcome.tour.cards.text":
        "Tu siguiente paso (Primeros pasos, luego la Travesía de la temporada) y las misiones de hoy. Toca una tarjeta para abrirla.",
      "welcome.tour.fighter.title": "Tu luchador",
      "welcome.tour.fighter.text":
        "Las flechas cambian de luchador. Cada uno tiene su ataque básico, tres habilidades y una definitiva.",
      "welcome.tour.scenes.title": "Lobby y Plaza",
      "welcome.tour.scenes.text":
        "La Plaza es para pasear con otros jugadores, con misioncitas diarias que dan monedas.",
      "welcome.tour.menu.title": "Ajustes y ayuda",
      "welcome.tour.menu.text":
        "El engrane abre Ajustes. Su pestaña Ayuda tiene Cómo jugar, Controles y Primeros pasos; desde Cómo jugar puedes repetir este tour.",
      "welcome.tour.skip": "Saltar tour",
      "welcome.tour.back": "Atrás",
      "welcome.tour.next": "Siguiente",
      "welcome.tour.done": "Entendido",
      "welcome.help.title": "Cómo jugar",
      "welcome.help.topics": "Temas",
      "welcome.help.replayTour": "Repetir el tour del Lobby",
      "welcome.help.guide": "Primeros pasos",
      "welcome.help.basics": "Básico",
      "welcome.help.basics.lead":
        "Batallas en tiempo real entre luchadores elementales. Esta es toda la idea.",
      "welcome.help.win.title": "Gana la partida",
      "welcome.help.win.text":
        "Una partida es al mejor de {bestOf}: el primer lado en ganar {rounds} rondas se la lleva. Una ronda dura hasta {minutes} minutos.",
      "welcome.help.play.title": "Presiona JUGAR",
      "welcome.help.play.text":
        "JUGAR inicia el modo de la barra de arriba. Partida rápida busca a otro jugador, o te ofrece un bot de práctica si no hay nadie.",
      "welcome.help.fighter.title": "Elige luchador",
      "welcome.help.fighter.text":
        "{count} luchadores, cada uno con ataque básico, tres habilidades y una definitiva. Cambia con las flechas del Lobby; Luchadores muestra cada kit y su combo.",
      "welcome.help.practise.title": "Practica primero",
      "welcome.help.practise.text":
        "Práctica solo te pone en una cancha con un blanco para probar cada habilidad. Vs IA Fácil es una primera partida real tranquilita.",
      "welcome.help.battle": "Combate",
      "welcome.help.battle.lead":
        "Lo que gana peleas. Todos los luchadores siguen estas reglas.",
      "welcome.help.attack.title": "No dejes de atacar",
      "welcome.help.attack.text":
        "Los ataques básicos no tienen enfriamiento. Cada uno que conecta le quita {seconds} s al enfriamiento de tus tres habilidades.",
      "welcome.help.ultimate.title": "Carga tu definitiva",
      "welcome.help.ultimate.text":
        "El medidor dorado se llena al hacer y recibir daño. Lleno, tu cuarta habilidad está lista. Perder una ronda te da ventaja para la siguiente.",
      "welcome.help.ex.title": "Potencia con EX",
      "welcome.help.ex.text":
        "Presiona la definitiva antes de que se llene para armar EX ({cost}% del medidor): tu siguiente habilidad pega {damage}% más fuerte y {radius}% más amplia.",
      "welcome.help.jump.title": "Impulso y salto",
      "welcome.help.jump.text":
        "El impulso (cada {seconds} s) esquiva disparos. Salta sobre las zonas brillantes del suelo.",
      "welcome.help.cover.title": "Cúbrete",
      "welcome.help.cover.text":
        "Los bloques de piedra frenan disparos, tuyos y suyos. Pelea alrededor de ellos.",
      "welcome.help.orbs.title": "Agarra los orbes",
      "welcome.help.orbs.text":
        "Aparecen orbes arriba y abajo de la cancha. El verde cura {heal}% de vida; el dorado da {energy} de carga de definitiva.",
      "welcome.help.ring.title": "Quédate en el anillo",
      "welcome.help.ring.text":
        "En los últimos {seconds} segundos de una ronda, el círculo seguro se encoge al centro. Afuera pierdes vida.",
      "welcome.help.time.title": "Cuando se acaba el tiempo",
      "welcome.help.time.text":
        "Gana la ronda el lado con más vida. Un empate va a tiempo extra: todos pierden vida hasta que alguien cae.",
      "welcome.help.controls": "Controles",
      "welcome.help.controls.lead":
        "Tus controles en este dispositivo. Cambia para ver los demás.",
      "welcome.help.modes": "Modos",
      "welcome.help.modes.lead":
        "Todo lo que JUGAR puede iniciar. Elígelo en la barra sobre JUGAR.",
      "welcome.help.quick.title": "Partida rápida",
      "welcome.help.quick.text":
        "Un 1v1 contra otro jugador. Si nadie está buscando, te ofrecemos un bot para entrenar mientras esperas.",
      "welcome.help.bots.title": "Vs IA",
      "welcome.help.bots.text":
        "Bots Fácil, Normal o Difícil, al mejor de cinco. Tus dos primeras son más cortas: una ronda, luego al mejor de tres. Las partidas contra bots nunca cambian tu rango.",
      "welcome.help.rooms.title": "Salas privadas",
      "welcome.help.rooms.text":
        "1v1, Equipos 2v2 o Todos contra todos (3–4 jugadores). Comparte el código de sala; tus amigos pueden unirse o ver.",
      "welcome.help.raids.title": "Raids de jefe",
      "welcome.help.raids.text":
        "Únete en equipo (1–4 jugadores) contra un jefe gigante. Antes de pelear, cada uno elige {picks} de {offer} ritos. Quédate junto a un aliado caído para revivirlo. Los jefes más fáciles le dan un auto-revivir a quien va solo.",
      "welcome.help.spire.title": "La Spire",
      "welcome.help.spire.text":
        "Una escalada, piso por piso, contra oleadas de Ecos y un jefe en la cima de cada zona. Elige una bendición tras cada piso; los pisos superados se guardan al instante.",
      "welcome.help.progress": "Progreso",
      "welcome.help.progress.lead":
        "Lo que ganas jugando. Los niveles nunca cambian las estadísticas de combate.",
      "welcome.help.level.title": "Nivel y XP",
      "welcome.help.level.text":
        "Partidas, raids y misiones dan XP. Los niveles desbloquean premios para lucir; la pelea sigue justa para todos.",
      "welcome.help.missions.title": "Misiones diarias",
      "welcome.help.missions.text":
        "Misiones nuevas cada día, pagadas en monedas y XP. Toca una misión para ver exactamente qué cuenta.",
      "welcome.help.journey.title": "Travesía",
      "welcome.help.journey.text":
        "El camino de la temporada: juega para subir sus niveles y desbloquear marcos y premios.",
      "welcome.help.ranks.title": "Rangos",
      "welcome.help.ranks.text":
        "Las partidas contra otros jugadores cambian tu puntuación. Sube de Sprout a Legend: el título de cada nivel es tuyo para siempre.",
      "welcome.help.shop.title": "Tienda y Clóset",
      "welcome.help.shop.text":
        "Gasta monedas en skins y looks. Ponte lo que tengas, premios de raid incluidos, en el Clóset.",
      "welcome.help.social": "Plaza y amigos",
      "welcome.help.social.lead": "Jueguen juntos, o nomás pasen el rato.",
      "welcome.help.plaza.title": "La Plaza",
      "welcome.help.plaza.text":
        "Pasea con otros jugadores, usa gestos y chatea. Plaza Hoy tiene misioncitas diarias (un gol, una vuelta, atrapar orbes que caen) que dan monedas.",
      "welcome.help.gifts.title": "Cajas de regalo",
      "welcome.help.gifts.text":
        "En la Plaza, toca el botón de regalo (T) para lanzar una caja: sus orbes son para los jugadores cerca de ti. Cada {every} que atrapan te dan {coins} monedas (hasta {daily} al día). Tienes {free} al día; las misiones y los peces raros dan más.",
      "welcome.help.catch.title": "Atrapa los orbes",
      "welcome.help.catch.text":
        "Pasa sobre los orbes de regalo de otros. Un orbe de moneda dorada da {coins} monedas ({daily} al día). Atrapa los {orbs} orbes de una Lluvia de Orbes para una caja de regalo gratis. Una rara caja arcoíris hace brillar a todos los que están cerca.",
      "welcome.help.friends.title": "Amigos y grupos",
      "welcome.help.friends.text":
        "Agrega amigos, mira quién está en línea e invítalos desde los lugares vacíos del Lobby. Un grupo juega y hace raids junto.",
      "welcome.help.chat.title": "Chat",
      "welcome.help.chat.text":
        "El botón de chat junto a tu perfil: habla con tu grupo, tu equipo, la sala o la Plaza, y manda mensajes a amigos.",
      "welcome.help.go.mode": "Elegir modo",
      "welcome.help.go.fighters": "Ver luchadores",
      "welcome.help.go.practice": "Práctica solo",
      "welcome.help.go.raids": "Abrir Raids",
      "welcome.help.go.spire": "Abrir la Spire",
      "welcome.help.go.missions": "Abrir Misiones",
      "welcome.help.go.journey": "Abrir Travesía",
      "welcome.help.go.ranks": "Abrir Rangos",
      "welcome.help.go.shop": "Abrir Tienda",
      "welcome.help.go.plaza": "Ir a la Plaza",
      "welcome.help.go.friends": "Abrir Amigos",
      "welcome.help.go.keys": "Cambiar teclas",
      "welcome.help.device": "Dispositivo",
      "welcome.help.device.touch": "Táctil",
      "welcome.help.device.keys": "Teclado",
      "welcome.help.device.pad": "Control",
      "welcome.help.touch.move": "Lado izquierdo",
      "welcome.help.touch.moveWhat":
        "Arrastra en cualquier parte de la mitad izquierda para moverte",
      "welcome.help.touch.attack": "Ataque",
      "welcome.help.touch.attackWhat":
        "El botón grande. Mantenlo para seguir atacando; apunta al enemigo más cercano",
      "welcome.help.touch.skills": "Habilidades",
      "welcome.help.touch.skillsWhat":
        "Los tres botones redondos; el cuarto, grande, es tu definitiva (o EX antes de llenarse)",
      "welcome.help.touch.dash": "Impulso · Salto",
      "welcome.help.touch.dashWhat":
        "Esquiva disparos · salta ataques del suelo",
      "welcome.help.touch.target": "Objetivo",
      "welcome.help.touch.targetWhat": "La mira elige a qué enemigo apuntar",
      "welcome.help.touch.settings": "Ajustes",
      "welcome.help.touch.settingsWhat":
        "El engrane: sonido, gráficos, controles y más",
      "welcome.help.keys.move": "Moverte · El mouse apunta",
      "welcome.help.keys.movePad": "Moverte · El stick derecho apunta",
      "welcome.help.keys.basic": "Ataque básico · mantén para seguir atacando",
      "welcome.help.keys.skills":
        "Habilidades · la última es tu definitiva (o EX antes de llenarse)",
      "welcome.help.keys.skillsPreview":
        "Habilidades · la última es tu definitiva (o EX antes de llenarse) · mantén para ver, suelta para lanzar",
      "welcome.help.keys.dash": "Impulso",
      "welcome.help.keys.jump": "Salto",
      "welcome.help.keys.settings": "Ajustes · cambia teclas en Controles",
      "welcome.controls.title": "Controles",
      "welcome.controls.heading": "A tu manera.",
      "welcome.controls.back": "Volver a Ajustes",
      "welcome.controls.touch": "Táctil",
      "welcome.controls.raidCourt": "Cancha completa en raids",
      "welcome.controls.raidCourtHint":
        "Las peleas de jefe muestran toda la cancha en vez de seguir a tu luchador. Los luchadores se ven más pequeños.",
      "welcome.controls.touchNote":
        "El joystick y los botones se ajustan solos a tu pantalla. Apuntas al rival más cercano; el botón de mira elige otro.",
      "welcome.controls.more": "Teclado, mouse y control",
      "welcome.controls.cast": "Lanzar habilidades",
      "welcome.controls.cast.preview": "Vista previa",
      "welcome.controls.cast.previewHint":
        "Mantén una tecla de habilidad para ver dónde cae; suelta para lanzar. Un toque rápido la lanza al instante.",
      "welcome.controls.cast.instant": "Instantáneo",
      "welcome.controls.cast.instantHint":
        "Se lanza en cuanto presionas la tecla.",
      "welcome.controls.assist": "Asistencia de mira (mouse)",
      "welcome.controls.assistHint":
        "Los ataques básicos se pegan a un rival cerca de tu cursor. Las habilidades van siempre justo donde apuntas.",
      "welcome.controls.bindingsAria": "Asignación de teclas",
      "welcome.controls.groupAria": "Teclas de {group}",
      "welcome.controls.group.movement": "Movimiento",
      "welcome.controls.group.combat": "Combate",
      "welcome.controls.head.action": "Acción",
      "welcome.controls.head.main": "Principal",
      "welcome.controls.head.backup": "Alterna",
      "welcome.controls.mainKeyAria": "{action}, tecla principal",
      "welcome.controls.backupKeyAria": "{action}, tecla alterna",
      "welcome.controls.action.up": "Arriba",
      "welcome.controls.action.left": "Izquierda",
      "welcome.controls.action.down": "Abajo",
      "welcome.controls.action.right": "Derecha",
      "welcome.controls.action.basic": "Ataque básico (mantener)",
      "welcome.controls.action.skill1": "Habilidad 1",
      "welcome.controls.action.skill2": "Habilidad 2",
      "welcome.controls.action.skill3": "Habilidad 3",
      "welcome.controls.action.skill4": "Definitiva (habilidad 4)",
      "welcome.controls.action.dash": "Impulso",
      "welcome.controls.action.jump": "Salto",
      "welcome.controls.bindingNote":
        "Haz clic en una casilla y presiona una tecla, o haz clic con el botón del mouse que quieras. Supr la borra, Esc cancela.",
      "welcome.controls.reset": "Restablecer",
      "welcome.controls.resetDone": "De vuelta a las teclas de siempre.",
      "welcome.controls.listening": "Presiona una tecla…",
      "welcome.controls.reserved":
        "{key} la usa el navegador. Elige otra tecla.",
      "welcome.controls.clearedMain": "{action}: tecla principal borrada.",
      "welcome.controls.clearedBackup": "{action}: tecla alterna borrada.",
      "welcome.controls.bound": "{key} ahora es {action}.",
      "welcome.controls.boundTaken":
        "{key} ahora es {action} (se la quitó a {from}).",
      "welcome.controls.pad": "Control",
      "welcome.controls.pad.connected": "Conectado",
      "welcome.controls.pad.waiting":
        "Conecta o empareja un control y presiona cualquier botón.",
      "welcome.controls.pad.menu": "Menú",
      "welcome.controls.pad.move": "Moverte",
      "welcome.controls.pad.aim":
        "Apuntar (al centro: apunta al rival más cercano)",
    },
    "zh-Hans": {
      "welcome.cancel": "取消",
      "welcome.requestFailed": "请求失败了。",
      "welcome.age.month": "月",
      "welcome.age.year": "年",
      "welcome.age.cancel": "取消",
      "welcome.age.continue": "继续",
      "welcome.tools.aria": "快捷选项",
      "welcome.tools.menu": "菜单",
      "welcome.auth.login.title": "欢迎回来",
      "welcome.auth.login.lead": "登录，回到 Elemental Plaza。",
      "welcome.auth.signup.title": "创建账号",
      "welcome.auth.signup.lead": "免费畅玩。等级、皮肤和好友走到哪跟到哪。",
      "welcome.auth.forgot.title": "重置密码",
      "welcome.auth.forgot.lead": "输入邮箱，我们会发一个找回链接给你。",
      "welcome.auth.reset.title": "设置新密码",
      "welcome.auth.reset.lead": "至少 8 个字符。",
      "welcome.auth.tabs": "账号",
      "welcome.auth.login": "登录",
      "welcome.auth.signup": "注册",
      "welcome.auth.displayName": "昵称",
      "welcome.auth.displayName.placeholder": "你的名字",
      "welcome.auth.email": "邮箱",
      "welcome.auth.email.placeholder": "你的邮箱",
      "welcome.auth.password": "密码",
      "welcome.auth.newPassword": "新密码",
      "welcome.auth.password.placeholder": "8 位起",
      "welcome.auth.confirmPassword": "确认密码",
      "welcome.auth.confirmPassword.placeholder": "重复",
      "welcome.auth.showPassword": "显示密码",
      "welcome.auth.hidePassword": "隐藏密码",
      "welcome.auth.remember": "记住我",
      "welcome.auth.forgot": "忘记密码？",
      "welcome.auth.forgot.submit": "发送找回链接",
      "welcome.auth.reset.submit": "更新密码",
      "welcome.auth.or": "或",
      "welcome.auth.guest": "游客试玩",
      "welcome.auth.guest.placeholder": "昵称",
      "welcome.auth.guest.aria": "游客昵称（选填）",
      "welcome.auth.guest.note":
        "不用邮箱。之后在个人资料里保存账号，进度就不会丢。",
      "welcome.auth.back": "← 返回登录",
      "welcome.auth.appleReveal": "用 Apple 注册的？",
      "welcome.auth.apple": "通过 Apple 继续",
      "welcome.auth.unavailable": "暂时无法登录，请稍后再试。",
      "welcome.auth.signingIn": "正在登录…",
      "welcome.auth.appleFailed": "通过 Apple 登录失败。",
      "welcome.auth.guest.wait": "正在准备你的游客通行证…",
      "welcome.auth.guest.off": "游客模式还没开放，请注册或登录。",
      "welcome.auth.mismatch": "两次密码不一致。",
      "welcome.auth.nameNotAllowed": "这个名字不能用哦，换一个吧。",
      "welcome.auth.wait": "请稍等…",
      "welcome.auth.created": "账号创建成功，已登录。",
      "welcome.auth.confirmEmail": "去邮箱确认账号，然后登录吧。",
      "welcome.auth.forgot.sent": "如果这个邮箱有账号，找回链接马上就到。",
      "welcome.auth.reset.needLink": "请先打开邮件里的密码找回链接。",
      "welcome.auth.reset.done": "密码已更新。",
      "welcome.auth.failed": "登录失败。",
      "welcome.auth.emailConfirmed": "邮箱已确认，现在可以登录啦。",
      "welcome.auth.profileFailed": "无法加载你的资料。",
      "welcome.nav.shopCoins": "商店：{coins} 金币",
      "welcome.nav.shopUnlimited": "商店：无限金币",
      "welcome.nav.shopYour": "商店：你的金币",
      "welcome.nav.level": "Lv {level}",
      "welcome.nav.logout": "退出登录",
      "welcome.nav.signup": "注册",
      "welcome.guestLogout.kicker": "游客账号",
      "welcome.guestLogout.title": "退出游客通行证？",
      "welcome.guestLogout.text":
        "游客账号退出后就找不回了：你的战绩和称号都会丢失。先用邮箱保存账号才能留住它们。",
      "welcome.guestLogout.save": "保存我的账号",
      "welcome.guestLogout.leave": "仍然退出",
      "welcome.save.sent":
        "去收件箱确认邮件。然后在登录页用「忘记密码？」设置密码，或者继续在这里玩。",
      "welcome.block.kicker": "屏蔽玩家",
      "welcome.block.title": "屏蔽 {name}？",
      "welcome.block.friends": "好友",
      "welcome.block.friendsWhat": "会被删除，连同所有申请",
      "welcome.block.requests": "申请和邀请",
      "welcome.block.requestsWhat": "对方无法再发给你",
      "welcome.block.plaza": "广场",
      "welcome.block.plazaWhat": "你看不到对方",
      "welcome.block.note": "对方不会收到通知。可以在 好友 → 最近 里解除屏蔽。",
      "welcome.block.confirm": "屏蔽",
      "welcome.photo.needAccount": "创建账号后才能用自己的照片。",
      "welcome.photo.saveFailed": "这张照片没能保存。",
      "welcome.avatar.pick": "从头像库里选一个吧。",
      "welcome.photoReport.kicker": "举报照片",
      "welcome.photoReport.title": "举报 {name} 的照片？",
      "welcome.photoReport.what": "接下来",
      "welcome.photoReport.whatText": "我们的团队会查看。违规照片会被移除。",
      "welcome.photoReport.confirm": "举报",
      "welcome.photoReport.done": "谢谢，照片已举报。",
      "welcome.party.unavailable": "暂时无法组队。",
      "welcome.invites.unavailable": "这里暂时不能邀请。",
      "welcome.raids.unavailable": "团本记录暂时还没有。",
      "welcome.pets.failed": "宠物加载失败。",
      "welcome.fit.raidsFailed": "团本奖励加载失败。关掉再打开试试。",
      "welcome.journey.unavailable": "等级和赛季暂时还没有。",
      "welcome.missions.unavailable": "任务暂时还没有。",
      "welcome.accounts.unavailable": "账号功能暂时不可用。",
      "welcome.records.failed": "暂时加载不了你的战绩。",
      "welcome.ranks.failed": "排行榜加载失败。",
      "welcome.ranks.friendsFailed": "好友段位加载失败。",
      "welcome.session.shop": "登录状态变了，重新打开商店继续吧。",
      "welcome.session.journey": "登录状态变了，重新打开征程吧。",
      "welcome.session.missions": "登录状态变了，重新打开任务吧。",
      "welcome.session.card": "登录状态变了，重新打开你的名片吧。",
      "welcome.session.friendCard": "登录状态变了，重新打开名片吧。",
      "welcome.friends.now": "你们已经是好友啦！",
      "welcome.friends.already": "你们本来就是好友啦。",
      "welcome.friends.sent": "好友申请已发送。",
      "welcome.friends.sendFailed": "申请没能发送。",
      "welcome.friends.failed": "好友列表加载失败。",
      "welcome.friends.recentFailed": "最近玩家加载失败。",
      "welcome.friends.onlyFriends": "只有好友才能互看对战记录。",
      "welcome.friends.incoming.one": "{name} 想加你好友。打开好友来回复吧。",
      "welcome.friends.incoming.other":
        "{count} 位玩家想加你好友。打开好友来回复吧。",
      "welcome.report.needLogin": "登录后才能反馈问题。",
      "welcome.report.kicker": "帮我们修好它",
      "welcome.report.title": "反馈问题",
      "welcome.report.player": "举报 {name}",
      "welcome.report.intro": "告诉管理员发生了什么。当前画面会自动附上。",
      "welcome.report.intro.player":
        "告诉管理员发生了什么。当前画面和被举报的人会自动附上。",
      "welcome.report.intro.room":
        "告诉管理员发生了什么。当前画面和房间码 {room} 会自动附上。",
      "welcome.report.intro.playerRoom":
        "告诉管理员发生了什么。当前画面、被举报的人和房间码 {room} 会自动附上。",
      "welcome.report.kind": "什么类型的问题？",
      "welcome.report.category.bug": "Bug 或故障",
      "welcome.report.category.player": "玩家行为",
      "welcome.report.category.account": "账号或登录",
      "welcome.report.category.other": "其他",
      "welcome.report.what": "发生了什么？",
      "welcome.report.placeholder": "你当时在做什么，哪里出错了？",
      "welcome.report.send": "发送反馈",
      "welcome.report.thanks": "谢谢！你的反馈已经送到管理员手里了。",
      "welcome.report.failed": "反馈发送失败。",
      "welcome.shards.gained": "+{got} Void Shards · {fighter} {have}/{need}",
      "welcome.shards.ready":
        "+{got} Void Shards · {fighter} {have}/{need}：神话可以解锁啦",
      "welcome.rival.beat": "你打败了宿敌！+{coins} 金币",
      "welcome.bounty.claimed": "领取悬赏：+{coins} 金币",
      "welcome.bounty.onYou": "{wins} 连胜！你被悬赏了：{coins} 金币",
      "welcome.guide.title": "新手指引",
      "welcome.guide.kicker": "{count}/{total}",
      "welcome.guide.cardKicker": "新手指引 · {count}/{total}",
      "welcome.guide.allDone": "全部完成",
      "welcome.guide.bot.title": "打第一场对战",
      "welcome.guide.bot.hint": "和简单人机打一场短局。移动、闪避、放技能。",
      "welcome.guide.raid.title": "击败 Cragmuff",
      "welcome.guide.raid.hint": "你的第一个首领。单刷也行：有一次自我复活。",
      "welcome.guide.wear.title": "穿上第一份奖励",
      "welcome.guide.wear.hint": "Cragmuff 会送你一个登场动画。去衣橱穿上吧。",
      "welcome.guide.lead": "花几分钟看看游戏里都有啥。顺序随意，想跳就跳。",
      "welcome.guide.leadDone": "搞定啦：新手需要的都试过了。玩得开心！",
      "welcome.guide.done": "完成",
      "welcome.guide.go": "前往",
      "welcome.guide.goAria": "{step}：前往",
      "welcome.guide.opensAt": "{level} 级开放",
      "welcome.guide.footDone": "已完成 {count}/{total}",
      "welcome.guide.footHidden": "已完成 {count}/{total} · 已从大厅隐藏",
      "welcome.guide.hide": "隐藏指引",
      "welcome.guide.show": "在大厅显示",
      "welcome.guide.complete": "新手指引全部完成，准备就绪！",
      "welcome.guide.progressToast": "新手指引 · 已完成 {count}/{total}",
      "welcome.tour.play.title": "点「开打」开始战斗",
      "welcome.tour.play.text":
        "「开打」上方的栏选择玩什么：快速匹配、人机、私人房间、首领团本或练习。",
      "welcome.tour.rail.title": "其他都在这里",
      "welcome.tour.rail.text":
        "英雄（全部技能组和皮肤）、商店、团本、每日任务、段位和好友。锁会随等级提升解开。",
      "welcome.tour.cards.title": "今日目标",
      "welcome.tour.cards.text":
        "你的下一步（新手指引，之后是赛季征程）和今日任务。点卡片就能打开。",
      "welcome.tour.fighter.title": "你的英雄",
      "welcome.tour.fighter.text":
        "用箭头切换英雄。每位英雄都有自己的普通攻击、三个技能和一个大招。",
      "welcome.tour.scenes.title": "大厅和广场",
      "welcome.tour.scenes.text":
        "广场是和其他玩家一起闲逛的地方，还有每日小任务能赚金币。",
      "welcome.tour.menu.title": "设置和帮助",
      "welcome.tour.menu.text":
        "齿轮打开设置。帮助页里有玩法介绍、操作和新手指引；玩法介绍里可以重看这个导览。",
      "welcome.tour.skip": "跳过导览",
      "welcome.tour.back": "上一步",
      "welcome.tour.next": "下一步",
      "welcome.tour.done": "知道啦",
      "welcome.help.title": "玩法介绍",
      "welcome.help.topics": "主题",
      "welcome.help.replayTour": "重看大厅导览",
      "welcome.help.guide": "新手指引",
      "welcome.help.basics": "基础",
      "welcome.help.basics.lead": "元素英雄之间的实时对战。核心玩法都在这里。",
      "welcome.help.win.title": "赢下对战",
      "welcome.help.win.text":
        "一场对战是 {bestOf} 局制：先赢 {rounds} 局的一方获胜。每局最长 {minutes} 分钟。",
      "welcome.help.play.title": "点「开打」",
      "welcome.help.play.text":
        "「开打」会开始上方栏里的模式。快速匹配会帮你找其他玩家，没人时会提供练习人机。",
      "welcome.help.fighter.title": "选个英雄",
      "welcome.help.fighter.text":
        "{count} 位英雄，每位都有普通攻击、三个技能和一个大招。在大厅用箭头切换；英雄页能看到所有技能组和连招。",
      "welcome.help.practise.title": "先练练手",
      "welcome.help.practise.text":
        "单人练习把你放到有训练靶的场地，每个技能都能试。人机简单是很温和的第一场实战。",
      "welcome.help.battle": "战斗",
      "welcome.help.battle.lead": "制胜要点。所有英雄都遵守这些规则。",
      "welcome.help.attack.title": "持续输出",
      "welcome.help.attack.text":
        "普通攻击没有冷却。每命中一次，三个技能的冷却减少 {seconds} 秒。",
      "welcome.help.ultimate.title": "充能大招",
      "welcome.help.ultimate.text":
        "金色能量条在造成和受到伤害时充能。充满后，第四个技能就绪。输掉一局，下一局会先给你一些充能。",
      "welcome.help.ex.title": "EX 强化",
      "welcome.help.ex.text":
        "能量没满时按大招可启动 EX（消耗 {cost}% 能量）：下一个技能伤害提高 {damage}%，范围扩大 {radius}%。",
      "welcome.help.jump.title": "冲刺和跳跃",
      "welcome.help.jump.text":
        "冲刺（每 {seconds} 秒）能躲子弹。跳跃可以越过发光的地面区域。",
      "welcome.help.cover.title": "找掩体",
      "welcome.help.cover.text":
        "石块会挡住子弹，你的和对手的都挡。绕着它们打。",
      "welcome.help.orbs.title": "抢能量球",
      "welcome.help.orbs.text":
        "能量球出现在场地上下两端。绿球回复 {heal}% 生命；金球提供 {energy} 大招能量。",
      "welcome.help.ring.title": "待在圈里",
      "welcome.help.ring.text":
        "每局最后 {seconds} 秒，安全圈会向中间缩小。在圈外会掉血。",
      "welcome.help.time.title": "时间到了",
      "welcome.help.time.text":
        "剩余生命多的一方赢下这局。平局进入加时：所有人持续掉血，直到有人倒下。",
      "welcome.help.controls": "操作",
      "welcome.help.controls.lead": "这台设备上的操作。切换可以看其他设备。",
      "welcome.help.modes": "模式",
      "welcome.help.modes.lead":
        "「开打」能开始的所有模式。在「开打」上方的栏里选择。",
      "welcome.help.quick.title": "快速匹配",
      "welcome.help.quick.text":
        "和其他玩家 1v1。如果没人在匹配，会给你一个人机陪练，边打边等。",
      "welcome.help.bots.title": "人机",
      "welcome.help.bots.text":
        "简单、普通或困难人机，五局三胜。前两场更短：先一局定胜负，再三局两胜。人机对战不会改变段位。",
      "welcome.help.rooms.title": "私人房间",
      "welcome.help.rooms.text":
        "1v1、2v2 组队或大乱斗（3–4 人）。分享房间码，好友可以加入或观战。",
      "welcome.help.raids.title": "首领团本",
      "welcome.help.raids.text":
        "组队（1–4 人）挑战巨型首领。开打前每人从 {offer} 个秘仪中选 {picks} 个。站在倒地的队友旁边就能复活他。较简单的首领会给单刷玩家一次自我复活。",
      "welcome.help.spire.title": "Spire",
      "welcome.help.spire.text":
        "一层一层往上爬，迎战一波波回响，每个区域顶端还有首领。每层结束后选一个祝福；通关的楼层立即保存。",
      "welcome.help.progress": "成长",
      "welcome.help.progress.lead":
        "玩游戏能赚到的东西。等级不会改变战斗数值。",
      "welcome.help.level.title": "等级和经验",
      "welcome.help.level.text":
        "对战、团本和任务都给经验。升级解锁可以穿戴的奖励；战斗对所有人都公平。",
      "welcome.help.missions.title": "每日任务",
      "welcome.help.missions.text":
        "每天都有新任务，奖励金币和经验。点任务就能看到具体怎么算。",
      "welcome.help.journey.title": "征程",
      "welcome.help.journey.text":
        "赛季的成长路线：玩游戏往上爬，解锁头像框和奖励。",
      "welcome.help.ranks.title": "段位",
      "welcome.help.ranks.text":
        "和其他玩家对战会改变你的积分。从 Sprout 一路爬到 Legend：每个段位的称号永久归你。",
      "welcome.help.shop.title": "商店和衣橱",
      "welcome.help.shop.text":
        "用金币买皮肤和外观。在衣橱里穿上你拥有的东西，包括团本奖励。",
      "welcome.help.social": "广场和好友",
      "welcome.help.social.lead": "一起玩，或者就是一起闲逛。",
      "welcome.help.plaza.title": "广场",
      "welcome.help.plaza.text":
        "和其他玩家一起闲逛、做表情、聊天。今日广场有每日小任务（进个球、跑一圈、接住掉落的球），能赚金币。",
      "welcome.help.gifts.title": "礼物盒",
      "welcome.help.gifts.text":
        "在广场点礼物按钮（T）扔出一个盒子：里面的球给你附近的玩家。他们每接住 {every} 个，你就得 {coins} 金币（每天最多 {daily}）。你每天有 {free} 个；任务和稀有鱼还能再给。",
      "welcome.help.catch.title": "接住球",
      "welcome.help.catch.text":
        "走过其他玩家的礼物球就能接。金币球给 {coins} 金币（每天 {daily} 个）。接住一场球雨的全部 {orbs} 个球，送你一个免费礼物盒。稀有彩虹盒会让附近所有人闪闪发光。",
      "welcome.help.friends.title": "好友和队伍",
      "welcome.help.friends.text":
        "加好友、看谁在线，在大厅的空位邀请他们。队伍可以一起对战、一起打团本。",
      "welcome.help.chat.title": "聊天",
      "welcome.help.chat.text":
        "个人资料旁边的聊天按钮：和队伍、队友、房间或广场聊天，也能私信好友。",
      "welcome.help.go.mode": "选择模式",
      "welcome.help.go.fighters": "查看英雄",
      "welcome.help.go.practice": "单人练习",
      "welcome.help.go.raids": "打开团本",
      "welcome.help.go.spire": "打开 Spire",
      "welcome.help.go.missions": "打开任务",
      "welcome.help.go.journey": "打开征程",
      "welcome.help.go.ranks": "打开段位",
      "welcome.help.go.shop": "打开商店",
      "welcome.help.go.plaza": "去广场",
      "welcome.help.go.friends": "打开好友",
      "welcome.help.go.keys": "修改按键",
      "welcome.help.device": "设备",
      "welcome.help.device.touch": "触屏",
      "welcome.help.device.keys": "键盘",
      "welcome.help.device.pad": "手柄",
      "welcome.help.touch.move": "左半屏",
      "welcome.help.touch.moveWhat": "在左半边任意位置拖动来移动",
      "welcome.help.touch.attack": "攻击",
      "welcome.help.touch.attackWhat":
        "大按钮。按住持续攻击；自动瞄准最近的敌人",
      "welcome.help.touch.skills": "技能",
      "welcome.help.touch.skillsWhat":
        "三个圆按钮；第四个大按钮是大招（没满时是 EX）",
      "welcome.help.touch.dash": "冲刺 · 跳跃",
      "welcome.help.touch.dashWhat": "躲子弹 · 跳过地面攻击",
      "welcome.help.touch.target": "目标",
      "welcome.help.touch.targetWhat": "准星按钮选择瞄准哪个敌人",
      "welcome.help.touch.settings": "设置",
      "welcome.help.touch.settingsWhat": "齿轮：声音、画面、操作等等",
      "welcome.help.keys.move": "移动 · 鼠标瞄准",
      "welcome.help.keys.movePad": "移动 · 右摇杆瞄准",
      "welcome.help.keys.basic": "普通攻击 · 按住持续攻击",
      "welcome.help.keys.skills": "技能 · 最后一个是大招（没满时是 EX）",
      "welcome.help.keys.skillsPreview":
        "技能 · 最后一个是大招（没满时是 EX）· 按住预览，松开释放",
      "welcome.help.keys.dash": "冲刺",
      "welcome.help.keys.jump": "跳跃",
      "welcome.help.keys.settings": "设置 · 在「操作」里改按键",
      "welcome.controls.title": "操作",
      "welcome.controls.heading": "怎么顺手怎么来。",
      "welcome.controls.back": "返回设置",
      "welcome.controls.touch": "触屏",
      "welcome.controls.raidCourt": "团本显示全场",
      "welcome.controls.raidCourtHint":
        "打首领时显示整个场地，而不是跟着你的英雄。英雄看起来会小一点。",
      "welcome.controls.touchNote":
        "摇杆和按钮会自动适配屏幕。自动瞄准最近的对手；准星按钮可以换一个。",
      "welcome.controls.more": "键盘、鼠标和手柄",
      "welcome.controls.cast": "技能释放",
      "welcome.controls.cast.preview": "瞄准预览",
      "welcome.controls.cast.previewHint":
        "按住技能键看落点；松开释放。轻点一下立即释放。",
      "welcome.controls.cast.instant": "立即释放",
      "welcome.controls.cast.instantHint": "按下按键就释放。",
      "welcome.controls.assist": "辅助瞄准（鼠标）",
      "welcome.controls.assistHint":
        "普通攻击会吸附到光标附近的对手。技能始终精准打向你瞄准的地方。",
      "welcome.controls.bindingsAria": "按键绑定",
      "welcome.controls.groupAria": "{group}按键",
      "welcome.controls.group.movement": "移动",
      "welcome.controls.group.combat": "战斗",
      "welcome.controls.head.action": "动作",
      "welcome.controls.head.main": "主键",
      "welcome.controls.head.backup": "备用",
      "welcome.controls.mainKeyAria": "{action}，主键",
      "welcome.controls.backupKeyAria": "{action}，备用键",
      "welcome.controls.action.up": "向上移动",
      "welcome.controls.action.left": "向左移动",
      "welcome.controls.action.down": "向下移动",
      "welcome.controls.action.right": "向右移动",
      "welcome.controls.action.basic": "普通攻击（按住）",
      "welcome.controls.action.skill1": "技能 1",
      "welcome.controls.action.skill2": "技能 2",
      "welcome.controls.action.skill3": "技能 3",
      "welcome.controls.action.skill4": "大招（技能 4）",
      "welcome.controls.action.dash": "冲刺",
      "welcome.controls.action.jump": "跳跃",
      "welcome.controls.bindingNote":
        "点一个格子，然后按一个键，或者用你想要的鼠标键点它。Delete 清除，Esc 取消。",
      "welcome.controls.reset": "恢复默认",
      "welcome.controls.resetDone": "已恢复默认按键。",
      "welcome.controls.listening": "请按一个键…",
      "welcome.controls.reserved": "{key} 被浏览器占用了，换一个键吧。",
      "welcome.controls.clearedMain": "{action}：主键已清除。",
      "welcome.controls.clearedBackup": "{action}：备用键已清除。",
      "welcome.controls.bound": "{key} 现在是{action}。",
      "welcome.controls.boundTaken":
        "{key} 现在是{action}（从{from}那里换过来）。",
      "welcome.controls.pad": "手柄",
      "welcome.controls.pad.connected": "已连接",
      "welcome.controls.pad.waiting": "插上或配对手柄，然后按任意键。",
      "welcome.controls.pad.menu": "菜单",
      "welcome.controls.pad.move": "移动",
      "welcome.controls.pad.aim": "瞄准（回中：瞄准最近的对手）",
    },
    ja: {
      "welcome.cancel": "キャンセル",
      "welcome.requestFailed": "リクエストに失敗したよ。",
      "welcome.age.month": "月",
      "welcome.age.year": "年",
      "welcome.age.cancel": "キャンセル",
      "welcome.age.continue": "続ける",
      "welcome.tools.aria": "クイックメニュー",
      "welcome.tools.menu": "メニュー",
      "welcome.auth.login.title": "おかえり！",
      "welcome.auth.login.lead": "ログインしてElemental Plazaに戻ろう。",
      "welcome.auth.signup.title": "アカウントを作成",
      "welcome.auth.signup.lead":
        "基本無料。レベルもスキンもフレンドも、どこでも一緒だよ。",
      "welcome.auth.forgot.title": "パスワードを再設定",
      "welcome.auth.forgot.lead":
        "メールアドレスを入れてね。再設定リンクを送るよ。",
      "welcome.auth.reset.title": "新しいパスワード",
      "welcome.auth.reset.lead": "8文字以上にしてね。",
      "welcome.auth.tabs": "アカウント",
      "welcome.auth.login": "ログイン",
      "welcome.auth.signup": "新規登録",
      "welcome.auth.displayName": "表示名",
      "welcome.auth.displayName.placeholder": "お名前",
      "welcome.auth.email": "メール",
      "welcome.auth.email.placeholder": "アドレス",
      "welcome.auth.password": "パスワード",
      "welcome.auth.newPassword": "新しいパスワード",
      "welcome.auth.password.placeholder": "8文字",
      "welcome.auth.confirmPassword": "パスワード確認",
      "welcome.auth.confirmPassword.placeholder": "再入力",
      "welcome.auth.showPassword": "パスワードを表示",
      "welcome.auth.hidePassword": "パスワードを隠す",
      "welcome.auth.remember": "ログインしたまま",
      "welcome.auth.forgot": "パスワードを忘れた？",
      "welcome.auth.forgot.submit": "リンクを送る",
      "welcome.auth.reset.submit": "パスワードを更新",
      "welcome.auth.or": "または",
      "welcome.auth.guest": "ゲストで遊ぶ",
      "welcome.auth.guest.placeholder": "あだ名",
      "welcome.auth.guest.aria": "ゲストのニックネーム（任意）",
      "welcome.auth.guest.note":
        "メール不要。あとでプロフィールから保存すれば、進行状況も残せるよ。",
      "welcome.auth.back": "← ログインに戻る",
      "welcome.auth.appleReveal": "Appleで登録した？",
      "welcome.auth.apple": "Appleで続ける",
      "welcome.auth.unavailable":
        "今はログインできないよ。少しあとでまた試してね。",
      "welcome.auth.signingIn": "ログイン中…",
      "welcome.auth.appleFailed": "Appleでのサインインに失敗したよ。",
      "welcome.auth.guest.wait": "ゲストパスを準備中…",
      "welcome.auth.guest.off":
        "ゲストプレイはまだオフだよ。登録かログインしてね。",
      "welcome.auth.mismatch": "パスワードが一致しないよ。",
      "welcome.auth.nameNotAllowed": "その名前は使えないよ。別の名前にしてね。",
      "welcome.auth.wait": "ちょっと待ってね…",
      "welcome.auth.created": "アカウントができたよ。ログイン済み！",
      "welcome.auth.confirmEmail":
        "メールを確認してアカウントを有効にしてから、ログインしてね。",
      "welcome.auth.forgot.sent":
        "このメールのアカウントがあれば、すぐに再設定リンクが届くよ。",
      "welcome.auth.reset.needLink": "先にメールの再設定リンクを開いてね。",
      "welcome.auth.reset.done": "パスワードを更新したよ。",
      "welcome.auth.failed": "ログインに失敗したよ。",
      "welcome.auth.emailConfirmed": "メールを確認できたよ。ログインしてね。",
      "welcome.auth.profileFailed": "プロフィールを読み込めなかったよ。",
      "welcome.nav.shopCoins": "ショップ：{coins}コイン",
      "welcome.nav.shopUnlimited": "ショップ：コイン無制限",
      "welcome.nav.shopYour": "ショップ：あなたのコイン",
      "welcome.nav.level": "Lv {level}",
      "welcome.nav.logout": "ログアウト",
      "welcome.nav.signup": "新規登録",
      "welcome.guestLogout.kicker": "ゲストアカウント",
      "welcome.guestLogout.title": "ゲストパスからログアウトする？",
      "welcome.guestLogout.text":
        "ゲストアカウントはログアウトすると戻せないよ。記録も称号もなくなっちゃう。残したいなら先にメールで保存してね。",
      "welcome.guestLogout.save": "アカウントを保存",
      "welcome.guestLogout.leave": "それでもログアウト",
      "welcome.save.sent":
        "受信箱を見てメールを確認してね。そのあとログイン画面の「パスワードを忘れた？」でパスワードを決めるか、このまま遊び続けてね。",
      "welcome.block.kicker": "プレイヤーをブロック",
      "welcome.block.title": "{name}をブロックする？",
      "welcome.block.friends": "フレンド",
      "welcome.block.friendsWhat": "申請ごと削除",
      "welcome.block.requests": "申請と招待",
      "welcome.block.requestsWhat": "あなたに送れなくなる",
      "welcome.block.plaza": "プラザ",
      "welcome.block.plazaWhat": "相手が見えなくなる",
      "welcome.block.note":
        "相手には通知されないよ。フレンド → 最近 から解除できるよ。",
      "welcome.block.confirm": "ブロック",
      "welcome.photo.needAccount": "自分の写真を使うにはアカウントを作ってね。",
      "welcome.photo.saveFailed": "その写真は保存できなかったよ。",
      "welcome.avatar.pick": "ライブラリからアバターを選んでね。",
      "welcome.photoReport.kicker": "写真を通報",
      "welcome.photoReport.title": "{name}の写真を通報する？",
      "welcome.photoReport.what": "このあと",
      "welcome.photoReport.whatText":
        "チームが確認するよ。ルール違反の写真は削除されるよ。",
      "welcome.photoReport.confirm": "通報",
      "welcome.photoReport.done": "ありがとう。写真を通報したよ。",
      "welcome.party.unavailable": "パーティーは今使えないよ。",
      "welcome.invites.unavailable": "ここでは招待できないよ。",
      "welcome.raids.unavailable": "レイドの記録はまだ使えないよ。",
      "welcome.pets.failed": "ペットを読み込めなかったよ。",
      "welcome.fit.raidsFailed":
        "レイド報酬を読み込めなかったよ。閉じてもう一度開いてみてね。",
      "welcome.journey.unavailable": "レベルとシーズンはまだ使えないよ。",
      "welcome.missions.unavailable": "ミッションはまだ使えないよ。",
      "welcome.accounts.unavailable": "アカウントは今使えないよ。",
      "welcome.records.failed": "今は記録を読み込めなかったよ。",
      "welcome.ranks.failed": "ランキングを読み込めなかったよ。",
      "welcome.ranks.friendsFailed": "フレンドのランクを読み込めなかったよ。",
      "welcome.session.shop":
        "セッションが変わったよ。ショップを開き直してね。",
      "welcome.session.journey": "セッションが変わったよ。旅路を開き直してね。",
      "welcome.session.missions":
        "セッションが変わったよ。ミッションを開き直してね。",
      "welcome.session.card":
        "セッションが変わったよ。プロフィールを開き直してね。",
      "welcome.session.friendCard":
        "セッションが変わったよ。カードを開き直してね。",
      "welcome.friends.now": "フレンドになったよ！",
      "welcome.friends.already": "もうフレンドだよ。",
      "welcome.friends.sent": "フレンド申請を送ったよ。",
      "welcome.friends.sendFailed": "申請を送れなかったよ。",
      "welcome.friends.failed": "フレンドを読み込めなかったよ。",
      "welcome.friends.recentFailed": "最近のプレイヤーを読み込めなかったよ。",
      "welcome.friends.onlyFriends": "試合を見られるのはフレンド同士だけだよ。",
      "welcome.friends.incoming.one":
        "{name}がフレンドになりたいって。フレンドを開いて返事してね。",
      "welcome.friends.incoming.other":
        "{count}人がフレンドになりたいって。フレンドを開いて返事してね。",
      "welcome.report.needLogin": "報告するにはログインしてね。",
      "welcome.report.kicker": "直すのを手伝って",
      "welcome.report.title": "不具合を報告",
      "welcome.report.player": "{name}を通報",
      "welcome.report.intro":
        "何があったか運営に教えてね。今の画面は自動で添付されるよ。",
      "welcome.report.intro.player":
        "何があったか運営に教えてね。今の画面と通報する相手は自動で添付されるよ。",
      "welcome.report.intro.room":
        "何があったか運営に教えてね。今の画面と部屋コード{room}は自動で添付されるよ。",
      "welcome.report.intro.playerRoom":
        "何があったか運営に教えてね。今の画面、通報する相手、部屋コード{room}は自動で添付されるよ。",
      "welcome.report.kind": "どんな問題？",
      "welcome.report.category.bug": "バグ・不具合",
      "welcome.report.category.player": "プレイヤーの行動",
      "welcome.report.category.account": "アカウント・ログイン",
      "welcome.report.category.other": "その他",
      "welcome.report.what": "何があった？",
      "welcome.report.placeholder": "何をしていて、何がおかしくなった？",
      "welcome.report.send": "報告を送る",
      "welcome.report.thanks": "ありがとう！報告は運営に届いたよ。",
      "welcome.report.failed": "報告を送れなかったよ。",
      "welcome.shards.gained": "+{got} Void Shards · {fighter} {have}/{need}",
      "welcome.shards.ready":
        "+{got} Void Shards · {fighter} {have}/{need}：ミシック解放OK",
      "welcome.rival.beat": "ライバルに勝った！+{coins}コイン",
      "welcome.bounty.claimed": "賞金ゲット：+{coins}コイン",
      "welcome.bounty.onYou": "{wins}連勝！賞金首になったよ：{coins}コイン",
      "welcome.guide.title": "はじめてガイド",
      "welcome.guide.kicker": "{count}/{total}",
      "welcome.guide.cardKicker": "はじめてガイド · {count}/{total}",
      "welcome.guide.allDone": "ぜんぶ完了",
      "welcome.guide.bot.title": "初めての試合",
      "welcome.guide.bot.hint":
        "かんたんBotとの短い試合。動いて、よけて、スキルを使おう。",
      "welcome.guide.raid.title": "Cragmuffを倒す",
      "welcome.guide.raid.hint":
        "初めてのボス。ソロでもOK：自己復活が1回あるよ。",
      "welcome.guide.wear.title": "初めての報酬を装備",
      "welcome.guide.wear.hint":
        "Cragmuffから登場演出がもらえるよ。衣装で装備してね。",
      "welcome.guide.lead":
        "数分でゲームの中身をチェック。順番は自由、スキップもOK。",
      "welcome.guide.leadDone":
        "準備バッチリ！新人さんに必要なことはぜんぶ試したよ。楽しんでね！",
      "welcome.guide.done": "完了",
      "welcome.guide.go": "行く",
      "welcome.guide.goAria": "{step}：行く",
      "welcome.guide.opensAt": "レベル{level}で解放",
      "welcome.guide.footDone": "{count}/{total} 完了",
      "welcome.guide.footHidden": "{count}/{total} 完了 · ロビーでは非表示",
      "welcome.guide.hide": "ガイドを隠す",
      "welcome.guide.show": "ロビーに表示",
      "welcome.guide.complete": "はじめてガイド完了。準備バッチリ！",
      "welcome.guide.progressToast": "はじめてガイド · {count}/{total} 完了",
      "welcome.tour.play.title": "「対戦」でバトル開始",
      "welcome.tour.play.text":
        "「対戦」の上のバーで遊ぶものを選ぶよ：クイック対戦、Bot、プライベート部屋、ボスレイド、練習。",
      "welcome.tour.rail.title": "ほかは全部ここ",
      "welcome.tour.rail.text":
        "キャラ（全スキルとスキン）、ショップ、レイド、デイリーミッション、ランク、フレンド。鍵はレベルアップで開くよ。",
      "welcome.tour.cards.title": "今日の目標",
      "welcome.tour.cards.text":
        "次のステップ（はじめてガイド、そのあとシーズンの旅路）と今日のミッション。カードをタップで開くよ。",
      "welcome.tour.fighter.title": "あなたのキャラ",
      "welcome.tour.fighter.text":
        "矢印でキャラを切り替え。それぞれ通常攻撃、スキル3つ、必殺技を持ってるよ。",
      "welcome.tour.scenes.title": "ロビーとプラザ",
      "welcome.tour.scenes.text":
        "プラザはほかのプレイヤーとお散歩できる広場。コインがもらえる小さなデイリークエストもあるよ。",
      "welcome.tour.menu.title": "設定とヘルプ",
      "welcome.tour.menu.text":
        "歯車で設定が開くよ。ヘルプタブに遊び方、操作、はじめてガイド。遊び方からこのツアーをもう一度見られるよ。",
      "welcome.tour.skip": "スキップ",
      "welcome.tour.back": "戻る",
      "welcome.tour.next": "次へ",
      "welcome.tour.done": "OK！",
      "welcome.help.title": "遊び方",
      "welcome.help.topics": "トピック",
      "welcome.help.replayTour": "ロビーツアーをもう一度",
      "welcome.help.guide": "はじめてガイド",
      "welcome.help.basics": "基本",
      "welcome.help.basics.lead":
        "属性キャラたちのリアルタイムバトル。まずはここから。",
      "welcome.help.win.title": "試合に勝つ",
      "welcome.help.win.text":
        "試合は{bestOf}本勝負：先に{rounds}ラウンド取った方の勝ち。1ラウンドは最大{minutes}分。",
      "welcome.help.play.title": "「対戦」を押す",
      "welcome.help.play.text":
        "「対戦」で上のバーのモードが始まるよ。クイック対戦はほかのプレイヤーを探して、誰もいなければ練習Botを用意するよ。",
      "welcome.help.fighter.title": "キャラを選ぶ",
      "welcome.help.fighter.text":
        "キャラは{count}体。それぞれ通常攻撃、スキル3つ、必殺技を持ってるよ。ロビーの矢印で切り替え、キャラ画面で全スキルとコンボをチェック。",
      "welcome.help.practise.title": "まずは練習",
      "welcome.help.practise.text":
        "ソロ練習では的のあるコートで全スキルを試せるよ。AI戦のかんたんは最初の本番にぴったり。",
      "welcome.help.battle": "バトル",
      "welcome.help.battle.lead":
        "勝つためのコツ。どのキャラもこのルールで戦うよ。",
      "welcome.help.attack.title": "攻撃し続けよう",
      "welcome.help.attack.text":
        "通常攻撃にクールダウンはなし。1発当てるごとにスキル3つのクールダウンが{seconds}秒縮むよ。",
      "welcome.help.ultimate.title": "必殺技をためる",
      "welcome.help.ultimate.text":
        "金のゲージはダメージを与えても受けてもたまるよ。満タンで4つめのスキルが使える。ラウンドを落とすと次は少したまった状態で始まるよ。",
      "welcome.help.ex.title": "EXでパワーアップ",
      "welcome.help.ex.text":
        "満タン前に必殺技を押すとEX発動（ゲージ{cost}%）：次のスキルが{damage}%強く、{radius}%広くなるよ。",
      "welcome.help.jump.title": "ダッシュとジャンプ",
      "welcome.help.jump.text":
        "ダッシュ（{seconds}秒ごと）で弾をよけよう。光る地面はジャンプで飛び越えて。",
      "welcome.help.cover.title": "物陰に隠れる",
      "welcome.help.cover.text":
        "石ブロックは弾を止めるよ。自分のも相手のも。うまく回り込もう。",
      "welcome.help.orbs.title": "オーブを取ろう",
      "welcome.help.orbs.text":
        "オーブはコートの上と下に出るよ。緑はHPを{heal}%回復、金は必殺技ゲージ{energy}。",
      "welcome.help.ring.title": "リングの中にいよう",
      "welcome.help.ring.text":
        "ラウンド最後の{seconds}秒、安全な円が真ん中に縮むよ。外にいるとHPが減るよ。",
      "welcome.help.time.title": "時間切れ",
      "welcome.help.time.text":
        "HPが多く残った方がラウンドの勝ち。同点なら延長戦：誰かが倒れるまで全員のHPが減るよ。",
      "welcome.help.controls": "操作",
      "welcome.help.controls.lead":
        "この端末での操作だよ。切り替えてほかも見てね。",
      "welcome.help.modes": "モード",
      "welcome.help.modes.lead":
        "「対戦」で始められるものぜんぶ。「対戦」の上のバーで選んでね。",
      "welcome.help.quick.title": "クイック対戦",
      "welcome.help.quick.text":
        "ほかのプレイヤーと1v1。誰も探してなければ、待ってる間にBotと練習できるよ。",
      "welcome.help.bots.title": "AI戦",
      "welcome.help.bots.text":
        "かんたん・ふつう・むずかしいのBotと5本勝負。最初の2戦は短め：1ラウンド、次は2本先取。Bot戦でランクは変わらないよ。",
      "welcome.help.rooms.title": "プライベート部屋",
      "welcome.help.rooms.text":
        "1v1、2v2チーム、乱戦（3〜4人）。部屋コードをシェアすれば、フレンドが参加も観戦もできるよ。",
      "welcome.help.raids.title": "ボスレイド",
      "welcome.help.raids.text":
        "チーム（1〜4人）で巨大ボスに挑もう。戦闘前に{offer}個の秘儀から{picks}個選ぶよ。倒れた仲間のそばに立つと復活できる。やさしめのボスはソロに自己復活1回つき。",
      "welcome.help.spire.title": "Spire",
      "welcome.help.spire.text":
        "1階ずつ登って、エコーの群れと各ゾーン頂上のボスに挑もう。毎階のあとに加護を1つ選んで、クリアした階はすぐ保存されるよ。",
      "welcome.help.progress": "成長",
      "welcome.help.progress.lead":
        "遊んでもらえるもの。レベルで戦闘ステータスは変わらないよ。",
      "welcome.help.level.title": "レベルとXP",
      "welcome.help.level.text":
        "試合、レイド、ミッションでXPゲット。レベルで着られる報酬が解放されるよ。バトルはみんな公平。",
      "welcome.help.missions.title": "デイリーミッション",
      "welcome.help.missions.text":
        "毎日新しいミッション、報酬はコインとXP。タップで何がカウントされるか見られるよ。",
      "welcome.help.journey.title": "旅路",
      "welcome.help.journey.text":
        "シーズンのトラック：遊んで段階を上がり、フレームや報酬を解放しよう。",
      "welcome.help.ranks.title": "ランク",
      "welcome.help.ranks.text":
        "対人戦でレートが変わるよ。SproutからLegendまで登ろう：各段階の称号はずっとあなたのもの。",
      "welcome.help.shop.title": "ショップと衣装",
      "welcome.help.shop.text":
        "コインでスキンや見た目をゲット。持ってるもの（レイド報酬も）は衣装で装備してね。",
      "welcome.help.social": "プラザとフレンド",
      "welcome.help.social.lead": "一緒に遊んでも、まったりしてもOK。",
      "welcome.help.plaza.title": "プラザ",
      "welcome.help.plaza.text":
        "ほかのプレイヤーとお散歩、エモート、チャット。今日のプラザには小さなデイリークエスト（ゴール、1周、落ちてくるオーブキャッチ）があって、コインがもらえるよ。",
      "welcome.help.gifts.title": "ギフトボックス",
      "welcome.help.gifts.text":
        "プラザでギフトボタン（T）をタップして箱を投げよう：中のオーブは近くのプレイヤーへ。{every}個キャッチされるごとに{coins}コイン（1日{daily}まで）。1日{free}個もらえて、クエストやレアな魚でもっと増えるよ。",
      "welcome.help.catch.title": "オーブをキャッチ",
      "welcome.help.catch.text":
        "ほかの人のギフトオーブの上を歩こう。金のコインオーブは{coins}コイン（1日{daily}個）。オーブシャワーの{orbs}個ぜんぶキャッチで無料ギフトボックス。レアな虹の箱は近くのみんなをキラキラにするよ。",
      "welcome.help.friends.title": "フレンドとパーティー",
      "welcome.help.friends.text":
        "フレンドを追加して、誰がオンラインか見て、ロビーの空き枠から招待しよう。パーティーなら一緒に対戦もレイドもできるよ。",
      "welcome.help.chat.title": "チャット",
      "welcome.help.chat.text":
        "プロフィールの隣のチャットボタン：パーティー、チーム、部屋、プラザで話したり、フレンドにメッセージしたり。",
      "welcome.help.go.mode": "モードを選ぶ",
      "welcome.help.go.fighters": "キャラを見る",
      "welcome.help.go.practice": "ソロ練習",
      "welcome.help.go.raids": "レイドを開く",
      "welcome.help.go.spire": "Spireを開く",
      "welcome.help.go.missions": "ミッションを開く",
      "welcome.help.go.journey": "旅路を開く",
      "welcome.help.go.ranks": "ランクを開く",
      "welcome.help.go.shop": "ショップを開く",
      "welcome.help.go.plaza": "プラザへ",
      "welcome.help.go.friends": "フレンドを開く",
      "welcome.help.go.keys": "キーを変える",
      "welcome.help.device": "端末",
      "welcome.help.device.touch": "タッチ",
      "welcome.help.device.keys": "キーボード",
      "welcome.help.device.pad": "コントローラー",
      "welcome.help.touch.move": "左側",
      "welcome.help.touch.moveWhat": "画面の左半分のどこでもドラッグして移動",
      "welcome.help.touch.attack": "攻撃",
      "welcome.help.touch.attackWhat":
        "大きいボタン。長押しで攻撃し続けるよ。一番近い敵を自動で狙う",
      "welcome.help.touch.skills": "スキル",
      "welcome.help.touch.skillsWhat":
        "丸いボタン3つ。大きい4つめが必殺技（満タン前はEX）",
      "welcome.help.touch.dash": "ダッシュ · ジャンプ",
      "welcome.help.touch.dashWhat": "弾をよける · 地面の攻撃を飛び越える",
      "welcome.help.touch.target": "ターゲット",
      "welcome.help.touch.targetWhat": "照準ボタンで狙う敵を選ぶ",
      "welcome.help.touch.settings": "設定",
      "welcome.help.touch.settingsWhat":
        "歯車：サウンド、グラフィック、操作など",
      "welcome.help.keys.move": "移動 · マウスで照準",
      "welcome.help.keys.movePad": "移動 · 右スティックで照準",
      "welcome.help.keys.basic": "通常攻撃 · 長押しで連続攻撃",
      "welcome.help.keys.skills": "スキル · 最後が必殺技（満タン前はEX）",
      "welcome.help.keys.skillsPreview":
        "スキル · 最後が必殺技（満タン前はEX）· 長押しでプレビュー、離して発動",
      "welcome.help.keys.dash": "ダッシュ",
      "welcome.help.keys.jump": "ジャンプ",
      "welcome.help.keys.settings": "設定 · キーは「操作」で変更",
      "welcome.controls.title": "操作",
      "welcome.controls.heading": "自分好みに。",
      "welcome.controls.back": "設定に戻る",
      "welcome.controls.touch": "タッチ",
      "welcome.controls.raidCourt": "レイドでコート全体",
      "welcome.controls.raidCourtHint":
        "ボス戦で自分のキャラを追わずに、コート全体を表示するよ。キャラは小さめに見えるよ。",
      "welcome.controls.touchNote":
        "スティックとボタンは画面に合わせて自動で配置。一番近い相手を狙って、照準ボタンで別の相手に切り替え。",
      "welcome.controls.more": "キーボード、マウス、コントローラー",
      "welcome.controls.cast": "スキルの発動",
      "welcome.controls.cast.preview": "照準プレビュー",
      "welcome.controls.cast.previewHint":
        "スキルキーを長押しで着弾点を表示、離して発動。サッと押せばすぐ発動。",
      "welcome.controls.cast.instant": "即発動",
      "welcome.controls.cast.instantHint": "キーを押した瞬間に発動。",
      "welcome.controls.assist": "エイムアシスト（マウス）",
      "welcome.controls.assistHint":
        "通常攻撃はカーソル近くの相手に吸い付くよ。スキルはいつも狙ったところへ。",
      "welcome.controls.bindingsAria": "キー設定",
      "welcome.controls.groupAria": "{group}のキー",
      "welcome.controls.group.movement": "移動",
      "welcome.controls.group.combat": "戦闘",
      "welcome.controls.head.action": "アクション",
      "welcome.controls.head.main": "メイン",
      "welcome.controls.head.backup": "サブ",
      "welcome.controls.mainKeyAria": "{action}、メインキー",
      "welcome.controls.backupKeyAria": "{action}、サブキー",
      "welcome.controls.action.up": "上へ移動",
      "welcome.controls.action.left": "左へ移動",
      "welcome.controls.action.down": "下へ移動",
      "welcome.controls.action.right": "右へ移動",
      "welcome.controls.action.basic": "通常攻撃（長押し）",
      "welcome.controls.action.skill1": "スキル1",
      "welcome.controls.action.skill2": "スキル2",
      "welcome.controls.action.skill3": "スキル3",
      "welcome.controls.action.skill4": "必殺技（スキル4）",
      "welcome.controls.action.dash": "ダッシュ",
      "welcome.controls.action.jump": "ジャンプ",
      "welcome.controls.bindingNote":
        "枠をクリックして、キーを押すか使いたいマウスボタンでクリックしてね。Deleteで消去、Escでキャンセル。",
      "welcome.controls.reset": "初期設定に戻す",
      "welcome.controls.resetDone": "初期のキーに戻したよ。",
      "welcome.controls.listening": "キーを押してね…",
      "welcome.controls.reserved":
        "{key}はブラウザが使ってるよ。別のキーにしてね。",
      "welcome.controls.clearedMain": "{action}：メインキーを消去したよ。",
      "welcome.controls.clearedBackup": "{action}：サブキーを消去したよ。",
      "welcome.controls.bound": "{key}が{action}になったよ。",
      "welcome.controls.boundTaken":
        "{key}が{action}になったよ（{from}から移動）。",
      "welcome.controls.pad": "コントローラー",
      "welcome.controls.pad.connected": "接続中",
      "welcome.controls.pad.waiting":
        "コントローラーをつなぐかペアリングして、どれかボタンを押してね。",
      "welcome.controls.pad.menu": "メニュー",
      "welcome.controls.pad.move": "移動",
      "welcome.controls.pad.aim": "照準（中央：一番近い相手を狙う）",
    },
    ko: {
      "welcome.cancel": "취소",
      "welcome.requestFailed": "요청에 실패했어요.",
      "welcome.age.month": "월",
      "welcome.age.year": "연도",
      "welcome.age.cancel": "취소",
      "welcome.age.continue": "계속",
      "welcome.tools.aria": "빠른 메뉴",
      "welcome.tools.menu": "메뉴",
      "welcome.auth.login.title": "다시 만나 반가워요",
      "welcome.auth.login.lead": "로그인하고 Elemental Plaza로 돌아가요.",
      "welcome.auth.signup.title": "계정 만들기",
      "welcome.auth.signup.lead":
        "무료로 플레이해요. 레벨, 스킨, 친구가 어디서든 함께해요.",
      "welcome.auth.forgot.title": "비밀번호 재설정",
      "welcome.auth.forgot.lead": "이메일을 입력하면 복구 링크를 보내 드려요.",
      "welcome.auth.reset.title": "새 비밀번호 정하기",
      "welcome.auth.reset.lead": "8자 이상으로 해 주세요.",
      "welcome.auth.tabs": "계정",
      "welcome.auth.login": "로그인",
      "welcome.auth.signup": "계정 만들기",
      "welcome.auth.displayName": "표시 이름",
      "welcome.auth.displayName.placeholder": "내 이름",
      "welcome.auth.email": "이메일",
      "welcome.auth.email.placeholder": "내 이메일",
      "welcome.auth.password": "비밀번호",
      "welcome.auth.newPassword": "새 비밀번호",
      "welcome.auth.password.placeholder": "최소 8",
      "welcome.auth.confirmPassword": "비밀번호 확인",
      "welcome.auth.confirmPassword.placeholder": "다시",
      "welcome.auth.showPassword": "비밀번호 보기",
      "welcome.auth.hidePassword": "비밀번호 숨기기",
      "welcome.auth.remember": "로그인 유지",
      "welcome.auth.forgot": "비밀번호를 잊었나요?",
      "welcome.auth.forgot.submit": "복구 링크 보내기",
      "welcome.auth.reset.submit": "비밀번호 변경",
      "welcome.auth.or": "또는",
      "welcome.auth.guest": "게스트로 플레이",
      "welcome.auth.guest.placeholder": "닉네임",
      "welcome.auth.guest.aria": "게스트 닉네임(선택)",
      "welcome.auth.guest.note":
        "이메일 없이 OK. 나중에 프로필에서 계정을 저장하면 진행 상황도 지킬 수 있어요.",
      "welcome.auth.back": "← 로그인으로 돌아가기",
      "welcome.auth.appleReveal": "Apple로 가입했나요?",
      "welcome.auth.apple": "Apple로 계속하기",
      "welcome.auth.unavailable":
        "지금은 로그인할 수 없어요. 잠시 후 다시 시도해 주세요.",
      "welcome.auth.signingIn": "로그인 중…",
      "welcome.auth.appleFailed": "Apple로 로그인하지 못했어요.",
      "welcome.auth.guest.wait": "게스트 패스 준비 중…",
      "welcome.auth.guest.off":
        "게스트 플레이는 아직 열리지 않았어요. 가입하거나 로그인해 주세요.",
      "welcome.auth.mismatch": "비밀번호가 서로 달라요.",
      "welcome.auth.nameNotAllowed":
        "그 이름은 쓸 수 없어요. 다른 이름을 골라 주세요.",
      "welcome.auth.wait": "잠시만요…",
      "welcome.auth.created": "계정이 만들어졌어요. 로그인 완료!",
      "welcome.auth.confirmEmail":
        "이메일에서 계정을 인증한 다음 로그인해 주세요.",
      "welcome.auth.forgot.sent":
        "이 이메일로 된 계정이 있다면 곧 복구 링크가 도착해요.",
      "welcome.auth.reset.needLink":
        "먼저 이메일의 비밀번호 복구 링크를 열어 주세요.",
      "welcome.auth.reset.done": "비밀번호를 바꿨어요.",
      "welcome.auth.failed": "로그인하지 못했어요.",
      "welcome.auth.emailConfirmed":
        "이메일 인증 완료! 이제 로그인할 수 있어요.",
      "welcome.auth.profileFailed": "프로필을 불러오지 못했어요.",
      "welcome.nav.shopCoins": "상점: 코인 {coins}개",
      "welcome.nav.shopUnlimited": "상점: 코인 무제한",
      "welcome.nav.shopYour": "상점: 내 코인",
      "welcome.nav.level": "Lv {level}",
      "welcome.nav.logout": "로그아웃",
      "welcome.nav.signup": "가입하기",
      "welcome.guestLogout.kicker": "게스트 계정",
      "welcome.guestLogout.title": "게스트 패스에서 로그아웃할까요?",
      "welcome.guestLogout.text":
        "게스트 계정은 로그아웃하면 되찾을 수 없어요. 기록과 칭호가 사라져요. 지키고 싶다면 먼저 이메일로 계정을 저장하세요.",
      "welcome.guestLogout.save": "내 계정 저장",
      "welcome.guestLogout.leave": "그래도 로그아웃",
      "welcome.save.sent":
        "받은편지함에서 이메일을 인증해 주세요. 그다음 로그인 화면의 “비밀번호를 잊었나요?”로 비밀번호를 정하거나, 여기서 계속 플레이해요.",
      "welcome.block.kicker": "플레이어 차단",
      "welcome.block.title": "{name} 님을 차단할까요?",
      "welcome.block.friends": "친구",
      "welcome.block.friendsWhat": "요청과 함께 삭제돼요",
      "welcome.block.requests": "요청과 초대",
      "welcome.block.requestsWhat": "더 이상 보낼 수 없어요",
      "welcome.block.plaza": "광장",
      "welcome.block.plazaWhat": "서로 안 보여요",
      "welcome.block.note":
        "상대에게 알리지 않아요. 친구 → 최근에서 차단을 풀 수 있어요.",
      "welcome.block.confirm": "차단",
      "welcome.photo.needAccount": "내 사진을 쓰려면 계정을 만들어 주세요.",
      "welcome.photo.saveFailed": "그 사진은 저장하지 못했어요.",
      "welcome.avatar.pick": "라이브러리에서 아바타를 골라 주세요.",
      "welcome.photoReport.kicker": "사진 신고",
      "welcome.photoReport.title": "{name} 님의 사진을 신고할까요?",
      "welcome.photoReport.what": "이후 진행",
      "welcome.photoReport.whatText":
        "저희 팀이 확인해요. 규칙을 어긴 사진은 삭제돼요.",
      "welcome.photoReport.confirm": "신고",
      "welcome.photoReport.done": "고마워요. 사진을 신고했어요.",
      "welcome.party.unavailable": "지금은 파티를 쓸 수 없어요.",
      "welcome.invites.unavailable": "여기서는 초대할 수 없어요.",
      "welcome.raids.unavailable": "레이드 기록은 아직 볼 수 없어요.",
      "welcome.pets.failed": "펫을 불러오지 못했어요.",
      "welcome.fit.raidsFailed":
        "레이드 보상을 불러오지 못했어요. 닫았다가 다시 열어 보세요.",
      "welcome.journey.unavailable": "레벨과 시즌은 아직 이용할 수 없어요.",
      "welcome.missions.unavailable": "미션은 아직 이용할 수 없어요.",
      "welcome.accounts.unavailable": "지금은 계정을 이용할 수 없어요.",
      "welcome.records.failed": "지금은 기록을 불러오지 못했어요.",
      "welcome.ranks.failed": "순위를 불러오지 못했어요.",
      "welcome.ranks.friendsFailed": "친구 랭크를 불러오지 못했어요.",
      "welcome.session.shop": "세션이 바뀌었어요. 상점을 다시 열어 주세요.",
      "welcome.session.journey": "세션이 바뀌었어요. 여정을 다시 열어 주세요.",
      "welcome.session.missions": "세션이 바뀌었어요. 미션을 다시 열어 주세요.",
      "welcome.session.card": "세션이 바뀌었어요. 내 카드를 다시 열어 주세요.",
      "welcome.session.friendCard":
        "세션이 바뀌었어요. 카드를 다시 열어 주세요.",
      "welcome.friends.now": "이제 친구예요!",
      "welcome.friends.already": "이미 친구예요.",
      "welcome.friends.sent": "친구 요청을 보냈어요.",
      "welcome.friends.sendFailed": "요청을 보내지 못했어요.",
      "welcome.friends.failed": "친구 목록을 불러오지 못했어요.",
      "welcome.friends.recentFailed": "최근 플레이어를 불러오지 못했어요.",
      "welcome.friends.onlyFriends": "친구끼리만 서로의 매치를 볼 수 있어요.",
      "welcome.friends.incoming.one":
        "{name} 님이 친구가 되고 싶대요. 친구를 열어 답해 주세요.",
      "welcome.friends.incoming.other":
        "플레이어 {count}명이 친구가 되고 싶대요. 친구를 열어 답해 주세요.",
      "welcome.report.needLogin": "문제를 신고하려면 로그인해 주세요.",
      "welcome.report.kicker": "고치는 걸 도와주세요",
      "welcome.report.title": "문제 신고",
      "welcome.report.player": "{name} 님 신고",
      "welcome.report.intro":
        "무슨 일이 있었는지 운영진에게 알려 주세요. 현재 화면은 자동으로 함께 보내져요.",
      "welcome.report.intro.player":
        "무슨 일이 있었는지 운영진에게 알려 주세요. 현재 화면과 신고 대상은 자동으로 함께 보내져요.",
      "welcome.report.intro.room":
        "무슨 일이 있었는지 운영진에게 알려 주세요. 현재 화면과 방 코드 {room}은 자동으로 함께 보내져요.",
      "welcome.report.intro.playerRoom":
        "무슨 일이 있었는지 운영진에게 알려 주세요. 현재 화면, 신고 대상, 방 코드 {room}은 자동으로 함께 보내져요.",
      "welcome.report.kind": "어떤 문제인가요?",
      "welcome.report.category.bug": "버그 또는 오류",
      "welcome.report.category.player": "플레이어 행동",
      "welcome.report.category.account": "계정 또는 로그인",
      "welcome.report.category.other": "기타",
      "welcome.report.what": "무슨 일이 있었나요?",
      "welcome.report.placeholder": "무엇을 하다가, 무엇이 잘못됐나요?",
      "welcome.report.send": "신고 보내기",
      "welcome.report.thanks": "고마워요! 신고가 운영진에게 전달됐어요.",
      "welcome.report.failed": "신고를 보내지 못했어요.",
      "welcome.shards.gained": "+{got} Void Shards · {fighter} {have}/{need}",
      "welcome.shards.ready":
        "+{got} Void Shards · {fighter} {have}/{need}: 신화 해금 준비 완료",
      "welcome.rival.beat": "라이벌을 이겼어요! 코인 +{coins}",
      "welcome.bounty.claimed": "현상금 획득: 코인 +{coins}",
      "welcome.bounty.onYou": "{wins}연승! 현상금이 걸렸어요: 코인 {coins}개",
      "welcome.guide.title": "시작 가이드",
      "welcome.guide.kicker": "{count}/{total}",
      "welcome.guide.cardKicker": "시작 가이드 · {count}/{total}",
      "welcome.guide.allDone": "모두 완료",
      "welcome.guide.bot.title": "첫 매치 하기",
      "welcome.guide.bot.hint":
        "쉬움 봇과 짧은 매치. 움직이고, 피하고, 스킬을 써 봐요.",
      "welcome.guide.raid.title": "Cragmuff 물리치기",
      "welcome.guide.raid.hint":
        "첫 보스예요. 솔로도 괜찮아요: 자가 부활이 한 번 있어요.",
      "welcome.guide.wear.title": "첫 보상 착용하기",
      "welcome.guide.wear.hint":
        "Cragmuff가 등장 연출을 줘요. 옷장에서 착용해요.",
      "welcome.guide.lead":
        "몇 분이면 게임을 쭉 둘러볼 수 있어요. 순서는 자유, 건너뛰어도 돼요.",
      "welcome.guide.leadDone":
        "준비 완료! 새 플레이어에게 필요한 건 다 해 봤어요. 즐겁게 플레이해요!",
      "welcome.guide.done": "완료",
      "welcome.guide.go": "가기",
      "welcome.guide.goAria": "{step}: 가기",
      "welcome.guide.opensAt": "레벨 {level}에 열려요",
      "welcome.guide.footDone": "{count}/{total} 완료",
      "welcome.guide.footHidden": "{count}/{total} 완료 · 로비에서 숨김",
      "welcome.guide.hide": "가이드 숨기기",
      "welcome.guide.show": "로비에 표시",
      "welcome.guide.complete": "시작 가이드 완료. 준비 끝!",
      "welcome.guide.progressToast": "시작 가이드 · {count}/{total} 완료",
      "welcome.tour.play.title": "시작을 눌러 싸워요",
      "welcome.tour.play.text":
        "시작 위의 바에서 플레이할 걸 골라요: 빠른 매치, 봇, 비공개 방, 보스 레이드, 연습.",
      "welcome.tour.rail.title": "나머지는 전부 여기",
      "welcome.tour.rail.text":
        "캐릭터(모든 스킬 구성과 스킨), 상점, 레이드, 일일 미션, 랭크, 친구. 자물쇠는 레벨이 오르면 열려요.",
      "welcome.tour.cards.title": "오늘의 목표",
      "welcome.tour.cards.text":
        "다음 단계(시작 가이드, 나중엔 시즌 여정)와 오늘의 미션. 카드를 탭하면 열려요.",
      "welcome.tour.fighter.title": "내 캐릭터",
      "welcome.tour.fighter.text":
        "화살표로 캐릭터를 바꿔요. 캐릭터마다 기본 공격, 스킬 3개, 궁극기가 있어요.",
      "welcome.tour.scenes.title": "로비와 광장",
      "welcome.tour.scenes.text":
        "광장은 다른 플레이어와 산책하는 곳이에요. 코인을 주는 작은 일일 퀘스트도 있어요.",
      "welcome.tour.menu.title": "설정과 도움말",
      "welcome.tour.menu.text":
        "톱니바퀴로 설정을 열어요. 도움말 탭에 플레이 방법, 조작, 시작 가이드가 있고, 플레이 방법에서 이 투어를 다시 볼 수 있어요.",
      "welcome.tour.skip": "건너뛰기",
      "welcome.tour.back": "이전",
      "welcome.tour.next": "다음",
      "welcome.tour.done": "알겠어요",
      "welcome.help.title": "플레이 방법",
      "welcome.help.topics": "주제",
      "welcome.help.replayTour": "로비 투어 다시 보기",
      "welcome.help.guide": "시작 가이드",
      "welcome.help.basics": "기본",
      "welcome.help.basics.lead":
        "원소 캐릭터들의 실시간 배틀. 핵심은 여기 다 있어요.",
      "welcome.help.win.title": "매치에서 이기기",
      "welcome.help.win.text":
        "매치는 {bestOf}판 승부예요: 먼저 {rounds}라운드를 이기는 쪽이 승리. 한 라운드는 최대 {minutes}분이에요.",
      "welcome.help.play.title": "시작 누르기",
      "welcome.help.play.text":
        "시작은 위쪽 바의 모드를 시작해요. 빠른 매치는 다른 플레이어를 찾고, 아무도 없으면 연습 봇을 추천해요.",
      "welcome.help.fighter.title": "캐릭터 고르기",
      "welcome.help.fighter.text":
        "캐릭터 {count}명, 모두 기본 공격, 스킬 3개, 궁극기를 가지고 있어요. 로비의 화살표로 바꾸고, 캐릭터 화면에서 모든 스킬과 콤보를 볼 수 있어요.",
      "welcome.help.practise.title": "먼저 연습",
      "welcome.help.practise.text":
        "솔로 연습에선 훈련용 과녁이 있는 코트에서 모든 스킬을 써 볼 수 있어요. AI 대전 쉬움은 부담 없는 첫 실전이에요.",
      "welcome.help.battle": "배틀",
      "welcome.help.battle.lead": "이기는 법. 모든 캐릭터가 이 규칙을 따라요.",
      "welcome.help.attack.title": "계속 공격",
      "welcome.help.attack.text":
        "기본 공격은 쿨타임이 없어요. 한 번 맞힐 때마다 스킬 3개의 쿨타임이 {seconds}초 줄어요.",
      "welcome.help.ultimate.title": "궁극기 충전",
      "welcome.help.ultimate.text":
        "금색 게이지는 피해를 주고받을 때 차요. 가득 차면 네 번째 스킬이 준비돼요. 라운드를 지면 다음 라운드를 조금 충전된 채로 시작해요.",
      "welcome.help.ex.title": "EX로 파워 업",
      "welcome.help.ex.text":
        "게이지가 차기 전에 궁극기를 누르면 EX 발동(게이지 {cost}%): 다음 스킬이 {damage}% 더 세고 {radius}% 더 넓어져요.",
      "welcome.help.jump.title": "대시와 점프",
      "welcome.help.jump.text":
        "대시({seconds}초마다)로 탄을 피해요. 빛나는 바닥은 점프로 넘어가요.",
      "welcome.help.cover.title": "엄폐하기",
      "welcome.help.cover.text":
        "돌 블록은 탄을 막아요. 내 것도 상대 것도요. 돌아가며 싸워요.",
      "welcome.help.orbs.title": "오브 줍기",
      "welcome.help.orbs.text":
        "오브는 코트 위아래에 나와요. 초록은 체력 {heal}% 회복, 금색은 궁극기 충전 {energy}.",
      "welcome.help.ring.title": "링 안에 있기",
      "welcome.help.ring.text":
        "라운드 마지막 {seconds}초에는 안전 구역이 가운데로 줄어요. 밖에 있으면 체력이 깎여요.",
      "welcome.help.time.title": "시간이 다 되면",
      "welcome.help.time.text":
        "체력이 더 많이 남은 쪽이 라운드를 이겨요. 동점이면 연장전: 누군가 쓰러질 때까지 모두 체력이 깎여요.",
      "welcome.help.controls": "조작",
      "welcome.help.controls.lead":
        "이 기기의 조작법이에요. 바꿔서 다른 것도 볼 수 있어요.",
      "welcome.help.modes": "모드",
      "welcome.help.modes.lead":
        "시작으로 할 수 있는 모든 것. 시작 위의 바에서 골라요.",
      "welcome.help.quick.title": "빠른 매치",
      "welcome.help.quick.text":
        "다른 플레이어와 1v1. 찾는 사람이 없으면 기다리는 동안 봇과 연습할 수 있어요.",
      "welcome.help.bots.title": "AI 대전",
      "welcome.help.bots.text":
        "쉬움, 보통, 어려움 봇과 5판 승부. 처음 두 번은 짧아요: 단판, 그다음은 2판 선승. 봇 매치는 랭크를 바꾸지 않아요.",
      "welcome.help.rooms.title": "비공개 방",
      "welcome.help.rooms.text":
        "1v1, 2v2 팀전, 개인전(3–4명). 방 코드를 공유하면 친구가 참가하거나 관전할 수 있어요.",
      "welcome.help.raids.title": "보스 레이드",
      "welcome.help.raids.text":
        "팀(1–4명)을 짜서 거대 보스에 도전해요. 전투 전에 각자 의식 {offer}개 중 {picks}개를 골라요. 쓰러진 동료 옆에 서 있으면 부활시켜요. 쉬운 보스는 솔로에게 자가 부활 한 번을 줘요.",
      "welcome.help.spire.title": "Spire",
      "welcome.help.spire.text":
        "한 층씩 오르며 에코 무리와 각 구역 꼭대기의 보스를 상대해요. 층마다 축복을 하나 고르고, 클리어한 층은 바로 저장돼요.",
      "welcome.help.progress": "성장",
      "welcome.help.progress.lead":
        "플레이로 얻는 것들. 레벨은 전투 능력치를 바꾸지 않아요.",
      "welcome.help.level.title": "레벨과 XP",
      "welcome.help.level.text":
        "매치, 레이드, 미션으로 XP를 얻어요. 레벨이 오르면 착용할 보상이 열려요. 전투는 모두에게 공평해요.",
      "welcome.help.missions.title": "일일 미션",
      "welcome.help.missions.text":
        "매일 새 미션, 보상은 코인과 XP. 미션을 탭하면 정확히 뭐가 인정되는지 볼 수 있어요.",
      "welcome.help.journey.title": "여정",
      "welcome.help.journey.text":
        "시즌 트랙이에요: 플레이해서 단계를 오르고 프레임과 보상을 열어요.",
      "welcome.help.ranks.title": "랭크",
      "welcome.help.ranks.text":
        "다른 플레이어와의 매치로 점수가 바뀌어요. Sprout부터 Legend까지 올라가요: 단계마다 칭호는 영원히 내 거예요.",
      "welcome.help.shop.title": "상점과 옷장",
      "welcome.help.shop.text":
        "코인으로 스킨과 외형을 사요. 가진 것(레이드 보상 포함)은 옷장에서 착용해요.",
      "welcome.help.social": "광장과 친구",
      "welcome.help.social.lead": "같이 플레이하거나, 그냥 같이 놀아요.",
      "welcome.help.plaza.title": "광장",
      "welcome.help.plaza.text":
        "다른 플레이어와 산책하고, 이모트하고, 채팅해요. 오늘의 광장에는 코인을 주는 작은 일일 퀘스트(골 넣기, 한 바퀴, 떨어지는 오브 잡기)가 있어요.",
      "welcome.help.gifts.title": "선물 상자",
      "welcome.help.gifts.text":
        "광장에서 선물 버튼(T)을 탭해 상자를 던져요: 안의 오브는 근처 플레이어 몫이에요. {every}개 잡을 때마다 코인 {coins}개(하루 최대 {daily}개). 하루 {free}개를 받고, 퀘스트와 희귀 물고기로 더 받아요.",
      "welcome.help.catch.title": "오브 잡기",
      "welcome.help.catch.text":
        "다른 플레이어의 선물 오브 위를 걸어요. 금화 오브는 코인 {coins}개(하루 {daily}개). 오브 샤워의 오브 {orbs}개를 다 잡으면 무료 선물 상자. 희귀한 무지개 상자는 근처 모두를 반짝반짝하게 해요.",
      "welcome.help.friends.title": "친구와 파티",
      "welcome.help.friends.text":
        "친구를 추가하고, 누가 온라인인지 보고, 로비의 빈자리에서 초대해요. 파티는 함께 매치하고 함께 레이드해요.",
      "welcome.help.chat.title": "채팅",
      "welcome.help.chat.text":
        "프로필 옆 채팅 버튼: 파티, 팀, 방, 광장과 이야기하고 친구에게 메시지를 보내요.",
      "welcome.help.go.mode": "모드 고르기",
      "welcome.help.go.fighters": "캐릭터 보기",
      "welcome.help.go.practice": "솔로 연습",
      "welcome.help.go.raids": "레이드 열기",
      "welcome.help.go.spire": "Spire 열기",
      "welcome.help.go.missions": "미션 열기",
      "welcome.help.go.journey": "여정 열기",
      "welcome.help.go.ranks": "랭크 열기",
      "welcome.help.go.shop": "상점 열기",
      "welcome.help.go.plaza": "광장으로",
      "welcome.help.go.friends": "친구 열기",
      "welcome.help.go.keys": "키 바꾸기",
      "welcome.help.device": "기기",
      "welcome.help.device.touch": "터치",
      "welcome.help.device.keys": "키보드",
      "welcome.help.device.pad": "컨트롤러",
      "welcome.help.touch.move": "왼쪽",
      "welcome.help.touch.moveWhat": "왼쪽 절반 아무 데나 드래그해서 이동",
      "welcome.help.touch.attack": "공격",
      "welcome.help.touch.attackWhat":
        "큰 버튼. 꾹 누르면 계속 공격해요. 가장 가까운 적을 자동 조준",
      "welcome.help.touch.skills": "스킬",
      "welcome.help.touch.skillsWhat":
        "둥근 버튼 3개. 큰 네 번째가 궁극기(차기 전엔 EX)",
      "welcome.help.touch.dash": "대시 · 점프",
      "welcome.help.touch.dashWhat": "탄 피하기 · 바닥 공격 뛰어넘기",
      "welcome.help.touch.target": "타깃",
      "welcome.help.touch.targetWhat": "조준 버튼으로 노릴 적을 골라요",
      "welcome.help.touch.settings": "설정",
      "welcome.help.touch.settingsWhat": "톱니바퀴: 사운드, 그래픽, 조작 등",
      "welcome.help.keys.move": "이동 · 마우스로 조준",
      "welcome.help.keys.movePad": "이동 · 오른쪽 스틱으로 조준",
      "welcome.help.keys.basic": "기본 공격 · 꾹 누르면 연속 공격",
      "welcome.help.keys.skills": "스킬 · 마지막이 궁극기(차기 전엔 EX)",
      "welcome.help.keys.skillsPreview":
        "스킬 · 마지막이 궁극기(차기 전엔 EX) · 누르고 있으면 미리 보기, 떼면 발동",
      "welcome.help.keys.dash": "대시",
      "welcome.help.keys.jump": "점프",
      "welcome.help.keys.settings": "설정 · 조작에서 키 변경",
      "welcome.controls.title": "조작",
      "welcome.controls.heading": "내 스타일대로.",
      "welcome.controls.back": "설정으로 돌아가기",
      "welcome.controls.touch": "터치",
      "welcome.controls.raidCourt": "레이드에서 코트 전체",
      "welcome.controls.raidCourtHint":
        "보스전에서 내 캐릭터를 따라가지 않고 코트 전체를 보여 줘요. 캐릭터는 작게 보여요.",
      "welcome.controls.touchNote":
        "조이스틱과 버튼은 화면에 맞게 알아서 배치돼요. 가장 가까운 상대를 조준하고, 조준 버튼으로 다른 상대를 골라요.",
      "welcome.controls.more": "키보드, 마우스, 컨트롤러",
      "welcome.controls.cast": "스킬 발동",
      "welcome.controls.cast.preview": "조준 미리 보기",
      "welcome.controls.cast.previewHint":
        "스킬 키를 누르고 있으면 맞는 곳이 보이고, 떼면 발동해요. 짧게 탭하면 바로 발동.",
      "welcome.controls.cast.instant": "즉시 발동",
      "welcome.controls.cast.instantHint": "키를 누르는 순간 발동해요.",
      "welcome.controls.assist": "조준 보조(마우스)",
      "welcome.controls.assistHint":
        "기본 공격은 커서 가까운 상대에게 착 붙어요. 스킬은 늘 조준한 곳으로 정확히 가요.",
      "welcome.controls.bindingsAria": "키 설정",
      "welcome.controls.groupAria": "{group} 키",
      "welcome.controls.group.movement": "이동",
      "welcome.controls.group.combat": "전투",
      "welcome.controls.head.action": "동작",
      "welcome.controls.head.main": "기본",
      "welcome.controls.head.backup": "보조",
      "welcome.controls.mainKeyAria": "{action}, 기본 키",
      "welcome.controls.backupKeyAria": "{action}, 보조 키",
      "welcome.controls.action.up": "위로 이동",
      "welcome.controls.action.left": "왼쪽으로 이동",
      "welcome.controls.action.down": "아래로 이동",
      "welcome.controls.action.right": "오른쪽으로 이동",
      "welcome.controls.action.basic": "기본 공격(누르기)",
      "welcome.controls.action.skill1": "스킬 1",
      "welcome.controls.action.skill2": "스킬 2",
      "welcome.controls.action.skill3": "스킬 3",
      "welcome.controls.action.skill4": "궁극기(스킬 4)",
      "welcome.controls.action.dash": "대시",
      "welcome.controls.action.jump": "점프",
      "welcome.controls.bindingNote":
        "칸을 클릭한 다음 키를 누르거나, 원하는 마우스 버튼으로 클릭해요. Delete는 지우기, Esc는 취소.",
      "welcome.controls.reset": "기본값으로",
      "welcome.controls.resetDone": "기본 키로 돌아왔어요.",
      "welcome.controls.listening": "키를 눌러 주세요…",
      "welcome.controls.reserved":
        "{key} 키는 브라우저가 쓰고 있어요. 다른 키를 골라 주세요.",
      "welcome.controls.clearedMain": "{action}: 기본 키를 지웠어요.",
      "welcome.controls.clearedBackup": "{action}: 보조 키를 지웠어요.",
      "welcome.controls.bound": "이제 {key} 키는 {action}이에요.",
      "welcome.controls.boundTaken":
        "이제 {key} 키는 {action}이에요({from}에서 가져왔어요).",
      "welcome.controls.pad": "컨트롤러",
      "welcome.controls.pad.connected": "연결됨",
      "welcome.controls.pad.waiting":
        "컨트롤러를 연결하거나 페어링하고 아무 버튼이나 눌러요.",
      "welcome.controls.pad.menu": "메뉴",
      "welcome.controls.pad.move": "이동",
      "welcome.controls.pad.aim": "조준(가운데: 가장 가까운 상대 조준)",
    },
  },
);
