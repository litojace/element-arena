/**
 * Chat (chat/*: chat-ui.ts, the drawer; battle-chat.ts, quick chat in a
 * battle; push-setup.ts, notifications of friends' messages; chat-time.ts,
 * the stamps between lines).
 * Keys start with "chat.". docs/localization.md: the voice of each language.
 *
 * Quick chat travels as an id ("gg", "wave"), never as text, so each player
 * reads a preset line in their own language: the client translates it as
 * it shows it (quick-line.ts). Data from packages/shared/src/chat.ts, by id,
 * shown through `translated()` (its English stays the data's own):
 * - `chat.quick.<id>`: the preset phrases and calls (CHAT_PHRASES,
 *   CHAT_CALLS; emotes are emoji and stay as they are);
 * - `chat.refusal.*`: why you can't type or send here (typingRefusal,
 *   quickRefusal).
 * tests/unit/i18n-chat.test.ts holds each English line to its data.
 */
export const chat = {
  // Preset phrases (CHAT_PHRASES), anyone, anywhere.
  "chat.quick.hi": "Hi!",
  "chat.quick.gg": "GG",
  "chat.quick.thanks": "Thanks!",
  "chat.quick.wp": "Well played!",
  "chat.quick.nice": "Nice!",
  "chat.quick.oops": "Oops",
  "chat.quick.ready": "Ready!",
  "chat.quick.go": "Let's go!",
  "chat.quick.again": "One more?",
  "chat.quick.wait": "Wait for me",
  "chat.quick.brb": "BRB",
  // Calls for teammates in a battle (CHAT_CALLS).
  "chat.quick.attack": "Attack!",
  "chat.quick.back": "Fall back",
  "chat.quick.help": "Help me",
  "chat.quick.omw": "On my way",
  "chat.quick.group": "Group up",
  "chat.quick.careful": "Careful!",

  // Why you can't type or send here (typingRefusal, quickRefusal).
  "chat.refusal.off": "Chat is off in your settings.",
  "chat.refusal.guest": "Make an account to type in chat.",
  "chat.refusal.quick": "Your chat is set to quick chat only.",
  "chat.refusal.place": "Here you can use quick chat.",
  "chat.refusal.battle": "Use quick chat in a battle.",
  "chat.refusal.calls": "Calls are for battles.",
  // What the chat filter (chat-filter.ts) says a line can't be.
  "chat.filter.empty": "Type a message.",
  "chat.filter.links": "Links can't be sent in chat.",
  "chat.filter.contact":
    "Email addresses and phone numbers can't be sent in chat.",

  // The drawer: its button, tabs and settings.
  "chat.button": "Chat",
  "chat.buttonNew": "Chat, {n} new",
  "chat.tabs": "Chat channels",
  "chat.tab.party": "Party",
  "chat.tab.team": "Team",
  "chat.tab.room": "Room",
  "chat.tab.place": "Nearby",
  "chat.tab.friend": "Friends",
  "chat.gear": "Chat settings",
  "chat.close": "Close chat",
  "chat.mode.free": "On",
  "chat.mode.quick": "Quick only",
  "chat.mode.off": "Off",
  "chat.mode.note.free":
    "Type with your party, room and friends; quick chat everywhere. Tap a message to mute, block or report.",
  "chat.mode.note.quick":
    "Only preset phrases and emotes: no typed messages, from you or to you.",
  "chat.mode.note.off":
    "No chat at all. Your team's raid signals still show on the arena.",
  "chat.push.toggle": "Notify me of friends' messages",
  "chat.news.toggle": "Game news from the admins",
  "chat.push.note.on":
    "On for this device: a notification when a friend messages you while you're away (it says who, not what), and news from the admins if you keep it on below.",
  "chat.push.note.off":
    "Get a notification when a friend messages you while you're away (it says who, not what), and news from the admins.",
  "chat.push.note.installFirst":
    "On iPhone and iPad, add the game to your Home Screen first (Share, then Add to Home Screen), and turn this on there.",
  "chat.push.note.blocked":
    "Notifications are blocked for this game. Allow them in your browser settings.",
  "chat.push.stayOff": "Notifications stay off.",
  "chat.push.onFailed": "Couldn't turn notifications on. Try again.",
  "chat.push.offFailed": "Couldn't turn notifications off. Try again.",
  "chat.push.first": "Turn notifications on first.",
  "chat.push.newsFailed": "Couldn't change game news. Try again.",
  "chat.back": "All friends",
  "chat.quickChat": "Quick chat",
  "chat.input": "Message",
  "chat.send": "Send",
  "chat.watching": "Watching",

  // A line's menu: mute, block, report.
  "chat.mute": "Mute",
  "chat.block": "Block",
  "chat.report": "Report",
  "chat.cancel": "Cancel",
  "chat.muted": "{name} is muted until you restart the game.",
  "chat.report.ask":
    "Report this message from {name}? The last messages go with it.",
  "chat.report.sent": "Report sent. Thanks, we read every one.",
  "chat.report.failed": "Couldn't send the report. Try again.",

  // Friends.
  "chat.friend.online": "{name}, online",
  "chat.friend.offline": "{name}, offline",
  "chat.friend.onlineNew": "{name}, online, {n} new",
  "chat.friend.offlineNew": "{name}, offline, {n} new",
  "chat.friend.away": "{name} is offline and won't see this one.",

  // When there is nothing to show, or nothing to type to.
  "chat.empty.off": "Chat is off. Turn it on with the gear above.",
  "chat.empty.nowhere":
    "Party up with a friend or join a room to start chatting.",
  "chat.empty.loading": "Loading your friends…",
  "chat.empty.noFriends":
    "Add friends from Friends on the Lobby's left to message them here.",
  "chat.empty.team":
    "Only your team reads this. Lock in your fighters together here.",
  "chat.empty.room": "Both teams read Room. Plan your picks in Team.",
  "chat.empty.none": "No messages yet. Say hi!",
  "chat.form.nobody": "Nobody to chat with yet.",
  "chat.form.chooseFriend": "Choose a friend.",
  "chat.form.quickOnly": "Quick chat only for now.",
  "chat.sendFailed": "Couldn't send. Try again.",

  // Quick chat in a battle: hide the others' emotes.
  "chat.battle.muteOthers": "Mute others",
  "chat.battle.othersMuted": "Others muted",
  "chat.battle.mutePlayers": "Mute players",
  "chat.battle.playersMuted": "Players muted",

  // The stamp before a line said yesterday ("Yesterday 9:42 PM").
  "chat.time.yesterday": "Yesterday {time}",

  // System mail (mailbox-view.ts): notices and gifts from the team.
  "chat.mail.tab": "System",
  "chat.mail.from": "From the team",
  "chat.mail.left.days": "{n}d left",
  "chat.mail.left.hours": "{n}h left",
  "chat.mail.left.soon": "Ends within the hour",
  "chat.mail.gift": "Gift",
  "chat.mail.claim": "Claim",
  "chat.mail.claimed": "Claimed",
  "chat.mail.expired": "Expired",
  "chat.mail.loading": "Checking your mail…",
  "chat.mail.empty": "No mail yet. Notices and gifts from the team land here.",
  "chat.mail.failed": "Couldn't load your mail. Try again in a bit.",
  "chat.mail.claimFailed": "Couldn't claim that one. Try again.",
  "chat.mail.got": "Claimed! {gift}",
  "chat.mail.got.coins": "+{n} coins",
  "chat.mail.got.shards": "+{n} Void Shards",
  "chat.mail.got.item": "+1 item",
  "chat.mail.got.items": "+{n} items",
  "chat.mail.got.title": "+1 title",
  "chat.mail.got.titles": "+{n} titles",
  "chat.mail.got.nothing": "Claimed! You already had all of it.",
};
