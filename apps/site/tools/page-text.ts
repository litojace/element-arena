// The words of a page, for the website's translations (site-i18n.ts): every
// text between tags and every alt, aria-label, title and description, each
// with where it sits, so the same page can be written again in another
// language. Scripts, styles and comments are not words.

/** One piece of words in the page: its English, and its place in the text. */
export interface PageText {
  /** The words, with runs of spaces and line breaks as one space. */
  english: string;
  /** Where the raw piece starts and ends in the page's source. */
  start: number;
  end: number;
}

/** Attributes whose value a reader sees or hears. */
const READ_ATTRS = ["alt", "aria-label", "title", "placeholder"];
/** <meta> whose content is words (search and share previews). */
const READ_META =
  /<meta\s+(?:name|property)="(?:description|og:title|og:description|og:image:alt|twitter:title|twitter:description|twitter:image:alt)"\s+content="([^"]*)"/g;

const SKIP_BLOCK = /<(script|style)\b[\s\S]*?<\/\1>|<!--[\s\S]*?-->/g;
const HAS_LETTER = /\p{L}/u;

export const squash = (s: string) => s.replace(/\s+/g, " ").trim();

/** A sentence with tags inside it (a number that counts up, a link) is one
 * piece: its element carries data-i18n="block", and its English keeps the
 * tags, which each language's line keeps too (site-i18n.test.ts). */
export function blocks(html: string): PageText[] {
  const out: PageText[] = [];
  for (const m of html.matchAll(/<(\w+)\b[^>]*\sdata-i18n="block"[^>]*>/g)) {
    const tag = m[1];
    const start = m.index! + m[0].length;
    // The element's own closing tag, past any of the same name inside it.
    const re = new RegExp(`<(/?)${tag}\\b[^>]*>`, "g");
    re.lastIndex = start;
    let depth = 1;
    let end = -1;
    for (let n; (n = re.exec(html));) {
      depth += n[1] ? -1 : 1;
      if (depth === 0) {
        end = n.index;
        break;
      }
    }
    if (end < 0)
      throw new Error(
        `page-text: no closing </${tag}> for the block at ${start}`,
      );
    out.push({
      english: squash(html.slice(start, end)).replace(/\s+>/g, ">"),
      start,
      end,
    });
  }
  return out;
}

/** Every piece of words in `html`, in page order. */
export function pageText(html: string): PageText[] {
  const skip: [number, number][] = [];
  for (const m of html.matchAll(SKIP_BLOCK))
    skip.push([m.index!, m.index! + m[0].length]);
  const own = blocks(html);
  for (const b of own) skip.push([b.start, b.end]);
  const skipped = (i: number) => skip.some(([a, b]) => i >= a && i < b);
  const out: PageText[] = [...own];
  const body = html.indexOf("<body");
  // Words between tags (in the body).
  for (const m of html.matchAll(/>([^<>]+)</g)) {
    const start = m.index! + 1;
    if (start < body || skipped(start)) continue;
    const english = squash(decode(m[1]));
    if (HAS_LETTER.test(english))
      out.push({ english, start, end: start + m[1].length });
  }
  // Attribute words.
  const attrs = new RegExp(`\\s(?:${READ_ATTRS.join("|")})="([^"]*)"`, "g");
  for (const m of html.matchAll(attrs)) {
    const start = m.index! + m[0].indexOf('"') + 1;
    if (skipped(start)) continue;
    const english = squash(decode(m[1]));
    if (HAS_LETTER.test(english))
      out.push({ english, start, end: start + m[1].length });
  }
  for (const m of html.matchAll(READ_META)) {
    const start = m.index! + m[0].lastIndexOf(m[1]);
    const english = squash(decode(m[1]));
    if (HAS_LETTER.test(english))
      out.push({ english, start, end: start + m[1].length });
  }
  // <title>
  const title = html.match(/<title>([^<]*)<\/title>/);
  if (title) {
    const start = title.index! + "<title>".length;
    out.push({
      english: squash(decode(title[1])),
      start,
      end: start + title[1].length,
    });
  }
  return out.sort((a, b) => a.start - b.start);
}

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: "\u00a0",
  rsaquo: "›",
  lsaquo: "‹",
  middot: "·",
  copy: "©",
  ndash: "–",
  mdash: "—",
  hellip: "…",
};
export const decode = (s: string) =>
  s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (all, e: string) => {
    if (e[0] === "#")
      return String.fromCodePoint(
        e[1] === "x" || e[1] === "X"
          ? parseInt(e.slice(2), 16)
          : Number(e.slice(1)),
      );
    return ENTITIES[e.toLowerCase()] ?? all;
  });
export const encode = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
