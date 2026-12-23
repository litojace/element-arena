/**
 * The server's messages in the player's language. The server words its
 * replies in English (`{ ok: false, error: "That party is full." }`), and
 * keeps doing so: older apps show it as it is, and an older server's words
 * still reach a newer app. So the app looks the English up in the server's
 * lines (areas/server/en.ts, word for word) and shows that line in the
 * player's language; a line with {params} matches a message carrying a name
 * or a number ("Mochi went offline."). A message it doesn't know is shown
 * as sent.
 *
 * The result is plain text, like the message: put it in `textContent`.
 */
import { ENGLISH, t, type MessageKey } from "./index";

type Pattern = { re: RegExp; key: MessageKey; names: string[] };
let exact: Map<string, MessageKey> | undefined;
let patterns: Pattern[] = [];

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The table, built once from the English lines on first use. */
function table() {
  if (exact) return exact;
  exact = new Map();
  for (const [key, line] of Object.entries(ENGLISH)) {
    if (!key.startsWith("server.")) continue;
    const names = [...line.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
    if (!names.length) {
      exact.set(line, key as MessageKey);
      continue;
    }
    const source = line
      .split(/\{\w+\}/)
      .map(escapeRe)
      .join("(.+?)");
    patterns.push({
      re: new RegExp(`^${source}$`),
      key: key as MessageKey,
      names,
    });
  }
  return exact;
}

/** The key and params of a message the server words, or null. */
export function serverKey(
  message: string,
): { key: MessageKey; params?: Record<string, string> } | null {
  const trimmed = message.trim();
  const key = table().get(trimmed);
  if (key) return { key };
  for (const p of patterns) {
    const m = p.re.exec(trimmed);
    if (!m) continue;
    const params: Record<string, string> = {};
    p.names.forEach((name, i) => (params[name] = m[i + 1]));
    return { key: p.key, params };
  }
  return null;
}

/**
 * Notes for whoever runs the server, not for players: its setup and its
 * database ("… run the files in supabase/migrations …"). By the phrases the
 * server uses, never one loose word: toasts pass here too, with the game's
 * own lines and players' names. A note of a new kind fails
 * tests/unit/i18n-server.test.ts until it is matched here.
 */
const OPERATOR =
  /^The database needs an update\b|\bSupabase's SQL Editor\b|\bCheck the Supabase migration\b|\bserver storage\b|^Accounts are not configured yet\.$/i;
export const isOperatorText = (message: string) => OPERATOR.test(message);

/**
 * A message the server worded, in the player's language. One for whoever
 * runs the server goes to the console; the player reads a plain line.
 */
export function serverText(message: string): string;
export function serverText(message: string | undefined): string | undefined;
export function serverText(message: string | undefined) {
  if (!message) return message;
  const found = serverKey(message);
  if (found) return t(found.key, found.params);
  if (!isOperatorText(message)) return message;
  console.warn(`[server] ${message}`);
  return t("server.any.wentWrong");
}
