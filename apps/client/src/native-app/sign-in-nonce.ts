/**
 * The nonce of a native sign-in (Apple's sheet, Google's): the store's sheet
 * gets its SHA-256 and puts it in the identity token, Supabase gets the
 * nonce itself and compares. A token taken from elsewhere doesn't match.
 */
const hex = (bytes: Uint8Array) =>
  Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");

export async function signInNonce() {
  const nonce = hex(crypto.getRandomValues(new Uint8Array(32)));
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(nonce),
  );
  return { nonce, hashed: hex(new Uint8Array(digest)) };
}
