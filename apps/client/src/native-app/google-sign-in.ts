/**
 * Sign in with Google in the Android app (docs/android-app.md, "Signing
 * in"): Android's own account sheet (GoogleSignInPlugin.java), not a web
 * page.
 */
import { registerPlugin } from "@capacitor/core";
import { signInNonce } from "./sign-in-nonce";

/**
 * The Web client ID from Google Cloud (docs/accounts-setup.md, "Google
 * sign-in"). It is public, not a secret. Without it the button is hidden.
 */
export const GOOGLE_CLIENT_ID = (
  import.meta.env.VITE_GOOGLE_CLIENT_ID ?? ""
).trim();

interface GoogleSignInPlugin {
  authorize(options: {
    clientId: string;
    nonce: string;
  }): Promise<{ identityToken: string }>;
}
const GoogleSignIn = registerPlugin<GoogleSignInPlugin>("GoogleSignIn");

export interface NativeGoogleSignIn {
  /** Google's identity token, for supabase.auth.signInWithIdToken. */
  identityToken: string;
  /** The nonce Google was given the hash of: Supabase checks it. */
  nonce: string;
}

/** Google's sign-in sheet. Resolves null if the player cancels. */
export async function signInWithGoogleNatively(
  plugin: GoogleSignInPlugin = GoogleSignIn,
): Promise<NativeGoogleSignIn | null> {
  const { nonce, hashed } = await signInNonce();
  try {
    const { identityToken } = await plugin.authorize({
      clientId: GOOGLE_CLIENT_ID,
      nonce: hashed,
    });
    return { identityToken, nonce };
  } catch (error) {
    if ((error as { code?: string }).code === "cancelled") return null;
    throw error;
  }
}
