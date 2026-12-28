/**
 * Colored key words in the fishing guide's lines. Each translation marks its
 * own, whatever its word order: "Stay in [ok]the green[/ok]". A mark names
 * what the color means, the same on every card, and its token is in
 * themes/poster/fishing-guide.css (docs/ui-themes.md, "Text colour").
 */

/** What a color says. */
export const TONES = {
  cast: "the Cast button",
  hot: "right now, or too tight",
  warn: "the fish gets away",
  ok: "good: in the green, caught",
  coin: "rewards",
  new: "a new kind",
} as const;
export type Tone = keyof typeof TONES;

const MARK = /\[(\w+)\](.*?)\[\/\1\]/g;

/** A line as HTML, its marked words in spans the theme colors. The lines are
 * plain text, safe in HTML (tests/unit/i18n.test.ts). */
export function coloredWords(line: string): string {
  return line.replace(MARK, (_, tone: string, words: string) => {
    if (!(tone in TONES))
      throw new Error(`the fishing guide has no color "${tone}": "${line}"`);
    return `<span data-tone="${tone}">${words}</span>`;
  });
}
