// Heading line pitch by what a heading's words draw (lead, 18 Dec: rule 6,
// "fix it at the cause, not per language"). The site's display headings
// stack their lines at 0.9 to 1 em, which fits plain capitals (Anton's E
// rises 0.86 em) but not what reaches further:
//   - lines-marks: a letter with a mark (Á 1.11 em in Anton, Ỗ 1.03 and a
//     dot below 0.21 in the Vietnamese headings' Oswald);
//   - lines-cjk: a Chinese, Japanese or Korean character, which fills
//     nearly its whole em;
//   - lines-low: a tail under the line (Q, J, a comma or semicolon) that a
//     capital on the next line can meet.
// Each class gets the pitch its characters need (site.css, "Heading
// lines"), whatever the language; tests/visual/stacked-lines.ts checks
// the drawn result in every language and size.

const CJK =
  /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;
const MARK = /\p{M}/u;
const LOW = /[QJ,;]/i;

export type HeadingLines = "lines-marks" | "lines-cjk" | "lines-low" | null;

export function headingLines(text: string): HeadingLines {
  if (CJK.test(text)) return "lines-cjk";
  if (MARK.test(text.normalize("NFD"))) return "lines-marks";
  if (LOW.test(text)) return "lines-low";
  return null;
}

const decodeText = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"');

/** Each h1–h3 in `html` with the class its own words need (and no other
 * `lines-*` class). */
export function withHeadingLines(html: string): string {
  return html.replace(
    /<h([1-3])((?:\s[^>]*)?)>([\s\S]*?)<\/h\1>/g,
    (all, level: string, attrs: string, inner: string) => {
      const want = headingLines(decodeText(inner));
      const classMatch = attrs.match(/\sclass="([^"]*)"/);
      const kept = (classMatch?.[1] ?? "")
        .split(/\s+/)
        .filter((c) => c && !c.startsWith("lines-"));
      if (want) kept.push(want);
      const classAttr = kept.length ? ` class="${kept.join(" ")}"` : "";
      const rest = attrs.replace(/\sclass="[^"]*"/, "");
      return `<h${level}${classAttr}${rest}>${inner}</h${level}>`;
    },
  );
}
