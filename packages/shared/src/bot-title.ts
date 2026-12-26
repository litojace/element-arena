/**
 * The title over a bot's name ("AI · Easy"), in English: the server gives
 * it to every bot it seats (a bot match, a Quick Match or Fill stand-in, a
 * story foe), and the client shows it in the player's language by its
 * level (apps/client/src/cosmetic-names.ts, titleName).
 */

/** Each bot level's word in its title. */
export const BOT_LABELS = {
  easy: "Easy",
  normal: "Normal",
  hard: "Hard",
} as const;
export type BotTitleLevel = keyof typeof BOT_LABELS;

/** A bot's title at `level`. */
export const botTitle = (level: BotTitleLevel) => `AI · ${BOT_LABELS[level]}`;

const BY_TITLE = new Map(
  (Object.keys(BOT_LABELS) as BotTitleLevel[]).map((l) => [botTitle(l), l]),
);
/** The level a bot's title names, or none for any other title. */
export const botTitleLevel = (title: string): BotTitleLevel | undefined =>
  BY_TITLE.get(title);
