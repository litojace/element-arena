import {
  TERMS_API,
  TERMS_VERSION,
  termsDue,
  termsStandingSchema,
} from "../../../../packages/shared/src/terms";
import { termsUrl } from "./terms-page";

/*
 * Whether this player still has to agree to the Terms, for the front door
 * (lobby/hub.ts, which shows screens/terms-gate.ts). Asked once after
 * sign-in, and again only when the version in force is newer than the one
 * agreed to. It never keeps anyone out: without the server's word the game
 * opens, and the next start asks again.
 */

/** "asking": the server's word is on its way, so the Lobby waits a moment. */
export type TermsStage = "asking" | "due" | "settled";
type Api = (path: string, body?: unknown) => Promise<unknown>;

/** The longest the Lobby waits for the server's word. */
const WAIT_MS = 5000;

/** This visit's player, and where they stand; "" before anyone. */
let current: { player: string; stage: TermsStage; version: string | null } = {
  player: "",
  stage: "settled",
  version: null,
};
const setStage = (
  player: string,
  stage: TermsStage,
  version: string | null = null,
) => {
  current = { player, stage, version };
};

/* The version this device saw a player agree to: the next start then opens
 * without waiting for the server. The server's record is the one that counts. */
const keyOf = (player: string) => `ea-terms:${player}`;
function seenAgreement(player: string) {
  try {
    return localStorage.getItem(keyOf(player));
  } catch {
    return null;
  }
}
function rememberAgreement(player: string, version: string | null) {
  try {
    if (version) localStorage.setItem(keyOf(player), version);
    else localStorage.removeItem(keyOf(player));
  } catch {
    /* No storage: the next start waits for the server. */
  }
}

export function termsStage(player: string): TermsStage {
  if (!termsUrl()) return "settled";
  if (current.player === player) return current.stage;
  const seen = seenAgreement(player);
  return seen !== null && seen >= (TERMS_VERSION ?? "") ? "settled" : "asking";
}

/** A match to go back to, or one being watched: not now, at the next start. */
export function leaveTermsForNextStart(player: string) {
  if (termsStage(player) !== "settled") setStage(player, "settled");
}

const waitingFor = (player: string) =>
  current.player === player && current.stage === "asking";
const standingOf = async (api: Api) =>
  termsStandingSchema.parse(await api(TERMS_API));

/** Ask the server where this player stands. Resolves whatever happens. */
export async function askTermsStanding(player: string, api: Api) {
  if (!termsUrl()) return;
  setStage(player, termsStage(player));
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const standing = await Promise.race([
      standingOf(api),
      new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error("No word on the terms in time")),
          WAIT_MS,
        );
      }),
    ]);
    const due = termsDue(standing);
    rememberAgreement(player, due ? null : standing.agreed);
    // Already in the game (this device knew of a yes, or a match was under
    // way): a newer version waits for the next start. Somebody else signed
    // in meanwhile: their own question is under way.
    if (!waitingFor(player)) return;
    setStage(player, due ? "due" : "settled", standing.version);
  } catch {
    if (waitingFor(player)) setStage(player, "settled");
  } finally {
    clearTimeout(timer);
  }
}

/** The player's yes, kept by the server; throws when it couldn't be. */
export async function agreeToTerms(player: string, api: Api) {
  const { version } = current;
  try {
    await api(TERMS_API, { version });
  } catch (error) {
    // The page may have changed meanwhile: the next press sends its version.
    const now = await standingOf(api).catch(() => null);
    if (now?.version) setStage(player, "due", now.version);
    throw error;
  }
  rememberAgreement(player, version);
  setStage(player, "settled");
}
