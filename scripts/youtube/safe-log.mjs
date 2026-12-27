// What scripts/youtube may print. The repo is public and so are its Actions
// logs: no code, token or upload address ever reaches them, and words that
// strangers wrote can't pass for a command to the runner.

/** A stop we wrote the words of ourselves: safe to print whole. */
export class Stop extends Error {}

/**
 * A log that knows the secrets of this run and takes them out of every line.
 * In GitHub Actions each new one is also masked by the runner itself.
 */
export function createLog({ write = console.log, inActions = false } = {}) {
  const secrets = new Set();
  const scrub = (text) => {
    let out = String(text);
    for (const s of secrets) out = out.replaceAll(s, "***");
    return out;
  };
  return {
    hide(secret) {
      if (!secret || secrets.has(secret)) return;
      secrets.add(secret);
      // The runner reads this line and does not show what it hides.
      if (inActions) write(`::add-mask::${secret}`);
    },
    say: (text) => write(scrub(text)),
    scrub,
  };
}

/**
 * Words from outside (a comment, a title) on one line, in quotes. `::` and
 * `##[` are how a line gives the runner an order, so they are broken up.
 */
export const quoted = (text) =>
  JSON.stringify(String(text ?? ""))
    .replaceAll("::", ": :")
    .replaceAll("##[", "## [");

/** A comment without the e-mail addresses and phone numbers someone left in it. */
export const withoutContacts = (text) =>
  String(text ?? "")
    .replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, "[e-mail]")
    .replace(/\+?\d[\d\s().-]{6,}\d/g, "[number]");

/** One of Google's short reason words (invalid_grant), or nothing at all. */
export const reasonWord = (word) =>
  typeof word === "string" && /^[A-Za-z_]{1,60}$/.test(word) ? word : "unknown";
