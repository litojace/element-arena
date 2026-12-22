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
  // What each sticker says, for a screen reader (stickers.ts, by id).
  "storystickers.face.c1-hmph": "Cragmuff: Hmph",
  "storystickers.face.c1-nap": "Terradon: Nap time",
  "storystickers.face.c1-hello": "Wombolder: Hello!",
  "storystickers.face.c1-dizzy": "Wombolder: So dizzy",
  "storystickers.face.c2-awkward": "Tidefin: Well, this is awkward",
  "storystickers.face.c2-royal": "Tidelotl: As expected",
  "storystickers.face.c2-oops": "Glacelle: Oops",
  "storystickers.face.c2-stay": "Tidelotl: Don't go",
  "storystickers.face.c3-boo": "Duskveil: Boo",
  "storystickers.face.c3-which": "Inkpurr: Guess which one",
  "storystickers.face.c3-sneaky": "Shadopus: I'm not here",
  "storystickers.face.c3-not-cute": "Duskveil: I'm NOT cute",
  "storystickers.face.c4-yawn": "Snoozaku: Five more minutes",
  "storystickers.face.c4-mochi": "Astrabun: Mochi?",
  "storystickers.face.c4-surprise": "Mystowl: What?!",
  "storystickers.face.c4-help": "Astrabun: Help",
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
};
