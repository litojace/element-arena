/**
 * Server: the messages the game server words (its replies' `error`, the
 * room's notices, the database's refusals), shown in the player's language
 * by `serverText()` (server-text.ts).
 * Keys start with "server.". docs/localization.md: the voice of each language.
 *
 * The server still sends English, so older apps and servers keep working:
 * each English line here is the server's own message, word for word, and
 * `serverText()` looks the message up by it ({params} match a name or a
 * number in it). tests/unit/i18n-server.test.ts scans apps/server/src and
 * fails on a message a player can see with no line here, or a line here
 * the server no longer says. `server.db.*` are the database's refusals
 * (supabase/migrations, `raise exception`).
 *
 * Raid and Spire call-outs (raid*.ts, spire.ts) are the raids' own lines.
 */
export const server = {
  // Anywhere.
  "server.any.tooMany": "Too many requests.",
  "server.any.tooManyWait": "Too many requests. Try again in a moment.",
  "server.any.tooManyAttempts": "Too many attempts. Try again shortly.",
  "server.any.tooManyAccount": "Too many account requests. Try again shortly.",
  "server.any.wentWrong": "Something went wrong. Please try again.",
  "server.any.busy":
    "The server is busy right now. Please try again in a moment.",
  "server.any.arenaBusy": "The arena is busy. Please try again later.",
  "server.any.refused": "Request refused.",
  "server.any.invalid": "Invalid request.",
  "server.any.accountFailed": "Account service failed. Please try again.",
  "server.any.tooLarge": "That's too large to send.",
  "server.any.tryAgain": "Try again.",
  "server.any.tryAgainMoment": "Try again in a moment.",
  "server.any.oneMoment": "One moment…",
  "server.any.nothingHere": "Nothing to do here.",
  "server.any.matchFault":
    "This match hit a server error and was closed. No result was recorded.",
  "server.any.updating":
    "The server is updating. New matches open again in about a minute.",
  "server.any.moving": "A new version of the game is ready. Moving you to it…",

  // Signing in, the account, the player's picture.
  "server.account.logIn": "Please log in to play.",
  "server.account.expired": "Your login expired. Please sign in again.",
  "server.account.suspended": "This game account is suspended.",
  "server.account.loginRequired": "Login required.",
  "server.account.signIn": "Sign in required.",
  "server.account.verify": "Unable to verify login.",
  "server.account.otherDevice": "This account is playing on another device.",
  "server.account.appleKept": "The Sign in with Apple token couldn't be kept.",
  "server.account.appleOff": "Sign in with Apple isn't set up here.",
  "server.account.notApple": "This account isn't signed in with Apple.",
  "server.account.appleRefused":
    "Apple didn't accept that sign-in. Try signing in again.",
  "server.account.appleOther": "That Apple sign-in is for another account.",
  "server.account.photoType": "Use a WebP or JPEG picture under 64 KB.",
  "server.account.photoRead": "That picture could not be read.",
  "server.account.photoSave":
    "Your picture couldn't be saved. Please try again in a moment.",
  "server.account.slot": "That item belongs in another slot.",
  "server.account.unknownItem": "Unknown item.",
  "server.account.page": "Invalid page.",
  "server.account.player": "Invalid player.",
  "server.account.matchGone": "That match is no longer available.",
  "server.account.raidSave": "Raid rewards could not be stored.",
  "server.account.spireSave": "Spire progress could not be stored.",
  "server.account.spireOff": "Spire progress is unavailable.",
  "server.account.plazaSave": "Plaza rewards could not be stored.",
  "server.account.coinsSave": "Coins and missions could not be stored.",

  // Rooms, matches and the lobby.
  "server.room.code": "Enter the six-character room code.",
  "server.room.nameCode": "Enter your name and a six-character room code.",
  "server.room.leaveCurrent": "Leave your current room first.",
  "server.room.leave": "Leave your room first.",
  "server.room.notFound": "Room not found. Check the code with your friend.",
  "server.room.watchersFull":
    "This room already has the most watchers it allows.",
  "server.room.openSeat": "Open a room with an available seat first.",
  "server.room.notOpen": "This room is no longer open.",
  "server.room.openFirst": "Open a room first.",
  "server.room.closed": "The room closed.",
  "server.rooms.passwordLength": "Use a password of 4–16 characters.",
  "server.rooms.listModes":
    "Only 1v1, 2v2 and Free-for-all rooms can be listed.",
  "server.rooms.passwordListed": "Only listed rooms take a password.",
  "server.rooms.removed": "The host removed you from this room.",
  "server.rooms.needsPassword": "This room needs a password.",
  "server.rooms.wrongPassword": "Wrong password. Try again.",
  "server.rooms.locked": "This room is locked.",
  "server.rooms.kickLobby": "Players can only be removed before the match.",
  "server.rooms.kickHost": "Only the room host can remove players.",
  "server.rooms.kickGone": "That player has already left.",
  "server.rooms.botsMode": "Bots can fill a listed 2v2 or Free-for-all room.",
  "server.rooms.botsHost": "Only the room host can add bots.",
  "server.rooms.botsReady": "Everyone in the room must be ready first.",
  "server.room.full": "This room is full.",
  "server.room.started": "This match has already started.",
  "server.room.matchStarted": "The match has already started.",
  "server.room.soloClosed": "Solo practice sessions cannot be joined.",
  "server.room.botClosed": "Bot matches cannot be joined.",
  "server.room.has": "This account already has a room.",
  "server.room.hasReconnect":
    "This account already has a room. Reconnect or leave that room first.",
  "server.room.join": "Join a room first.",
  "server.room.expired": "Room expired.",
  "server.room.otherTab": "This room is active in another tab.",
  "server.room.connectionGone": "This connection is no longer active.",
  "server.room.connectionOther":
    "This connection belongs to a different account.",
  "server.room.session": "Invalid session.",
  "server.room.sessionActive": "You already have an active session.",
  "server.room.sessionOther":
    "This room session belongs to a different account.",
  "server.room.sessionExpired":
    "Your session expired. Create or join a room again.",
  "server.room.connected": "This player is already connected.",
  "server.room.name": "Use a display name of 1–20 characters.",
  "server.room.pick": "Choose a valid character and display name.",
  "server.room.pickBot": "Choose a fighter, a display name and a difficulty.",
  "server.room.pickFighter": "Choose a valid fighter.",
  "server.room.botLevel": "Choose a bot difficulty.",
  "server.room.search": "Search for a match first.",
  "server.room.partyMode":
    "With a party, choose a room: 1v1, 2v2 or Free-for-all.",
  "server.room.arcadeMode": "Choose this week’s arcade event in 1v1 or 2v2.",
  "server.room.rouletteFfa": "Roulette rooms are Free-for-all.",
  "server.room.rouletteJustUs":
    "Only a private Roulette room plays without bots.",
  "server.room.arcadeChanged":
    "The weekly arcade event has changed. Reopen the menu.",
  "server.room.practiceFighter":
    "Character changes are available only in active solo practice.",
  "server.room.practiceReset":
    "Reset is available only in active solo practice.",
  "server.room.practiceOptions": "Invalid practice options.",
  "server.room.pickOff": "Character selection is unavailable.",
  "server.room.teamLobby": "Teams can only be changed in a 2v2 lobby.",
  "server.room.teamFull": "That team is full.",
  "server.room.shuffleLobby": "Teams can only be shuffled in a 2v2 lobby.",
  "server.room.shuffleHost": "Only the room host can shuffle teams.",
  "server.room.changeInLobby": "Change fighters in the lobby.",
  "server.room.refill": "Return to the lobby to refill the team.",
  "server.room.rematchAll":
    "Everyone must still be here for a rematch. Return to the lobby to refill the room.",
  "server.room.rematchBoth": "Both players must be connected for a rematch.",
  "server.room.finish": "Finish the match first.",
  "server.room.leaveToMenu": "Leave to return to the menu.",
  "server.room.streak": "Your streak couldn't be checked right now.",
  "server.room.masteryTier": "Unknown mastery tier.",
  "server.room.masteryLocked":
    "That mastery tier isn't unlocked for this fighter.",
  "server.room.masteryCheck": "Mastery couldn't be checked right now.",
  "server.room.upgrade": "That upgrade is not on offer.",
  "server.room.matchInvalid": "Invalid match.",
  "server.room.matchSave": "Couldn't save this match to your records.",

  // Raids and the Spire, before and around the fight.
  "server.raid.host":
    "Only the raid host can change the challenge in the lobby.",
  "server.raid.challenge": "Choose a valid raid challenge.",
  "server.raid.pings": "Pings are for raids.",
  "server.raid.pingWait": "Wait a moment before pinging again.",
  "server.raid.notOpen": "That boss isn't open for you yet.",
  "server.raid.rune":
    "Only the awake Dreamer can call a rune. Wait a moment between calls.",
  "server.raid.practice":
    "Boss practice is no longer available. Refresh the game.",
  "server.raid.spireSaved": "Climbing past zone 1 needs your saved progress.",
  "server.raid.weekOver":
    "A new week has started. Leave and open the new challenge.",
  "server.raid.weeklySaved":
    "Hard needs your saved progress. Try again in a moment.",
  "server.raid.weeklyHard":
    "Every climber must clear floor {floor} to play Hard.",

  // Story mode (apps/server/src/story/).
  "server.story.closed": "Story mode isn't open yet.",
  "server.story.notOut": "That story stage isn't out yet.",
  "server.story.locked": "Clear the stages before this one first.",
  "server.story.update": "Update the app to play this story stage.",
  "server.story.noEncore": "This stage has no Encore.",
  "server.story.encore": "Win all three stars first to play the Encore.",
  "server.story.again": "Play the stage again from the story.",
  "server.story.choose": "Choose a story stage, a fighter and a display name.",
  "server.story.unchecked":
    "The story couldn't be checked right now. Try again.",
  "server.story.notReady": "This story stage isn't ready to play yet.",
  "server.achievements.notReady": "Achievements aren't ready yet.",

  // Friends, invitations and the party.
  "server.friends.choose": "Choose a friend.",
  "server.friends.chooseInvite": "Choose a friend to invite.",
  "server.friends.choosePlayer": "Choose a player.",
  "server.friends.sent": "Invite already sent. Give your friend a moment.",
  "server.friends.inviteLater": "Try inviting again in a moment.",
  "server.friends.asked": "Already asked. Give your friend a moment.",
  "server.friends.onlyInvite":
    "You can only invite someone on your friends list.",
  "server.friends.onlyAsk": "You can only ask someone on your friends list.",
  "server.friends.offline": "Your friend is offline.",
  "server.friends.inRoom": "Your friend is already in a room.",
  "server.friends.inRoomJoin":
    "Your friend is in a room. Join it from Friends.",
  "server.friends.watching": "Your friend is watching a match.",
  "server.friends.check": "Couldn't check your friends. Try again.",
  "server.friends.wentOffline": "{name} went offline.",
  "server.friends.nowInRoom": "{name} is in a room now.",
  "server.friends.requestExpired": "This request has expired.",
  "server.party.leaveRoom": "Leave your room to start a party.",
  "server.party.leaveToJoin": "Leave your current room before joining a party.",
  "server.party.friendCant": "Your friend can't join this party.",
  "server.party.theyCant": "They can't join this party.",
  "server.party.youCant": "You can't join this party.",
  "server.party.inviteOnly": "That party is invite-only.",
  "server.party.expired": "This invitation has expired.",
  "server.party.whoJoins": "Choose who can join.",
  "server.party.readyOrNot": "Ready or not?",
  "server.party.leaderStarts": "Only the party leader starts the game.",
  "server.party.invite": "Invite a friend.",
  "server.party.inviteFirst": "Invite a friend first.",
  "server.party.ask": "Ask a friend.",
  "server.party.full": "That party is full.",
  "server.party.max": "A party has at most {count} players.",
  "server.party.leaderOnly": "Only the party leader can do that.",
  "server.party.leaderRemoves": "Only the party leader can remove players.",
  "server.party.notIn": "That player isn't in your party.",
  "server.party.reconnecting": "They're reconnecting. Try again soon.",
  "server.party.already": "You're already in that party.",
  "server.party.friendIn": "Your friend is already in your party.",
  "server.party.checkOn": "A ready check is already on.",
  "server.party.checkOver": "The ready check is over.",
  "server.party.choosePlan": "Choose what you'll play.",
  "server.party.tooBig": "Your party is too big for that.",
  "server.party.notOpen": "This party isn't open any more.",
  "server.party.removed": "The leader removed you from this party.",
  "server.party.botsFillRoom":
    "Bots fill a party's own 2v2 or Free-for-all room.",

  // Notifications.
  "server.push.off": "Notifications aren't available right now.",
  "server.push.browser": "This browser can't get notifications.",
  "server.push.onFailed": "Couldn't turn notifications on. Try again.",
  "server.push.nothing": "Nothing to change.",
  "server.push.newsOff": "Game news isn't available right now.",
  "server.push.turnOn": "Turn notifications on for this device first.",
  "server.push.newsFailed": "Couldn't change game news. Try again.",
  "server.push.nothingOff": "Nothing to turn off.",
  "server.push.offFailed": "Couldn't turn notifications off. Try again.",

  // The Keepers' notes at the Plaza's fountain.
  "server.notes.none": "You don't have that note yet.",
  "server.notes.away": "Play your notes by the fountain.",
  "server.notes.fast": "Easy, maestro! Let the notes ring a moment.",

  // Chat.
  "server.chat.nobody": "There's no one to chat with here.",
  "server.chat.sticker": "You don't have that sticker yet.",
  "server.chat.mode": "Choose free, quick or off.",
  "server.chat.gone": "That message is gone.",
  "server.chat.own": "That's your own message.",
  "server.chat.report": "Couldn't send the report.",
  "server.chat.notIn": "You're not in this chat.",
  "server.chat.quick": "Unknown quick chat.",
  "server.chat.callsPlayers": "Calls are for the players.",
  "server.chat.wait": "Wait a moment.",
  "server.chat.paused": "Typing in chat is paused. Use quick chat.",
  "server.chat.fast": "You're sending messages too fast.",
  "server.chat.repeat": "You just said that.",
  "server.chat.reported":
    "After several reports you can't type for a while. Quick chat still works.",
  "server.chat.stopped":
    "An admin stopped your chat until {until} UTC. Quick chat still works.",
  "server.chat.type": "Type a message.",
  "server.chat.links": "Links can't be sent in chat.",
  "server.chat.contact":
    "Email addresses and phone numbers can't be sent in chat.",
  "server.chat.settingOff": "Chat is off in your settings.",
  "server.chat.guest": "Make an account to type in chat.",
  "server.chat.quickOnly": "Your chat is set to quick chat only.",
  "server.chat.place": "Here you can use quick chat.",
  "server.chat.battle": "Use quick chat in a battle.",
  "server.chat.callsBattles": "Calls are for battles.",

  // The Plaza.
  "server.plaza.leaveRoom": "Leave your room before visiting the Plaza.",
  "server.plaza.fighter": "Choose a fighter first.",
  "server.plaza.notIn": "Not in the Plaza.",
  "server.plaza.pairEmote": "Pick a pair emote.",
  "server.plaza.askElse": "Ask someone else for that one.",
  "server.plaza.busyMatch": "They're busy with the match.",
  "server.plaza.cantAsk": "They can't be asked right now.",
  "server.plaza.askWait": "Wait a moment before asking again.",
  "server.plaza.closer": "Walk a little closer first.",
  "server.plaza.answering": "They're answering someone else.",
  "server.plaza.leaving": "They're on their way out.",
  "server.plaza.ended": "That request has ended.",
  "server.plaza.apart": "You've moved too far apart.",
  "server.plaza.emoteWait": "Wait a moment between emotes.",
  "server.plaza.pond": "Walk up to the pond first.",
  "server.plaza.lineOut": "Your line is already out.",
  "server.plaza.noLine": "No line in the water.",
  "server.plaza.tooSoon": "Too soon! The fish swam off.",
  "server.plaza.tooLate": "Too late! The fish got away.",
  "server.plaza.nothing": "Nothing on the line.",
  "server.plaza.tangled": "The line tangled.",
  "server.plaza.snapped": "The line snapped!",
  "server.plaza.gotAway": "It got away.",
  "server.plaza.giftWait": "Wait a moment between gift boxes.",
  "server.plaza.giftsGone": "No gift boxes left today.",
  "server.plaza.giftsOff": "Gift boxes can't be tossed right now.",
  "server.plaza.photoSpot": "Stand on the Photo Spot first.",
  "server.plaza.boba": "Walk up to the Volt Boba truck first.",
  "server.plaza.bobaOn": "Your boba boost is still active.",
  "server.plaza.bobaClosed": "Volt Boba is closed right now.",

  // The database's refusals (supabase/migrations).
  "server.db.coins": "Not enough coins",
  "server.db.leaves": "Not enough Gold Leaves",
  "server.db.loginRequired": "Login required",
  "server.db.logInFirst": "Please log in first.",
  "server.db.notSignedIn": "Not signed in",
  "server.db.friendCode": "No player has that friend code",
  "server.db.ownCode": "That is your own friend code",
  "server.db.pending": "Too many pending friend requests",
  "server.db.requestGone": "That friend request is gone",
  "server.db.friendsMatches": "Only friends can see each other's matches.",
  "server.db.blocked": "You blocked this player. Unblock them first.",
  "server.db.blockSelf": "You can't block yourself.",
  "server.db.blockMany": "You've blocked 500 players. Unblock someone first.",
  "server.db.owned": "You already own this",
  "server.db.notForSale": "That item is not for sale",
  "server.db.priceChanged":
    "That price has changed. Have another look before you buy.",
  "server.db.skinNotForSale": "That skin is not for sale",
  "server.db.skinOther": "That skin is for another champion",
  "server.db.skinNotOwned": "You do not own that skin",
  "server.db.notEarned": "Cosmetic not earned",
  "server.db.colorsOwned": "You already own these colors for that fighter",
  "server.db.shards": "Collect {count} Void Shards with this champion first",
  "server.db.mythic":
    "Mythic Trial: win 30 matches or raids with this champion first",
  "server.db.awakening": "That Awakening stage is not unlocked yet",
  "server.db.sameName": "That is already your name.",
  "server.db.nameLength": "A name is 1 to 20 characters.",
  "server.db.nameLetter": "Use at least one letter or number.",
  "server.db.nameBlocked": "That name isn't allowed. Please choose another.",
  "server.db.nameChars": "That name has characters that can't be shown.",
  "server.db.nameAgain": "You can change your name again on {date}.",
  "server.db.photoLarge": "That picture is too large.",
  "server.db.photoType": "Use a WebP or JPEG picture.",
  "server.db.photoGuest": "Make an account to use your own picture.",
  "server.db.photoGone": "That picture is gone already.",
  "server.db.photoOwn": "That is your own picture.",
  "server.db.photoRemoved":
    "Your last picture was removed. You can add one again in a few days.",
  "server.db.avatar": "Choose an avatar from the library.",
  "server.db.avatarFriend":
    "Win two hearts from this champion in the story first.",
  "server.db.reports": "Too many reports. Please wait a few minutes.",
  "server.db.gift": "Today's gift is already yours. Come back tomorrow.",
  "server.db.mailMissing": "That mail is not in your mailbox.",
  "server.db.mailExpired": "This mail has expired.",
  "server.db.mailNoGift": "This mail has no gift.",
  "server.db.mailClaimed": "You already claimed this gift.",
  "server.db.changes5": "You have used all 5 free mission changes today",
  "server.db.changes3": "You have used all 3 free mission changes today",
  "server.db.rerolled": "You already re-rolled a mission today",
  "server.db.missionDone": "That mission is already done",
  "server.db.noMission": "No other mission today",
  "server.db.petWake": "Wake this pet first (its free day or a plan)",
  "server.db.petFreeDay": "You have already had this free day",
  "server.db.petAhead": "That is more than {days} days of power ahead",
  "server.db.petSkin": "You don't own that skin for this pet",
  "server.founder.deleteWarn":
    "This account owns the Founder pack. Deleting it loses the pack and everything in it for good, and the store can't restore it to a new account.",
  "server.coins.deleteWarn":
    "This account bought coins. They are deleted with it, and can't be restored or moved to another account.",
  "server.founder.notPack": "That isn't the Founder pack.",
  "server.founder.refunded": "This purchase was refunded.",
  "server.founder.notLinked": "This purchase isn't linked to an account.",
  "server.founder.notSetUp": "Purchases aren't set up on this server yet.",
  "server.founder.refused": "This purchase couldn't be checked with the store.",
  "server.founder.otherAccount":
    "This store account already bought the pack for another game account, so it lives there. Sign in to that one and tap Restore purchases.",
  "server.coins.testLimit":
    "Test purchases stop at 10 packs a day. This one is safe: it lands the next time you open the game after midnight Pacific.",
  "server.terms.changed": "The terms have changed. Try again.",
};
