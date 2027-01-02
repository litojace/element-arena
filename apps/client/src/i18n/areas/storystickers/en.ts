/**
 * Story mode's comic stickers (docs/story-stickers.md): the tray that sends
 * and picks them, what each one says, and the packs as prizes. In an area of
 * its own whose folder starts with "story", so the iPhone app leaves it out
 * while story mode is off (build-tools/story-cut.ts).
 * docs/localization.md: the voice.
 */
export const storystickers = {
  // The tray in the chat drawer (chat/sticker-tray.ts), and a pack's kind.
  "storystickers.title": "Stickers",
  "storystickers.pick": "Pick 4 for battle",
  "storystickers.done": "Done",
  "storystickers.picked": "{n} of {max} for battle",
  "storystickers.kind": "Stickers",
  // Said after a sticker's name, for a screen reader: "Cragmuff: Hmph (new)".
  "storystickers.new": "new",
  // A pack that gives the story's end away, to whoever hasn't finished it.
  "storystickers.secret": "A secret",
  "storystickers.secret.text":
    "Finish the story and it shows itself. No peeking",
  // What each sticker says, for a screen reader (stickers.ts, by id).
  "storystickers.face.c1-hmph": "Cragmuff: Hmph",
  "storystickers.face.c1-nap": "Terradon: Nap time",
  "storystickers.face.c1-hello": "Wombolder: Hello!",
  "storystickers.face.c1-dizzy": "Wombolder: So dizzy",
  "storystickers.face.c2-awkward": "Tidefin: Well, this is awkward",
  "storystickers.face.c2-royal": "Crabalot: As expected",
  "storystickers.face.c2-oops": "Glacelle: Oops",
  "storystickers.face.c2-stay": "Crabalot: Don't go",
  "storystickers.face.c3-boo": "Duskveil: Boo",
  "storystickers.face.c3-which": "Inkpurr: Guess which one",
  "storystickers.face.c3-sneaky": "Shadopus: I'm not here",
  "storystickers.face.c3-not-cute": "Duskveil: I'm NOT cute",
  "storystickers.face.c4-yawn": "Snoozaku: Five more minutes",
  "storystickers.face.c4-mochi": "Astrabun: Mochi?",
  "storystickers.face.c4-surprise": "Mystowl: What?!",
  "storystickers.face.c4-help": "Astrabun: Help",
  "storystickers.face.c5-shiny": "Lumoth: Ooh, shiny!",
  "storystickers.face.c5-not-worried": "Sunbara: Not worried",
  "storystickers.face.c5-iconic": "Halcyra: Iconic",
  "storystickers.face.c5-no-photos": "Prismell: Darling. No photos",
  "storystickers.face.c6-hah": "Lumiwick: HAH!",
  "storystickers.face.c6-sorry": "Pyranda: Sorry! Sorry!",
  "storystickers.face.c6-look-good": "Cindrake: I look really good, huh?",
  "storystickers.face.c6-brave": "Pyranda: I was brave!",
  "storystickers.face.c7-go": "Voltkit: Go, go, go!",
  "storystickers.face.c7-stuck": "Coilemur and Voltkit: We're stuck",
  "storystickers.face.c7-sigh": "Crackle: …Sigh",
  "storystickers.face.c7-sock": "Coilemur: There's a sock on everything",
  "storystickers.face.finale-note": "Fawnfare: DO!",
  "storystickers.face.finale-hug": "Cragmuff and Fawnfare: Big hug",
  "storystickers.face.finale-hic": "Fawnfare: Hic",
  "storystickers.face.finale-bump": "Fawnfare: Bring it on",
  "storystickers.face.medal-smug": "Gold medal: I know",
  "storystickers.face.medal-tears": "Steel medal: I'm not crying, you are",
  "storystickers.face.medal-wow": "Star medal: Whoa!",
  "storystickers.face.medal-tried": "Wooden medal: Well, I tried",
  // The packs as prizes (STICKER_PACKS, by item id; English is the data's).
  "storystickers.pack.stickers-c1": "Stonewool stickers",
  "storystickers.pack.stickers-c1.text":
    "Four faces from chapter 1's comic, for chat, battles and the Plaza. The hmph is free",
  "storystickers.pack.stickers-c2": "Low Tide stickers",
  "storystickers.pack.stickers-c2.text":
    "Four faces from chapter 2's comic, for chat, battles and the Plaza. By royal order, mostly",
  "storystickers.pack.stickers-c3": "Lantern Yard stickers",
  "storystickers.pack.stickers-c3.text":
    "Four faces from chapter 3's comic, for chat, battles and the Plaza. One of them is not cute. It said so",
  "storystickers.pack.stickers-c4": "Dreamy stickers",
  "storystickers.pack.stickers-c4.text":
    "Four faces from chapter 4's comic, for chat, battles and the Plaza. Snack included, nap optional",
  "storystickers.pack.stickers-c5": "Promenade stickers",
  "storystickers.pack.stickers-c5.text":
    "Four faces from chapter 5's comic, for chat, battles and the Plaza. No photos, darling. These are fine",
  "storystickers.pack.stickers-c6": "Candlewax stickers",
  "storystickers.pack.stickers-c6.text":
    "Four faces from chapter 6's comic, for chat, battles and the Plaza. One of them is sorry. It said so twice",
  "storystickers.pack.stickers-c7": "Coilworks stickers",
  "storystickers.pack.stickers-c7.text":
    "Four faces from chapter 7's comic, for chat, battles and the Plaza. Missing a sock? Check these first",
  "storystickers.pack.stickers-finale": "High Note stickers",
  "storystickers.pack.stickers-finale.text":
    "Four faces from the finale's comic, for chat, battles and the Plaza. You know who. No spoilers",
  "storystickers.pack.stickers-medal-moods": "Medal Moods",
  "storystickers.pack.stickers-medal-moods.text":
    "Four medals with a lot to say, for chat, battles and the Plaza. The wooden one tried its best. Earn 55 medals and they're yours",
};
