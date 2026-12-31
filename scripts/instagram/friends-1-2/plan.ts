/** The Reel's times. In the fight they are the take's seconds; everything the
 * edit adds is on the Reel's own clock, which starts at FROM. */
export const FPS = 30;
export const PICTURE = { width: 1080, height: 1920 };

/** The shot, unbroken: Kairo has just fallen, to the end card's last frame. */
export const FROM = 32;
export const TO = 53.1;
/** The camera eases out for the end card, which comes in over the scene as it
 * plays on once the friends are clear of it. */
export const CARD = 48.9;
export const CARD_IN = CARD + 0.7;

/** The two friends finish the Echoes. */
export const BLOW = { from: 40.9, to: 42.3 };

export const LINES = {
  title: { words: ["Your friend is down.", "Now what?"], at: 0, until: 2.2 },
  close: {
    words: ["Win together.", "Bonus coins once a day."],
    at: 13.9,
    until: 16.9,
  },
} as const;
/** The logo stands under the title (it shows two seconds at the start). */
export const LOGO_UNTIL = 2.2;
/** The Spire song's second on the first frame: its big part runs out just as
 * the climb is won, and the victory tune takes over. */
export const SONG_FROM = 40.6;

/** The cover and the story: their words, by line, and where they stand. */
export const PICTURES = {
  cover: {
    lines: [
      { text: "Your friend is down.", size: 96 },
      { text: "Now what?", size: 96 },
    ],
    top: 1180,
    logo: 0,
  },
  story: {
    lines: [
      { text: "TussleTails 1.2 is out!", size: 78 },
      { text: "Win together.", size: 56 },
      { text: "Bonus coins once a day.", size: 56 },
    ],
    top: 1318,
    logo: 0,
  },
};
